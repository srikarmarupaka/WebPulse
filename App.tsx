
import React, { useState, useEffect, useRef } from 'react';
import { performDiagnostic } from './services/scannerService';
import { DiagnosticState, HealthReport } from './types';
import ScoreGauge from './components/ScoreGauge';
import Recommendations from './components/Recommendations';
import AnalysisDetails from './components/AnalysisDetails';
import WaterfallChart from './components/WaterfallChart';

const App: React.FC = () => {
  const [url, setUrl] = useState('');
  const [isDark, setIsDark] = useState(false);
  const [state, setState] = useState<DiagnosticState>({
    loading: false,
    statusMessage: '',
    error: null,
    report: null,
    monitoringEnabled: false,
    lastCheckTime: null,
    history: []
  });

  const reportRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const savedHistory = localStorage.getItem('webpulse_history_v4');
    if (savedHistory) {
      try {
        setState(prev => ({ ...prev, history: JSON.parse(savedHistory) }));
      } catch (e) {
        console.error("Failed to parse local history");
      }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('webpulse_history_v4', JSON.stringify(state.history));
  }, [state.history]);

  const validateUrl = (input: string): string | null => {
    const trimmed = input.trim();
    if (!trimmed) return null;
    const urlPattern = /^(https?:\/\/)?([\w-]+\.)+[\w-]+(\/[\w- .\/?%&=]*)?$/i;
    if (!urlPattern.test(trimmed)) return null;
    let testUrl = trimmed;
    if (!/^https?:\/\//i.test(testUrl)) testUrl = 'https://' + testUrl;
    try {
      new URL(testUrl);
      return testUrl;
    } catch (e) {
      return null;
    }
  };

  const triggerDiagnostic = async (targetUrl: string) => {
    setState(prev => ({ ...prev, loading: true, error: null, statusMessage: 'Connecting to origin...' }));
    try {
      const report = await performDiagnostic(targetUrl, (msg) => {
        setState(prev => ({ ...prev, statusMessage: msg }));
      });
      setState(prev => {
        const newHistory = [report, ...prev.history.filter(h => h.url !== report.url)].slice(0, 8);
        return { ...prev, loading: false, error: null, report, history: newHistory, lastCheckTime: new Date() };
      });
    } catch (err: any) {
      setState(prev => ({ ...prev, loading: false, error: { message: 'Diagnostic failed.', type: 'Logic' }, report: null }));
    }
  };

  const handleAnalyze = (e: React.FormEvent) => {
    e.preventDefault();
    const sanitizedUrl = validateUrl(url);
    if (!sanitizedUrl) {
      setState(prev => ({ ...prev, error: { message: 'Enter a valid URL.', type: 'Format' } }));
      return;
    }
    triggerDiagnostic(sanitizedUrl);
  };

  const handleExport = () => {
    if (!reportRef.current) return;
    const element = reportRef.current;
    
    // @ts-ignore
    if (typeof html2pdf !== 'undefined') {
      const opt = {
        margin: [10, 10, 10, 10],
        filename: `WebPulse-Elite-Deterministic-Report-${state.report?.hostname || 'Audit'}.pdf`,
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { 
          scale: 2, 
          useCORS: true, 
          letterRendering: true,
          backgroundColor: isDark ? '#050608' : '#ffffff'
        },
        jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
        pagebreak: { mode: ['avoid-all', 'css', 'legacy'] }
      };
      // @ts-ignore
      html2pdf().set(opt).from(element).save();
    } else {
      window.print();
    }
  };

  const getVitalStatus = (name: string, value: number) => {
    if (name === 'CLS') return value < 0.1 ? 'text-emerald-500' : value < 0.25 ? 'text-amber-500' : 'text-rose-500';
    if (name === 'LCP') return value < 2500 ? 'text-emerald-500' : value < 4000 ? 'text-amber-500' : 'text-rose-500';
    if (name === 'FCP') return value < 1800 ? 'text-emerald-500' : value < 3000 ? 'text-amber-500' : 'text-rose-500';
    if (name === 'TTI') return value < 3800 ? 'text-emerald-500' : value < 7300 ? 'text-amber-500' : 'text-rose-500';
    if (name === 'TBT') return value < 200 ? 'text-emerald-500' : value < 600 ? 'text-amber-500' : 'text-rose-500';
    return 'text-slate-500';
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Safe': return 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20';
      case 'Warning': return 'bg-amber-500/10 text-amber-500 border-amber-500/20';
      case 'Vulnerable':
      case 'Critical': return 'bg-rose-500/10 text-rose-500 border-rose-500/20';
      default: return 'bg-slate-500/10 text-slate-500 border-slate-500/20';
    }
  };

  const glossaryItems = [
    { acronym: "LCP", name: "Largest Contentful Paint", desc: "Measures when the largest content element is visible." },
    { acronym: "FCP", name: "First Contentful Paint", desc: "Measures when the browser renders the first bit of content." },
    { acronym: "CLS", name: "Cumulative Layout Shift", desc: "Measures visual stability of the page layout." },
    { acronym: "TTI", name: "Time to Interactive", desc: "Measures how long it takes for a page to become fully interactive." },
    { acronym: "TBT", name: "Total Blocking Time", desc: "Measures the total amount of time that a page is blocked from responding to user input." },
    { acronym: "SI", name: "Speed Index", desc: "How quickly the contents of a page are visibly populated." },
    { acronym: "TTFB", name: "Time to First Byte", desc: "Time it takes for the server to send the first byte of the response." },
    { acronym: "WASP", name: "Web Accessibility, Security, and Performance", desc: "An aggregate compliance score for overall quality standards." }
  ];

  return (
    <div className={`min-h-screen transition-colors duration-500 ${isDark ? 'bg-[#050608] text-slate-100' : 'bg-[#f8fafc] text-slate-900'} pb-24`}>
      <header className={`${isDark ? 'bg-slate-900/40 border-slate-800' : 'bg-white/40 border-slate-200'} backdrop-blur-xl border-b sticky top-0 z-50 no-print`}>
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white font-black shadow-lg">W</div>
            <div className="flex flex-col">
              <span className="text-xl font-black tracking-tighter">WebPulse <span className="text-indigo-600">Elite</span></span>
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em]">High Precision Diagnostic</span>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <button onClick={() => setIsDark(!isDark)} className="p-2 rounded-lg bg-slate-200/50 dark:bg-slate-800 transition-transform active:scale-95">{isDark ? '☀️' : '🌙'}</button>
            {state.report && (
              <button 
                onClick={handleExport} 
                className="bg-indigo-600 text-white text-xs font-black px-4 py-2 rounded-lg shadow-md hover:bg-indigo-700 transition-all active:scale-95 flex items-center gap-2"
              >
                <span>Export Audit</span>
                <span className="opacity-50">↓</span>
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 mt-16">
        <section className="text-center mb-16 no-print">
          <h1 className="text-4xl md:text-7xl font-black mb-6 tracking-tighter">
            Pure <span className="text-indigo-600">Origin Analysis</span>.
          </h1>
          <form onSubmit={handleAnalyze} className="max-w-3xl mx-auto flex gap-3">
            <input
              type="text"
              placeholder="Origin URL (e.g. google.com)"
              className={`flex-1 px-6 py-4 rounded-xl border ${isDark ? 'bg-slate-900 border-slate-700' : 'bg-white border-slate-200'} outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all`}
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              disabled={state.loading}
            />
            <button type="submit" disabled={state.loading} className="px-8 py-4 rounded-xl font-black text-white bg-indigo-600 hover:bg-indigo-700 shadow-lg transition-all active:scale-95 disabled:opacity-50">
              {state.loading ? 'Probing...' : 'Run Audit'}
            </button>
          </form>
          {state.loading && <div className="mt-8 text-indigo-500 font-black uppercase text-xs animate-pulse tracking-widest">{state.statusMessage}</div>}
        </section>

        {state.report && (
          <div ref={reportRef} className="animate-in fade-in duration-700 slide-in-from-bottom-4 space-y-12">
            <div className={`${isDark ? 'bg-slate-900/50 border-slate-800' : 'bg-white border-slate-100'} rounded-[2.5rem] p-10 border shadow-2xl`}>
              <div className="grid grid-cols-1 xl:grid-cols-12 gap-12">
                
                {/* Left Panel: Circular Scores & Local Stats */}
                <div className="xl:col-span-4 space-y-12">
                  <div className="flex flex-col items-center">
                    <ScoreGauge score={state.report.overallScore} size={240} strokeWidth={20} color="#6366f1" label="Health Index" />
                    
                    <div className="mt-10 w-full grid grid-cols-2 gap-4">
                      {state.report.scores.map((score, i) => (
                        <div key={i} className={`p-5 rounded-3xl border ${isDark ? 'bg-slate-900/50 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
                          <div className="text-[9px] font-black text-slate-400 uppercase mb-1 tracking-widest">{score.category}</div>
                          <div className={`text-2xl font-black`} style={{ color: score.color }}>{score.score}%</div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* High Efficiency Metrics */}
                  <div className="space-y-5">
                    <h3 className="text-sm font-black text-slate-500 dark:text-slate-400 flex items-center gap-3 uppercase tracking-[0.2em] border-b border-slate-500/10 pb-3">
                      <span>📉</span> Efficiency & Network
                    </h3>
                    <div className="grid grid-cols-2 gap-4">
                      <div className={`p-4 rounded-2xl border ${isDark ? 'bg-slate-900/50 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
                        <div className="text-[9px] font-black text-slate-400 uppercase mb-1">Latency</div>
                        <div className="text-xl font-black text-indigo-500">{state.report.metrics.networkLatencyMs}ms</div>
                      </div>
                      <div className={`p-4 rounded-2xl border ${isDark ? 'bg-slate-900/50 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
                        <div className="text-[9px] font-black text-slate-400 uppercase mb-1">CO2 Footprint</div>
                        <div className="text-xl font-black text-emerald-500">{state.report.metrics.carbonFootprintGrams}g</div>
                      </div>
                      <div className={`p-4 rounded-2xl border ${isDark ? 'bg-slate-900/50 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
                        <div className="text-[9px] font-black text-slate-400 uppercase mb-1">DOM Nodes</div>
                        <div className="text-xl font-black text-amber-500">{state.report.metrics.domNodesCount}</div>
                      </div>
                      <div className={`p-4 rounded-2xl border ${isDark ? 'bg-slate-900/50 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
                        <div className="text-[9px] font-black text-slate-400 uppercase mb-1">WASP Compliance</div>
                        <div className="text-xl font-black text-purple-500">{state.report.metrics.waspCompliance}%</div>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-5">
                    <h3 className="text-sm font-black text-slate-500 dark:text-slate-400 flex items-center gap-3 uppercase tracking-[0.2em] border-b border-slate-500/10 pb-3">
                      <span>🛡️</span> Integrity Profile
                    </h3>
                    <div className="grid gap-4">
                      {state.report.vulnerabilities.map((vuln, idx) => (
                        <div key={idx} className={`p-5 rounded-[1.5rem] border ${isDark ? 'bg-slate-900/50 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
                          <div className="flex justify-between items-center mb-2">
                            <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">{vuln.type}</span>
                            <span className={`px-2 py-0.5 rounded-full text-[9px] font-black border uppercase ${getStatusBadge(vuln.status)}`}>
                              {vuln.status}
                            </span>
                          </div>
                          <p className="text-xs font-bold opacity-80 leading-relaxed text-slate-500 dark:text-slate-400">{vuln.description}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-5">
                    <h3 className="text-sm font-black text-slate-500 dark:text-slate-400 flex items-center gap-3 uppercase tracking-[0.2em] border-b border-slate-500/10 pb-3">
                      <span>🛠️</span> Detection Stack
                    </h3>
                    <div className="grid grid-cols-2 gap-3">
                      {state.report.techStack.map((tech, idx) => (
                        <div key={idx} className={`p-4 rounded-2xl border ${isDark ? 'bg-slate-900/50 border-slate-800' : 'bg-slate-50 border-slate-200'} flex flex-col group transition-all`}>
                          <span className="text-[11px] font-black text-indigo-600 uppercase tracking-tighter truncate">{tech.name}</span>
                          <span className="text-[8px] font-bold text-slate-500 uppercase tracking-widest mt-0.5">{tech.category}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Right Panel: Performance & Breakdowns */}
                <div className="xl:col-span-8 space-y-10">
                  <div className="border-b pb-8 border-slate-500/10 flex justify-between items-end">
                    <div>
                      <h2 className="text-xs font-black text-slate-400 mb-2 uppercase tracking-[0.3em]">{state.report.hostname}</h2>
                      <h3 className="text-4xl font-black tracking-tighter">Diagnostic <span className="text-indigo-600">DNA</span> Matrix</h3>
                    </div>
                    <div className="text-right">
                      <div className="text-[10px] font-black text-slate-400 uppercase mb-1 tracking-widest">Server Response</div>
                      <div className="text-2xl font-black text-slate-500">{state.report.metrics.serverResponseTimeMs}ms</div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-6 gap-4">
                    {[
                      { name: 'LCP', full: 'Largest Paint', value: state.report.metrics.vitals.lcp, unit: 'ms' },
                      { name: 'FCP', full: 'First Paint', value: state.report.metrics.vitals.fcp, unit: 'ms' },
                      { name: 'CLS', full: 'Layout Shift', value: state.report.metrics.vitals.cls, unit: '' },
                      { name: 'TTI', full: 'Interactive', value: state.report.metrics.vitals.tti, unit: 'ms' },
                      { name: 'TBT', full: 'Blocking', value: state.report.metrics.vitals.tbt, unit: 'ms' },
                      { name: 'SI', full: 'Speed Index', value: state.report.metrics.vitals.si, unit: 'ms' },
                    ].map((vital) => (
                      <div key={vital.name} className="p-5 rounded-3xl bg-slate-500/5 border border-slate-500/10 hover:bg-slate-500/10 transition-all cursor-default">
                        <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{vital.name}</div>
                        <div className={`text-xl font-black ${getVitalStatus(vital.name, vital.value)}`}>
                          {vital.value}{vital.unit}
                        </div>
                        <div className="text-[8px] font-bold text-slate-500 mt-1 truncate uppercase opacity-60">{vital.full}</div>
                      </div>
                    ))}
                  </div>

                  <WaterfallChart requests={state.report.waterfall} totalTime={state.report.metrics.loadTimeMs} />
                  
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 pt-4">
                    <Recommendations recommendations={state.report.recommendations} />
                    <AnalysisDetails report={state.report} />
                  </div>
                </div>
              </div>
            </div>

            {/* Glossary Section */}
            <div className={`${isDark ? 'bg-slate-900/30 border-slate-800' : 'bg-slate-100 border-slate-200'} rounded-[2rem] p-8 border no-print`}>
              <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.3em] mb-8 text-center">Audit Acronym Glossary</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {glossaryItems.map((item, idx) => (
                  <div key={idx} className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-indigo-600 font-black text-sm">{item.acronym}</span>
                      <span className="text-[10px] font-bold text-slate-500 uppercase tracking-tight">— {item.name}</span>
                    </div>
                    <p className="text-[11px] text-slate-400 font-medium leading-relaxed">{item.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>

      <footer className="mt-20 text-center text-[10px] font-black text-slate-400 uppercase tracking-[0.4em] no-print">
        WebPulse Elite — Deterministic Logic Engine v2.0 (Browser-Only)
      </footer>
    </div>
  );
};

export default App;
