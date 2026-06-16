"""
Flask API Routes for Plant Disease Detection
Enhanced with TTA (Test Time Augmentation) support + Gemini Integration
"""

from flask import Blueprint, request, jsonify
from werkzeug.utils import secure_filename
import os
import time

# Import model
import sys
sys.path.append(os.path.dirname(os.path.dirname(__file__)))
from ml.model import get_model
from ml.gemini_service import GeminiPlantIdentifier

api_bp = Blueprint('api', __name__)

# Initialize Gemini identifier
gemini_identifier = GeminiPlantIdentifier()

# Allowed file extensions
ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'gif', 'bmp', 'webp'}

def allowed_file(filename):
    """Check if file extension is allowed"""
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

@api_bp.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    model = get_model()
    return jsonify({
        'status': 'healthy',
        'service': 'PlantGuard AI API',
        'version': '3.0.0',
        'model_loaded': model.model is not None,
        'tta_enabled': True,
        'gemini_enabled': gemini_identifier.is_configured,
        'hybrid_mode': True
    })

@api_bp.route('/identify', methods=['POST'])
def identify_plant():
    """Identify plant species using Gemini AI"""
    start_time = time.time()
    
    # Check if image is provided
    if 'image' not in request.files:
        return jsonify({
            'success': False,
            'error': 'No image provided'
        }), 400
    
    file = request.files['image']
    
    if file.filename == '':
        return jsonify({
            'success': False,
            'error': 'No file selected'
        }), 400
    
    if not allowed_file(file.filename):
        return jsonify({
            'success': False,
            'error': f'Invalid file type. Allowed: {", ".join(ALLOWED_EXTENSIONS)}'
        }), 400
    
    try:
        image_bytes = file.read()
        
        # Use Gemini for plant identification
        result = gemini_identifier.identify_plant_from_bytes(image_bytes)
        
        if result['success']:
            result['processing_time'] = round(time.time() - start_time, 3)
            result['method'] = 'gemini'
            return jsonify(result), 200
        else:
            return jsonify({
                'success': False,
                'error': result.get('error', 'Gemini API failed'),
                'gemini_configured': gemini_identifier.is_configured,
                'hint': 'Set GEMINI_API_KEY environment variable'
            }), 500
            
    except Exception as e:
        return jsonify({
            'success': False,
            'error': f'Identification failed: {str(e)}'
        }), 500

