
import React from 'react';
import { WaterfallRequest } from '../types';

interface Props {
  requests: WaterfallRequest[];
  totalTime: number;
}

const WaterfallChart: React.FC<Props> = ({ requests, totalTime }) => {
  const getTypeColor = (type: string) => {
    switch (type) {
      case 'document': return 'from-cyan-400 to-blue-600 shadow-blue-500/20';
      case 'script': return 'from-amber-300 to-orange-500 shadow-orange-500/20';
      case 'style': return 'from-fuchsia-400 to-purple-600 shadow-purple-500/20';
      case 'image': return 'from-emerald-300 to-teal-500 shadow-teal-500/20';
      case 'font': return 'from-rose-400 to-pink-600 shadow-pink-500/20';
      default: return 'from-slate-400 to-slate-600 shadow-slate-500/20';
    }
  };

  const maxTime = Math.max(totalTime, ...requests.map(r => r.startTimeMs + r.durationMs), 100);
  
  // Generate time markers for the background grid (4 markers)
  const markers = [0, 0.25, 0.5, 0.75, 1];

  return (
    <div className="w-full bg-[#0a0c10] rounded-[2.5rem] overflow-hidden border border-slate-800 shadow-2xl relative">
      {/* Background Grid Lines */}
      <div className="absolute inset-0 pointer-events-none flex p-8 pl-[11rem] pr-[6rem]">
        {markers.map((m, i) => (
          <div 
            key={i} 
            className="h-full border-l border-white/5 relative"
            style={{ marginLeft: i === 0 ? '0' : '25%' }}
          >
            <span className="absolute -top-6 left-0 -translate-x-1/2 text-[8px] font-black text-slate-600 uppercase">
              {Math.round(m * maxTime)}ms
            </span>
          </div>
        ))}
      </div>

      <div className="p-8 border-b border-slate-800 flex justify-between items-center bg-slate-900/20 backdrop-blur-md relative z-10">
        <div className="flex flex-col gap-1">
          <h4 className="text-white font-black text-xs uppercase tracking-[0.3em] flex items-center gap-3">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-500"></span>
            </span>
            Edge Asset Waterfall
          </h4>
          <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">Network profiling & resource scheduling</span>
        </div>
        <div className="flex flex-col items-end">
          <span className="text-[10px] text-indigo-400 font-black uppercase tracking-widest">Total: {maxTime}ms</span>
          <div className="h-1 w-24 bg-slate-800 rounded-full mt-1 overflow-hidden">
             <div className="h-full bg-indigo-500 w-full animate-pulse"></div>
          </div>
        </div>
      </div>

      <div className="overflow-x-auto relative z-10">
        <div className="min-w-[800px] p-8 space-y-3">
          {requests.map((req, idx) => {
            const leftPercent = (req.startTimeMs / maxTime) * 100;
            const widthPercent = (req.durationMs / maxTime) * 100;

            return (
              <div key={idx} className="flex items-center text-[10px] group h-6">
                <div className="w-36 truncate text-slate-400 font-black pr-4 group-hover:text-white transition-colors uppercase tracking-tighter" title={req.name}>
                  {req.name}
                </div>
                <div className="flex-1 h-3 bg-slate-900/50 rounded-sm relative overflow-visible">
                  <div 
                    className={`absolute h-full rounded-sm bg-gradient-to-r ${getTypeColor(req.type)} shadow-lg opacity-80 group-hover:opacity-100 group-hover:scale-y-125 transition-all duration-500 ease-out cursor-help`}
                    style={{ 
                      left: `${leftPercent}%`, 
                      width: `${Math.max(widthPercent, 1)}%` 
                    }}
                  >
                    {/* Tooltip on hover */}
                    <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-slate-900 text-white px-2 py-1 rounded text-[9px] font-black opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity border border-slate-700 whitespace-nowrap z-50 shadow-2xl">
                      {req.name} • {req.durationMs}ms
                    </div>
                  </div>
                </div>
                <div className="w-16 text-right text-slate-500 font-black ml-4 group-hover:text-indigo-400 transition-colors">
                  {req.durationMs}ms
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="px-8 py-6 bg-slate-950/40 flex flex-wrap gap-x-8 gap-y-3 border-t border-slate-800 relative z-10">
        {[
          { type: 'document', label: 'HTML Main' },
          { type: 'script', label: 'JavaScript' },
          { type: 'style', label: 'Stylesheets' },
          { type: 'image', label: 'Media Assets' },
          { type: 'font', label: 'Typography' },
          { type: 'other', label: 'XHR / Other' }
        ].map(item => (
          <div key={item.type} className="flex items-center gap-3">
            <div className={`w-3 h-3 rounded-sm bg-gradient-to-br ${getTypeColor(item.type)}`}></div>
            <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{item.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default WaterfallChart;
