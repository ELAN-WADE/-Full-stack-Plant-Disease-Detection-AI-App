/**
 * Backend Plant Identification Service
 * Directly communicates with PlantGuard AI backend API
 * This is the primary service for plant detection and disease identification
 */

const API_URL = 'http://localhost:5000/api/v1';

export interface PredictionData {
  class: string;
  crop: string;
  disease: string;
  confidence: number;
  index: number;
  species: {
    common_name: string;
    scientific_name: string;
    family: string;
    description: string;
  };
}

export interface BackendPredictionResponse {
  success: boolean;
  predictions: PredictionData[];
  top_prediction: PredictionData;
  processing_time: number;
  tta_used: boolean;
  is_unknown_plant: boolean;
  confidence_level: string;
}

/**
 * Analyze plant image using backend API
 * Uses TensorFlow model with optional Test Time Augmentation
 */
export async function analyzeImageWithBackend(
  imageBlob: Blob,
  useTTA: boolean = true
): Promise<BackendPredictionResponse> {
  try {
    const formData = new FormData();
    formData.append('image', imageBlob, 'plant_image.jpg');
    formData.append('tta', useTTA.toString());

    const response = await fetch(`${API_URL}/predict`, {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      let errorMessage = `API Error: ${response.status} ${response.statusText}`;
      try {
        const errData = await response.json();
        if (errData.error) {
          errorMessage = errData.error;
          if (errData.details) errorMessage += ` (${errData.details})`;
        }
      } catch (e) {
        // ignore JSON parse error
      }
      throw new Error(errorMessage);
    }

    const data = await response.json();
    
    if (!data.success) {
      throw new Error(data.error || 'Prediction failed');
    }

    return data as BackendPredictionResponse;
  } catch (error) {
    console.error('Backend prediction error:', error);
    throw error;
  }
}

/**
 * Get all supported plant classes
 */
export async function getSupportedClasses() {
  try {
    const response = await fetch(`${API_URL}/classes`);
    if (!response.ok) throw new Error('Failed to fetch classes');
    return await response.json();
  } catch (error) {
    console.error('Error fetching classes:', error);
    return {
      total_classes: 0,
      classes: []
    };
  }
}

/**
 * Get model information
 */
export async function getModelInfo() {
  try {
    const response = await fetch(`${API_URL}/model/info`);
    if (!response.ok) throw new Error('Failed to fetch model info');
    return await response.json();
  } catch (error) {
    console.error('Error fetching model info:', error);
    return null;
  }
}

/**
 * Health check API
 */
export async function checkAPIHealth() {
  try {
    const response = await fetch(`${API_URL}/health`);
    if (!response.ok) throw new Error('Health check failed');
    return await response.json();
  } catch (error) {
    console.error('Health check error:', error);
    return { status: 'unhealthy', error: String(error) };
  }
}

/**
 * Extract plant name from class prediction
 * Converts format: "Tomato___Late_blight" to "Tomato"
 */
export function extractPlantName(className: string): string {
  const crop = className.split('___')[0].replace(/_/g, ' ');
  return crop;
}

/**
 * Extract disease name from class prediction
 * Converts format: "Tomato___Late_blight" to "Late blight"
 */
export function extractDiseaseName(className: string): string {
  const parts = className.split('___');
  if (parts.length === 2) {
    return parts[1].replace(/_/g, ' ');
  }
  return 'Unknown';
}

/**
 * Determine if prediction is healthy or diseased
 */
export function isHealthy(diseaseName: string): boolean {
  return diseaseName.toLowerCase().includes('healthy');
}

/**
 * Get confidence level label
 */
export function getConfidenceLevel(confidence: number): 'high' | 'medium' | 'low' | 'very_low' {
  if (confidence >= 0.85) return 'high';
  if (confidence >= 0.60) return 'medium';
  if (confidence >= 0.40) return 'low';
  return 'very_low';
}

/**
 * Format confidence as percentage
 */
export function formatConfidence(confidence: number): string {
  return `${(confidence * 100).toFixed(1)}%`;
}

/**
 * Identify plant using Gemini AI (accurate for any plant globally)
 */
export async function identifyPlantWithGemini(
  imageBlob: Blob
): Promise<BackendPredictionResponse> {
  try {
    const formData = new FormData();
    formData.append('image', imageBlob, 'plant_image.jpg');

    const response = await fetch(`${API_URL}/identify`, {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      throw new Error(`API Error: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    
    if (!data.success) {
      throw new Error(data.error || 'Plant identification failed');
    }

    return data as BackendPredictionResponse;
  } catch (error) {
    console.error('Gemini plant identification error:', error);
    throw error;
  }
}

/**
 * Check if Gemini API is enabled
 */
export async function isGeminiEnabled(): Promise<boolean> {
  try {
    const response = await fetch(`${API_URL}/health`);
    const data = await response.json();
    return data.gemini_enabled === true;
  } catch (error) {
    return false;
  }
}
