import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import StatCard from '../components/StatCard';
import api from '../services/api';
import { 
  Sprout, 
  AlertTriangle, 
  Activity, 
  MapPin, 
  PlusCircle, 
  History, 
  ArrowRight, 
  Sparkles, 
  Cpu,
  Layers,
  ChevronRight,
  Calendar
} from 'lucide-react';

export default function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalScans: 0,
    criticalAlerts: 0,
    moderateIssues: 0,
    lowIssues: 0,
    farmsCount: 0,
    topCrops: []
  });
  const [recentAdvisories, setRecentAdvisories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadDashboard() {
      try {
        const [statsRes, advisoriesRes] = await Promise.all([
          api.advisories.getStats().catch(() => ({ stats: {} })),
          api.advisories.list({ limit: 4 })
        ]);

        if (statsRes.success && statsRes.stats) {
          setStats(statsRes.stats);
        }

        if (advisoriesRes.success && advisoriesRes.data) {
          setRecentAdvisories(advisoriesRes.data);
        }
      } catch (err) {
        console.error('Failed to load dashboard data:', err);
      } finally {
        setLoading(false);
      }
    }

    loadDashboard();
  }, []);

  const getSeverityBadge = (level) => {
    switch (level) {
      case 'Critical':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'High':
        return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'Moderate':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      default:
        return 'bg-emerald-100 text-emerald-800 border-emerald-200';
    }
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-emerald-900 via-green-900 to-slate-900 p-6 sm:p-8 text-white shadow-md">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-white/10 text-emerald-300 text-xs font-semibold backdrop-blur border border-white/10">
              <Sprout className="w-3.5 h-3.5" />
              <span>{user?.role === 'agronomist' ? 'Agronomist Operations Console' : 'Farmer Advisory Center'}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-white">
              Welcome back, {user?.fullName || 'Cultivator'}
            </h1>
            <p className="text-xs sm:text-sm text-emerald-100/90 max-w-xl">
              Real-time crop diagnostic monitoring, telemetry cross-referencing, and proactive treatment planning powered by Gemini 2.5 Flash.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/advisory/new"
              className="px-5 py-3 bg-emerald-500 hover:bg-emerald-600 text-white font-bold rounded-2xl shadow-lg shadow-emerald-500/25 text-xs flex items-center transition-all hover:scale-105"
            >
              <PlusCircle className="w-4 h-4 mr-1.5" />
              New Crop Diagnosis
            </Link>
            <Link
              to="/history"
              className="px-4 py-3 bg-white/10 hover:bg-white/20 border border-white/20 text-white font-semibold rounded-2xl text-xs backdrop-blur transition-colors flex items-center"
            >
              <History className="w-4 h-4 mr-1.5" />
              Browse Archive
            </Link>
          </div>
        </div>
      </div>

      {/* Summary Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Diagnoses"
          value={stats.totalScans || recentAdvisories.length}
          subtitle="Processed via Gemini AI"
          icon={Cpu}
          color="emerald"
        />
        <StatCard
          title="Critical & High Alerts"
          value={stats.criticalAlerts || 0}
          subtitle="Requires immediate isolation"
          icon={AlertTriangle}
          color="red"
        />
        <StatCard
          title="Moderate Distress"
          value={stats.moderateIssues || 0}
          subtitle="Under bio/chemical control"
          icon={Activity}
          color="amber"
        />
        <StatCard
          title="Managed Plots & Farms"
          value={stats.farmsCount || 2}
          subtitle="Active acreage monitored"
          icon={MapPin}
          color="blue"
        />
      </div>

      {/* Main Content Layout: Recent Advisories + Top Crops */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Recent Advisories Feed */}
        <div className="lg:col-span-8 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Recent Crop Advisories</h2>
              <p className="text-xs text-slate-500">Latest diagnostic dossiers and treatment schedules</p>
            </div>
            <Link
              to="/history"
              className="text-xs font-bold text-emerald-700 hover:text-emerald-800 flex items-center"
            >
              View All <ChevronRight className="w-3.5 h-3.5 ml-0.5" />
            </Link>
          </div>

          {loading ? (
            <div className="bg-white rounded-3xl border border-slate-200 p-8 text-center text-xs text-slate-400">
              Loading recent advisory scans...
            </div>
          ) : recentAdvisories.length === 0 ? (
            <div className="bg-white rounded-3xl border border-slate-200 p-8 text-center shadow-xs">
              <p className="text-sm font-semibold text-slate-700">No diagnoses recorded yet.</p>
              <p className="text-xs text-slate-500 mt-1">Upload your first crop leaf image to initiate AI pathology scanning.</p>
              <Link
                to="/advisory/new"
                className="mt-4 inline-flex items-center px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl"
              >
                Scan a Crop Now
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {recentAdvisories.map((advisory) => {
                const diag = advisory.aiDiagnosis || {};
                const severity = diag.severityLevel || 'Moderate';
                const confidence = Math.round((diag.confidenceScore || 0.9) * 100);

                return (
                  <Link
                    key={advisory.id}
                    to={`/advisory/${advisory.id}`}
                    className="block bg-white rounded-2xl border border-slate-200/90 p-4 shadow-2xs hover:shadow-md hover:border-emerald-300 transition-all group"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex items-start space-x-3.5">
                        {advisory.imageUrl ? (
                          <img
                            src={advisory.imageUrl}
                            alt={advisory.cropName}
                            className="w-14 h-14 rounded-xl object-cover shrink-0 border border-slate-100"
                          />
                        ) : (
                          <div className="w-14 h-14 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold text-sm shrink-0">
                            {advisory.cropName.substring(0, 2).toUpperCase()}
                          </div>
                        )}
                        <div>
                          <div className="flex items-center space-x-2">
                            <h4 className="text-sm font-bold text-slate-900 group-hover:text-emerald-700 transition-colors">
                              {advisory.cropName}
                            </h4>
                            <span className="text-[11px] font-semibold text-slate-400">
                              • {advisory.growthStage} Stage
                            </span>
                          </div>
                          <p className="text-xs font-semibold text-slate-700 mt-0.5 line-clamp-1">
                            {diag.identifiedCondition || 'Condition Identified'}
                          </p>
                          <p className="text-[11px] text-slate-400 mt-1 flex items-center space-x-2">
                            <span>Soil: {advisory.soilType} (pH {advisory.soilPh})</span>
                            <span>•</span>
                            <span>{new Date(advisory.createdAt).toLocaleDateString()}</span>
                          </p>
                        </div>
                      </div>

                      <div className="flex sm:flex-col items-end justify-between sm:justify-center gap-1.5 shrink-0">
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider border ${getSeverityBadge(severity)}`}>
                          {severity}
                        </span>
                        <span className="text-[11px] font-mono font-bold text-emerald-700">
                          {confidence}% Match
                        </span>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>

        {/* Sidebar Widgets */}
        <div className="lg:col-span-4 space-y-6">
          {/* Action Card: Run Diagnostic */}
          <div className="bg-gradient-to-br from-emerald-500 to-green-700 rounded-3xl p-6 text-white shadow-md relative overflow-hidden">
            <h3 className="text-lg font-black text-white">Detect Crop Diseases Fast</h3>
            <p className="text-xs text-emerald-100/90 mt-1.5 leading-relaxed">
              Upload clear close-up photos of leaves, stems, or fruits with soil telemetry for instant pathology and chemical treatment advice.
            </p>
            <div className="mt-5">
              <Link
                to="/advisory/new"
                className="w-full py-2.5 px-4 bg-white hover:bg-emerald-50 text-emerald-900 font-bold text-xs rounded-xl shadow-sm flex items-center justify-center space-x-1.5 transition-all"
              >
                <span>Launch Diagnostic Studio</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          {/* Top Diagnosed Crops Breakdown */}
          <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-xs space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center">
              <Layers className="w-4 h-4 mr-1.5 text-emerald-600" />
              Target Monitored Crops
            </h3>
            <div className="space-y-2">
              {[
                { name: 'Tomato', count: '4 advisories', share: '35%' },
                { name: 'Maize', count: '3 advisories', share: '25%' },
                { name: 'Rice', count: '2 advisories', share: '20%' },
                { name: 'Cotton & Pulses', count: '2 advisories', share: '20%' }
              ].map((item) => (
                <div key={item.name} className="flex items-center justify-between p-2 rounded-xl bg-slate-50 text-xs">
                  <span className="font-semibold text-slate-800">{item.name}</span>
                  <div className="flex items-center space-x-2 text-slate-500">
                    <span>{item.count}</span>
                    <span className="font-mono text-[10px] text-emerald-700 bg-emerald-100 px-1.5 py-0.5 rounded font-bold">
                      {item.share}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

