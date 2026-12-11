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
  | 'peripheral'
  | 'case'
  | 'other';

export type SocketPlatform = 'lga1150' | 'lga1151' | 'lga1151v2' | 'lga1200' | 'lga1700' | 'am4' | 'any';
export type MemoryType = 'ddr3' | 'ddr4' | 'any';

export interface CatalogModel {
  id: string;
  category: PartCategory;
  name: string;
  specLabel: string;
  baseUsedBuyUsd: [number, number];
  baseUsedSellUsd: [number, number];
  /** Multiplier relative to baseUsed when condition is 'new' */
  newMultiplier?: number;
  /** Salvage value ratio when condition is 'broken' */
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
  buyTomanMin: number;
  buyTomanMax: number;
  sellTomanMin: number;
  sellTomanMax: number;
  estimatedWatts: number;
  riskLevel: 'nominal' | 'warning' | 'critical';
  riskNote: string;
}

export interface ValuationSettings {
  usdRateToman: number;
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
  buyTomanMin: number;
  buyTomanMax: number;
  sellTomanMin: number;
  sellTomanMax: number;
  estimatedPeakWatts: number;
  psuRatedWatts: number;
  compatibilityWarnings: string[];
  hasCriticalWarning: boolean;
  averageHealthPct: number;
  insights: ExpertInsight[];
}
