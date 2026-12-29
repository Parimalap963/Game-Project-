import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import CropAdvisoryForm from '../components/CropAdvisoryForm';
import api from '../services/api';
import { Sprout, Sparkles, Cpu, AlertCircle, ArrowLeft } from 'lucide-react';

export default function NewAdvisoryPage() {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState(null);
  const [analysisStep, setAnalysisStep] = useState(0);
  const navigate = useNavigate();

  const handleFormSubmit = async (formData) => {
    setError(null);
    setIsAnalyzing(true);
    setAnalysisStep(1);

    // Simulated progress steps for better user UX during multimodal processing
    const stepInterval = setInterval(() => {
      setAnalysisStep((prev) => (prev < 3 ? prev + 1 : prev));
    }, 1200);

    try {
      const response = await api.advisories.analyze(formData);
      clearInterval(stepInterval);
      if (response.success && response.advisory) {
        navigate(`/advisory/${response.advisory.id}`);
      } else {
        throw new Error(response.message || 'Diagnostic scan completed without advisory ID');
      }
    } catch (err) {
      clearInterval(stepInterval);
      setIsAnalyzing(false);
      setError(err.message || 'Failed to analyze crop data. Please try again.');
    }
  };

  const stepMessages = [
    'Transmitting leaf specimen and field telemetry...',
    'Invoking Google Gemini 2.5 Flash Multimodal Engine...',
    'Evaluating pathological lesions, fungal pustules & chlorosis...',
    'Calibrating organic & chemical treatments with soil pH...'
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <button
            type="button"
            onClick={() => navigate('/dashboard')}
            className="inline-flex items-center text-xs font-semibold text-slate-500 hover:text-emerald-700 transition-colors mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5 mr-1" /> Back to Dashboard
          </button>
          <div className="flex items-center space-x-2">
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              Multimodal Assessment Studio
            </h1>
            <span className="px-2.5 py-0.5 bg-emerald-100 text-emerald-800 text-xs font-extrabold rounded-full">
              Gemini 2.5 Flash
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Capture or upload crop pathology photos alongside soil telemetry for instant expert diagnosis.
          </p>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-2xl text-xs text-red-700 flex items-start shadow-xs">
          <AlertCircle className="w-4 h-4 mr-2.5 shrink-0 mt-0.5 text-red-500" />
          <div>
            <p className="font-bold">Diagnosis Request Error</p>
            <p className="mt-0.5">{error}</p>
          </div>
        </div>
      )}

      {/* Main Multi-Step Form */}
      <CropAdvisoryForm onSubmit={handleFormSubmit} isAnalyzing={isAnalyzing} />

      {/* Processing Modal Overlay */}
      {isAnalyzing && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-8 max-w-md w-full shadow-2xl text-center space-y-6 border border-slate-100 animate-in fade-in zoom-in-95 duration-200">
            <div className="relative w-20 h-20 mx-auto">
              <div className="absolute inset-0 rounded-full border-4 border-emerald-100 animate-ping opacity-25" />
              <div className="relative w-20 h-20 rounded-full bg-gradient-to-tr from-emerald-500 to-green-600 flex items-center justify-center text-white shadow-xl shadow-emerald-500/30">
                <Cpu className="w-10 h-10 animate-pulse" />
              </div>
            </div>

            <div>
              <h3 className="text-lg font-bold text-slate-900">
                Processing Multimodal Analysis
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Gemini 2.5 Flash is inspecting plant pathology features
              </p>
            </div>

            {/* Stepper Progress Indicator */}
            <div className="space-y-3 text-left bg-slate-50 p-4 rounded-2xl border border-slate-200/80">
              {stepMessages.map((msg, idx) => {
                const isCurrent = idx === analysisStep;
                const isDone = idx < analysisStep;
                return (
                  <div
                    key={idx}
                    className={`flex items-center space-x-2.5 text-xs transition-opacity ${
                      isDone
                        ? 'text-emerald-700 font-semibold'
                        : isCurrent
                        ? 'text-slate-900 font-bold'
                        : 'text-slate-400 opacity-60'
                    }`}
                  >
                    <div
                      className={`w-4 h-4 rounded-full flex items-center justify-center text-[10px] shrink-0 ${
                        isDone
                          ? 'bg-emerald-600 text-white'
                          : isCurrent
                          ? 'border-2 border-emerald-600 bg-emerald-50 text-emerald-800 animate-spin'
                          : 'border border-slate-300'
                      }`}
                    >
                      {isDone ? '✓' : ''}
                    </div>
                    <span className="leading-tight">{msg}</span>
                  </div>
                );
              })}
            </div>

            <p className="text-[11px] text-slate-400 italic">
              Generating strict JSON schema output including NPK and chemical dosage
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

