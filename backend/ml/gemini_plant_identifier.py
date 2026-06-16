"""
Google Gemini API Integration for Plant Identification
Provides accurate plant species and common name identification
"""

import os
import base64
from io import BytesIO
from typing import Dict, Optional, Tuple
import json

try:
    import google.generativeai as genai
    GEMINI_AVAILABLE = True
except ImportError:
    GEMINI_AVAILABLE = False
    print("Warning: google-generativeai not installed. Install with: pip install google-generativeai")


class GeminiPlantIdentifier:
    """Plant identification using Google Gemini Vision API"""
    
    def __init__(self, api_key: Optional[str] = None):
        """Initialize Gemini client with API key"""
        self.api_key = api_key or os.getenv('GEMINI_API_KEY')
        self.model_name = "gemini-2.0-flash"
        self.is_configured = False
        
        if self.api_key and GEMINI_AVAILABLE:
            try:
                genai.configure(api_key=self.api_key)
                self.model = genai.GenerativeModel(self.model_name)
                self.is_configured = True
                print(f"✓ Gemini API configured successfully")
            except Exception as e:
                print(f"✗ Gemini API configuration error: {e}")
        elif not self.api_key:
            print("⚠ GEMINI_API_KEY not set. Set it via environment variable or pass as parameter.")
        elif not GEMINI_AVAILABLE:
            print("⚠ google-generativeai library not installed")
    
    def identify_plant_from_bytes(self, image_bytes: bytes) -> Dict:
        """
        Identify plant species from image bytes using Gemini
        
        Args:
            image_bytes: Raw image data
            
        Returns:
            Dict with plant identification results
        """
        if not self.is_configured:
            return self._get_error_response("Gemini API not configured")
        
        try:
            # Encode image to base64
            base64_image = base64.standard_b64encode(image_bytes).decode('utf-8')
            
            # Prepare prompt for plant identification
            prompt = """Analyze this plant image and provide:
1. Plant Species (common name)
2. Scientific name
3. Plant family
4. Confidence level (high/medium/low/very_low)
5. Brief description

Format response as JSON:
{
    "common_name": "...",
    "scientific_name": "...",
    "family": "...",
    "confidence": "...",
    "description": "...",
    "is_plant": true/false
}

Only return valid JSON, no additional text."""
            
            # Call Gemini API with vision
            response = self.model.generate_content([
                {
                    "mime_type": "image/jpeg",
                    "data": base64_image
                },
                prompt
            ])
            
            # Parse response
            response_text = response.text.strip()
            
            # Extract JSON if wrapped in markdown code blocks
            if "```json" in response_text:
                response_text = response_text.split("```json")[1].split("```")[0].strip()
            elif "```" in response_text:
                response_text = response_text.split("```")[1].split("```")[0].strip()
            
            result = json.loads(response_text)
            
            return {
                "success": True,
                "source": "gemini",
                "plant_identification": {
                    "common_name": result.get("common_name", "Unknown"),
                    "scientific_name": result.get("scientific_name", "Unknown"),
                    "family": result.get("family", "Unknown"),
                    "confidence": result.get("confidence", "low"),
                    "description": result.get("description", ""),
                    "is_plant": result.get("is_plant", True)
                }
            }
            
        except json.JSONDecodeError as e:
            return self._get_error_response(f"Failed to parse Gemini response: {e}")
        except Exception as e:
            return self._get_error_response(f"Gemini API error: {str(e)}")
    
    def identify_plant(self, image_path: str) -> Dict:
        """
        Identify plant from file path
        
        Args:
            image_path: Path to image file
            
        Returns:
            Dict with plant identification results
        """
        try:
            with open(image_path, 'rb') as f:
                image_bytes = f.read()
            return self.identify_plant_from_bytes(image_bytes)
        except Exception as e:
            return self._get_error_response(f"Error reading image: {str(e)}")
    
    def _get_error_response(self, error_msg: str) -> Dict:
        """Return standardized error response"""
        return {
            "success": False,
            "source": "gemini",
            "error": error_msg,
            "plant_identification": None
        }
    
    @staticmethod
    def confidence_string_to_level(confidence_str: str) -> float:
        """Convert confidence string to numeric value"""
        mapping = {
            "very_high": 0.95,
            "high": 0.85,
            "medium": 0.60,
            "low": 0.40,
            "very_low": 0.20
        }
        return mapping.get(confidence_str.lower(), 0.5)
