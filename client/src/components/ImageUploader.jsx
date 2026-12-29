import React, { useState, useRef } from 'react';
import { UploadCloud, Image as ImageIcon, X, Sparkles, CheckCircle2 } from 'lucide-react';

const SAMPLE_IMAGES = [
  {
    name: 'Tomato Blight',
    crop: 'Tomato',
    symptoms: 'Concentric dark brown circular spots appearing on lower mature leaves with yellow chlorotic halos.',
    url: 'https://images.unsplash.com/photo-1592417817098-8f3d6910985c?auto=format&fit=crop&w=800&q=80'
  },
  {
    name: 'Maize Armyworm',
    crop: 'Maize',
    symptoms: 'Irregular skeletonized leaf whorls with granular frass sawdust-like deposits. Larval burrowing.',
    url: 'https://images.unsplash.com/photo-1551754655-cd27e38d2076?auto=format&fit=crop&w=800&q=80'
  },
  {
    name: 'Rice Leaf Blast',
    crop: 'Rice',
    symptoms: 'Spindle-shaped, diamond-like lesions with gray centers and brown margins on leaf blades.',
    url: 'https://images.unsplash.com/photo-1536704689295-c324a4e52fc0?auto=format&fit=crop&w=800&q=80'
  },
  {
    name: 'Wheat Rust',
    crop: 'Wheat',
    symptoms: 'Orange-brown pustules scattered across the leaf blade releasing powdery fungal spores.',
    url: 'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?auto=format&fit=crop&w=800&q=80'
  }
];

export default function ImageUploader({ imageBase64, onImageChange, onSampleSelect }) {
  const [dragActive, setDragActive] = useState(false);
  const [error, setError] = useState(null);
  const fileInputRef = useRef(null);

  const handleFiles = (file) => {
    setError(null);
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError('Please upload a valid image file (JPG, PNG, WEBP).');
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError('Image file is too large. Maximum size is 10MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      onImageChange(e.target.result);
    };
    reader.onerror = () => {
      setError('Failed to read image file.');
    };
    reader.readAsDataURL(file);
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFiles(e.dataTransfer.files[0]);
    }
  };

  const handleClear = () => {
    onImageChange(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSampleClick = (sample) => {
    onImageChange(sample.url);
    if (onSampleSelect) {
      onSampleSelect(sample);
    }
  };

  return (
    <div className="space-y-4">
      {/* Upload Box */}
      <div
        className={`relative border-2 border-dashed rounded-2xl p-6 transition-all text-center ${
          dragActive
            ? 'border-emerald-500 bg-emerald-50/50 scale-[1.01]'
            : imageBase64
            ? 'border-emerald-300 bg-white'
            : 'border-slate-300 hover:border-emerald-400 bg-slate-50/50'
        }`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => handleFiles(e.target.files[0])}
        />

        {imageBase64 ? (
          <div className="relative group max-w-sm mx-auto">
            <div className="relative rounded-xl overflow-hidden shadow-md border border-slate-200">
              <img
                src={imageBase64}
                alt="Uploaded Crop Specimen"
                className="w-full h-56 object-cover"
              />
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center space-x-3">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="px-3 py-1.5 bg-white text-slate-800 text-xs font-semibold rounded-lg shadow hover:bg-slate-100"
                >
                  Change Image
                </button>
                <button
                  type="button"
                  onClick={handleClear}
                  className="p-1.5 bg-red-600 text-white rounded-lg shadow hover:bg-red-700"
                  title="Remove image"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="mt-2 flex items-center justify-center text-xs font-medium text-emerald-700">
              <CheckCircle2 className="w-4 h-4 mr-1 text-emerald-600" />
              High-resolution leaf specimen ready for Gemini scan
            </div>
          </div>
        ) : (
          <div className="py-4">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-emerald-100/70 border border-emerald-200 flex items-center justify-center text-emerald-700 mb-3">
              <UploadCloud className="w-7 h-7" />
            </div>
            <p className="text-sm font-semibold text-slate-800">
              Drag & drop crop leaf or soil photo here, or{' '}
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="text-emerald-700 font-bold hover:underline"
              >
                browse files
              </button>
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Supports JPEG, PNG, WEBP (Clear close-up of leaf spots, lesions, or affected foliage)
            </p>
          </div>
        )}

        {error && (
          <div className="mt-3 p-2 bg-red-50 border border-red-200 text-red-700 rounded-lg text-xs font-medium">
            {error}
          </div>
        )}
      </div>

      {/* Preset Field Sample Photos */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 flex items-center">
            <Sparkles className="w-3.5 h-3.5 mr-1 text-amber-500" />
            Or test instantly with field specimen presets:
          </p>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {SAMPLE_IMAGES.map((sample) => (
            <button
              key={sample.name}
              type="button"
              onClick={() => handleSampleClick(sample)}
              className="flex items-center space-x-2 p-1.5 rounded-xl border border-slate-200 bg-white hover:border-emerald-400 hover:bg-emerald-50/40 transition-all text-left group"
            >
              <img
                src={sample.url}
                alt={sample.name}
                className="w-10 h-10 rounded-lg object-cover border border-slate-100 group-hover:scale-105 transition-transform"
              />
              <div className="min-w-0">
                <p className="text-xs font-semibold text-slate-800 truncate">{sample.name}</p>
                <p className="text-[10px] text-emerald-700 font-medium">{sample.crop}</p>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

