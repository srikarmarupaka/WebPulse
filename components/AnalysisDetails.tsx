
import React from 'react';
import { HealthReport } from '../types';

interface Props {
  report: HealthReport;
}

const AnalysisDetails: React.FC<Props> = ({ report }) => {
  const categories = [
    { id: 'performance', title: 'Performance', content: report.detailedAnalysis.performance, icon: '⚡', score: report.metrics.vitals.lcp ? report.scores.find(s => s.category === 'Performance')?.score : 0 },
    { id: 'a11y', title: 'Accessibility', content: report.detailedAnalysis.accessibility, icon: '♿', score: report.metrics.a11y.score },
    { id: 'bp', title: 'Best Practices', content: report.detailedAnalysis.bestPractices, icon: '✅', score: report.metrics.bestPractices.score },
    { id: 'seo', title: 'SEO', content: report.detailedAnalysis.seo, icon: '🔍', score: report.metrics.seo.score },
    { id: 'pwa', title: 'PWA', content: report.detailedAnalysis.pwa, icon: '📱', score: report.metrics.pwa.score },
  ];

  return (
    <div className="space-y-6">
      <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest px-1 mb-6">Deep Audit Breakdown</h3>
      <div className="grid grid-cols-1 gap-4">
        {categories.map((cat) => (
          <div key={cat.id} className="bg-slate-500/5 p-6 rounded-[2rem] border border-slate-500/10 group hover:bg-indigo-500/5 hover:border-indigo-500/20 transition-all">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-4">
                <span className="text-xl">{cat.icon}</span>
                <h4 className="font-black text-slate-500 group-hover:text-indigo-500 transition-colors text-xs uppercase tracking-widest">{cat.title}</h4>
              </div>
              <span className={`text-xs font-black ${cat.score && cat.score >= 90 ? 'text-emerald-500' : 'text-amber-500'}`}>{cat.score}%</span>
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
