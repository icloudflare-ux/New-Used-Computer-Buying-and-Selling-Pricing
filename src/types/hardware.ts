export type GpuStatus = 'clean' | 'unknown' | 'mined';
export type MotherboardTier = 'h81' | 'b85';
export type MonitorPanel = 'tn' | 'ips';
export type RamOption = 8 | 12 | 16;

export interface ValuationAssumptions {
  usdRateToman: number;
  ramGb: RamOption;
  gpuStatus: GpuStatus;
  motherboardTier: MotherboardTier;
  monitorPanel: MonitorPanel;
  includeCase: boolean;
  bundleDiscountPct: number;
  excludedIds: string[];
}

export interface ComponentValuation {
  id: string;
  name: string;
  specLabel: string;
  category: string;
  buyUsdMin: number;
  buyUsdMax: number;
  sellUsdMin: number;
  sellUsdMax: number;
  riskLevel: 'nominal' | 'warning' | 'critical';
  riskNote: string;
  technicalNote: string;
  estimatedWatts: number;
  included: boolean;
}

export type ExpertRoleId =
  | 'all'
  | 'engineer'
  | 'hardware'
  | 'buyer'
  | 'seller'
  | 'importer'
  | 'fx'
  | 'lead';

export interface ExpertInsight {
  id: Exclude<ExpertRoleId, 'all'>;
  roleTitle: string;
  groupLabel: string;
  summary: string;
  keyPoints: string[];
  verdictBadgeText: string;
  verdictTone: 'nominal' | 'warning' | 'critical';
}

export interface ChecklistItem {
  id: string;
  component: string;
  checkTitle: string;
  toolOrMethod: string;
  passCriteria: string;
  severity: 'essential' | 'recommended';
}

export interface ValuationSummary {
  items: ComponentValuation[];
  rawBuyUsdMin: number;
  rawBuyUsdMax: number;
  finalBuyUsdMin: number;
  finalBuyUsdMax: number;
  sellUsdMin: number;
  sellUsdMax: number;
  buyTomanMin: number;
  buyTomanMax: number;
  sellTomanMin: number;
  sellTomanMax: number;
  estimatedPeakWatts: number;
  psuRatedWatts: number;
  psuHeadroomNote: string;
  psuWarningActive: boolean;
  insights: ExpertInsight[];
}
