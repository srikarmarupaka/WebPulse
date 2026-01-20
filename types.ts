
export interface HealthScore {
  category: string;
  score: number;
  color: string;
}

export interface Recommendation {
  title: string;
  description: string;
  impact: 'Critical' | 'High' | 'Medium' | 'Low';
  category?: 'Performance' | 'Accessibility' | 'Best Practices' | 'SEO' | 'PWA' | 'Security' | 'Privacy';
}

export interface VulnerabilityResult {
  type: string;
  status: 'Safe' | 'Warning' | 'Vulnerable' | 'Critical';
  description: string;
  remediation?: string;
}

export interface WaterfallRequest {
  name: string;
  type: 'document' | 'script' | 'style' | 'image' | 'font' | 'other';
  startTimeMs: number;
  durationMs: number;
}

export interface CoreWebVitals {
  lcp: number; 
  cls: number; 
  fid: number; 
  tbt: number; 
  fcp: number; 
  tti: number; 
  si: number;  
}

export interface PrivacyMetrics {
  score: number;
  trackerDensity: 'Low' | 'Medium' | 'High';
  fingerprintRisk: 'Low' | 'Medium' | 'High';
  thirdPartyIsolation: boolean;
  gdprReady: boolean;
  signals: string[];
}

export interface SecurityMetrics {
  score: number;
  hstsEnabled: boolean;
  cspStatus: 'Implemented' | 'Partial' | 'Missing';
  xFrameOptions: 'Secure' | 'Risky';
  sriEnabled: boolean;
  fingerprintRisk: 'Low' | 'Medium' | 'High';
  signals: string[];
}

export interface ResourceDistribution {
  jsWeight: number;
  cssWeight: number;
  imgWeight: number;
  fontWeight: number;
  totalBytes: number;
}

export interface AdvancedMetrics {
  loadTimeMs: number;
  serverResponseTimeMs: number;
  uptimePercentage: number;
  memoryUsageMb: number;
  domNodesCount: number;
  networkLatencyMs: number;
  carbonFootprintGrams: number;
  treeEquivalence: number;
  waspCompliance: number;
  vitals: CoreWebVitals;
  seo: { score: number; protocol: string; urlStructure: string; signals: string[] };
  a11y: { score: number; signals: string[] };
  bestPractices: { score: number; signals: string[] };
  pwa: { score: number; signals: string[] };
  social: { score: number; graphReadiness: string; signals: string[] };
  security: SecurityMetrics;
  privacy: PrivacyMetrics;
  resources: ResourceDistribution;
}

export interface TechStackItem {
  name: string;
  category: string;
}

export interface HealthReport {
  id: string;
  overallScore: number;
  url: string;
  hostname: string;
  timestamp: string;
  summary: string;
  scores: HealthScore[];
  metrics: AdvancedMetrics;
  vulnerabilities: VulnerabilityResult[];
  waterfall: WaterfallRequest[];
  techStack: TechStackItem[];
  detailedAnalysis: {
    performance: string;
    seo: string;
    security: string;
    accessibility: string;
    privacy: string;
    sustainability: string;
  };
  recommendations: Recommendation[];
  sources: { title: string; uri: string }[];
}

export interface DiagnosticState {
  loading: boolean;
  statusMessage: string;
  error: { message: string; type: 'Format' | 'Network' | 'Logic' | 'Unknown' } | null;
  report: HealthReport | null;
  monitoringEnabled: boolean;
  lastCheckTime: Date | null;
  history: HealthReport[];
}
