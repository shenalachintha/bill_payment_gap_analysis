import React from 'react';
import { BarChart3 } from 'lucide-react';

const EmptyState = ({
  title = 'No data available',
  description = 'There is no data to display at this time.',
  icon: Icon = BarChart3,
}) => {
  return (
    <div className="flex flex-col items-center justify-center py-20 space-y-4 text-center px-4">
      <div className="w-14 h-14 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center">
        <Icon className="w-7 h-7 text-slate-400" />
      </div>
      <div>
        <p className="text-base font-semibold text-slate-600">{title}</p>
        <p className="text-sm text-slate-400 mt-1 max-w-sm">{description}</p>
      </div>
    </div>
  );
};

export default EmptyState;
