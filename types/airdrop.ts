export type AirdropStatus = 'eligible' | 'not_eligible' | 'unknown';

export interface AirdropOpportunity {
  id: string;
  project: string;
  description: string;
  estValueUsd: number;
  status: AirdropStatus;
  confidence: number; // 0 - 1
  chain: 'base';
  tags: string[];
}

export interface AirdropResponse {
  address: string;
  opportunities: AirdropOpportunity[];
  summary: {
    totalEstimatedUsd: number;
    eligibleCount: number;
    unknownCount: number;
  };
  generatedAt: string;
}
