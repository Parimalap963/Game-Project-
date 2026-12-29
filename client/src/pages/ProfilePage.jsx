import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { 
  User, 
  MapPin, 
  PlusCircle, 
  Database, 
  Cpu, 
  CheckCircle2, 
  AlertCircle, 
  ShieldCheck, 
  FlaskConical,
  Activity,
  Layers
} from 'lucide-react';

export default function ProfilePage() {
  const { user } = useAuth();
  const [farms, setFarms] = useState([]);
  const [loadingFarms, setLoadingFarms] = useState(true);
  const [systemHealth, setSystemHealth] = useState(null);

  // New farm modal / form state
  const [showAddFarm, setShowAddFarm] = useState(false);
  const [farmName, setFarmName] = useState('');
  const [location, setLocation] = useState('');
  const [totalAreaAcres, setTotalAreaAcres] = useState('');
  const [submittingFarm, setSubmittingFarm] = useState(false);
  const [farmError, setFarmError] = useState('');

  const loadData = async () => {
    try {
      setLoadingFarms(true);
      const [farmsRes, healthRes] = await Promise.all([
        api.farms.list().catch(() => ({ farms: [] })),
        api.system.checkHealth().catch(() => null)
      ]);

      if (farmsRes.success && farmsRes.farms) {
        setFarms(farmsRes.farms);
      }
      if (healthRes) {
        setSystemHealth(healthRes);
      }
    } catch (err) {
      console.error('Error loading profile data:', err);
    } finally {
      setLoadingFarms(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreateFarm = async (e) => {
    e.preventDefault();
    setFarmError('');

    if (!farmName.trim() || !location.trim() || !totalAreaAcres) {
      setFarmError('Please fill in all farm information fields.');
      return;
    }

    setSubmittingFarm(true);
    try {
      const res = await api.farms.create({
        farmName: farmName.trim(),
        location: location.trim(),
        totalAreaAcres: Number(totalAreaAcres)
      });

      if (res.success && res.farm) {
        setFarms(prev => [res.farm, ...prev]);
        setFarmName('');
        setLocation('');
        setTotalAreaAcres('');
        setShowAddFarm(false);
      }
    } catch (err) {
      setFarmError(err.message || 'Failed to create farm.');
    } finally {
      setSubmittingFarm(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
          User Settings & Farm Holdings
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Manage your agricultural plots and inspect system integration status.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: User Profile + System Status */}
        <div className="lg:col-span-5 space-y-6">
          {/* User Profile Card */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-5">
            <div className="flex items-center space-x-4">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-500 to-green-700 flex items-center justify-center text-white text-xl font-black shadow-md shadow-emerald-500/20">
                {user?.fullName?.charAt(0) || 'U'}
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-900">{user?.fullName || 'Agriculturalist'}</h2>
                <p className="text-xs text-slate-500">{user?.email}</p>
                <div className="mt-1.5 flex items-center">
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 capitalize">
                    {user?.role === 'agronomist' ? (
                      <>
                        <FlaskConical className="w-3.5 h-3.5 mr-1 text-emerald-700" />
                        Certified Agronomist
                      </>
                    ) : (
                      <>
                        <ShieldCheck className="w-3.5 h-3.5 mr-1 text-emerald-700" />
                        Registered Farmer
                      </>
                    )}
                  </span>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 bg-slate-50 rounded-xl">
                <span className="text-slate-400 block text-[10px] uppercase font-bold">User Identifier</span>
                <span className="font-mono text-slate-700 truncate block mt-0.5" title={user?.id}>
                  {user?.id ? `${user.id.substring(0, 12)}...` : 'N/A'}
                </span>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl">
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Session Security</span>
                <span className="text-emerald-700 font-bold block mt-0.5">JWT 24h Active</span>
              </div>
            </div>
          </div>

          {/* System & API Diagnostics Card */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center">
              <Activity className="w-4 h-4 mr-1.5 text-emerald-600" />
              Infrastructure & Engine Diagnostics
            </h3>

            <div className="space-y-2.5 text-xs">
              {/* PostgreSQL / Supabase */}
              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                <div className="flex items-center space-x-2.5">
                  <Database className="w-4 h-4 text-emerald-600" />
                  <div>
                    <p className="font-bold text-slate-800">PostgreSQL / Supabase</p>
                    <p className="text-[10px] text-slate-400">
                      {systemHealth?.database?.isPostgresConnected
                        ? 'Connected to Supabase Cloud'
                        : 'Local in-memory resilience enabled'}
                    </p>
                  </div>
                </div>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                  systemHealth?.database?.isPostgresConnected
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-amber-100 text-amber-800'
                }`}>
                  {systemHealth?.database?.isPostgresConnected ? 'Online (Postgres)' : 'Active (Resilient Mode)'}
                </span>
              </div>

              {/* Gemini SDK */}
              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                <div className="flex items-center space-x-2.5">
                  <Cpu className="w-4 h-4 text-emerald-600" />
                  <div>
                    <p className="font-bold text-slate-800">Google Gemini 2.5 Flash</p>
                    <p className="text-[10px] text-slate-400">Multimodal plant pathology model</p>
                  </div>
                </div>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                  systemHealth?.geminiSdk?.isConfigured
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-blue-100 text-blue-800'
                }`}>
                  {systemHealth?.geminiSdk?.isConfigured ? 'API Connected' : 'Botanical Fallback'}
                </span>
              </div>
            </div>

            <div className="text-[11px] text-slate-500 leading-normal pt-1">
              To configure live credentials, set <code className="bg-slate-100 px-1 py-0.5 rounded">DATABASE_URL</code> and <code className="bg-slate-100 px-1 py-0.5 rounded">GEMINI_API_KEY</code> in your <code className="bg-slate-100 px-1 py-0.5 rounded">.env</code> file.
            </div>
          </div>
        </div>

        {/* Right Column: Farms & Plots Management */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-7 shadow-xs space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Registered Farm Holdings</h2>
                <p className="text-xs text-slate-500">Acreage profiles associated with your account</p>
              </div>

              <button
                onClick={() => setShowAddFarm(!showAddFarm)}
                className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-xs flex items-center transition-all"
              >
                <PlusCircle className="w-3.5 h-3.5 mr-1.5" />
                {showAddFarm ? 'Cancel' : 'Add New Farm'}
              </button>
            </div>

            {/* Add Farm Form */}
            {showAddFarm && (
              <form onSubmit={handleCreateFarm} className="p-4 rounded-2xl bg-emerald-50/50 border border-emerald-200 space-y-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-900">
                  Register a New Plot or Farm
                </h4>

                {farmError && (
                  <p className="text-xs text-red-600 font-medium">{farmError}</p>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">
                      Farm / Plot Name
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Greenfield Organic Acreage"
                      value={farmName}
                      onChange={(e) => setFarmName(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">
                      Total Area (Acres)
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      required
                      placeholder="e.g. 15.5"
                      value={totalAreaAcres}
                      onChange={(e) => setTotalAreaAcres(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">
                    Geographic Location / Region
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Nashik Valley, Maharashtra, India"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div className="flex justify-end space-x-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setShowAddFarm(false)}
                    className="px-3 py-1.5 bg-white text-slate-600 text-xs font-semibold rounded-lg border border-slate-200 hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submittingFarm}
                    className="px-4 py-1.5 bg-emerald-600 text-white text-xs font-bold rounded-lg hover:bg-emerald-700 shadow-2xs"
                  >
                    {submittingFarm ? 'Saving...' : 'Save Farm Record'}
                  </button>
                </div>
              </form>
            )}

            {/* Farm List */}
            {loadingFarms ? (
              <div className="text-center py-8 text-xs text-slate-400">Loading farm holdings...</div>
            ) : farms.length === 0 ? (
              <div className="text-center py-8 bg-slate-50 rounded-2xl border border-dashed border-slate-200 text-xs text-slate-500">
                No farms registered yet. Click &quot;Add New Farm&quot; to link your acreage.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {farms.map((f) => (
                  <div key={f.id} className="p-4 rounded-2xl border border-slate-200 bg-slate-50/50 hover:bg-white hover:border-emerald-300 transition-all shadow-2xs">
                    <div className="flex items-center space-x-2 text-emerald-800 font-bold text-sm">
                      <MapPin className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span className="truncate">{f.farmName}</span>
                    </div>
                    <p className="text-xs text-slate-500 mt-1 pl-6">{f.location}</p>
                    <div className="mt-3 pt-2.5 border-t border-slate-200/70 flex justify-between text-xs text-slate-600 pl-6">
                      <span className="font-semibold">{f.totalAreaAcres} Acres</span>
                      <span className="text-[10px] text-slate-400">
                        Added {new Date(f.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

