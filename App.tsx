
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
    const opt = {
      margin: 10,
      filename: `WebPulse-Report-${state.report?.hostname || 'export'}.pdf`,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { scale: 2, useCORS: true, logging: false },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
    };
    // @ts-ignore
    if (typeof html2pdf !== 'undefined') {
      // @ts-ignore
      html2pdf().set(opt).from(element).save();
    } else {
      window.print();
    }
  };

  const getVitalStatus = (name: string, value: number) => {
    if (name === 'CLS') return value < 0.1 ? 'text-emerald-500' : value < 0.25 ? 'text-amber-500' : 'text-rose-500';
    if (name === 'LCP') return value < 2500 ? 'text-emerald-500' : value < 4000 ? 'text-amber-500' : 'text-rose-500';
    if (name === 'FID') return value < 100 ? 'text-emerald-500' : value < 300 ? 'text-amber-500' : 'text-rose-500';
    if (name === 'FCP') return value < 1800 ? 'text-emerald-500' : value < 3000 ? 'text-amber-500' : 'text-rose-500';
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

  return (
    <div className={`min-h-screen transition-colors duration-500 ${isDark ? 'bg-[#050608] text-slate-100' : 'bg-[#f8fafc] text-slate-900'} pb-24`}>
      <header className={`${isDark ? 'bg-slate-900/40 border-slate-800' : 'bg-white/40 border-slate-200'} backdrop-blur-xl border-b sticky top-0 z-50 no-print`}>
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white font-black shadow-lg">W</div>
            <div className="flex flex-col">
              <span className="text-xl font-black tracking-tighter">WebPulse <span className="text-indigo-600">Elite</span></span>
              <span className="text-[10px] font-bold text-slate-500 uppercase">Heuristic Intelligence Engine</span>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <button onClick={() => setIsDark(!isDark)} className="p-2 rounded-lg bg-slate-200/50 dark:bg-slate-800">{isDark ? '☀️' : '🌙'}</button>
            {state.report && <button onClick={handleExport} className="bg-indigo-600 text-white text-xs font-black px-4 py-2 rounded-lg shadow-md hover:bg-indigo-700 transition-colors">Export PDF</button>}
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 mt-16">
        <section className="text-center mb-16 no-print">
          <h1 className="text-4xl md:text-7xl font-black mb-6 tracking-tighter">
            Audit Your <span className="text-indigo-600">Origin Health</span>.
          </h1>
          <form onSubmit={handleAnalyze} className="max-w-3xl mx-auto flex gap-3">
            <input
              type="text"
              placeholder="Domain (e.g. google.com)"
              className={`flex-1 px-6 py-4 rounded-xl border ${isDark ? 'bg-slate-900 border-slate-700' : 'bg-white border-slate-200'} outline-none focus:ring-2 focus:ring-indigo-500/20`}
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              disabled={state.loading}
            />
            <button type="submit" disabled={state.loading} className="px-8 py-4 rounded-xl font-black text-white bg-indigo-600 hover:bg-indigo-700 shadow-lg">
              {state.loading ? 'Scanning...' : 'Audit'}
            </button>
          </form>
          {state.loading && <div className="mt-8 text-indigo-500 font-black uppercase text-xs animate-pulse tracking-widest">{state.statusMessage}</div>}
        </section>

        {state.report && (
          <div ref={reportRef} className="animate-in fade-in duration-500">
            <div className={`${isDark ? 'bg-slate-900/50 border-slate-800' : 'bg-white border-slate-100'} rounded-3xl p-8 border shadow-xl`}>
              <div className="grid grid-cols-1 xl:grid-cols-12 gap-12">
                {/* Left Panel: Metrics, Vulnerabilities, Tech Stack */}
                <div className="xl:col-span-4 space-y-10">
                  <div className="flex flex-col items-center">
                    <ScoreGauge score={state.report.overallScore} size={220} strokeWidth={18} color="#6366f1" label="Health Index" />
                    
                    <div className="mt-8 w-full grid grid-cols-2 gap-3">
                      <div className="p-4 rounded-2xl bg-emerald-500/5 border border-emerald-500/10">
                        <div className="text-[9px] font-black text-slate-400 uppercase mb-1">SEO Health</div>
                        <div className="text-xl font-black text-emerald-500">{state.report.metrics.seo.score}%</div>
                      </div>
                      <div className="p-4 rounded-2xl bg-amber-500/5 border border-amber-500/10">
                        <div className="text-[9px] font-black text-slate-400 uppercase mb-1">A11y Index</div>
                        <div className="text-xl font-black text-amber-500">{state.report.metrics.a11y.score}%</div>
                      </div>
                      <div className="p-4 rounded-2xl bg-indigo-500/5 border border-indigo-500/10">
                        <div className="text-[9px] font-black text-slate-400 uppercase mb-1">Social Graph</div>
                        <div className="text-xl font-black text-indigo-500">{state.report.metrics.social.score}%</div>
                      </div>
                      <div className="p-4 rounded-2xl bg-slate-500/5 border border-slate-500/10">
                        <div className="text-[9px] font-black text-slate-400 uppercase mb-1">Memory</div>
                        <div className="text-xl font-black">{state.report.metrics.memoryUsageMb}MB</div>
                      </div>
                    </div>
                  </div>

                  {/* Vulnerabilities Section (Moved Left) */}
                  <div className="space-y-4">
                    <h3 className="text-lg font-black text-gray-800 dark:text-slate-100 flex items-center gap-2 uppercase tracking-tighter">
                      <span className="text-indigo-600">🛡️</span> Risk Scan
                    </h3>
                    <div className="grid gap-3">
                      {state.report.vulnerabilities.length > 0 ? (
                        state.report.vulnerabilities.map((vuln, idx) => (
                          <div key={idx} className={`p-4 rounded-2xl border ${isDark ? 'bg-slate-900/50 border-slate-700' : 'bg-slate-50 border-slate-200'} flex flex-col gap-2`}>
                            <div className="flex justify-between items-center">
                              <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">{vuln.type}</span>
                              <span className={`px-2 py-0.5 rounded text-[10px] font-black border uppercase ${getStatusBadge(vuln.status)}`}>
                                {vuln.status}
                              </span>
                            </div>
                            <p className="text-xs font-bold opacity-80 leading-snug">{vuln.description}</p>
                          </div>
                        ))
                      ) : (
                        <div className="p-4 rounded-2xl border border-emerald-500/20 bg-emerald-500/5 text-emerald-500 text-xs font-bold text-center italic">
                          No vulnerabilities detected.
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Tech Stack Section (Moved Left) */}
                  <div className="space-y-4">
                    <h3 className="text-lg font-black text-gray-800 dark:text-slate-100 flex items-center gap-2 uppercase tracking-tighter">
                      <span className="text-indigo-600">🛠️</span> Tech Stack
                    </h3>
                    <div className="grid grid-cols-2 gap-2">
                      {state.report.techStack.map((tech, idx) => (
                        <div key={idx} className={`px-4 py-2 rounded-xl border ${isDark ? 'bg-slate-900/50 border-slate-700' : 'bg-slate-50 border-slate-200'} flex flex-col`}>
                          <span className="text-[11px] font-black text-indigo-600 uppercase tracking-tighter truncate">{tech.name}</span>
                          <span className="text-[8px] font-bold text-slate-500 uppercase tracking-widest">{tech.category}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Right Panel: DNA, Vitals, Waterfall, Analysis */}
                <div className="xl:col-span-8 space-y-8">
                  <div className="border-b pb-6 border-slate-500/10 flex justify-between items-end">
                    <div>
                      <h2 className="text-xs font-bold text-slate-400 mb-1 uppercase tracking-widest">{state.report.hostname}</h2>
                      <h3 className="text-3xl font-black">Technical <span className="text-indigo-600">DNA</span> Analysis</h3>
                    </div>
                    <div className="text-right">
                      <div className="text-[9px] font-black text-slate-400 uppercase mb-1">Latency floor</div>
                      <div className="text-xl font-black text-slate-500">{state.report.metrics.serverResponseTimeMs}ms</div>
                    </div>
                  </div>

                  <p className="text-lg leading-relaxed font-bold border-l-4 border-indigo-600 pl-6 py-2 bg-indigo-500/5 italic">
                    {state.report.summary}
                  </p>

                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
                    {[
                      { name: 'LCP', full: 'Largest Contentful Paint', value: state.report.metrics.vitals.lcp, unit: 'ms' },
                      { name: 'FCP', full: 'First Contentful Paint', value: state.report.metrics.vitals.fcp, unit: 'ms' },
                      { name: 'CLS', full: 'Cumulative Layout Shift', value: state.report.metrics.vitals.cls, unit: '' },
                      { name: 'FID', full: 'First Input Delay', value: state.report.metrics.vitals.fid, unit: 'ms' },
                      { name: 'TBT', full: 'Total Blocking Time', value: state.report.metrics.vitals.tbt, unit: 'ms' },
                    ].map((vital) => (
                      <div key={vital.name} className="p-4 rounded-2xl bg-slate-500/5 border border-slate-500/10 hover:bg-slate-500/10 transition-colors">
                        <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1" title={vital.full}>{vital.name}</div>
                        <div className={`text-xl font-black ${getVitalStatus(vital.name, vital.value)}`}>
                          {vital.value}{vital.unit}
                        </div>
                        <div className="text-[8px] font-bold text-slate-500 mt-1 truncate uppercase">{vital.full}</div>
                      </div>
                    ))}
                  </div>

                  <WaterfallChart requests={state.report.waterfall} totalTime={state.report.metrics.loadTimeMs} />
                  
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 pt-4">
                    <Recommendations recommendations={state.report.recommendations} />
                    <AnalysisDetails report={state.report} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default App;
