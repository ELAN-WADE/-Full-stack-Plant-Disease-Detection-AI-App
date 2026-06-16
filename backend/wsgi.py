"""
WSGI entry point for PlantGuard AI
"""

from app import create_app

# Create app
app = create_app()

# Initialize model on startup
print("Initializing PlantGuard AI Model...")
try:
    from ml.model import get_model
    model = get_model()
    print(f"Model loaded successfully with {len(model.class_names)} classes")
except Exception as e:
    print(f"Warning: Model initialization error: {e}")

if __name__ == "__main__":
    app.run(host='0.0.0.0', port=5000)

# i have no idea why this file is called wsgi.py but it is what it is
