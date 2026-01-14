
import React from 'react';
import { Recommendation } from '../types';

interface Props {
  recommendations: Recommendation[];
}

const Recommendations: React.FC<Props> = ({ recommendations }) => {
  const getImpactColor = (impact: string) => {
    switch (impact.toLowerCase()) {
      case 'high': return 'bg-red-100 text-red-700 border-red-200';
      case 'medium': return 'bg-amber-100 text-amber-700 border-amber-200';
      case 'low': return 'bg-blue-100 text-blue-700 border-blue-200';
      default: return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  return (
    <div className="space-y-4">
      <h3 className="text-xl font-bold text-gray-800 mb-4">Critical Fixes & Recommendations</h3>
      <div className="grid gap-4">
        {recommendations.map((rec, idx) => (
          <div key={idx} className="p-4 bg-white border border-gray-100 rounded-xl shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between mb-2">
              <h4 className="font-bold text-gray-800">{rec.title}</h4>
              <span className={`px-2 py-0.5 rounded text-xs font-bold border ${getImpactColor(rec.impact)}`}>
                {rec.impact} Impact
              </span>
            </div>
            <p className="text-sm text-gray-600 leading-relaxed">{rec.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Recommendations;
