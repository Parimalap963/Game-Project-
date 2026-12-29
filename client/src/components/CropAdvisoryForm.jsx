import React, { useState, useEffect } from 'react';
import ImageUploader from './ImageUploader';
import api from '../services/api';
import { 
  Sprout, 
  Layers, 
  Droplet, 
  Thermometer, 
  AlertCircle, 
  Sparkles, 
  MapPin, 
  Cpu, 
  Check,
  Tag
} from 'lucide-react';

const CROP_CATEGORIES = [
  { name: 'Horticulture', crops: ['Tomato', 'Potato', 'Chilli', 'Apple', 'Onion', 'Cabbage'] },
  { name: 'Cereals', crops: ['Rice', 'Wheat', 'Maize', 'Barley', 'Millet'] },
  { name: 'Cash Crops', crops: ['Cotton', 'Sugarcane', 'Soybean', 'Groundnut'] },
  { name: 'Pulses', crops: ['Lentils', 'Chickpeas', 'Pigeon Pea', 'Black Gram'] }
];

const GROWTH_STAGES = ['Seedling', 'Vegetative', 'Flowering', 'Fruiting', 'Maturation'];
const SOIL_TYPES = ['Alluvial', 'Black', 'Red', 'Laterite', 'Sandy', 'Clayey'];
const IRRIGATION_METHODS = ['Drip', 'Sprinkler', 'Flood', 'Rainfed'];

const COMMON_SYMPTOM_TAGS = [
  'Concentric dark brown leaf spots with yellow halos',
  'Interveinal leaf chlorosis (pale yellow veins)',
  'Skeletonized leaf whorls with granular frass deposits',
  'Spindle-shaped diamond lesions on foliage',
  'White powdery fungal coating on upper leaves',
  'Severe leaf curl and stunted apex shoots',
  'Wilting and vascular stem browning despite moist soil',
  'Fruit blossom end rot / sunken water-soaked spots'
];

