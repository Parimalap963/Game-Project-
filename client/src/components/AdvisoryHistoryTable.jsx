import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  Search, 
  Filter, 
  Calendar, 
  ChevronRight, 
  ChevronLeft, 
  LayoutGrid, 
  Table as TableIcon,
  Trash2,
  AlertTriangle,
  CheckCircle2,
  Activity,
  ExternalLink
} from 'lucide-react';

export default function AdvisoryHistoryTable({
  advisories = [],
  pagination = {},
  onPageChange,
  filters,
  onFilterChange,
  onDelete
}) {
  const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'table'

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
    <div className="space-y-6">
      {/* Search & Filter Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
        {/* Search Input */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search by crop, disease, or symptom..."
            value={filters.search || ''}
            onChange={(e) => onFilterChange('search', e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Severity Filter */}
          <select
            value={filters.severity || 'All'}
            onChange={(e) => onFilterChange('severity', e.target.value)}
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          >
            <option value="All">All Severities</option>
            <option value="Critical">Critical</option>
            <option value="High">High</option>
            <option value="Moderate">Moderate</option>
            <option value="Low">Low</option>
          </select>

          {/* Soil Type Filter */}
          <select
            value={filters.soilType || 'All'}
            onChange={(e) => onFilterChange('soilType', e.target.value)}
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          >
            <option value="All">All Soil Types</option>
            <option value="Alluvial">Alluvial</option>
            <option value="Black">Black</option>
            <option value="Red">Red</option>
            <option value="Laterite">Laterite</option>
            <option value="Sandy">Sandy</option>
            <option value="Clayey">Clayey</option>
          </select>

          {/* View Toggle */}
          <div className="flex p-1 bg-slate-100 rounded-xl space-x-1">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded-lg text-xs transition-colors ${
                viewMode === 'grid' ? 'bg-white shadow-xs text-emerald-800' : 'text-slate-500 hover:text-slate-800'
              }`}
              title="Grid Cards"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={`p-1.5 rounded-lg text-xs transition-colors ${
                viewMode === 'table' ? 'bg-white shadow-xs text-emerald-800' : 'text-slate-500 hover:text-slate-800'
              }`}
              title="Table View"
            >
              <TableIcon className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Advisory Content (Grid or Table) */}
      {advisories.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center shadow-xs">
          <div className="w-16 h-16 mx-auto rounded-full bg-slate-100 flex items-center justify-center text-slate-400 mb-4">
            <Search className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold text-slate-800">No Advisory Reports Found</h3>
          <p className="text-sm text-slate-500 mt-1 max-w-sm mx-auto">
            Try adjusting your search criteria, or start a new crop pathology scan.
          </p>
          <div className="mt-6">
            <Link
              to="/advisory/new"
              className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-sm transition-all"
            >
              New Crop Diagnosis
            </Link>
          </div>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {advisories.map((advisory) => {
            const diag = advisory.aiDiagnosis || {};
            const severity = diag.severityLevel || 'Moderate';
            const confidence = Math.round((diag.confidenceScore || 0.9) * 100);

            return (
              <div
                key={advisory.id}
                className="bg-white rounded-2xl border border-slate-200/90 shadow-xs hover:shadow-md transition-all flex flex-col justify-between overflow-hidden group"
              >
                <div>
                  {/* Thumbnail / Header */}
                  {advisory.imageUrl ? (
                    <div className="relative h-44 overflow-hidden bg-slate-100">
                      <img
                        src={advisory.imageUrl}
                        alt={advisory.cropName}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <div className="absolute top-3 right-3">
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider border shadow-xs ${getSeverityBadge(severity)}`}>
                          {severity}
                        </span>
                      </div>
                      <div className="absolute bottom-2 left-3 bg-black/60 backdrop-blur px-2 py-0.5 rounded text-[10px] text-white font-medium">
                        {advisory.growthStage} Stage
                      </div>
                    </div>
                  ) : (
                    <div className="h-24 bg-gradient-to-r from-emerald-800 to-green-700 p-4 relative flex items-center justify-between text-white">
                      <div>
                        <span className="text-xs uppercase font-semibold text-emerald-200">{advisory.growthStage} Stage</span>
                        <h4 className="text-lg font-bold">{advisory.cropName}</h4>
                      </div>
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider border ${getSeverityBadge(severity)}`}>
                        {severity}
                      </span>
                    </div>
                  )}

                  {/* Body Content */}
                  <div className="p-4 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <h4 className="text-base font-bold text-slate-900 group-hover:text-emerald-700 transition-colors">
                        {advisory.cropName}
                      </h4>
                      <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                        {confidence}% Match
                      </span>
                    </div>

                    <p className="text-xs font-bold text-slate-800 line-clamp-1">
                      {diag.identifiedCondition || 'Condition Identified'}
                    </p>

                    <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                      {diag.diagnosisSummary || advisory.observedSymptoms}
                    </p>

                    <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
                      <span>Soil: {advisory.soilType} (pH {advisory.soilPh})</span>
                      <span className="flex items-center">
                        <Calendar className="w-3 h-3 mr-1" />
                        {new Date(advisory.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Card Footer Actions */}
                <div className="p-3 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
                  <Link
                    to={`/advisory/${advisory.id}`}
                    className="text-xs font-bold text-emerald-700 hover:text-emerald-800 flex items-center"
                  >
                    View Full Advisory <ChevronRight className="w-3.5 h-3.5 ml-0.5" />
                  </Link>

                  {onDelete && (
                    <button
                      onClick={() => onDelete(advisory.id)}
                      className="p-1 text-slate-400 hover:text-red-600 rounded transition-colors"
                      title="Delete Report"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* Detailed Table View */
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
              <thead className="bg-slate-50 font-bold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-3.5">Crop & Stage</th>
                  <th className="px-4 py-3.5">Identified Pathology</th>
                  <th className="px-4 py-3.5">Severity</th>
                  <th className="px-4 py-3.5">Soil & pH</th>
                  <th className="px-4 py-3.5">Confidence</th>
                  <th className="px-4 py-3.5">Date</th>
                  <th className="px-4 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {advisories.map((advisory) => {
                  const diag = advisory.aiDiagnosis || {};
                  const severity = diag.severityLevel || 'Moderate';
                  const confidence = Math.round((diag.confidenceScore || 0.9) * 100);

                  return (
                    <tr key={advisory.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="px-4 py-3 font-semibold text-slate-900">
                        {advisory.cropName}
                        <span className="block text-[11px] font-normal text-slate-400">{advisory.growthStage}</span>
                      </td>
                      <td className="px-4 py-3 text-slate-800 font-medium">
                        {diag.identifiedCondition || 'Detected'}
                      </td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${getSeverityBadge(severity)}`}>
                          {severity}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-slate-600">
                        {advisory.soilType} (pH {advisory.soilPh})
                      </td>
                      <td className="px-4 py-3 font-mono font-bold text-emerald-700">
                        {confidence}%
                      </td>
                      <td className="px-4 py-3 text-slate-500">
                        {new Date(advisory.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-3 text-right space-x-2">
                        <Link
                          to={`/advisory/${advisory.id}`}
                          className="inline-flex items-center px-2.5 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-semibold rounded-lg text-xs"
                        >
                          Review <ExternalLink className="w-3 h-3 ml-1" />
                        </Link>
                        {onDelete && (
                          <button
                            onClick={() => onDelete(advisory.id)}
                            className="p-1 text-slate-400 hover:text-red-600"
                            title="Delete"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Pagination Controls */}
      {pagination && pagination.totalPages > 1 && (
        <div className="flex items-center justify-between pt-2">
          <p className="text-xs text-slate-500">
            Showing Page <span className="font-semibold text-slate-800">{pagination.page}</span> of{' '}
            <span className="font-semibold text-slate-800">{pagination.totalPages}</span> ({pagination.total} total reports)
          </p>
          <div className="flex items-center space-x-2">
            <button
              disabled={pagination.page <= 1}
              onClick={() => onPageChange(pagination.page - 1)}
              className="p-2 border border-slate-200 rounded-xl bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed shadow-2xs"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="px-3 py-1.5 text-xs font-bold text-slate-800 bg-white border border-slate-200 rounded-xl">
              {pagination.page}
            </span>
            <button
              disabled={pagination.page >= pagination.totalPages}
              onClick={() => onPageChange(pagination.page + 1)}
              className="p-2 border border-slate-200 rounded-xl bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed shadow-2xs"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

