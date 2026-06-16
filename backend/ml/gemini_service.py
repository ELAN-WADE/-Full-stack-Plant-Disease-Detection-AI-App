"""
Gemini AI Plant Identification and Disease Detection Service
Uses Google Gemini 2.0 Flash model for accurate plant species and disease analysis
API Key: Loaded from environment variable GEMINI_API_KEY
"""

try:
    import google.generativeai as genai
    GEMINI_AVAILABLE = True
except ImportError:
    GEMINI_AVAILABLE = False
    print("[WARN] google-generativeai package not installed. Gemini AI functions will be disabled.")

import os
import time
from typing import Dict, Optional, Tuple
from PIL import Image
from io import BytesIO
import base64
import json
from datetime import datetime

class GeminiPlantIdentifier:
    """Plant identification and disease detection using Google Gemini AI"""
    
    # Model configuration
    MODEL_NAME = "gemini-2.0-flash"
    MAX_RETRIES = 2
    TIMEOUT = 30
    
    def __init__(self, api_key: Optional[str] = None):
        """
        Initialize Gemini service with API key
        
        Args:
            api_key: Optional API key (will use GEMINI_API_KEY env var if not provided)
        """
        self.api_key = api_key or os.getenv('GEMINI_API_KEY')
        self.is_configured = False
        self.model = None
        self.last_error = None
        
        if not GEMINI_AVAILABLE:
            self.last_error = "google-generativeai package not installed"
            return
            
        # Validate and configure API
        if not self.api_key:
            self.last_error = "GEMINI_API_KEY not set"
            print("[ERROR] GEMINI_API_KEY not set - plant identification will use fallback")
            return
        
        # Validate API key format
        if not self._validate_api_key():
            return
        
        # Configure Gemini
        try:
            genai.configure(api_key=self.api_key)
            self.model = genai.GenerativeModel(self.MODEL_NAME)
            self.is_configured = True
            api_key_display = f"{self.api_key[:10]}...{self.api_key[-5:]}"
            print(f"[OK] Gemini API configured successfully")
            print(f"  - Model: {self.MODEL_NAME}")
            print(f"  - API Key: {api_key_display}")
        except Exception as e:
            self.last_error = str(e)
            print(f"[ERROR] Gemini API configuration failed: {e}")
            self.is_configured = False
    
    def _validate_api_key(self) -> bool:
        """Validate API key format"""
        if not isinstance(self.api_key, str):
            self.last_error = "API key must be a string"
            return False
        
        if len(self.api_key) < 20:
            self.last_error = "API key too short"
            return False
        
        if not self.api_key.startswith("AIzaSy"):
            self.last_error = "API key doesn't start with 'AIzaSy'"
            return False
        
        return True
    
    def identify_plant(self, image_bytes: bytes) -> Dict:
        """
        Identify plant species from image using Gemini
        
        Args:
            image_bytes: Raw image file bytes
            
        Returns:
            Dict with {
                'success': bool,
                'source': 'gemini',
                'plant_info': {...},
                'processing_time': float,
                'error': (optional) error message
            }
        """
        if not self.is_configured:
            return self._error_response("Gemini API not configured", "gemini")
        
        try:
            # Convert bytes to PIL Image
            img = Image.open(BytesIO(image_bytes)).convert('RGB')
            
            # Create detailed prompt for plant identification
            prompt = """Analyze this plant image and provide comprehensive information:

REQUIRED FIELDS:
1. Plant Species (common name and scientific name)
2. Plant Family
3. Health Status (healthy/diseased/uncertain)
4. Any visible diseases or issues
5. Confidence level

Return ONLY valid JSON with this exact structure:
{
    "common_name": "string",
    "scientific_name": "string",
    "family": "string",
    "health_status": "healthy|diseased|uncertain",
    "disease_detected": "string or none",
    "disease_confidence": 0.0-1.0,
    "identification_confidence": 0.0-1.0,
    "description": "brief description",
    "care_notes": "care recommendations"
}

If unsure, provide your best guess with lower confidence values."""
            
            # Call Gemini API with retry logic
            start_time = time.time()
            response = None
            last_error = None
            
            for attempt in range(self.MAX_RETRIES + 1):
                try:
                    response = self.model.generate_content([prompt, img])
                    break  # Success — exit retry loop
                except Exception as e:
                    last_error = e
                    error_str = str(e)
                    print(f"[WARN] Gemini attempt {attempt + 1} failed: {error_str}")
                    if "429" in error_str or "Quota" in error_str:
                        print("[ERROR] Gemini API Quota Exceeded. Failing fast.")
                        break
                    if attempt < self.MAX_RETRIES:
                        time.sleep(1.5 ** attempt)  # Exponential backoff: 1s, 1.5s
            
            if response is None:
                raise last_error or Exception("All Gemini retries exhausted")
            
            processing_time = round(time.time() - start_time, 3)
            response_text = response.text
            
            # Extract and parse JSON
            plant_info = self._extract_json(response_text)
            
            if plant_info:
                return {
                    'success': True,
                    'source': 'gemini',
                    'plant_info': plant_info,
                    'processing_time': processing_time
                }
            else:
                # Fallback to raw response
                return {
                    'success': True,
                    'source': 'gemini',
                    'raw_response': response_text,
                    'processing_time': processing_time
                }
            
        except Exception as e:
            error_msg = f"Plant identification failed: {str(e)}"
            print(f"[ERROR] {error_msg}")
            return self._error_response(error_msg, "gemini")
    
    def analyze_disease(self, plant_name: str, image_bytes: bytes) -> Dict:
        """
        Analyze disease for a specific plant using Gemini
        
        Args:
            plant_name: Common name of the plant
            image_bytes: Raw image file bytes
            
        Returns:
            Dict with disease analysis
        """
        if not self.is_configured:
            return self._error_response("Gemini API not configured", "disease_analysis")
        
        try:
            img = Image.open(BytesIO(image_bytes)).convert('RGB')
            
            prompt = f"""This image shows a {plant_name} plant. 
Analyze it for diseases, pests, and health issues:

Return ONLY valid JSON:
{{
    "is_healthy": true/false,
    "disease_name": "disease name or 'none'",
    "severity": "none|mild|moderate|severe",
    "cause": "fungal|bacterial|viral|pest|nutrient|environmental|unknown",
    "symptoms": ["symptom1", "symptom2"],
    "treatment_options": ["treatment1", "treatment2"],
    "prevention_tips": ["tip1", "tip2"],
    "confidence": 0.0-1.0,
    "recommendation": "urgent action required|monitor|routine care"
}}"""
            
            start_time = time.time()
            response = None
            last_error = None
            
            for attempt in range(self.MAX_RETRIES + 1):
                try:
                    response = self.model.generate_content([prompt, img])
                    break
                except Exception as e:
                    last_error = e
                    error_str = str(e)
                    print(f"[WARN] Gemini disease analysis attempt {attempt + 1} failed: {error_str}")
                    if "429" in error_str or "Quota" in error_str:
                        print("[ERROR] Gemini API Quota Exceeded. Failing fast.")
                        break
                    if attempt < self.MAX_RETRIES:
                        time.sleep(1.5 ** attempt)
            
            if response is None:
                raise last_error or Exception("All Gemini retries exhausted")
            
            response_text = response.text
            disease_info = self._extract_json(response_text)
            
            if disease_info:
                return {
                    'success': True,
                    'source': 'gemini',
                    'disease_analysis': disease_info,
                    'processing_time': round(time.time() - start_time, 3)
                }
            else:
                return {
                    'success': True,
                    'source': 'gemini',
                    'raw_response': response_text,
                    'processing_time': round(time.time() - start_time, 3)
                }
            
        except Exception as e:
            error_msg = f"Disease analysis failed: {str(e)}"
            print(f"[ERROR] {error_msg}")
            return self._error_response(error_msg, "disease_analysis")
    
    def identify_plant_from_bytes(self, image_bytes: bytes) -> Dict:
        """
        Alias for identify_plant for API compatibility
        
        Args:
            image_bytes: Raw image file bytes
            
        Returns:
            Plant identification result
        """
        return self.identify_plant(image_bytes)
    
    def hybrid_analysis(self, image_bytes: bytes, tensorflow_result: Optional[Dict] = None) -> Dict:
        """
        Perform hybrid analysis using both Gemini and TensorFlow results
        
        Args:
            image_bytes: Raw image file bytes
            tensorflow_result: Optional TensorFlow model prediction result
            
        Returns:
            Combined analysis from both sources
        """
        # Get Gemini plant identification
        gemini_result = self.identify_plant(image_bytes)
        
        if not gemini_result.get('success'):
            return gemini_result
        
        plant_info = gemini_result.get('plant_info', {})
        plant_name = plant_info.get('common_name', 'Unknown Plant')
        
        # Get disease analysis
        disease_result = self.analyze_disease(plant_name, image_bytes)
        
        # Combine results
        return {
            'success': True,
            'source': 'hybrid',
            'plant_identification': gemini_result,
            'disease_analysis': disease_result,
            'tensorflow_result': tensorflow_result,
            'timestamp': datetime.now().isoformat()
        }
    
    def _extract_json(self, response_text: str) -> Optional[Dict]:
        """Extract and parse JSON from response text, handling markdown code fences"""
        try:
            # Strip markdown code fences (```json ... ``` or ``` ... ```)
            text = response_text.strip()
            if text.startswith('```'):
                lines = text.split('\n')
                # Remove first line (```json or ```) and last line (```)
                text = '\n'.join(lines[1:-1]).strip()
            
            # Find JSON block by braces
            start_idx = text.find('{')
            end_idx = text.rfind('}') + 1
            
            if start_idx >= 0 and end_idx > start_idx:
                json_str = text[start_idx:end_idx]
                return json.loads(json_str)
        except (json.JSONDecodeError, ValueError) as e:
            print(f"[WARN] JSON parsing error: {e}")
        
        return None
    
    def _error_response(self, error_msg: str, source: str) -> Dict:
        """Generate standard error response"""
        return {
            'success': False,
            'error': error_msg,
            'source': source,
            'hint': 'Get free Gemini API key at: https://ai.google.dev/tutorials/setup'
        }
    
    def get_status(self) -> Dict:
        """Get service status"""
        return {
            'configured': self.is_configured,
            'model': self.MODEL_NAME,
            'api_key_set': bool(self.api_key),
            'last_error': self.last_error
        }