@api_bp.route('/analyze', methods=['POST'])
def analyze_with_gemini():
    """
    Complete plant analysis using Gemini AI
    1. Plant identification (common name, scientific name, family)
    2. Disease detection (if any)
    3. Treatment recommendations
    """
    start_time = time.time()
    
    # Validate image
    if 'image' not in request.files:
        return jsonify({
            'success': False,
            'error': 'No image provided'
        }), 400
    
    file = request.files['image']
    
    if file.filename == '' or not allowed_file(file.filename):
        return jsonify({
            'success': False,
            'error': 'Invalid file'
        }), 400
    
    try:
        image_bytes = file.read()
        
        # Step 1: Identify plant
        plant_result = gemini_identifier.identify_plant_from_bytes(image_bytes)
        
        if not plant_result.get('success'):
            return jsonify(plant_result), 500
        
        plant_info = plant_result.get('plant_info', {})
        common_name = plant_info.get('common_name', 'Unknown')
        
        # Step 2: Analyze disease
        disease_result = gemini_identifier.analyze_disease(common_name, image_bytes)
        
        # Combine results
        return jsonify({
            'success': True,
            'source': 'gemini_hybrid',
            'plant_identification': plant_result.get('plant_info'),
            'disease_analysis': disease_result.get('disease_analysis'),
            'processing_time': round(time.time() - start_time, 3),
            'gemini_configured': gemini_identifier.is_configured
        }), 200
        
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@api_bp.route('/analyze/hybrid', methods=['POST'])
def hybrid_analysis():
    """
    Hybrid analysis combining:
    - Gemini AI for plant identification
    - TensorFlow for disease detection
    - Treatment recommendations
    """
    start_time = time.time()
    
    # Validate image
    if 'image' not in request.files:
        return jsonify({
            'success': False,
            'error': 'No image provided'
        }), 400
    
    file = request.files['image']
    
    if file.filename == '' or not allowed_file(file.filename):
        return jsonify({
            'success': False,
            'error': 'Invalid file'
        }), 400
    
    try:
        image_bytes = file.read()
        
        # Get TensorFlow prediction (disease detection model)
        model = get_model()
        tf_result = model.predict(image_bytes, use_tta=True)
        
        # Get Gemini plant identification
        gemini_result = gemini_identifier.identify_plant_from_bytes(image_bytes)
        
        # Combine both results
        combined = {
            'success': True,
            'source': 'hybrid',
            'analysis': {
                'plant_identification': gemini_result.get('plant_info') if gemini_result.get('success') else None,
                'disease_detection': tf_result.get('predictions', [])[:3] if tf_result.get('success') else None,
                'top_disease_prediction': tf_result.get('top_prediction') if tf_result.get('success') else None,
                'confidence_gemini': gemini_result.get('plant_info', {}).get('identification_confidence') if gemini_result.get('success') else 0,
                'confidence_tensorflow': tf_result.get('top_prediction', {}).get('confidence') if tf_result.get('success') else 0
            },
            'processing_time': round(time.time() - start_time, 3),
            'gemini_available': gemini_identifier.is_configured,
            'tensorflow_available': model.model is not None
        }
        
        return jsonify(combined), 200
        
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@api_bp.route('/model/info', methods=['GET'])
def model_info():
    """Get model information"""
    model = get_model()
    info = model.get_model_info()
    return jsonify(info)

@api_bp.route('/classes', methods=['GET'])
def get_classes():
    """Get all supported disease classes"""
    model = get_model()
    classes = []
    
    for class_name in model.class_names:
        crop, disease = model._parse_class_name(class_name)
        classes.append({
            'class_name': class_name,
            'crop': crop,
            'disease': disease
        })
    
    return jsonify({
        'total_classes': len(classes),
        'classes': classes
    })