export default function CropAdvisoryForm({ onSubmit, isAnalyzing }) {
  const [farms, setFarms] = useState([]);
  const [selectedFarmId, setSelectedFarmId] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Horticulture');
  const [cropName, setCropName] = useState('Tomato');
  const [customCrop, setCustomCrop] = useState('');
  const [growthStage, setGrowthStage] = useState('Flowering');
  const [soilType, setSoilType] = useState('Red');
  const [soilPh, setSoilPh] = useState(6.4);
  const [irrigationMethod, setIrrigationMethod] = useState('Drip');
  const [observedSymptoms, setObservedSymptoms] = useState('Concentric dark brown circular spots appearing on lower mature leaves with yellow chlorotic halos.');
  const [imageBase64, setImageBase64] = useState('https://images.unsplash.com/photo-1592417817098-8f3d6910985c?auto=format&fit=crop&w=800&q=80');
  const [errors, setErrors] = useState({});

  useEffect(() => {
    async function loadFarms() {
      try {
        const res = await api.farms.list();
        if (res.success && res.farms.length > 0) {
          setFarms(res.farms);
          setSelectedFarmId(res.farms[0].id);
        }
      } catch (err) {
        console.warn('Could not load farms:', err.message);
      }
    }
    loadFarms();
  }, []);

  const handleSampleSelected = (sample) => {
    if (sample.crop) {
      setCropName(sample.crop);
      setCustomCrop('');
    }
    if (sample.symptoms) {
      setObservedSymptoms(sample.symptoms);
    }
  };

  const handleAddSymptomTag = (tag) => {
    if (!observedSymptoms.includes(tag)) {
      setObservedSymptoms(prev => prev ? `${prev} Also: ${tag}.` : tag);
    }
  };

  const getPhColor = (ph) => {
    if (ph < 5.5) return 'text-amber-600 bg-amber-50 border-amber-200'; // Strongly acidic
    if (ph <= 7.2) return 'text-emerald-700 bg-emerald-50 border-emerald-200'; // Optimal
    if (ph <= 8.5) return 'text-blue-700 bg-blue-50 border-blue-200'; // Alkaline
    return 'text-purple-700 bg-purple-50 border-purple-200'; // Strongly Alkaline
  };

  const getPhDescription = (ph) => {
    if (ph < 5.5) return 'Strongly Acidic (Risk of P & Mg lockout)';
    if (ph <= 6.5) return 'Slightly Acidic (Optimal for most horticulture)';
    if (ph <= 7.3) return 'Neutral (Ideal for nutrient availability)';
    if (ph <= 8.2) return 'Moderately Alkaline (Risk of Fe & Zn lockout)';
    return 'Strongly Alkaline (Salinity/Calcareous stress)';
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const newErrors = {};

    const finalCrop = customCrop.trim() || cropName;
    if (!finalCrop || finalCrop.length < 2) {
      newErrors.cropName = 'Crop name must be at least 2 characters.';
    }

    if (!observedSymptoms || observedSymptoms.trim().length < 5) {
      newErrors.observedSymptoms = 'Please provide detailed observed symptoms (at least 5 characters).';
    }

    if (soilPh < 0 || soilPh > 14) {
      newErrors.soilPh = 'Soil pH must be between 0 and 14.';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setErrors({});
    onSubmit({
      farmId: selectedFarmId || null,
      cropName: finalCrop,
      growthStage,
      soilType,
      soilPh: Number(soilPh),
      irrigationMethod,
      observedSymptoms,
      imageBase64
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {/* 1. Specimen Imagery Upload */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <div className="flex items-center space-x-2.5 mb-4">
          <div className="w-8 h-8 rounded-lg bg-emerald-100 flex items-center justify-center text-emerald-800 font-bold text-sm">
            1
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900">Crop Leaf / Affected Area Specimen</h3>
            <p className="text-xs text-slate-500">Multimodal imagery enables Gemini to diagnose lesions, rust pustules, and leaf blights</p>
          </div>
        </div>

        <ImageUploader
          imageBase64={imageBase64}
          onImageChange={setImageBase64}
          onSampleSelect={handleSampleSelected}
        />
      </div>

      {/* 2. Farm & Crop Telemetry */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-6">
        <div className="flex items-center space-x-2.5 mb-2">
          <div className="w-8 h-8 rounded-lg bg-emerald-100 flex items-center justify-center text-emerald-800 font-bold text-sm">
            2
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900">Crop Details & Phenological Stage</h3>
            <p className="text-xs text-slate-500">Provide contextual agronomic variables for calibrated recommendations</p>
          </div>
        </div>

        {/* Farm Selection */}
        {farms.length > 0 && (
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5 flex items-center">
              <MapPin className="w-3.5 h-3.5 mr-1 text-emerald-600" />
              Target Farm / Plot (Optional)
            </label>
            <select
              value={selectedFarmId}
              onChange={(e) => setSelectedFarmId(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              <option value="">Individual Plot (No Specific Farm)</option>
              {farms.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.farmName} — {f.location} ({f.totalAreaAcres} acres)
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Crop Category & Name */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
              Crop Category
            </label>
            <div className="grid grid-cols-2 gap-2">
              {CROP_CATEGORIES.map((cat) => (
                <button
                  key={cat.name}
                  type="button"
                  onClick={() => {
                    setSelectedCategory(cat.name);
                    setCropName(cat.crops[0]);
                    setCustomCrop('');
                  }}
                  className={`px-3 py-2 text-xs font-semibold rounded-xl border text-center transition-all ${
                    selectedCategory === cat.name
                      ? 'border-emerald-600 bg-emerald-50 text-emerald-900 font-bold'
                      : 'border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700'
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5 flex items-center">
              <Sprout className="w-3.5 h-3.5 mr-1 text-emerald-600" />
              Select or Type Crop Name
            </label>
            <div className="space-y-2">
              <select
                value={customCrop ? 'custom' : cropName}
                onChange={(e) => {
                  if (e.target.value === 'custom') {
                    setCustomCrop('');
                  } else {
                    setCropName(e.target.value);
                    setCustomCrop('');
                  }
                }}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                {CROP_CATEGORIES.find((c) => c.name === selectedCategory)?.crops.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
                <option value="custom">Other / Custom Crop...</option>
              </select>

              {(customCrop !== '' || !cropName) && (
                <input
                  type="text"
                  placeholder="e.g., Eggplant, Mustard, Soybean"
                  value={customCrop}
                  onChange={(e) => setCustomCrop(e.target.value)}
                  className="w-full px-3.5 py-2 bg-white border border-emerald-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              )}
            </div>
            {errors.cropName && (
              <p className="mt-1 text-xs text-red-600 font-medium">{errors.cropName}</p>
            )}
          </div>
        </div>

        {/* Growth Stage */}
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-2 flex items-center">
            <Layers className="w-3.5 h-3.5 mr-1 text-emerald-600" />
            Current Growth Stage
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            {GROWTH_STAGES.map((stage) => (
              <button
                key={stage}
                type="button"
                onClick={() => setGrowthStage(stage)}
                className={`py-2 px-2 text-xs font-semibold rounded-xl border text-center transition-all ${
                  growthStage === stage
                    ? 'border-emerald-600 bg-emerald-600 text-white shadow-sm'
                    : 'border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700'
                }`}
              >
                {stage}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 3. Soil & Irrigation Telemetry */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-6">
        <div className="flex items-center space-x-2.5 mb-2">
          <div className="w-8 h-8 rounded-lg bg-emerald-100 flex items-center justify-center text-emerald-800 font-bold text-sm">
            3
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900">Soil Metrics & Field Hydrology</h3>
            <p className="text-xs text-slate-500">Crucial for identifying nutrient lockouts vs. pathogenic infections</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Soil Type */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
              Soil Classification
            </label>
            <select
              value={soilType}
              onChange={(e) => setSoilType(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              {SOIL_TYPES.map((type) => (
                <option key={type} value={type}>{type} Soil</option>
              ))}
            </select>
          </div>

          {/* Irrigation Method */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5 flex items-center">
              <Droplet className="w-3.5 h-3.5 mr-1 text-emerald-600" />
              Irrigation Method
            </label>
            <select
              value={irrigationMethod}
              onChange={(e) => setIrrigationMethod(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              {IRRIGATION_METHODS.map((m) => (
                <option key={m} value={m}>{m} System</option>
              ))}
            </select>
          </div>
        </div>

        {/* Soil pH Slider with Visual Indicator */}
        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80">
          <div className="flex justify-between items-center mb-2">
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-700 flex items-center">
              <Thermometer className="w-4 h-4 mr-1 text-emerald-600" />
              Soil pH Level: <span className="ml-2 font-bold text-slate-900 text-sm">{soilPh}</span>
            </label>
            <span className={`text-xs px-2.5 py-1 rounded-full border font-semibold ${getPhColor(soilPh)}`}>
              {getPhDescription(soilPh)}
            </span>
          </div>

          <input
            type="range"
            min="3.5"
            max="10.0"
            step="0.1"
            value={soilPh}
            onChange={(e) => setSoilPh(parseFloat(e.target.value))}
            className="w-full h-2 bg-gradient-to-r from-red-400 via-emerald-400 via-blue-400 to-purple-500 rounded-lg appearance-none cursor-pointer accent-emerald-700"
          />

          <div className="flex justify-between text-[10px] text-slate-400 mt-1 font-mono">
            <span>3.5 (Acidic)</span>
            <span>6.5 (Optimal)</span>
            <span>7.0 (Neutral)</span>
            <span>10.0 (Alkaline)</span>
          </div>
        </div>
      </div>

      {/* 4. Observed Symptoms */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
        <div className="flex items-center space-x-2.5 mb-2">
          <div className="w-8 h-8 rounded-lg bg-emerald-100 flex items-center justify-center text-emerald-800 font-bold text-sm">
            4
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900">Observed Pathology Symptoms</h3>
            <p className="text-xs text-slate-500">Describe visual irregularities, discoloration, lesion spread, or pest traces</p>
          </div>
        </div>

        {/* Quick Symptom Tags */}
        <div>
          <p className="text-xs font-semibold text-slate-600 mb-2 flex items-center">
            <Tag className="w-3.5 h-3.5 mr-1 text-emerald-600" />
            Quick-Add Clinical Symptom Tags:
          </p>
          <div className="flex flex-wrap gap-1.5">
            {COMMON_SYMPTOM_TAGS.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => handleAddSymptomTag(tag)}
                className="text-[11px] px-2.5 py-1 bg-slate-100 hover:bg-emerald-50 hover:text-emerald-800 hover:border-emerald-300 border border-slate-200 text-slate-700 rounded-lg transition-colors text-left"
              >
                + {tag}
              </button>
            ))}
          </div>
        </div>

        <div>
          <textarea
            rows="4"
            value={observedSymptoms}
            onChange={(e) => setObservedSymptoms(e.target.value)}
            placeholder="Describe what you see: lesion shape, leaf chlorosis pattern, wilting time, powdery coatings, caterpillar droppings, etc."
            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
          {errors.observedSymptoms && (
            <p className="mt-1 text-xs text-red-600 font-medium">{errors.observedSymptoms}</p>
          )}
        </div>
      </div>

      {/* Submission Action */}
      <div className="pt-2">
        <button
          type="submit"
          disabled={isAnalyzing}
          className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-emerald-600 via-green-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800 text-white font-bold text-base shadow-lg shadow-emerald-700/25 transition-all transform hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-75 disabled:cursor-not-allowed flex items-center justify-center space-x-3"
        >
          {isAnalyzing ? (
            <>
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              <span>Analyzing Crop Pathology with Gemini 2.5 Flash...</span>
            </>
          ) : (
            <>
              <Cpu className="w-5 h-5 text-emerald-200" />
              <span>Initiate AI Multimodal Diagnostic Scan</span>
              <Sparkles className="w-4 h-4 text-amber-300" />
            </>
          )}
        </button>
        <p className="text-center text-xs text-slate-500 mt-2.5 flex items-center justify-center">
          <AlertCircle className="w-3.5 h-3.5 mr-1 text-slate-400" />
          Enforces strict JSON schema evaluation with rate-limiting protection
        </p>
      </div>
    </form>
  );
}

