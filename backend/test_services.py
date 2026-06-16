import os
from dotenv import load_dotenv

load_dotenv()

from ml.gemini_service import GeminiPlantIdentifier
from ml.model import get_model

print('Starting service check...')
print()

# Check Gemini
gemini = GeminiPlantIdentifier()
status = gemini.get_status()
print('Gemini Status:')
print(f'  - Configured: {status["configured"]}')
print(f'  - Model: {status["model"]}')
print(f'  - API Key Set: {status["api_key_set"]}')
print()

# Check TensorFlow Model
print('TensorFlow Model:')
model = get_model()
print(f'  - Model Loaded: {model.model is not None}')
print(f'  - Classes: {len(model.class_names)}')
print(f'  - Input Size: {model.get_model_info()["input_size"]}')
print()

print('[OK] All services initialized successfully!')