@api_bp.route('/predict', methods=['POST'])
def predict():
    """Predict disease from uploaded image with TTA"""
    start_time = time.time()
    
    # Check if image is provided
    if 'image' not in request.files:
        return jsonify({
            'success': False,
            'error': 'No image provided'
        }), 400
    
    file = request.files['image']
    
    # Check if file is selected
    if file.filename == '':
        return jsonify({
            'success': False,
            'error': 'No file selected'
        }), 400
    
    # Validate file type
    if not allowed_file(file.filename):
        return jsonify({
            'success': False,
            'error': f'Invalid file type. Allowed: {", ".join(ALLOWED_EXTENSIONS)}'
        }), 400
    
    # Get TTA option (default True)
    use_tta = request.form.get('tta', 'true').lower() == 'true'
    
    try:
        # Read image bytes
        image_bytes = file.read()
        
        # 1. ALWAYS get Gemini plant ID
        gemini_plant_result = gemini_identifier.identify_plant(image_bytes)
        plant_info = gemini_plant_result.get('plant_info', {}) if gemini_plant_result.get('success') else {}
        
        common_name = plant_info.get('common_name', 'Unknown')
        scientific_name = plant_info.get('scientific_name', 'Unknown')
        family = plant_info.get('family', 'Unknown')
        description = plant_info.get('description', 'No description available')
        
        # 2. Try TensorFlow for disease detection
        model = get_model()
        tf_result = model.predict(image_bytes, use_tta=use_tta)
        
        # Check if TensorFlow prediction is confident enough
        tf_is_trustworthy = False
        if tf_result.get('success'):
            top_conf = tf_result.get('top_prediction', {}).get('confidence', 0)
            if top_conf >= 0.60 and not tf_result.get('is_unknown_plant'):
                tf_is_trustworthy = True
        
        if tf_is_trustworthy:
            # TensorFlow succeeded! Inject Gemini plant ID
            tf_result['top_prediction']['species'] = {
                'common_name': common_name,
                'scientific_name': scientific_name,
                'family': family,
                'description': description
            }
            if common_name != 'Unknown':
                tf_result['top_prediction']['crop'] = common_name
            
            result = tf_result
            result['source'] = 'hybrid'
        else:
            # TensorFlow failed (model missing). Fallback to Gemini for disease detection
            disease_result = gemini_identifier.analyze_disease(common_name, image_bytes)
            
            if disease_result.get('success'):
                d_info = disease_result.get('disease_analysis', {})
                disease_name = d_info.get('disease_name', 'Unknown')
                if disease_name.lower() == 'none' or d_info.get('is_healthy'):
                    disease_name = 'healthy'
                    
                disease_conf = d_info.get('confidence', 0.8)
                
                top_pred = {
                    'class': f"{common_name}___{disease_name.replace(' ', '_')}",
                    'crop': common_name,
                    'disease': disease_name.title() if disease_name != 'healthy' else 'healthy',
                    'confidence': float(disease_conf),
                    'index': 0,
                    'species': {
                        'common_name': common_name,
                        'scientific_name': scientific_name,
                        'family': family,
                        'description': description
                    }
                }
                
                result = {
                    'success': True,
                    'source': 'gemini_fallback',
                    'predictions': [top_pred],
                    'top_prediction': top_pred,
                    'is_unknown_plant': False,
                    'confidence_level': 'high' if disease_conf > 0.8 else 'medium'
                }
            else:
                return jsonify({
                    'success': False,
                    'error': 'Both local model and Gemini fallback failed.',
                    'details': disease_result.get('error')
                }), 500
                
        # Add processing time and TTA info
        result['processing_time'] = round(time.time() - start_time, 3)
        result['tta_used'] = use_tta
        
        return jsonify(result)
        
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@api_bp.route('/predict/batch', methods=['POST'])
def predict_batch():
    """Predict diseases from multiple images"""
    start_time = time.time()
    
    # Check if images are provided
    if 'images' not in request.files:
        return jsonify({
            'success': False,
            'error': 'No images provided'
        }), 400
    
    files = request.files.getlist('images')
    
    if len(files) == 0:
        return jsonify({
            'success': False,
            'error': 'No files selected'
        }), 400
    
    # Get TTA option
    use_tta = request.form.get('tta', 'true').lower() == 'true'
    
    results = []
    model = get_model()
    
    for file in files:
        if file and allowed_file(file.filename):
            try:
                image_bytes = file.read()
                result = model.predict(image_bytes, use_tta=use_tta)
                results.append({
                    'filename': secure_filename(file.filename),
                    'result': result
                })
            except Exception as e:
                results.append({
                    'filename': secure_filename(file.filename),
                    'error': str(e)
                })
    
    return jsonify({
        'success': True,
        'results': results,
        'total_processed': len(results),
        'tta_used': use_tta,
        'processing_time': round(time.time() - start_time, 3)
    })

