
import React from 'react';
import { HealthReport } from '../types';

interface Props {
  report: HealthReport;
}

const AnalysisDetails: React.FC<Props> = ({ report }) => {
  const categories = [
    { id: 'performance', title: 'Compute & Vitals', content: report.detailedAnalysis.performance, icon: '⚡', score: report.scores[0].score },
    { id: 'seo', title: 'Knowledge Semantic', content: report.detailedAnalysis.seo, icon: '🧠', score: report.scores[3].score },
    { id: 'security', title: 'Protocol Security', content: report.detailedAnalysis.security, icon: '🛡️', score: report.scores[2].score },
    { id: 'accessibility', title: 'Universal Inclusion', content: report.detailedAnalysis.accessibility, icon: '♿', score: report.scores[1].score },
  ];

  return (
    <div className="space-y-6">
      <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest px-1 mb-6">Deep Context Analysis</h3>
      <div className="grid grid-cols-1 gap-4">
        {categories.map((cat) => (
          <div key={cat.id} className="bg-slate-500/5 p-6 rounded-[2rem] border border-slate-500/10 group hover:bg-indigo-500/5 hover:border-indigo-500/20 transition-all">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-4">
                <span className="text-xl">{cat.icon}</span>
                <h4 className="font-black text-slate-500 group-hover:text-indigo-500 transition-colors text-xs uppercase tracking-widest">{cat.title}</h4>
              </div>
              <span className={`text-xs font-black ${cat.score >= 90 ? 'text-emerald-500' : 'text-amber-500'}`}>{cat.score}%</span>
            </div>
            <p className="text-sm text-slate-400 leading-relaxed font-bold opacity-80 group-hover:opacity-100 transition-opacity">
              {cat.content}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AnalysisDetails;
