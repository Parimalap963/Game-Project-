import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  Sprout, 
  Cpu, 
  ShieldCheck, 
  FlaskConical, 
  ArrowRight, 
  CheckCircle2, 
  Layers, 
  FileText, 
  Sparkles,
  Leaf,
  Activity,
  AlertTriangle
} from 'lucide-react';

export default function LandingPage() {
  const { isAuthenticated, loginDemo } = useAuth();

  return (
    <div className="space-y-20 pb-16">
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-12 pb-16 lg:pt-20 lg:pb-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-3xl mx-auto space-y-6">
            {/* Pill Badge */}
            <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-emerald-100/80 border border-emerald-300 text-emerald-800 text-xs font-bold tracking-wide">
              <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
              <span>Next-Gen Agritech Pathology Engine • Powered by Google Gemini 2.5 Flash</span>
            </div>

            {/* Main Headline */}
            <h1 className="text-4xl sm:text-6xl font-black text-slate-900 tracking-tight leading-[1.15]">
              AI-Powered Crop Pathology & Precision{' '}
              <span className="bg-gradient-to-r from-emerald-600 via-green-600 to-teal-700 bg-clip-text text-transparent">
                Advisory Platform
              </span>
            </h1>

            {/* Subtitle */}
            <p className="text-base sm:text-lg text-slate-600 leading-relaxed font-normal max-w-2xl mx-auto">
              Bridge the agricultural advisory gap instantly. Upload crop leaf photos and soil telemetry to receive expert-grade pathology diagnosis, calibrated NPK adjustments, and dual organic/chemical treatment plans in seconds.
            </p>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              {isAuthenticated ? (
                <Link
                  to="/advisory/new"
                  className="w-full sm:w-auto px-8 py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-2xl shadow-lg shadow-emerald-700/25 flex items-center justify-center space-x-2 transition-all hover:scale-105"
                >
                  <span>Launch Crop Diagnosis</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              ) : (
                <>
                  <Link
                    to="/register"
                    className="w-full sm:w-auto px-8 py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-2xl shadow-lg shadow-emerald-700/25 flex items-center justify-center space-x-2 transition-all hover:scale-105"
                  >
                    <span>Start Free Diagnosis</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <button
                    onClick={() => loginDemo('farmer')}
                    className="w-full sm:w-auto px-6 py-3.5 bg-white hover:bg-slate-50 border border-slate-200 text-slate-800 font-semibold rounded-2xl shadow-sm flex items-center justify-center space-x-2 transition-all"
                  >
                    <Sprout className="w-4 h-4 text-emerald-600" />
                    <span>Try Demo Farmer Account</span>
                  </button>
                </>
              )}
            </div>

            {/* Micro Highlights */}
            <div className="pt-6 flex flex-wrap items-center justify-center gap-6 text-xs font-semibold text-slate-500">
              <span className="flex items-center">
                <CheckCircle2 className="w-4 h-4 mr-1 text-emerald-600" />
                94%+ Pathological Accuracy
              </span>
              <span className="flex items-center">
                <CheckCircle2 className="w-4 h-4 mr-1 text-emerald-600" />
                Dual Organic & Chemical Remedies
              </span>
              <span className="flex items-center">
                <CheckCircle2 className="w-4 h-4 mr-1 text-emerald-600" />
                Print-Friendly Field PDF Exports
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Showcase Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">Holistic Agronomy</p>
          <h2 className="text-3xl font-extrabold text-slate-900 mt-1">
            Engineered for Modern Agriculture
          </h2>
          <p className="text-sm text-slate-500 mt-2">
            Combining multimodal computer vision with real-time soil telemetry to diagnose root causes, not just surface symptoms.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Card 1 */}
          <div className="bg-white rounded-3xl border border-slate-200 p-7 shadow-xs hover:shadow-md transition-shadow">
            <div className="w-12 h-12 rounded-2xl bg-emerald-100 flex items-center justify-center text-emerald-700 mb-5">
              <Cpu className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-2">Multimodal AI Vision</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Powered by Google Gemini 2.5 Flash, the model detects subtle chlorosis patterns, necrotic fungal lesions, and insect frass with strict JSON schema outputs.
            </p>
          </div>

          {/* Card 2 */}
          <div className="bg-white rounded-3xl border border-slate-200 p-7 shadow-xs hover:shadow-md transition-shadow">
            <div className="w-12 h-12 rounded-2xl bg-blue-100 flex items-center justify-center text-blue-700 mb-5">
              <Layers className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-2">Soil & Hydrology Telemetry</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Differentiates between biotic fungal blights and abiotic soil pH imbalances (e.g. Iron lockout at pH &gt; 7.8 or Phosphorus lockout at pH &lt; 5.5).
            </p>
          </div>

          {/* Card 3 */}
          <div className="bg-white rounded-3xl border border-slate-200 p-7 shadow-xs hover:shadow-md transition-shadow">
            <div className="w-12 h-12 rounded-2xl bg-amber-100 flex items-center justify-center text-amber-700 mb-5">
              <Leaf className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-2">Dual Treatment Schedules</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Delivers certified biological controls (Trichoderma, Bt, Neem) alongside exact chemical active ingredients, safety intervals, and dosage guidelines.
            </p>
          </div>
        </div>
      </section>

      {/* Interactive Sample Advisory Preview */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-br from-slate-900 via-emerald-950 to-slate-900 rounded-3xl p-6 sm:p-10 text-white shadow-xl relative overflow-hidden">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6 mb-8 border-b border-white/10 pb-6">
            <div>
              <span className="px-3 py-1 bg-emerald-500/20 text-emerald-300 text-xs font-bold rounded-full border border-emerald-400/30 uppercase tracking-wider">
                Live Sample Diagnostic Dossier
              </span>
              <h3 className="text-2xl font-bold text-white mt-2">Tomato Early Blight (Alternaria solani)</h3>
              <p className="text-xs text-emerald-200/80 mt-1">Flowering Stage • Red Soil (pH 6.4) • Drip Irrigation</p>
            </div>
            <div className="flex items-center space-x-3">
              <span className="px-3 py-1 bg-yellow-500 text-slate-900 font-extrabold text-xs rounded-full">
                Moderate Severity
              </span>
              <span className="px-3 py-1 bg-emerald-500 text-white font-extrabold text-xs rounded-full">
                94% Confidence
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
            <div className="bg-white/5 backdrop-blur p-4 rounded-2xl border border-white/10 space-y-2">
              <h4 className="font-bold text-emerald-300 uppercase tracking-wider flex items-center">
                <AlertTriangle className="w-3.5 h-3.5 mr-1.5 text-yellow-400" />
                Immediate Action Plan
              </h4>
              <p className="text-slate-300 leading-relaxed">
                Prune and burn lower foliage showing concentric spots. Ensure drip lines do not splash soil onto leaf stems.
              </p>
            </div>
            <div className="bg-white/5 backdrop-blur p-4 rounded-2xl border border-white/10 space-y-2">
              <h4 className="font-bold text-emerald-300 uppercase tracking-wider flex items-center">
                <Leaf className="w-3.5 h-3.5 mr-1.5 text-emerald-400" />
                Organic & Chemical Remedies
              </h4>
              <p className="text-slate-300 leading-relaxed">
                Foliar spray with Bacillus subtilis bio-fungicide @ 5 ml/L, or Mancozeb 75% WP @ 2.5g/L if lesions expand.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
        <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900">
          Ready to diagnose your crops with multimodal AI?
        </h2>
        <p className="text-sm text-slate-600 max-w-xl mx-auto">
          Equip your farm or agronomy consultancy with enterprise-grade pathology detection and localized crop advisories today.
        </p>
        <div>
          <Link
            to="/register"
            className="inline-flex items-center px-8 py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-2xl shadow-lg shadow-emerald-700/25 transition-all hover:scale-105"
          >
            <span>Create Your Account</span>
            <ArrowRight className="w-4 h-4 ml-2" />
          </Link>
        </div>
      </section>
    </div>
  );
}

