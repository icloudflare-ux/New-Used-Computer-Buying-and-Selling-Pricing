export type PartCondition = 'new' | 'like_new' | 'used' | 'broken';

export type PartCategory =
  | 'gpu'
  | 'cpu'
  | 'motherboard'
  | 'ram'
  | 'ssd'
  | 'hdd'
  | 'psu'
  | 'monitor'
  | 'cooling'
  | 'peripheral'
  | 'case'
  | 'other';

export type SocketPlatform =
  | 'lga1155'
  | 'lga1150'
  | 'lga1151'
  | 'lga1151v2'
  | 'lga1200'
  | 'lga1700'
  | 'am4'
  | 'am5'
  | 'x99'
  | 'any';

export type MemoryType = 'ddr3' | 'ddr4' | 'ddr5' | 'any';

export interface CatalogModel {
  id: string;
  category: PartCategory;
  name: string;
  specLabel: string;
  baseUsedBuyUsd: [number, number];
  baseUsedSellUsd: [number, number];
  newMultiplier?: number;
  brokenRatio?: number;
  estimatedWatts: number;
  psuRatedWatts?: number;
  platform?: SocketPlatform;
  memoryType?: MemoryType;
  defaultNote: string;
}

export interface SelectedPartRow {
  rowId: string;
  category: PartCategory;
  categoryLabel: string;
  modelId: string;
  customName?: string;
  customBaseBuyUsd?: number;
  condition: PartCondition;
  healthPct: number;
  included: boolean;
}

export interface EvaluatedPartRow extends SelectedPartRow {
  displayName: string;
  specLabel: string;
  buyUsdMin: number;
  buyUsdMax: number;
  sellUsdMin: number;
  sellUsdMax: number;
  buyTomanMin: number | null;
  buyTomanMax: number | null;
  sellTomanMin: number | null;
  sellTomanMax: number | null;
  estimatedWatts: number;
  riskLevel: 'nominal' | 'warning' | 'critical';
  riskNote: string;
}

export interface ValuationSettings {
  usdRateInput: string;
  usdRateToman: number | null;
  bundleDiscountPct: number;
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
  rows: EvaluatedPartRow[];
  finalBuyUsdMin: number;
  finalBuyUsdMax: number;
  sellUsdMin: number;
  sellUsdMax: number;
  buyTomanMin: number | null;
  buyTomanMax: number | null;
  sellTomanMin: number | null;
  sellTomanMax: number | null;
  estimatedPeakWatts: number;
  psuRatedWatts: number;
  compatibilityWarnings: string[];
  hasCriticalWarning: boolean;
  averageHealthPct: number;
  insights: ExpertInsight[];
}
