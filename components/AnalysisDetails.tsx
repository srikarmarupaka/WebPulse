
import React from 'react';
import { HealthReport } from '../types';

interface Props {
  report: HealthReport;
}

const AnalysisDetails: React.FC<Props> = ({ report }) => {
  const categories = [
    { id: 'performance', title: 'Performance DNA', content: report.detailedAnalysis.performance, icon: '⚡', score: report.scores.find(s => s.category === 'Performance')?.score || 0 },
    { id: 'security', title: 'Security Profile', content: report.detailedAnalysis.security, icon: '🛡️', score: report.scores.find(s => s.category === 'Security')?.score || 0 },
    { id: 'privacy', title: 'Privacy Integrity', content: report.detailedAnalysis.privacy, icon: '🔒', score: report.metrics.privacy.score },
    { id: 'eco', title: 'Environmental', content: report.detailedAnalysis.sustainability, icon: '🌿', score: report.scores.find(s => s.category === 'Eco')?.score || 0 },
    { id: 'a11y', title: 'Accessibility', content: report.detailedAnalysis.accessibility, icon: '♿', score: report.metrics.a11y.score },
  ];

  return (
    <div className="space-y-8">
      <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.3em] px-2 mb-6">Deep Audit Breakdown</h3>
      <div className="space-y-4">
        {categories.map((cat) => (
          <div key={cat.id} className="bg-slate-500/5 p-8 rounded-[2.5rem] border border-slate-500/10 group hover:border-indigo-500/30 transition-all">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-4">
                <span className="text-2xl">{cat.icon}</span>
                <h4 className="font-black text-slate-400 group-hover:text-indigo-500 transition-colors text-[10px] uppercase tracking-widest">{cat.title}</h4>
              </div>
              <span className={`text-xs font-black ${cat.score >= 90 ? 'text-emerald-500' : 'text-amber-500'}`}>{cat.score}%</span>
            </div>
            <p className="text-sm text-slate-400 font-bold leading-relaxed opacity-80 group-hover:opacity-100 transition-opacity">
              {cat.content}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AnalysisDetails;
