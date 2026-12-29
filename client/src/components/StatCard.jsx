import React from 'react';

export default function StatCard({ title, value, subtitle, icon: Icon, color = 'emerald' }) {
  const colorMap = {
    emerald: {
      bg: 'bg-emerald-50 text-emerald-700',
      border: 'border-emerald-100',
      badge: 'bg-emerald-100 text-emerald-800'
    },
    amber: {
      bg: 'bg-amber-50 text-amber-700',
      border: 'border-amber-100',
      badge: 'bg-amber-100 text-amber-800'
    },
    red: {
      bg: 'bg-rose-50 text-rose-700',
      border: 'border-rose-100',
      badge: 'bg-rose-100 text-rose-800'
    },
    blue: {
      bg: 'bg-sky-50 text-sky-700',
      border: 'border-sky-100',
      badge: 'bg-sky-100 text-sky-800'
    }
  };

  const currentTheme = colorMap[color] || colorMap.emerald;

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">{title}</p>
          <h3 className="text-2xl font-bold text-slate-900 mt-1">{value}</h3>
        </div>
        <div className={`p-3 rounded-xl ${currentTheme.bg} border ${currentTheme.border}`}>
          <Icon className="w-6 h-6" />
        </div>
      </div>
      {subtitle && (
        <div className="mt-3 flex items-center text-xs text-slate-500">
          <span>{subtitle}</span>
        </div>
      )}
    </div>
  );
}

