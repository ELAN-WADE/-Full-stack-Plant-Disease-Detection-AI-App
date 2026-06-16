import { useState, useRef, useCallback } from 'react';
import { 
  Upload, 
  Leaf, 
  Scan, 
  Info, 
  X, 
  CheckCircle2, 
  AlertCircle, 
  Droplets,
  Sprout,
  Shield,
  Microscope,
  ArrowRight,
  Camera,
  Image as ImageIcon,
  Loader2,
  Thermometer,
  Wind,
  Sun,
  Brain,
  Zap,
  Target,
  AlertTriangle,
  Sparkles
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { 
  analyzeImageWithBackend,
  identifyPlantWithGemini,
  extractPlantName, 
  extractDiseaseName,
  getConfidenceLevel,
  formatConfidence
} from '@/services/backendPlantService';
import { getPlantInfo } from '@/services/agricultureDatabase';
import { PlantIdentificationCard } from '@/components/PlantIdentificationCard';

// Types
interface PredictionData {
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

interface BackendPredictionResponse {
  success: boolean;
  predictions: PredictionData[];
  top_prediction: PredictionData;
  processing_time: number;
  tta_used: boolean;
  is_unknown_plant: boolean;
  confidence_level: string;
}

interface SpeciesInfo {
  common_name: string;
  scientific_name: string;
  family: string;
  description: string;
}

interface PlantInfo {
  commonName: string;
  scientificName: string;
  family: string;
  confidence: number;
  climate: string[];
  soilType: string[];
  waterNeeds: string;
  sunlight: string;
  growingSeasons: string[];
  temperature: { min: number; max: number };
  daysToMaturity: number | null;
  spacing: string;
  fertilizer: string;
  pests: string[];
  diseases: string[];
  harvestMonths: string[];
  uses: string[];
}

interface Prediction {
  class: string;
  crop: string;
  disease: string;
  confidence: number;
  index: number;
  species: SpeciesInfo;
}

interface PredictionResult {
  success: boolean;
  predictions: Prediction[];
  top_prediction: Prediction;
  processing_time?: number;
  tta_used?: boolean;
  is_unknown_plant?: boolean;
  confidence_level?: string;
  plant_info?: PlantInfo;
  is_demo_mode?: boolean;
  note?: string;
}

// Treatment Database
const treatmentDB: Record<string, { description: string; symptoms: string[]; treatment: string[]; prevention: string[]; severity: string }> = {
  'healthy': {
    description: 'Your plant appears healthy with no visible disease symptoms. Continue good care practices.',
    symptoms: ['Normal green leaf color', 'No spots or lesions', 'Normal growth pattern'],
    treatment: ['Continue regular care and maintenance', 'Monitor for early signs of disease'],
    prevention: ['Maintain proper watering schedule', 'Ensure adequate nutrition', 'Practice good garden hygiene', 'Regular monitoring'],
    severity: 'None'
  },
  'Late_blight': {
    description: 'A devastating disease (Phytophthora infestans) causing dark lesions on leaves and stems.',
    symptoms: ['Water-soaked dark lesions', 'White fuzzy growth on undersides', 'Rapid plant collapse'],
    treatment: ['Apply fungicides immediately', 'Remove and destroy infected plants', 'Avoid working in wet gardens'],
    prevention: ['Plant resistant varieties', 'Ensure good drainage', 'Avoid overhead watering', 'Monitor weather'],
    severity: 'High'
  },
  'Early_blight': {
    description: 'A fungal disease (Alternaria solani) causing dark brown spots with concentric rings.',
    symptoms: ['Dark brown spots with target rings', 'Yellowing of older leaves', 'Stem lesions'],
    treatment: ['Apply copper-based fungicides', 'Remove infected lower leaves', 'Mulch around plants'],
    prevention: ['Rotate crops annually', 'Use disease-free seeds', 'Maintain proper spacing'],
    severity: 'Medium'
  },
  'Leaf_Mold': {
    description: 'A fungal disease causing yellow spots on leaves and olive-green mold underneath.',
    symptoms: ['Yellow spots on upper surface', 'Olive-green mold on undersides', 'Leaf curling'],
    treatment: ['Improve ventilation', 'Apply fungicides', 'Remove infected leaves'],
    prevention: ['Maintain low humidity', 'Ensure proper spacing', 'Use resistant varieties'],
    severity: 'Medium'
  },
  'Septoria_leaf_spot': {
    description: 'A fungal disease causing small circular spots with dark borders.',
    symptoms: ['Small circular spots', 'Tiny black dots in center', 'Yellowing leaves'],
    treatment: ['Remove infected leaves', 'Apply fungicides', 'Avoid overhead watering'],
    prevention: ['Mulch to prevent soil splash', 'Rotate crops', 'Use disease-free seeds'],
    severity: 'Medium'
  },
  'Bacterial_spot': {
    description: 'A bacterial disease causing dark, water-soaked spots on leaves and fruit.',
    symptoms: ['Dark water-soaked spots', 'Yellow halos around spots', 'Scabby lesions'],
    treatment: ['Apply copper-based bactericides', 'Remove infected material', 'Avoid wet conditions'],
    prevention: ['Use disease-free seeds', 'Rotate crops', 'Avoid overhead irrigation'],
    severity: 'High'
  },
  'Powdery_mildew': {
    description: 'A fungal disease causing white powdery coating on leaves.',
    symptoms: ['White powdery coating', 'Leaf curling', 'Stunted growth'],
    treatment: ['Apply sulfur or potassium bicarbonate', 'Remove infected leaves', 'Improve air circulation'],
    prevention: ['Plant resistant varieties', 'Avoid overhead watering', 'Space plants properly'],
    severity: 'Medium'
  },
  'Apple_scab': {
    description: 'A fungal disease causing olive-green to black spots on leaves and fruit.',
    symptoms: ['Olive-green to black spots', 'Scabby cracked fruit', 'Premature leaf drop'],
    treatment: ['Apply fungicides (myclobutanil)', 'Remove fallen leaves', 'Prune for air circulation'],
    prevention: ['Maintain spacing', 'Avoid overhead irrigation', 'Apply preventive sprays'],
    severity: 'Medium'
  },
  'Black_rot': {
    description: 'A fungal disease causing fruit rot and leaf spots.',
    symptoms: ['Frog-eye spots on leaves', 'Rotten shriveled fruit', 'Branch cankers'],
    treatment: ['Remove infected fruit', 'Apply fungicides', 'Prune infected branches'],
    prevention: ['Sanitize tools', 'Remove mummified fruit', 'Apply preventive sprays'],
    severity: 'High'
  },
  'Cedar_apple_rust': {
    description: 'A fungal disease requiring two hosts: cedar and apple.',
    symptoms: ['Yellow-orange spots', 'Gelatinous horns on galls', 'Premature leaf drop'],
    treatment: ['Remove cedar galls', 'Apply fungicides', 'Plant resistant varieties'],
    prevention: ['Separate hosts by 1 mile', 'Apply preventive sprays', 'Monitor for galls'],
    severity: 'Medium'
  }
};

const getTreatmentInfo = (diseaseName: string) => {
  for (const key in treatmentDB) {
    if (diseaseName.toLowerCase().includes(key.toLowerCase())) {
      return treatmentDB[key];
    }
  }
  return {
    description: `Information about ${diseaseName}.`,
    symptoms: ['Consult agricultural extension for specific symptoms'],
    treatment: ['Consult local agricultural extension', 'Apply appropriate treatments', 'Remove infected material'],
    prevention: ['Practice crop rotation', 'Maintain plant hygiene', 'Monitor plants regularly'],
    severity: 'Unknown'
  };
};

const getConfidenceColor = (confidence: number): string => {
  if (confidence >= 0.85) return 'text-emerald-500';
  if (confidence >= 0.60) return 'text-cyan-500';
  if (confidence >= 0.40) return 'text-amber-500';
  return 'text-rose-500';
};

const getSeverityBadge = (confidence: number, severity?: string) => {
  if (severity === 'High') return { label: 'High Risk', className: 'bg-rose-500/20 text-rose-700 dark:text-rose-300 border-rose-500/30' };
  if (severity === 'Medium') return { label: 'Medium Risk', className: 'bg-amber-500/20 text-amber-700 dark:text-amber-300 border-amber-500/30' };
  if (confidence >= 0.85) return { label: 'Excellent Match', className: 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border-emerald-500/30' };
  if (confidence >= 0.60) return { label: 'Good Match', className: 'bg-cyan-500/20 text-cyan-700 dark:text-cyan-300 border-cyan-500/30' };
  if (confidence >= 0.40) return { label: 'Fair Match', className: 'bg-amber-500/20 text-amber-700 dark:text-amber-300 border-amber-500/30' };
  return { label: 'Low Confidence', className: 'bg-rose-500/20 text-rose-700 dark:text-rose-300 border-rose-500/30' };
};

// Confidence Ring Component
const ConfidenceRing = ({ confidence, size = 140 }: { confidence: number; size?: number }) => {
  const strokeWidth = 10;
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const offset = circumference - confidence * circumference;
  const color = confidence >= 0.85 ? '#22c55e' : confidence >= 0.60 ? '#06b6d4' : confidence >= 0.40 ? '#f59e0b' : '#f43f5e';

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg className="transform -rotate-90" width={size} height={size}>
        <circle cx={size / 2} cy={size / 2} r={radius} stroke="currentColor" strokeWidth={strokeWidth} fill="transparent" className="text-gray-200 dark:text-gray-700" />
        <circle cx={size / 2} cy={size / 2} r={radius} stroke={color} strokeWidth={strokeWidth} fill="transparent" strokeDasharray={circumference} strokeDashoffset={offset} strokeLinecap="round" className="transition-all duration-1000 ease-out" />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className={cn("text-3xl font-bold", getConfidenceColor(confidence))}>{Math.round(confidence * 100)}%</span>
        <span className="text-xs text-muted-foreground">Confidence</span>
      </div>
    </div>
  );
};

// Main App Component
function App() {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<PredictionResult | null>(null);
  const [useTTA, setUseTTA] = useState(true);
  const [aiSource, setAiSource] = useState<'gemini' | 'tensorflow' | null>(null);
  const [analyzeStep, setAnalyzeStep] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = useCallback((e: React.DragEvent) => { e.preventDefault(); setIsDragging(true); }, []);
  const handleDragLeave = useCallback((e: React.DragEvent) => { e.preventDefault(); setIsDragging(false); }, []);
  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const files = e.dataTransfer.files;
    if (files.length > 0) handleFile(files[0]);
  }, []);

  const handleFile = (file: File) => {
    if (!file.type.startsWith('image/')) { toast.error('Please upload an image file'); return; }
    const reader = new FileReader();
    reader.onload = (e) => { setSelectedImage(e.target?.result as string); setResult(null); };
    reader.readAsDataURL(file);
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) handleFile(files[0]);
  };

  const analyzeImage = async () => {
    if (!selectedImage) return;
    setIsAnalyzing(true);
    setAiSource(null);
    
    try {
      // Convert base64 image to blob
      setAnalyzeStep('Loading image...');
      const response = await fetch(selectedImage);
      const blob = await response.blob();

      // Step 1: Try Gemini API first for accurate plant identification
      let geminiSuccess = false;
      let geminiPlantInfo: any = null;
      
      try {
        setAnalyzeStep('🔮 Asking Gemini AI to identify plant...');
        const geminiResult = await identifyPlantWithGemini(blob);
        if (geminiResult && (geminiResult as any).success) {
          geminiPlantInfo = (geminiResult as any).plant_info;
          geminiSuccess = true;
          setAiSource('gemini');
          console.log('✓ Plant identified via Gemini AI:', geminiPlantInfo?.common_name);
        }
      } catch (geminiError) {
        console.log('Gemini not available, falling back to TensorFlow:', geminiError);
      }

      // Step 2: Always run TensorFlow model for disease detection
      setAnalyzeStep('🧠 Running disease detection model...');
      let backendResult: any = await analyzeImageWithBackend(blob, useTTA);

      // Step 3: If Gemini succeeded, overlay its species info on the TF result
      if (geminiSuccess && geminiPlantInfo && backendResult?.top_prediction) {
        setAiSource('gemini');
        backendResult.top_prediction.species = {
          common_name: geminiPlantInfo.common_name || backendResult.top_prediction.species?.common_name,
          scientific_name: geminiPlantInfo.scientific_name || backendResult.top_prediction.species?.scientific_name,
          family: geminiPlantInfo.family || backendResult.top_prediction.species?.family,
          description: geminiPlantInfo.description || backendResult.top_prediction.species?.description
        };
        if (geminiPlantInfo.identification_confidence) {
          backendResult.top_prediction.confidence = Math.max(
            backendResult.top_prediction.confidence,
            geminiPlantInfo.identification_confidence
          );
        }
      } else if (!geminiSuccess) {
        setAiSource('tensorflow');
      }
      
      // Extract plant name from top prediction
      const topPred = backendResult.top_prediction || {
        crop: 'Unknown',
        disease: 'Unknown',
        confidence: 0,
        species: { common_name: 'Unknown', scientific_name: 'Unknown', family: 'Unknown' }
      };
      
      const plantName = extractPlantName(topPred.crop);
      
      // Get agriculture information for this plant
      const agriInfo = getPlantInfo(plantName) || {
        commonName: plantName,
        scientificName: topPred.species?.scientific_name || 'Unknown',
        family: topPred.species?.family || 'Unknown',
        climate: [],
        soilType: [],
        waterNeeds: 'Variable',
        sunlight: 'Variable',
        growingSeasons: [],
        temperature: { min: 0, max: 40 },
        daysToMaturity: null,
        spacing: 'Variable',
        fertilizer: 'Balanced',
        pests: [],
        diseases: [],
        harvestMonths: [],
        uses: []
      };

      // Format final result
      const finalResult: PredictionResult = {
        success: backendResult.success,
        predictions: backendResult.predictions,
        top_prediction: backendResult.top_prediction,
        processing_time: backendResult.processing_time,
        tta_used: backendResult.tta_used,
        is_unknown_plant: backendResult.is_unknown_plant,
        confidence_level: backendResult.confidence_level,
        plant_info: {
          commonName: agriInfo.commonName,
          scientificName: agriInfo.scientificName,
          family: agriInfo.family,
          confidence: topPred.confidence,
          climate: agriInfo.climate,
          soilType: agriInfo.soilType,
          waterNeeds: agriInfo.waterNeeds,
          sunlight: agriInfo.sunlight,
          growingSeasons: agriInfo.growingSeasons,
          temperature: agriInfo.temperature,
          daysToMaturity: agriInfo.daysToMaturity,
          spacing: agriInfo.spacing,
          fertilizer: agriInfo.fertilizer,
          pests: agriInfo.pests,
          diseases: agriInfo.diseases,
          harvestMonths: agriInfo.harvestMonths,
          uses: agriInfo.uses
        }
      };

      setResult(finalResult);
      
      // Show success message
      const diseaseName = extractDiseaseName(topPred.class);
      const isHealthy = diseaseName.toLowerCase().includes('healthy');
      toast.success(
        `✓ Analysis complete! ${plantName} ${isHealthy ? '(Healthy)' : `(${diseaseName})`} - ${formatConfidence(topPred.confidence)}`
      );
    } catch (error) {
      console.error('Analysis error:', error);
      toast.error(`Analysis failed: ${String(error).substring(0, 100)}`);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const clearImage = () => { setSelectedImage(null); setResult(null); if (fileInputRef.current) fileInputRef.current.value = ''; };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-cyan-50 to-violet-50 dark:from-gray-950 dark:via-emerald-950/20 dark:to-violet-950/20">
      {/* Header */}
      <header className="sticky top-0 z-50 glass border-b border-white/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-r from-emerald-500 to-cyan-500 rounded-xl blur-lg opacity-50 animate-pulse" />
                <div className="relative bg-gradient-to-br from-emerald-500 to-cyan-500 p-2.5 rounded-xl">
                  <Leaf className="w-6 h-6 text-white" />
                </div>
              </div>
              <div>
                <h1 className="text-xl font-bold text-gradient">PlantGuard AI</h1>
                <p className="text-xs text-muted-foreground">Species & Disease Identification</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Badge variant="outline" className="bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/30">
                <Brain className="w-3 h-3 mr-1" />TTA Enabled
              </Badge>
              <Badge variant="outline" className="bg-violet-500/10 text-violet-700 dark:text-violet-300 border-violet-500/30">
                <Target className="w-3 h-3 mr-1" />38 Classes
              </Badge>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Hero Section */}
        <div className="text-center mb-12 animate-fade-in">
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            <span className="text-gradient">AI-Powered</span><br />
            <span className="text-foreground">Plant Species & Disease Detection</span>
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Upload a photo of your plant and our AI will identify the <span className="text-emerald-600 font-semibold">species name</span> and detect any diseases with high accuracy.
          </p>
        </div>

        {/* Upload Section */}
        <div className="grid lg:grid-cols-2 gap-8 mb-12">
          {/* Upload Zone */}
          <Card className="poly-card overflow-hidden">
            <CardHeader className="bg-gradient-to-r from-emerald-500/10 to-cyan-500/10">
              <CardTitle className="flex items-center gap-2"><Upload className="w-5 h-5 text-emerald-500" />Upload Image</CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              {/* TTA Toggle */}
              <div className="flex items-center justify-between mb-4 p-3 bg-muted/50 rounded-lg">
                <div className="flex items-center gap-2">
                  <Brain className="w-4 h-4 text-violet-500" />
                  <div>
                    <Label htmlFor="tta-toggle" className="font-medium cursor-pointer">Test Time Augmentation</Label>
                    <p className="text-xs text-muted-foreground">Improves accuracy by 5-10%</p>
                  </div>
                </div>
                <Switch id="tta-toggle" checked={useTTA} onCheckedChange={setUseTTA} />
              </div>

              {!selectedImage ? (
                <div onDragOver={handleDragOver} onDragLeave={handleDragLeave} onDrop={handleDrop} onClick={() => fileInputRef.current?.click()}
                  className={cn("upload-zone h-72 flex flex-col items-center justify-center cursor-pointer", isDragging && "dragging")}>
                  <input ref={fileInputRef} type="file" accept="image/*" onChange={handleFileInput} className="hidden" />
                  <div className="relative mb-4">
                    <div className="absolute inset-0 bg-gradient-to-r from-emerald-400 to-cyan-400 rounded-full blur-xl opacity-30 animate-pulse" />
                    <div className="relative p-4 bg-gradient-to-br from-emerald-100 to-cyan-100 dark:from-emerald-900/50 dark:to-cyan-900/50 rounded-full">
                      <Camera className="w-10 h-10 text-emerald-600 dark:text-emerald-400" />
                    </div>
                  </div>
                  <p className="text-lg font-medium mb-2">Drop your image here</p>
                  <p className="text-sm text-muted-foreground mb-4">or click to browse</p>
                  <div className="flex gap-2">
                    <Badge variant="outline" className="text-xs"><ImageIcon className="w-3 h-3 mr-1" />JPG</Badge>
                    <Badge variant="outline" className="text-xs"><ImageIcon className="w-3 h-3 mr-1" />PNG</Badge>
                  </div>
                </div>
              ) : (
                <div className="relative">
                  <img src={selectedImage} alt="Selected plant" className="w-full h-72 object-cover rounded-2xl" />
                  <button onClick={clearImage} className="absolute top-3 right-3 p-2 bg-black/50 hover:bg-black/70 text-white rounded-full transition-colors"><X className="w-4 h-4" /></button>
                  {!isAnalyzing && !result && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/30 rounded-2xl">
                      <Button onClick={analyzeImage} size="lg" className="bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-600 hover:to-cyan-600 text-white shadow-glow">
                        <Scan className="w-5 h-5 mr-2" />{useTTA ? 'Analyze with TTA' : 'Analyze'}
                      </Button>
                    </div>
                  )}
                  {isAnalyzing && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/50 rounded-2xl">
                      <div className="relative mb-4">
                        <div className="absolute inset-0 bg-emerald-500 rounded-full blur-xl opacity-50 animate-pulse" />
                        <Loader2 className="relative w-12 h-12 text-white animate-spin" />
                      </div>
                      <p className="text-white font-medium text-sm px-4 text-center">
                        {analyzeStep || (useTTA ? 'Analyzing with TTA...' : 'Analyzing...')}
                      </p>
                      <Progress className="w-48 mt-4" value={45} />
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Results Panel */}
          <Card className="poly-card overflow-hidden">
            <CardHeader className="bg-gradient-to-r from-violet-500/10 to-rose-500/10">
              <CardTitle className="flex items-center gap-2"><Microscope className="w-5 h-5 text-violet-500" />Analysis Results</CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              {!result ? (
                <div className="h-80 flex flex-col items-center justify-center text-center">
                  <div className="relative mb-4">
                    <div className="absolute inset-0 bg-gradient-to-r from-violet-400 to-rose-400 rounded-full blur-xl opacity-20" />
                    <div className="relative p-4 bg-gradient-to-br from-violet-100 to-rose-100 dark:from-violet-900/30 dark:to-rose-900/30 rounded-full">
                      <Sprout className="w-10 h-10 text-violet-600 dark:text-violet-400" />
                    </div>
                  </div>
                  <p className="text-lg font-medium text-muted-foreground">Upload an image to see results</p>
                  <p className="text-sm text-muted-foreground mt-2">Our AI will identify species and diagnose diseases</p>
                </div>
              ) : (
                <div className="space-y-6 animate-slide-up">
                  {/* Demo Mode Warning */}
                  {result.is_demo_mode && (
                    <Alert className="bg-amber-50 dark:bg-amber-950/30 border-amber-500/30">
                      <AlertTriangle className="w-5 h-5 text-amber-500" />
                      <AlertTitle>Demo Mode Active</AlertTitle>
                      <AlertDescription className="text-xs">
                        TensorFlow model not loaded — showing sample predictions.
                        Start the backend with a <code>.keras</code> model file for real results.
                      </AlertDescription>
                    </Alert>
                  )}

                  {/* Unknown Plant Warning */}
                  {result.is_unknown_plant && (
                    <Alert className="bg-amber-50 dark:bg-amber-950/30 border-amber-500/30">
                      <AlertTriangle className="w-5 h-5 text-amber-500" />
                      <AlertTitle>Unknown Plant Detected</AlertTitle>
                      <AlertDescription>The plant in your image doesn't match any species in our database. Try uploading a clearer image of a supported crop.</AlertDescription>
                    </Alert>
                  )}

                  {/* Species Identification */}
                  <div className="text-center">
                    <div className="flex justify-center mb-4">
                      <ConfidenceRing confidence={result.top_prediction.confidence} />
                    </div>
                    
                    {/* Plant Name */}
                    <div className="mb-4">
                      <p className="text-sm text-muted-foreground mb-1">Identified Plant</p>
                      <h3 className="text-2xl font-bold text-emerald-600">
                        {result.top_prediction.species?.common_name || result.top_prediction.crop}
                      </h3>
                      <p className="text-lg italic text-violet-600">
                        {result.top_prediction.species?.scientific_name}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Family: {result.top_prediction.species?.family}
                      </p>
                    </div>

                    {/* Disease Status */}
                    <div className="flex justify-center gap-2 mt-3 flex-wrap">
                      {result.top_prediction.disease === 'healthy' ? (
                        <Badge className="bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border-emerald-500/30">
                          <CheckCircle2 className="w-3 h-3 mr-1" />Healthy
                        </Badge>
                      ) : (
                        <Badge className="bg-rose-500/20 text-rose-700 dark:text-rose-300 border-rose-500/30">
                          <AlertCircle className="w-3 h-3 mr-1" />{result.top_prediction.disease}
                        </Badge>
                      )}
                      <Badge className={cn(getSeverityBadge(result.top_prediction.confidence, getTreatmentInfo(result.top_prediction.disease).severity).className)}>
                        {getSeverityBadge(result.top_prediction.confidence, getTreatmentInfo(result.top_prediction.disease).severity).label}
                      </Badge>
                      {aiSource === 'gemini' && (
                        <Badge variant="outline" className="bg-blue-500/10 text-blue-700 dark:text-blue-300 border-blue-500/30">
                          <Sparkles className="w-3 h-3 mr-1" />Gemini AI
                        </Badge>
                      )}
                      {result.tta_used && (
                        <Badge variant="outline" className="bg-violet-500/10 text-violet-700 dark:text-violet-300 border-violet-500/30">
                          <Brain className="w-3 h-3 mr-1" />TTA
                        </Badge>
                      )}
                    </div>
                  </div>

                  <Separator />

                  {/* All Predictions */}
                  <div>
                    <h4 className="text-sm font-medium mb-3 flex items-center gap-2"><Target className="w-4 h-4 text-violet-500" />Top Predictions</h4>
                    <div className="space-y-2">
                      {result.predictions.slice(0, 5).map((pred, idx) => (
                        <div key={idx} className={cn("flex items-center gap-3 p-2 rounded-lg transition-colors", idx === 0 ? "bg-emerald-50 dark:bg-emerald-950/30" : "bg-muted/50 hover:bg-muted")}>
                          <span className={cn("text-sm font-medium w-10", getConfidenceColor(pred.confidence))}>{Math.round(pred.confidence * 100)}%</span>
                          <div className="flex-1"><Progress value={pred.confidence * 100} className="h-2" /></div>
                          <span className="text-sm text-muted-foreground truncate max-w-[80px]">{pred.species?.common_name}</span>
                          <span className="text-xs text-muted-foreground">({pred.disease})</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Processing Info */}
                  <div className="flex justify-center gap-4 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1"><Zap className="w-3 h-3" />{result.processing_time?.toFixed(2)}s</span>
                    {result.tta_used && <span className="flex items-center gap-1"><Brain className="w-3 h-3" />TTA Enhanced</span>}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Treatment & Info Tabs */}
        {result && (
          <Card className="poly-card animate-slide-up animation-delay-200 mb-12">
            <Tabs defaultValue="plant" className="w-full">
              <TabsList className="w-full grid grid-cols-5 p-1 bg-muted/50">
                <TabsTrigger value="plant" className="flex items-center gap-2"><Leaf className="w-4 h-4" />Plant Info</TabsTrigger>
                <TabsTrigger value="treatment" className="flex items-center gap-2"><Droplets className="w-4 h-4" />Treatment</TabsTrigger>
                <TabsTrigger value="symptoms" className="flex items-center gap-2"><Scan className="w-4 h-4" />Symptoms</TabsTrigger>
                <TabsTrigger value="prevention" className="flex items-center gap-2"><Shield className="w-4 h-4" />Prevention</TabsTrigger>
                <TabsTrigger value="about" className="flex items-center gap-2"><Info className="w-4 h-4" />About</TabsTrigger>
              </TabsList>

              {/* Plant Identification Tab */}
              <TabsContent value="plant" className="p-6">
                {result.plant_info ? (
                  <PlantIdentificationCard data={result.plant_info} />
                ) : (
                  <div className="text-center py-12">
                    <Sprout className="w-12 h-12 text-muted-foreground mx-auto mb-3 opacity-50" />
                    <p className="text-muted-foreground">Plant identification data not available</p>
                  </div>
                )}
              </TabsContent>

              <TabsContent value="treatment" className="p-6">
                <div className="space-y-4">
                  <p className="text-muted-foreground">{getTreatmentInfo(result.top_prediction.disease).description}</p>
                  <h4 className="font-semibold flex items-center gap-2"><CheckCircle2 className="w-5 h-5 text-emerald-500" />Recommended Treatments</h4>
                  <ul className="space-y-2">
                    {getTreatmentInfo(result.top_prediction.disease).treatment.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-3 p-3 rounded-lg bg-emerald-50 dark:bg-emerald-950/30">
                        <ArrowRight className="w-5 h-5 text-emerald-500 mt-0.5 flex-shrink-0" /><span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </TabsContent>

              <TabsContent value="symptoms" className="p-6">
                <div className="space-y-4">
                  <h4 className="font-semibold flex items-center gap-2"><Scan className="w-5 h-5 text-amber-500" />Common Symptoms</h4>
                  <ul className="space-y-2">
                    {getTreatmentInfo(result.top_prediction.disease).symptoms.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-3 p-3 rounded-lg bg-amber-50 dark:bg-amber-950/30">
                        <AlertCircle className="w-5 h-5 text-amber-500 mt-0.5 flex-shrink-0" /><span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </TabsContent>

              <TabsContent value="prevention" className="p-6">
                <div className="space-y-4">
                  <h4 className="font-semibold flex items-center gap-2"><Shield className="w-5 h-5 text-cyan-500" />Prevention Tips</h4>
                  <ul className="space-y-2">
                    {getTreatmentInfo(result.top_prediction.disease).prevention.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-3 p-3 rounded-lg bg-cyan-50 dark:bg-cyan-950/30">
                        <CheckCircle2 className="w-5 h-5 text-cyan-500 mt-0.5 flex-shrink-0" /><span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </TabsContent>

              <TabsContent value="about" className="p-6">
                <div className="grid md:grid-cols-2 gap-6">
                  <Card className="bg-gradient-to-br from-emerald-50 to-emerald-100 dark:from-emerald-950/30 dark:to-emerald-900/20">
                    <CardContent className="p-4">
                      <div className="flex items-center gap-3 mb-3">
                        <div className="p-3 bg-emerald-500 rounded-lg"><Sprout className="w-5 h-5 text-white" /></div>
                        <div>
                          <p className="text-sm text-muted-foreground">Common Name</p>
                          <p className="font-semibold text-lg">{result.top_prediction.species?.common_name}</p>
                        </div>
                      </div>
                      <p className="text-sm text-muted-foreground italic">{result.top_prediction.species?.scientific_name}</p>
                    </CardContent>
                  </Card>
                  <Card className="bg-gradient-to-br from-violet-50 to-violet-100 dark:from-violet-950/30 dark:to-violet-900/20">
                    <CardContent className="p-4">
                      <div className="flex items-center gap-3 mb-3">
                        <div className="p-3 bg-violet-500 rounded-lg"><Microscope className="w-5 h-5 text-white" /></div>
                        <div>
                          <p className="text-sm text-muted-foreground">Family</p>
                          <p className="font-semibold text-lg">{result.top_prediction.species?.family}</p>
                        </div>
                      </div>
                      <p className="text-sm text-muted-foreground">{result.top_prediction.species?.description}</p>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>
            </Tabs>
          </Card>
        )}

        {/* Features Grid */}
        <div className="grid md:grid-cols-3 gap-6 mb-12">
          {[
            { icon: Brain, title: 'TTA Technology', description: 'Test Time Augmentation improves accuracy by 5-10% through multiple image variations.', gradient: 'from-violet-400 to-fuchsia-400', bgColor: 'bg-violet-50 dark:bg-violet-950/30' },
            { icon: Scan, title: 'Species + Disease', description: 'Identifies both plant species name and detects diseases in a single analysis.', gradient: 'from-emerald-400 to-cyan-400', bgColor: 'bg-emerald-50 dark:bg-emerald-950/30' },
            { icon: Target, title: '38 Plant Classes', description: 'Covers major crops including tomato, potato, apple, grape, and more.', gradient: 'from-cyan-400 to-blue-400', bgColor: 'bg-cyan-50 dark:bg-cyan-950/30' }
          ].map((feature, idx) => (
            <Card key={idx} className="poly-card group hover:scale-[1.02] transition-all duration-300">
              <CardContent className={cn("p-6", feature.bgColor)}>
                <div className={cn("w-12 h-12 rounded-xl bg-gradient-to-br flex items-center justify-center mb-4 group-hover:scale-110 transition-transform", feature.gradient)}>
                  <feature.icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
                <p className="text-muted-foreground text-sm">{feature.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Supported Crops */}
        <Card className="poly-card mb-12">
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Leaf className="w-5 h-5 text-emerald-500" />Supported Plants (38 Classes)</CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="flex flex-wrap gap-2">
              {['Apple (Malus domestica)', 'Blueberry (Vaccinium)', 'Cherry (Prunus)', 'Corn/Maize (Zea mays)', 'Grape (Vitis vinifera)', 'Orange (Citrus)', 'Peach (Prunus persica)', 'Pepper (Capsicum)', 'Potato (Solanum tuberosum)', 'Raspberry (Rubus)', 'Soybean (Glycine max)', 'Squash (Cucurbita)', 'Strawberry (Fragaria)', 'Tomato (Solanum lycopersicum)'].map((crop) => (
                <Badge key={crop} variant="outline" className="px-3 py-1.5 text-sm bg-gradient-to-r from-emerald-500/10 to-cyan-500/10 border-emerald-500/30 hover:from-emerald-500/20 hover:to-cyan-500/20 transition-all cursor-default">
                  {crop}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      </main>

      {/* Footer */}
      <footer className="border-t border-border bg-white/50 dark:bg-black/50 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2"><Leaf className="w-5 h-5 text-emerald-500" /><span className="font-semibold">PlantGuard AI</span></div>
            <p className="text-sm text-muted-foreground text-center">Powered by TensorFlow & MobileNetV2 with TTA • Scientific Name Identification</p>
            <div className="flex items-center gap-4"><Sun className="w-4 h-4 text-amber-500" /><Wind className="w-4 h-4 text-cyan-500" /><Thermometer className="w-4 h-4 text-rose-500" /></div>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
