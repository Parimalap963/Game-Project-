import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import AdvisoryResultCard from '../components/AdvisoryResultCard';
import api from '../services/api';
import { ArrowLeft, AlertCircle, PlusCircle, History } from 'lucide-react';

export default function AdvisoryDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [advisory, setAdvisory] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchAdvisory() {
      try {
        setLoading(true);
        setError(null);
        const res = await api.advisories.get(id);
        if (res.success && res.advisory) {
          setAdvisory(res.advisory);
        } else {
          setError(res.message || 'Advisory report not found.');
        }
      } catch (err) {
        setError(err.message || 'Failed to load advisory report.');
      } finally {
        setLoading(false);
      }
    }

    if (id) {
      fetchAdvisory();
    }
  }, [id]);

  const handleDelete = async (advId) => {
    if (!window.confirm('Are you sure you want to permanently delete this crop advisory record?')) {
      return;
    }

    try {
      await api.advisories.delete(advId);
      navigate('/history');
    } catch (err) {
      alert(err.message || 'Failed to delete advisory.');
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Navigation Bar */}
      <div className="flex items-center justify-between no-print">
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center text-xs font-semibold text-slate-500 hover:text-emerald-700 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5 mr-1" /> Back
        </button>

        <div className="flex items-center space-x-2">
          <Link
            to="/advisory/new"
            className="px-3 py-1.5 bg-emerald-50 text-emerald-800 hover:bg-emerald-100 rounded-xl text-xs font-bold transition-colors flex items-center"
          >
            <PlusCircle className="w-3.5 h-3.5 mr-1" /> New Diagnosis
          </Link>
          <Link
            to="/history"
            className="px-3 py-1.5 bg-slate-100 text-slate-700 hover:bg-slate-200 rounded-xl text-xs font-bold transition-colors flex items-center"
          >
            <History className="w-3.5 h-3.5 mr-1" /> History Archive
          </Link>
        </div>
      </div>

      {loading ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-16 text-center shadow-xs">
          <div className="w-8 h-8 border-3 border-emerald-600 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-xs font-bold text-slate-700">Loading Diagnostic Dossier...</p>
        </div>
      ) : error ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center shadow-xs space-y-4">
          <div className="w-12 h-12 mx-auto rounded-full bg-red-100 text-red-600 flex items-center justify-center">
            <AlertCircle className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-900">Unable to Load Advisory</h3>
            <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">{error}</p>
          </div>
          <Link
            to="/history"
            className="inline-flex items-center px-4 py-2 bg-emerald-600 text-white text-xs font-bold rounded-xl"
          >
            Return to Advisory Archive
          </Link>
        </div>
      ) : (
        <AdvisoryResultCard advisory={advisory} onDelete={handleDelete} />
      )}
    </div>
  );
}