@api_bp.route('/treatment/<disease_name>', methods=['GET'])
def get_treatment(disease_name):
    """Get treatment recommendations for a disease"""
    
    # Enhanced treatment database
    treatments = {
        'Apple_scab': {
            'description': 'A fungal disease (Venturia inaequalis) causing olive-green to black spots on leaves and fruit. Most common in cool, wet weather.',
            'symptoms': [
                'Olive-green to black spots on leaves',
                'Scabby, cracked fruit',
                'Premature leaf drop'
            ],
            'treatment': [
                'Apply fungicides containing myclobutanil or mancozeb',
                'Remove and destroy fallen leaves in autumn',
                'Prune for better air circulation',
                'Plant resistant varieties (Liberty, Freedom)',
                'Apply first spray at green tip stage'
            ],
            'prevention': [
                'Maintain proper spacing between trees (15-20 feet)',
                'Avoid overhead irrigation',
                'Apply preventive fungicides in early spring',
                'Rake and remove fallen leaves',
                'Choose scab-resistant varieties'
            ],
            'severity': 'Medium'
        },
        'Black_rot': {
            'description': 'A fungal disease (Botryosphaeria obtusa) causing fruit rot, leaf spots, and cankers on branches.',
            'symptoms': [
                'Frog-eye spots on leaves',
                'Rotten, shriveled fruit',
                'Cankers on branches'
            ],
            'treatment': [
                'Remove and destroy infected fruit and cankers',
                'Apply fungicides during growing season',
                'Prune infected branches 4-6 inches below canker',
                'Apply captan or mancozeb sprays'
            ],
            'prevention': [
                'Sanitize pruning tools with bleach',
                'Remove mummified fruit from trees and ground',
                'Apply preventive sprays starting at petal fall',
                'Avoid wounds on trees'
            ],
            'severity': 'High'
        },
        'Cedar_apple_rust': {
            'description': 'A fungal disease (Gymnosporangium juniperi-virginianae) requiring two hosts: cedar/juniper and apple.',
            'symptoms': [
                'Yellow-orange spots on leaves',
                'Gelatinous horns on cedar galls',
                'Premature leaf drop'
            ],
            'treatment': [
                'Remove galls from cedar trees in late winter',
                'Apply fungicides to apple trees (myclobutanil)',
                'Plant resistant varieties (Liberty, Redfree)',
                'Remove nearby cedar trees if possible'
            ],
            'prevention': [
                'Separate cedar and apple trees by at least 1 mile',
                'Apply preventive fungicides in spring',
                'Choose resistant apple varieties',
                'Monitor cedar trees for galls'
            ],
            'severity': 'Medium'
        },
        'Early_blight': {
            'description': 'A fungal disease (Alternaria solani) causing dark brown spots with concentric rings, common in tomatoes and potatoes.',
            'symptoms': [
                'Dark brown spots with target-like rings',
                'Yellowing of older leaves',
                'Stem lesions near soil line'
            ],
            'treatment': [
                'Apply copper-based fungicides or chlorothalonil',
                'Remove infected lower leaves',
                'Mulch around plants to prevent soil splash',
                'Apply fungicides every 7-10 days'
            ],
            'prevention': [
                'Rotate crops annually (3-4 year cycle)',
                'Use disease-free seeds and transplants',
                'Maintain proper plant spacing for airflow',
                'Water at base, avoid wetting foliage',
                'Stake tomatoes to improve air circulation'
            ],
            'severity': 'Medium'
        },
        'Late_blight': {
            'description': 'A devastating disease (Phytophthora infestans) causing dark lesions on leaves and stems. Responsible for Irish Potato Famine.',
            'symptoms': [
                'Water-soaked dark lesions on leaves',
                'White fuzzy growth on leaf undersides',
                'Brown rotting of tubers/fruit',
                'Rapid plant collapse'
            ],
            'treatment': [
                'Apply fungicides immediately (chlorothalonil, mancozeb)',
                'Remove and destroy infected plants (do not compost)',
                'Avoid working in wet gardens',
                'Harvest tubers early if plants are infected'
            ],
            'prevention': [
                'Plant resistant varieties (Defender, Elba)',
                'Ensure good drainage',
                'Avoid overhead watering',
                'Monitor weather conditions (disease spreads in cool, wet)',
                'Apply preventive fungicides before symptoms appear',
                'Space plants for good air circulation'
            ],
            'severity': 'High'
        },
        'Leaf_Mold': {
            'description': 'A fungal disease (Passalora fulva) causing yellow spots on leaves and olive-green mold underneath, common in tomatoes.',
            'symptoms': [
                'Yellow spots on upper leaf surface',
                'Olive-green to brown mold on undersides',
                'Leaf curling and browning',
                'Defoliation from bottom up'
            ],
            'treatment': [
                'Improve greenhouse ventilation',
                'Apply fungicides containing chlorothalonil',
                'Remove infected leaves promptly',
                'Reduce humidity levels'
            ],
            'prevention': [
                'Maintain low humidity (below 85%)',
                'Ensure proper spacing between plants',
                'Use resistant varieties (Carolina Gold)',
                'Avoid overhead watering',
                'Provide good air circulation'
            ],
            'severity': 'Medium'
        },
        'Septoria_leaf_spot': {
            'description': 'A fungal disease (Septoria lycopersici) causing small circular spots with dark borders and tiny black fruiting bodies.',
            'symptoms': [
                'Small circular spots with dark borders',
                'Tiny black dots (pycnidia) in center',
                'Yellowing and browning of leaves',
                'Defoliation starting from bottom'
            ],
            'treatment': [
                'Remove infected leaves immediately',
                'Apply fungicides (chlorothalonil, mancozeb)',
                'Avoid overhead watering',
                'Apply every 7-14 days during wet weather'
            ],
            'prevention': [
                'Mulch to prevent soil splash',
                'Rotate crops (3-4 years)',
                'Use disease-free seeds',
                'Space plants for air circulation',
                'Remove crop debris in fall'
            ],
            'severity': 'Medium'
        },
        'Bacterial_spot': {
            'description': 'A bacterial disease (Xanthomonas campestris) causing dark, water-soaked spots on leaves and fruit.',
            'symptoms': [
                'Dark, water-soaked spots on leaves',
                'Yellow halos around spots',
                'Scabby lesions on fruit',
                'Leaf drop in severe cases'
            ],
            'treatment': [
                'Apply copper-based bactericides',
                'Remove infected plant material',
                'Avoid working in wet conditions',
                'Apply every 7-10 days'
            ],
            'prevention': [
                'Use disease-free seeds and transplants',
                'Rotate crops (2-3 years)',
                'Avoid overhead irrigation',
                'Space plants for air circulation',
                'Sanitize tools regularly'
            ],
            'severity': 'High'
        },
        'Powdery_mildew': {
            'description': 'A fungal disease causing white powdery coating on leaves, stems, and flowers. Thrives in humid conditions.',
            'symptoms': [
                'White powdery coating on leaves',
                'Leaf curling and distortion',
                'Stunted growth',
                'Reduced fruit production'
            ],
            'treatment': [
                'Apply sulfur or potassium bicarbonate',
                'Remove severely infected leaves',
                'Improve air circulation',
                'Apply neem oil as organic option'
            ],
            'prevention': [
                'Plant resistant varieties',
                'Avoid overhead watering',
                'Space plants properly',
                'Prune for air circulation',
                'Apply preventive fungicides in humid weather'
            ],
            'severity': 'Medium'
        },
        'healthy': {
            'description': 'The plant appears healthy with no visible disease symptoms.',
            'symptoms': [
                'Normal green leaf color',
                'No spots or lesions',
                'Normal growth pattern',
                'No unusual markings'
            ],
            'treatment': [
                'Continue regular care and maintenance',
                'Monitor for early signs of disease',
                'Maintain proper watering schedule'
            ],
            'prevention': [
                'Maintain proper watering schedule',
                'Ensure adequate nutrition with balanced fertilizer',
                'Practice good garden hygiene',
                'Regular monitoring for early detection',
                'Rotate crops annually',
                'Use mulch to prevent soil-borne diseases'
            ],
            'severity': 'None'
        }
    }
    
    # Find matching treatment
    disease_key = disease_name.replace('_', ' ').title()
    treatment_info = None
    
    for key, info in treatments.items():
        if key.lower() in disease_name.lower():
            treatment_info = info
            break
    
    if treatment_info is None:
        treatment_info = {
            'description': f'Information about {disease_key}.',
            'symptoms': ['Consult agricultural extension for specific symptoms'],
            'treatment': [
                'Consult local agricultural extension',
                'Apply appropriate fungicides or bactericides based on diagnosis',
                'Remove infected plant material'
            ],
            'prevention': [
                'Practice crop rotation',
                'Maintain proper plant hygiene',
                'Monitor plants regularly'
            ],
            'severity': 'Unknown'
        }
    
    return jsonify({
        'disease': disease_key,
        'info': treatment_info
    })
