import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import AdvisoryHistoryTable from '../components/AdvisoryHistoryTable';
import api from '../services/api';
import { PlusCircle, Download, FileSpreadsheet, AlertCircle } from 'lucide-react';

export default function HistoryPage() {
  const [advisories, setAdvisories] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 9, total: 0, totalPages: 1 });
  const [filters, setFilters] = useState({ search: '', severity: 'All', soilType: 'All', crop: 'All' });
  const [loading, setLoading] = useState(true);

  const fetchAdvisories = async (page = 1) => {
    try {
      setLoading(true);
      const res = await api.advisories.list({
        page,
        limit: 9,
        search: filters.search,
        severity: filters.severity,
        soilType: filters.soilType,
        crop: filters.crop
      });

      if (res.success && res.data) {
        setAdvisories(res.data);
        setPagination(res.pagination || { page, limit: 9, total: res.data.length, totalPages: 1 });
      }
    } catch (err) {
      console.error('Error fetching advisories archive:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdvisories(1);
  }, [filters]);

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const handlePageChange = (newPage) => {
    fetchAdvisories(newPage);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this advisory report?')) {
      return;
    }

    try {
      await api.advisories.delete(id);
      fetchAdvisories(pagination.page);
    } catch (err) {
      alert(err.message || 'Failed to delete advisory.');
    }
  };

  const handleExportCSV = () => {
    if (advisories.length === 0) return;

    const headers = ['Crop', 'Growth Stage', 'Soil Type', 'Soil pH', 'Irrigation', 'Condition', 'Severity', 'Confidence', 'Date'];
    const rows = advisories.map(a => [
      `"${a.cropName}"`,
      `"${a.growthStage}"`,
      `"${a.soilType}"`,
      a.soilPh,
      `"${a.irrigationMethod}"`,
      `"${a.aiDiagnosis?.identifiedCondition || ''}"`,
      `"${a.aiDiagnosis?.severityLevel || ''}"`,
      `${Math.round((a.aiDiagnosis?.confidenceScore || 0.9) * 100)}%`,
      `"${new Date(a.createdAt).toISOString()}"`
    ]);

    const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `agriassist_advisories_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            Advisory History & Pathology Archive
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Search, filter, and review historical diagnostic dossiers with strict data isolation.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          {advisories.length > 0 && (
            <button
              onClick={handleExportCSV}
              className="px-3.5 py-2 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 font-bold text-xs rounded-xl shadow-2xs flex items-center transition-colors"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 mr-1.5 text-emerald-600" />
              Export CSV
            </button>
          )}
          <Link
            to="/advisory/new"
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-sm flex items-center transition-all"
          >
            <PlusCircle className="w-3.5 h-3.5 mr-1.5" />
            New Diagnosis
          </Link>
        </div>
      </div>

      {/* Main Table / Grid Component */}
      {loading ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-16 text-center shadow-xs">
          <div className="w-8 h-8 border-3 border-emerald-600 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-xs font-bold text-slate-700">Loading Archive Records...</p>
        </div>
      ) : (
        <AdvisoryHistoryTable
          advisories={advisories}
          pagination={pagination}
          onPageChange={handlePageChange}
          filters={filters}
          onFilterChange={handleFilterChange}
          onDelete={handleDelete}
        />
      )}
    </div>
  );
}

