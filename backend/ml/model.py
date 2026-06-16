"""
Plant Disease Detection Model with Species Identification
Enhanced with Gemini AI fallback for when TensorFlow is unavailable
"""

import numpy as np
from PIL import Image, ImageEnhance
import json
import os
from typing import Dict, List, Tuple, Union
import random

# TensorFlow import - graceful fallback if not available
TF_AVAILABLE = False
try:
    import tensorflow as tf
    TF_AVAILABLE = True
    print("[OK] TensorFlow loaded")
except ImportError:
    print("[WARN] TensorFlow not available - using fallback predictions")
    TF_AVAILABLE = False

# Model configuration
IMG_SIZE = 224
MODEL_PATH = os.path.join(os.path.dirname(__file__), '..', 'model', 'plant_identifier_model_patched.keras')
CLASS_INDICES_PATH = os.path.join(os.path.dirname(__file__), '..', 'model', 'class_indices.json')
SPECIES_DB_PATH = os.path.join(os.path.dirname(__file__), '..', 'model', 'plant_species_db.json')

class PlantDiseaseModel:
    """Plant Disease Detection with Species Identification"""
    
    # Confidence thresholds
    HIGH_CONFIDENCE = 0.85
    MEDIUM_CONFIDENCE = 0.60
    LOW_CONFIDENCE = 0.40
    UNKNOWN_THRESHOLD = 0.30
    
    def __init__(self):
        self.model = None
        self.class_indices = {}
        self.class_names = []
        self.species_db = {}
        self._load_species_db()
        self._load_class_indices()
        self._load_model()
    
    def _load_species_db(self):
        """Load plant species database"""
        try:
            with open(SPECIES_DB_PATH, 'r') as f:
                self.species_db = json.load(f)
            print(f"Loaded species database with {len(self.species_db)} entries")
        except Exception as e:
            print(f"Error loading species database: {e}")
            self._setup_default_species_db()
    
    def _setup_default_species_db(self):
        """Setup default species database"""
        self.species_db = {
            'Tomato___healthy': {
                'common_name': 'Tomato',
                'scientific_name': 'Solanum lycopersicum',
                'family': 'Solanaceae',
                'description': 'Edible berry of the plant Solanum lycopersicum.'
            },
            'Potato___healthy': {
                'common_name': 'Potato',
                'scientific_name': 'Solanum tuberosum',
                'family': 'Solanaceae',
                'description': 'Starchy tuber of the plant Solanum tuberosum.'
            },
            'Apple___healthy': {
                'common_name': 'Apple',
                'scientific_name': 'Malus domestica',
                'family': 'Rosaceae',
                'description': 'Deciduous tree cultivated for its sweet fruit.'
            }
        }
    
    def _load_class_indices(self):
        """Load class indices from JSON file"""
        try:
            with open(CLASS_INDICES_PATH, 'r') as f:
                indices_dict = json.load(f)
                self.class_indices = {int(k): v for k, v in indices_dict.items()}
                self.class_names = [self.class_indices[i] for i in range(len(self.class_indices))]
            print(f"Loaded {len(self.class_names)} classes")
        except Exception as e:
            print(f"Error loading class indices: {e}")
            self._setup_default_classes()
    
    def _setup_default_classes(self):
        """Setup default class names"""
        self.class_names = [
            'Apple___Apple_scab', 'Apple___Black_rot', 'Apple___Cedar_apple_rust', 'Apple___healthy',
            'Blueberry___healthy', 'Cherry_(including_sour)___Powdery_mildew', 'Cherry_(including_sour)___healthy',
            'Corn_(maize)___Cercospora_leaf_spot Gray_leaf_spot', 'Corn_(maize)___Common_rust_',
            'Corn_(maize)___Northern_Leaf_Blight', 'Corn_(maize)___healthy', 'Grape___Black_rot',
            'Grape___Esca_(Black_Measles)', 'Grape___Leaf_blight_(Isariopsis_Leaf_Spot)', 'Grape___healthy',
            'Orange___Haunglongbing_(Citrus_greening)', 'Peach___Bacterial_spot', 'Peach___healthy',
            'Pepper,_bell___Bacterial_spot', 'Pepper,_bell___healthy', 'Potato___Early_blight',
            'Potato___Late_blight', 'Potato___healthy', 'Raspberry___healthy', 'Soybean___healthy',
            'Squash___Powdery_mildew', 'Strawberry___Leaf_scorch', 'Strawberry___healthy',
            'Tomato___Bacterial_spot', 'Tomato___Early_blight', 'Tomato___Late_blight', 'Tomato___Leaf_Mold',
            'Tomato___Septoria_leaf_spot', 'Tomato___Spider_mites Two-spotted_spider_mite',
            'Tomato___Target_Spot', 'Tomato___Tomato_Yellow_Leaf_Curl_Virus', 'Tomato___Tomato_mosaic_virus',
            'Tomato___healthy'
        ]
    
    def _load_model(self):
        """Load the TensorFlow model"""
        if not TF_AVAILABLE:
            print("[WARN] TensorFlow not available - model disabled (use Gemini API instead)")
            self.model = None
            return
            
        try:
            patched_path = MODEL_PATH
            original_path = os.path.join(os.path.dirname(__file__), '..', 'model', 'plant_identifier_model.keras')
            
            # Auto-patch the model file if the patched version doesn't exist but the original does
            if not os.path.exists(patched_path) and os.path.exists(original_path):
                print(f"[INFO] Auto-patching model to fix Keras 3 compatibility issues...")
                try:
                    import zipfile, json, tempfile, shutil
                    temp_dir = tempfile.mkdtemp()
                    with zipfile.ZipFile(original_path, 'r') as zf:
                        zf.extractall(temp_dir)
                    config_path = os.path.join(temp_dir, 'config.json')
                    with open(config_path, 'r', encoding='utf-8') as f:
                        config_data = json.load(f)
                    def remove_key(d, key_to_remove):
                        if isinstance(d, dict):
                            d.pop(key_to_remove, None)
                            for k, v in list(d.items()):
                                remove_key(v, key_to_remove)
                        elif isinstance(d, list):
                            for item in d:
                                remove_key(item, key_to_remove)
                    remove_key(config_data, 'quantization_config')
                    with open(config_path, 'w', encoding='utf-8') as f:
                        json.dump(config_data, f)
                    with zipfile.ZipFile(patched_path, 'w', zipfile.ZIP_DEFLATED) as zf:
                        for root, dirs, files in os.walk(temp_dir):
                            for file in files:
                                file_path = os.path.join(root, file)
                                arcname = os.path.relpath(file_path, temp_dir)
                                zf.write(file_path, arcname)
                    shutil.rmtree(temp_dir)
                    print(f"[OK] Successfully patched model to {patched_path}")
                except Exception as patch_e:
                    print(f"[ERROR] Failed to auto-patch model: {patch_e}")
                    # Fallback to trying to load original
                    patched_path = original_path

            if os.path.exists(patched_path):
                custom_objects = {}
                if TF_AVAILABLE:
                    try:
                        import keras
                        original_dense = keras.layers.Dense
                        class PatchedDense(original_dense):
                            def __init__(self, *args, **kwargs):
                                kwargs.pop('quantization_config', None)
                                super().__init__(*args, **kwargs)
                        custom_objects['Dense'] = PatchedDense
                    except Exception as patch_e:
                        pass
                        
                self.model = tf.keras.models.load_model(patched_path, custom_objects=custom_objects)
                print(f"[OK] Model loaded successfully from {patched_path}")
            else:
                print(f"[WARN] Model file not found at {patched_path} - using fallback")
                self.model = None
        except Exception as e:
            print(f"[WARN] Error loading TF model: {e} - using fallback predictions")
            self.model = None
    
    def preprocess_image(self, image: Union[str, bytes, Image.Image], augment: bool = False) -> np.ndarray:
        """Preprocess image for model prediction"""
        # Load image
        if isinstance(image, str):
            img = Image.open(image).convert('RGB')
        elif isinstance(image, bytes):
            from io import BytesIO
            img = Image.open(BytesIO(image)).convert('RGB')
        elif isinstance(image, Image.Image):
            img = image.convert('RGB')
        else:
            raise ValueError("Invalid image type")
        
        # Apply enhancements for better prediction
        if augment:
            enhancer = ImageEnhance.Contrast(img)
            img = enhancer.enhance(1.1)
            enhancer = ImageEnhance.Sharpness(img)
            img = enhancer.enhance(1.1)
        
        # Resize and normalize
        img = img.resize((IMG_SIZE, IMG_SIZE))
        img_array = np.array(img) / 255.0
        img_array = np.expand_dims(img_array, axis=0)
        
        return img_array
    
    def predict_with_tta(self, image: Union[str, bytes, Image.Image], num_augmentations: int = 5) -> Dict:
        """Predict with Test Time Augmentation for better accuracy"""
        # If TensorFlow not available, return error
        if self.model is None:
            return {'success': False, 'error': 'TensorFlow model not loaded', 'is_demo_mode': False}
        
        try:
            # Load base image
            if isinstance(image, str):
                base_img = Image.open(image).convert('RGB')
            elif isinstance(image, bytes):
                from io import BytesIO
                base_img = Image.open(BytesIO(image)).convert('RGB')
            else:
                base_img = image.convert('RGB')
            
            all_predictions = []
            
            # Original image prediction
            img_array = self.preprocess_image(base_img, augment=False)
            pred = self.model.predict(img_array, verbose=0)
            all_predictions.append(pred[0])
            
            # Augmented predictions
            for i in range(num_augmentations - 1):
                aug_img = self._augment_image(base_img, i)
                img_array = self.preprocess_image(aug_img, augment=False)
                pred = self.model.predict(img_array, verbose=0)
                all_predictions.append(pred[0])
            
            # Average predictions
            avg_prediction = np.mean(all_predictions, axis=0)
            
            # Get top predictions
            return self._format_prediction(avg_prediction)
            
        except Exception as e:
            print(f"TTA prediction error: {e}")
            return {'success': False, 'error': f'TTA prediction error: {e}', 'is_demo_mode': False}
    
    def _augment_image(self, img: Image.Image, aug_type: int) -> Image.Image:
        """Apply different augmentations to image"""
        img = img.copy()
        
        if aug_type == 0:
            img = img.transpose(Image.FLIP_LEFT_RIGHT)
        elif aug_type == 1:
            img = img.rotate(5, fillcolor=(128, 128, 128))
        elif aug_type == 2:
            img = img.rotate(-5, fillcolor=(128, 128, 128))
        elif aug_type == 3:
            enhancer = ImageEnhance.Brightness(img)
            img = enhancer.enhance(1.1)
        elif aug_type == 4:
            enhancer = ImageEnhance.Contrast(img)
            img = enhancer.enhance(1.1)
        
        return img
    
    def predict_single(self, image: Union[str, bytes, Image.Image]) -> Dict:
        """Single prediction without TTA"""
        if self.model is None:
            return {'success': False, 'error': 'TensorFlow model not loaded', 'is_demo_mode': False}
        
        try:
            processed_image = self.preprocess_image(image, augment=True)
            predictions = self.model.predict(processed_image, verbose=0)
            return self._format_prediction(predictions[0])
            
        except Exception as e:
            print(f"Single prediction error: {e}")
            return {'success': False, 'error': f'Single prediction error: {e}', 'is_demo_mode': False}
    
    def predict(self, image: Union[str, bytes, Image.Image], use_tta: bool = True) -> Dict:
        """Main prediction method"""
        if use_tta:
            return self.predict_with_tta(image)
        else:
            return self.predict_single(image)
    
    def _format_prediction(self, predictions: np.ndarray) -> Dict:
        """Format prediction results with species info"""
        # Get top 5 predictions
        top_indices = np.argsort(predictions)[-5:][::-1]
        
        results = []
        for idx in top_indices:
            class_name = self.class_names[idx]
            confidence = float(predictions[idx])
            crop, disease = self._parse_class_name(class_name)
            
            # Get species info
            species_info = self.species_db.get(class_name, {
                'common_name': crop,
                'scientific_name': 'Unknown',
                'family': 'Unknown',
                'description': f'{crop} plant'
            })
            
            results.append({
                'class': class_name,
                'crop': crop,
                'disease': disease,
                'confidence': confidence,
                'index': int(idx),
                'species': species_info
            })
        
        # Determine if plant is unknown
        top_confidence = results[0]['confidence']
        is_unknown = top_confidence < self.UNKNOWN_THRESHOLD
        
        return {
            'success': True,
            'predictions': results,
            'top_prediction': results[0],
            'is_unknown_plant': is_unknown,
            'confidence_level': self._get_confidence_level(top_confidence)
        }
    
    def _get_confidence_level(self, confidence: float) -> str:
        """Get confidence level description"""
        if confidence >= self.HIGH_CONFIDENCE:
            return 'high'
        elif confidence >= self.MEDIUM_CONFIDENCE:
            return 'medium'
        elif confidence >= self.LOW_CONFIDENCE:
            return 'low'
        else:
            return 'very_low'
    

    
    def _parse_class_name(self, class_name: str) -> Tuple[str, str]:
        """Parse class name into crop and disease"""
        parts = class_name.split('___')
        if len(parts) == 2:
            crop = parts[0].replace('_', ' ')
            disease = parts[1].replace('_', ' ')
            return crop, disease
        return class_name, 'Unknown'
    
    def get_model_info(self) -> Dict:
        """Get model information"""
        return {
            'loaded': self.model is not None,
            'num_classes': len(self.class_names),
            'input_size': IMG_SIZE,
            'classes': self.class_names,
            'tta_enabled': True,
            'species_db_size': len(self.species_db)
        }

# Singleton instance
_model_instance = None

def get_model():
    """Get or create model instance"""
    global _model_instance
    if _model_instance is None:
        _model_instance = PlantDiseaseModel()
    return _model_instance
