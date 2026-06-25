import React from 'react';

const StatsCard = ({ title, value, icon: Icon, trend, trendUp, description, colorClass = "text-blue-600", bgClass = "bg-blue-100" }) => {
  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 hover:shadow-md transition-shadow">
      <div className="flex justify-between items-start mb-4">
        <div>
          <p className="text-sm font-medium text-slate-500 mb-1">{title}</p>
          <h3 className="text-3xl font-bold text-slate-900">{value}</h3>
        </div>
        <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${bgClass}`}>
          <Icon className={`w-6 h-6 ${colorClass}`} />
        </div>
      </div>
      <div className="flex items-center text-sm">
        {trend && (
          <span className={`font-medium ${trendUp ? 'text-green-600' : 'text-red-500'} flex items-center`}>
            {trendUp ? '↑' : '↓'} {Math.abs(trend)}%
          </span>
        )}
        <span className="text-slate-400 ml-2">{description}</span>
      </div>
    </div>
  );
};

export default StatsCard;
