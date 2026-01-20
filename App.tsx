
import React, { useState, useEffect, useRef, useMemo } from 'react';
import { performDiagnostic } from './services/scannerService';
import { DiagnosticState, HealthReport } from './types';
import ScoreGauge from './components/ScoreGauge';
import Recommendations from './components/Recommendations';
import AnalysisDetails from './components/AnalysisDetails';
import WaterfallChart from './components/WaterfallChart';

const App: React.FC = () => {
  const [url, setUrl] = useState('');
  const [isDark, setIsDark] = useState(true);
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
    const savedHistory = localStorage.getItem('webpulse_history_v6');
    if (savedHistory) {
      try {
        setState(prev => ({ ...prev, history: JSON.parse(savedHistory) }));
      } catch (e) {
        console.error("Failed to parse history");
      }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('webpulse_history_v6', JSON.stringify(state.history));
  }, [state.history]);

  // Comprehensive Deterministic Validation Engine
  const validation = useMemo(() => {
    const input = url.trim().toLowerCase();
    if (!input) return { isValid: false, sanitized: '' };

    // IPv4 Pattern
    const ipv4Regex = /^(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]\d|\d)(?:\.(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]\d|\d)){3}$/;
    // IPv6 Pattern (Simplified but effective for browser context)
    const ipv6Regex = /^(([0-9a-fA-F]{1,4}:){7,7}[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,7}:|([0-9a-fA-F]{1,4}:){1,6}:[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,5}(:[0-9a-fA-F]{1,4}){1,2}|([0-9a-fA-F]{1,4}:){1,4}(:[0-9a-fA-F]{1,4}){1,3}|([0-9a-fA-F]{1,4}:){1,3}(:[0-9a-fA-F]{1,4}){1,4}|([0-9a-fA-F]{1,4}:){1,2}(:[0-9a-fA-F]{1,4}){1,5}|[0-9a-fA-F]{1,4}:((:[0-9a-fA-F]{1,4}){1,6})|:((:[0-9a-fA-F]{1,4}){1,7}|:)|fe80:(:[0-9a-fA-F]{0,4}){0,4}%[0-9a-zA-Z]{1,}|::(ffff(:0{1,4}){0,1}:){0,1}((25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9])\.){3,3}(25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9])|([0-9a-fA-F]{1,4}:){1,4}:((25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9])\.){3,3}(25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9]))$/;
    // Domain Pattern (Strict standard for domains x.y)
    const domainRegex = /^([a-z0-9]+(-[a-z0-9]+)*\.)+[a-z]{2,}$/;

    // If it's a pure IP, we assume http for the probe
    if (ipv4Regex.test(input) || ipv6Regex.test(input)) {
      return { isValid: true, sanitized: `http://${input}` };
    }

    // If it already has a protocol, validate with URL API
    if (/^https?:\/\//i.test(input)) {
      try {
        new URL(input);
        return { isValid: true, sanitized: input };
      } catch {
        return { isValid: false, sanitized: '' };
      }
    }

    // Check for naked domains like x.com or www.x.com
    if (domainRegex.test(input.replace(/^www\./i, ''))) {
      return { isValid: true, sanitized: `https://${input}` };
    }

    return { isValid: false, sanitized: '' };
  }, [url]);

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
    if (!validation.isValid) return;
    triggerDiagnostic(validation.sanitized);
  };

  const handleExport = () => {
    if (!reportRef.current) return;
    // @ts-ignore
    if (typeof html2pdf !== 'undefined') {
      const opt = {
        margin: [10, 10],
        filename: `WebPulse-Elite-${state.report?.hostname}.pdf`,
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2, useCORS: true, backgroundColor: isDark ? '#050608' : '#ffffff' },
        jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
      };
      // @ts-ignore
      html2pdf().set(opt).from(reportRef.current).save();
    } else {
      window.print();
    }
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
    { acronym: "LCP", name: "Largest Paint", desc: "Main content visibility marker." },
    { acronym: "TBT", name: "Total Blocking", desc: "User input delay threshold." },
    { acronym: "WASP", name: "Quality Aggregate", desc: "Performance/A11y/Security compliance." },
    { acronym: "HSTS", name: "Strict Transport", desc: "Forced HTTPS enforcement protocol." },
    { acronym: "SRI", name: "Integrity Hash", desc: "Third-party asset verification hashes." },
    { acronym: "DNA", name: "Asset Mapping", desc: "Heuristic mapping of resource density." },
    { acronym: "XFO", name: "Frame Options", desc: "Protection against Clickjacking UI attacks." }
  ];

  const getStatusColor = (val: number) => val > 90 ? 'text-emerald-500' : val > 70 ? 'text-amber-500' : 'text-rose-500';

  return (
    <div className={`min-h-screen transition-colors duration-500 ${isDark ? 'bg-[#050608] text-slate-100' : 'bg-[#f8fafc] text-slate-900'} pb-24`}>
      <header className={`${isDark ? 'bg-slate-900/40 border-slate-800' : 'bg-white/40 border-slate-200'} backdrop-blur-xl border-b sticky top-0 z-50 no-print`}>
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white font-black shadow-lg">W</div>
            <div className="flex flex-col">
              <span className="text-xl font-black tracking-tighter">WebPulse <span className="text-indigo-600">Elite</span></span>
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em]">Quantum Diagnostic Platform</span>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <button onClick={() => setIsDark(!isDark)} className="p-2 rounded-lg bg-slate-200/50 dark:bg-slate-800 transition-all">{isDark ? '☀️' : '🌙'}</button>
            {state.report && <button onClick={handleExport} className="bg-indigo-600 text-white text-xs font-black px-6 py-2 rounded-lg shadow-md hover:scale-105 active:scale-95 transition-all">Download Audit</button>}
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 mt-16">
        <section className="text-center mb-16 no-print">
          <h1 className="text-5xl md:text-8xl font-black mb-8 tracking-tighter leading-none">
            Deep <span className="text-indigo-600">Origin Probe</span>.
          </h1>
          <form onSubmit={handleAnalyze} className={`max-w-3xl mx-auto flex gap-3 p-2 rounded-2xl border transition-all duration-300 ${validation.isValid ? 'border-indigo-500/40 shadow-[0_0_30px_rgba(99,102,241,0.1)] bg-indigo-500/5' : 'border-slate-500/10 bg-slate-500/5'} backdrop-blur-xl`}>
            <input
              type="text"
              placeholder="Enter Domain or IP (e.g. google.com or 1.1.1.1)"
              className={`flex-1 px-6 py-4 rounded-xl border-none outline-none bg-transparent ${isDark ? 'text-white' : 'text-slate-900'}`}
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              disabled={state.loading}
              spellCheck={false}
              autoComplete="off"
            />
            <button 
              type="submit" 
              disabled={state.loading || !validation.isValid} 
              className={`px-10 py-4 rounded-xl font-black text-white shadow-xl transition-all ${validation.isValid ? 'bg-indigo-600 hover:bg-indigo-700 hover:scale-[1.02] active:scale-95' : 'bg-slate-600 opacity-30 cursor-not-allowed grayscale'}`}
            >
              {state.loading ? 'Probing...' : 'Analyze'}
            </button>
          </form>
          <div className="mt-4 flex justify-center gap-4">
            <span className={`text-[9px] font-black uppercase tracking-widest transition-opacity ${validation.isValid ? 'text-indigo-400 opacity-100' : 'opacity-30'}`}>
              {validation.isValid ? 'Ready for Audit' : 'Awaiting Valid Origin'}
            </span>
          </div>
          {state.loading && <div className="mt-8 text-indigo-500 font-black uppercase text-xs animate-pulse tracking-[0.4em]">{state.statusMessage}</div>}
        </section>

        {state.report && (
          <div ref={reportRef} className="animate-in fade-in zoom-in duration-700 space-y-12">
            <div className={`${isDark ? 'bg-slate-900/50 border-slate-800' : 'bg-white border-slate-200'} rounded-[3rem] p-12 border shadow-2xl relative overflow-hidden`}>
              <div className="grid grid-cols-1 xl:grid-cols-12 gap-16">
                
                {/* Panel Left */}
                <div className="xl:col-span-4 space-y-12">
                  <div className="flex flex-col items-center">
                    <ScoreGauge score={state.report.overallScore} size={260} strokeWidth={22} color="#6366f1" label="Elite Index" />
                    
                    <div className="mt-12 w-full grid grid-cols-2 gap-4">
                      {state.report.scores.map((s, i) => (
                        <div key={i} className={`p-5 rounded-3xl border ${isDark ? 'bg-slate-900/80 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
                          <div className="text-[10px] font-black text-slate-500 uppercase mb-2 tracking-widest">{s.category}</div>
                          <div className="text-2xl font-black" style={{ color: s.color }}>{s.score}%</div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Resource DNA */}
                  <div className="space-y-6">
                    <h3 className="text-xs font-black text-slate-500 uppercase tracking-[0.3em] border-b border-slate-500/10 pb-4">Resource DNA Map</h3>
                    <div className="grid grid-cols-10 gap-1.5">
                      {Array.from({ length: 100 }).map((_, i) => {
                         let color = 'bg-slate-800';
                         if (i < (state.report!.metrics.resources.jsWeight / state.report!.metrics.resources.totalBytes * 100)) color = 'bg-amber-500';
                         else if (i < ((state.report!.metrics.resources.jsWeight + state.report!.metrics.resources.cssWeight) / state.report!.metrics.resources.totalBytes * 100)) color = 'bg-purple-500';
                         else if (i < ((state.report!.metrics.resources.jsWeight + state.report!.metrics.resources.cssWeight + state.report!.metrics.resources.imgWeight) / state.report!.metrics.resources.totalBytes * 100)) color = 'bg-emerald-500';
                         return <div key={i} className={`h-2.5 rounded-sm ${color} opacity-40 hover:opacity-100 transition-opacity`} title="Resource Block" />
                      })}
                    </div>
                  </div>

                  {/* Security & Integrity Audit */}
                  <div className="space-y-6">
                    <h3 className="text-xs font-black text-slate-500 uppercase tracking-[0.3em] border-b border-slate-500/10 pb-4">Security Integrity</h3>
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
                          {vuln.remediation && (
                             <div className="mt-2 text-[9px] font-black uppercase text-indigo-500 opacity-60">FIX: {vuln.remediation}</div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Sustainability */}
                  <div className="space-y-6">
                    <h3 className="text-xs font-black text-slate-500 uppercase tracking-[0.3em] border-b border-slate-500/10 pb-4">Sustainability Audit</h3>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="p-4 rounded-2xl bg-emerald-500/5 border border-emerald-500/10">
                         <div className="text-[9px] font-black text-emerald-600 uppercase mb-1">Carbon / Visit</div>
                         <div className="text-lg font-black">{state.report.metrics.carbonFootprintGrams}g</div>
                      </div>
                      <div className="p-4 rounded-2xl bg-emerald-500/5 border border-emerald-500/10">
                         <div className="text-[9px] font-black text-emerald-600 uppercase mb-1">Tree Equivalent</div>
                         <div className="text-lg font-black">{state.report.metrics.treeEquivalence}</div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Panel Right */}
                <div className="xl:col-span-8 space-y-12">
                  <div className="flex justify-between items-end border-b border-slate-500/10 pb-10">
                    <div>
                      <h2 className="text-xs font-black text-slate-400 mb-2 uppercase tracking-[0.4em]">{state.report.hostname}</h2>
                      <h3 className="text-5xl font-black tracking-tighter text-indigo-600">Deterministic DNA Profile</h3>
                    </div>
                    <div className="text-right">
                       <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Privacy Index</div>
                       <div className={`text-4xl font-black ${getStatusColor(state.report.metrics.privacy.score)}`}>{state.report.metrics.privacy.score}</div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-6 gap-4">
                    {[
                      { l: 'LCP', v: state.report.metrics.vitals.lcp, u: 'ms' },
                      { l: 'TBT', v: state.report.metrics.vitals.tbt, u: 'ms' },
                      { l: 'CLS', v: state.report.metrics.vitals.cls, u: '' },
                      { l: 'Nodes', v: state.report.metrics.domNodesCount, u: '' },
                      { l: 'Memory', v: state.report.metrics.memoryUsageMb, u: 'MB' },
                      { l: 'Latency', v: state.report.metrics.networkLatencyMs, u: 'ms' },
                    ].map(m => (
                      <div key={m.l} className="p-5 rounded-3xl bg-slate-500/5 border border-slate-500/10">
                        <div className="text-[9px] font-black text-slate-500 uppercase mb-2">{m.l}</div>
                        <div className="text-xl font-black text-indigo-500">{m.v}{m.u}</div>
                      </div>
                    ))}
                  </div>

                  <WaterfallChart requests={state.report.waterfall} totalTime={state.report.metrics.loadTimeMs} />

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                     <Recommendations recommendations={state.report.recommendations} />
                     <AnalysisDetails report={state.report} />
                  </div>
                </div>
              </div>
            </div>

            {/* Glossary */}
            <div className={`${isDark ? 'bg-slate-900/30 border-slate-800' : 'bg-slate-50 border-slate-200'} rounded-[2.5rem] p-12 border no-print`}>
               <h4 className="text-[11px] font-black text-slate-500 uppercase tracking-[0.4em] mb-10 text-center">Elite Diagnostic Glossary</h4>
               <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
                  {glossaryItems.map((item, idx) => (
                    <div key={idx} className="space-y-2">
                       <div className="flex items-center gap-3">
                          <span className="text-indigo-600 font-black text-sm">{item.acronym}</span>
                          <span className="text-[10px] font-bold text-slate-500 uppercase">— {item.name}</span>
                       </div>
                       <p className="text-[11px] leading-relaxed text-slate-400 font-medium">{item.desc}</p>
                    </div>
                  ))}
               </div>
            </div>
          </div>
        )}
      </main>

      <footer className="mt-32 pb-20 text-center text-[10px] font-black text-slate-500 uppercase tracking-[0.5em] no-print">
        WebPulse Elite Platform v6.0 — High Fidelity Deterministic Engine
      </footer>
    </div>
  );
};

export default App;
