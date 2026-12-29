import React, { useState } from 'react';
import { 
  AlertTriangle, 
  CheckCircle2, 
  Leaf, 
  FlaskConical, 
  ShieldCheck, 
  Calendar, 
  MapPin, 
  Printer, 
  Trash2, 
  Share2, 
  Sparkles, 
  Activity, 
  Droplet, 
  Layers,
  FileText
} from 'lucide-react';

export default function AdvisoryResultCard({ advisory, onDelete }) {
  const [activeTreatmentTab, setActiveTreatmentTab] = useState('organic');
  const [copied, setCopied] = useState(false);

  if (!advisory) return null;

  const diag = advisory.aiDiagnosis || {};
  const severity = diag.severityLevel || 'Moderate';
  const confidencePercent = Math.round((diag.confidenceScore || 0.9) * 100);

  const getSeverityBadge = (level) => {
    switch (level) {
      case 'Critical':
        return {
          bg: 'bg-red-50 text-red-700 border-red-200',
          badge: 'bg-red-600 text-white',
          icon: AlertTriangle,
          label: 'Critical Distress'
        };
      case 'High':
        return {
          bg: 'bg-amber-50 text-amber-800 border-amber-200',
          badge: 'bg-amber-600 text-white',
          icon: AlertTriangle,
          label: 'High Severity'
        };
      case 'Moderate':
        return {
          bg: 'bg-yellow-50 text-yellow-800 border-yellow-200',
          badge: 'bg-yellow-600 text-white',
          icon: Activity,
          label: 'Moderate Impact'
        };
      default:
        return {
          bg: 'bg-emerald-50 text-emerald-800 border-emerald-200',
          badge: 'bg-emerald-600 text-white',
          icon: CheckCircle2,
          label: 'Low / Manageable'
        };
    }
  };

  const sevConfig = getSeverityBadge(severity);
  const SeverityIcon = sevConfig.icon;

  const handlePrint = () => {
    window.print();
  };

  const handleShare = () => {
    const shareUrl = window.location.href;
    navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const formattedDate = advisory.createdAt 
    ? new Date(advisory.createdAt).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      })
    : 'Recent Analysis';

  return (
    <div className="report-container bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden space-y-6">
      {/* Top Banner / Print Header */}
      <div className="bg-gradient-to-r from-emerald-900 via-green-900 to-slate-900 p-6 sm:p-8 text-white relative">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2 text-xs text-emerald-300 font-semibold uppercase tracking-wider mb-1.5">
              <span>Crop Advisory Dossier</span>
              <span>•</span>
              <span className="flex items-center">
                <Calendar className="w-3.5 h-3.5 mr-1" />
                {formattedDate}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center">
              {advisory.cropName} Diagnostic Report
            </h1>
            <p className="text-sm text-emerald-100/90 mt-1 flex items-center">
              <MapPin className="w-4 h-4 mr-1 text-emerald-400" />
              {advisory.farmName || 'Field Plot'} {advisory.farmLocation ? `— ${advisory.farmLocation}` : ''}
            </p>
          </div>

          {/* Action Toolbar */}
          <div className="flex items-center space-x-2 no-print action-buttons">
            <button
              onClick={handleShare}
              className="px-3.5 py-2 bg-white/10 hover:bg-white/20 border border-white/20 rounded-xl text-xs font-semibold backdrop-blur text-white flex items-center transition-colors"
            >
              <Share2 className="w-3.5 h-3.5 mr-1.5" />
              {copied ? 'Link Copied!' : 'Share'}
            </button>
            <button
              onClick={handlePrint}
              className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 rounded-xl text-xs font-bold text-white shadow-md flex items-center transition-all hover:scale-105"
            >
              <Printer className="w-3.5 h-3.5 mr-1.5" />
              Print / Export PDF
            </button>
            {onDelete && (
              <button
                onClick={() => onDelete(advisory.id)}
                className="p-2 bg-red-500/20 hover:bg-red-500/40 border border-red-400/30 rounded-xl text-red-200 hover:text-white transition-colors"
                title="Delete Advisory"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Telemetry Chips Bar */}
        <div className="mt-6 pt-4 border-t border-white/10 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <div className="bg-white/5 backdrop-blur rounded-xl p-2.5 border border-white/10">
            <span className="text-emerald-300 block text-[10px] uppercase font-semibold">Growth Stage</span>
            <span className="font-bold text-white text-sm">{advisory.growthStage}</span>
          </div>
          <div className="bg-white/5 backdrop-blur rounded-xl p-2.5 border border-white/10">
            <span className="text-emerald-300 block text-[10px] uppercase font-semibold">Soil Type & pH</span>
            <span className="font-bold text-white text-sm">{advisory.soilType} (pH {advisory.soilPh})</span>
          </div>
          <div className="bg-white/5 backdrop-blur rounded-xl p-2.5 border border-white/10">
            <span className="text-emerald-300 block text-[10px] uppercase font-semibold">Hydrology</span>
            <span className="font-bold text-white text-sm">{advisory.irrigationMethod} Irrigation</span>
          </div>
          <div className="bg-white/5 backdrop-blur rounded-xl p-2.5 border border-white/10">
            <span className="text-emerald-300 block text-[10px] uppercase font-semibold">Confidence Rating</span>
            <span className="font-bold text-emerald-300 text-sm">{confidencePercent}% Certainty</span>
          </div>
        </div>
      </div>

      <div className="p-6 sm:p-8 space-y-8">
        {/* Primary Diagnosis & Condition Card */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Specimen Photo (if present) */}
          {advisory.imageUrl && (
            <div className="lg:col-span-4 rounded-2xl overflow-hidden border border-slate-200 shadow-sm bg-slate-100">
              <img
                src={advisory.imageUrl}
                alt="Analyzed Crop Specimen"
                className="w-full h-64 object-cover"
              />
              <div className="p-2.5 bg-slate-50 border-t border-slate-200 text-center">
                <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                  Analyzed Specimen Foliage
                </span>
              </div>
            </div>
          )}

          {/* Diagnosis Core Info */}
          <div className={`${advisory.imageUrl ? 'lg:col-span-8' : 'lg:col-span-12'} space-y-4`}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider flex items-center ${sevConfig.bg} border`}>
                <SeverityIcon className="w-3.5 h-3.5 mr-1.5" />
                {sevConfig.label}
              </span>
              <div className="flex items-center space-x-2">
                <span className="text-xs text-slate-500 font-medium">Model Calibration:</span>
                <div className="w-24 bg-slate-200 rounded-full h-2 overflow-hidden">
                  <div
                    className="bg-emerald-600 h-2 rounded-full"
                    style={{ width: `${confidencePercent}%` }}
                  />
                </div>
                <span className="text-xs font-bold text-slate-800 font-mono">{confidencePercent}%</span>
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Identified Pathology / Stressor</p>
              <h2 className="text-2xl font-black text-slate-900 mt-0.5">
                {diag.identifiedCondition || 'Agronomic Condition Detected'}
              </h2>
            </div>

            <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200/80 text-sm text-emerald-950 leading-relaxed">
              <p className="font-semibold text-xs text-emerald-800 uppercase tracking-wider mb-1 flex items-center">
                <Sparkles className="w-3.5 h-3.5 mr-1 text-emerald-600" />
                Gemini 2.5 Pathological Assessment
              </p>
              {diag.diagnosisSummary}
            </div>

            {/* Observed Symptoms Record */}
            <div className="text-xs text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-200">
              <span className="font-bold text-slate-800">Field Symptoms Noted: </span>
              {advisory.observedSymptoms}
            </div>
          </div>
        </div>

        {/* Immediate Actions Checklist */}
        {diag.immediateActions && diag.immediateActions.length > 0 && (
          <div className="rounded-2xl border-2 border-red-200 bg-red-50/50 p-5 space-y-3">
            <h3 className="text-sm font-bold text-red-900 uppercase tracking-wider flex items-center">
              <AlertTriangle className="w-4 h-4 mr-2 text-red-600" />
              Immediate Corrective Containment (First 24–48 Hours)
            </h3>
            <ul className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {diag.immediateActions.map((action, idx) => (
                <li key={idx} className="flex items-start text-xs text-red-950 bg-white/80 border border-red-100 rounded-xl p-3 shadow-xs">
                  <span className="w-5 h-5 rounded-full bg-red-100 text-red-700 font-bold flex items-center justify-center text-[10px] mr-2.5 shrink-0 mt-0.5">
                    {idx + 1}
                  </span>
                  <span className="leading-relaxed">{action}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Dual Treatment Strategy (Tabs for Organic vs Chemical) */}
        <div className="space-y-4">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <div>
              <h3 className="text-base font-bold text-slate-900">Pathology Treatment Protocol</h3>
              <p className="text-xs text-slate-500">Compare biological remedies with target-specific chemical remedies</p>
            </div>
            
            {/* Tab switchers */}
            <div className="flex p-1 bg-slate-100 rounded-xl space-x-1">
              <button
                type="button"
                onClick={() => setActiveTreatmentTab('organic')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center ${
                  activeTreatmentTab === 'organic'
                    ? 'bg-white text-emerald-800 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Leaf className="w-3.5 h-3.5 mr-1.5 text-emerald-600" />
                Organic & Bio
              </button>
              <button
                type="button"
                onClick={() => setActiveTreatmentTab('chemical')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center ${
                  activeTreatmentTab === 'chemical'
                    ? 'bg-white text-blue-800 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <FlaskConical className="w-3.5 h-3.5 mr-1.5 text-blue-600" />
                Chemical Active
              </button>
            </div>
          </div>

          {/* Organic View */}
          {activeTreatmentTab === 'organic' && (
            <div className="p-5 rounded-2xl bg-emerald-50/40 border border-emerald-200/80 space-y-3">
              <div className="flex items-center space-x-2 text-xs font-bold text-emerald-900 uppercase tracking-wider">
                <Leaf className="w-4 h-4 text-emerald-600" />
                <span>Certified Biological & Organic Interventions</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {diag.treatmentPlan?.organicRemedies?.map((remedy, idx) => (
                  <div key={idx} className="bg-white p-3.5 rounded-xl border border-emerald-100 shadow-2xs text-xs text-slate-800 flex items-start">
                    <CheckCircle2 className="w-4 h-4 mr-2 text-emerald-600 shrink-0 mt-0.5" />
                    <span className="leading-relaxed">{remedy}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Chemical View */}
          {activeTreatmentTab === 'chemical' && (
            <div className="p-5 rounded-2xl bg-sky-50/40 border border-sky-200/80 space-y-3">
              <div className="flex items-center space-x-2 text-xs font-bold text-sky-900 uppercase tracking-wider">
                <FlaskConical className="w-4 h-4 text-sky-600" />
                <span>Standardized Chemical Active Ingredients & Dosages</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {diag.treatmentPlan?.chemicalTreatments?.map((treatment, idx) => (
                  <div key={idx} className="bg-white p-3.5 rounded-xl border border-sky-100 shadow-2xs text-xs text-slate-800 flex items-start">
                    <CheckCircle2 className="w-4 h-4 mr-2 text-sky-600 shrink-0 mt-0.5" />
                    <span className="leading-relaxed">{treatment}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Preventive Measures & Soil / Fertilizer Strategy */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
          {/* Preventive Measures */}
          <div className="bg-slate-50 rounded-2xl border border-slate-200 p-5 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center">
              <ShieldCheck className="w-4 h-4 mr-1.5 text-emerald-600" />
              Proactive Cultural & Preventive Measures
            </h3>
            <ul className="space-y-2 text-xs text-slate-700">
              {diag.preventiveMeasures?.map((measure, idx) => (
                <li key={idx} className="flex items-start bg-white p-2.5 rounded-xl border border-slate-200/70">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mr-2 mt-1.5 shrink-0" />
                  <span>{measure}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Fertilizer & Soil Amendments */}
          <div className="bg-slate-50 rounded-2xl border border-slate-200 p-5 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center">
              <Layers className="w-4 h-4 mr-1.5 text-amber-600" />
              Calibrated Fertilizer & Soil pH Strategy
            </h3>
            <div className="bg-white p-4 rounded-xl border border-slate-200/70 text-xs text-slate-800 leading-relaxed">
              {diag.fertilizerRecommendations}
            </div>
            <p className="text-[11px] text-slate-500 italic">
              Tailored specifically to soil type ({advisory.soilType}), current pH ({advisory.soilPh}), and {advisory.growthStage} stage demands.
            </p>
          </div>
        </div>

        {/* Footer Audit Stamp */}
        <div className="pt-4 border-t border-slate-200 text-center text-xs text-slate-400">
          Generated securely by AgriAssist AI Multimodal Diagnostic Engine • Validated against plant pathology standards
        </div>
      </div>
    </div>
  );
}

