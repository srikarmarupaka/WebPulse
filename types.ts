
export interface HealthScore {
  category: string;
  score: number;
  color: string;
}

export interface Recommendation {
  title: string;
  description: string;
  impact: 'Critical' | 'High' | 'Medium' | 'Low';
  category?: 'Performance' | 'Accessibility' | 'Best Practices' | 'SEO' | 'PWA';
}

export interface VulnerabilityResult {
  type: string;
  status: 'Safe' | 'Warning' | 'Vulnerable' | 'Critical';
  description: string;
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
  tti: number; // Time to Interactive
  si: number;  // Speed Index
}

export interface SEOMetrics {
  score: number;
  protocol: 'Secure' | 'Unsecure';
  urlStructure: 'Optimized' | 'Complex' | 'Unstructured';
  tldAuthority: 'High' | 'Standard' | 'Low';
  signals: string[];
}

export interface A11yMetrics {
  score: number;
  structuralIntegrity: 'High' | 'Medium' | 'Low';
  predictability: number; 
  signals: string[];
}

export interface BestPracticesMetrics {
  score: number;
  isHttps: boolean;
  hasModernImageFormats: boolean;
  isConsoleErrorFree: boolean;
  aspectRatioCorrect: boolean;
  signals: string[];
}

export interface PWAMetrics {
  score: number;
  hasManifest: boolean;
  isInstallable: boolean;
  hasServiceWorker: boolean;
  themeColorDefined: boolean;
  signals: string[];
}

export interface SocialMetrics {
  score: number;
  graphReadiness: 'Ready' | 'Partial' | 'Missing';
  signals: string[];
}

export interface AdvancedMetrics {
  loadTimeMs: number;
  serverResponseTimeMs: number;
  uptimePercentage: number;
  memoryUsageMb: number;
  domNodesCount: number;
  networkLatencyMs: number;
  carbonFootprintGrams: number;
  waspCompliance: number;
  vitals: CoreWebVitals;
  seo: SEOMetrics;
  a11y: A11yMetrics;
  bestPractices: BestPracticesMetrics;
  pwa: PWAMetrics;
  social: SocialMetrics;
}

export interface TechStackItem {
  name: string;
  category: string;
  version?: string;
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
    bestPractices: string;
    pwa: string;
  };
  recommendations: Recommendation[];
  sources: { title: string; uri: string }[];
  screenshotUrl?: string;
}

export interface DiagnosticState {
  loading: boolean;
  statusMessage: string;
  error: { message: string; code?: string; type: 'Format' | 'Network' | 'Logic' | 'Unknown' } | null;
  report: HealthReport | null;
  monitoringEnabled: boolean;
  lastCheckTime: Date | null;
  history: HealthReport[];
}
