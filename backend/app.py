"""
PlantGuard AI - Flask Application
Plant Disease Detection API
"""

from flask import Flask, jsonify
from flask_cors import CORS
import os
import tempfile
from dotenv import load_dotenv

# Load environment variables from .env file
load_dotenv()

# Create Flask app
def create_app():
    app = Flask(__name__)
    
    # Enable CORS for all routes
    CORS(app, resources={
        r"/api/*": {
            "origins": "*",
            "methods": ["GET", "POST", "OPTIONS"],
            "allow_headers": ["Content-Type", "Authorization"]
        }
    })
    
    # Configuration
    app.config['MAX_CONTENT_LENGTH'] = 16 * 1024 * 1024  # 16MB max file size
    # Use cross-platform temp directory (works on Windows and Linux)
    upload_dir = os.path.join(tempfile.gettempdir(), 'plantguard_uploads')
    app.config['UPLOAD_FOLDER'] = upload_dir
    
    # Create upload folder
    os.makedirs(app.config['UPLOAD_FOLDER'], exist_ok=True)
    
    # Register blueprints
    from api.routes import api_bp
    app.register_blueprint(api_bp, url_prefix='/api/v1')
    
    # Error handlers
    @app.errorhandler(404)
    def not_found(error):
        return jsonify({'error': 'Not found'}), 404
    
    @app.errorhandler(500)
    def internal_error(error):
        return jsonify({'error': 'Internal server error'}), 500
    
    @app.route('/')
    def index():
        return jsonify({
            'service': 'PlantGuard AI API',
            'version': '1.0.0',
            'endpoints': {
                'health': '/api/v1/health',
                'predict': '/api/v1/predict (POST)',
                'classes': '/api/v1/classes',
                'model_info': '/api/v1/model/info'
            }
        })
    
    return app

# Create app instance
app = create_app()

if __name__ == '__main__':
    # Initialize model on startup
    print("Initializing PlantGuard AI...")
    from ml.model import get_model
    model = get_model()
    print(f"Model ready: {len(model.class_names)} classes available")
    
    # Run app
    app.run(host='0.0.0.0', port=5000, debug=True)
