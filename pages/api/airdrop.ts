import type { NextApiRequest, NextApiResponse } from 'next';
import type { AirdropResponse, AirdropOpportunity, AirdropStatus } from '../../types/airdrop';

const baseProjects: Omit<AirdropOpportunity, 'id' | 'status' | 'estValueUsd' | 'confidence'>[] = [
  {
    project: 'Base Explorer Quest',
    description: 'Rewarding on-chain pioneers who bridged early and touched multiple Base dApps.',
    chain: 'base',
    tags: ['early user', 'activity'],
  },
  {
    project: 'DeFi Depth Boost',
    description: 'Potential allocation for users who provided liquidity or borrowed on core Base DeFi.',
    chain: 'base',
    tags: ['defi', 'liquidity'],
  },
  {
    project: 'Social Graph Wave',
    description: 'Speculative drop for high-signal users of social apps powered by Base.',
    chain: 'base',
    tags: ['social', 'engagement'],
  },
  {
    project: 'Builder & Deployer Round',
    description: 'Focuses on contracts deployed and actively used on Base.',
    chain: 'base',
    tags: ['builder', 'deploy'],
  },
  {
    project: 'Bridge Pioneer Program',
    description: 'Recognising addresses that bridged in meaningful size ahead of a snapshot.',
    chain: 'base',
    tags: ['bridge', 'volume'],
  },
];

function pseudoRandom(seed: string): number {
  let h = 0;
  for (let i = 0; i < seed.length; i++) {
    h = Math.imul(31, h) + seed.charCodeAt(i) | 0;
  }
  const x = Math.sin(h) * 10000;
  return x - Math.floor(x);
}

function pickStatus(seed: string, index: number): AirdropStatus {
  const r = pseudoRandom(seed + ':' + index);
  if (r < 0.5) return 'eligible';
  if (r < 0.85) return 'unknown';
  return 'not_eligible';
}

function estimateValue(seed: string, index: number, status: AirdropStatus): number {
  if (status === 'not_eligible') return 0;
  const base = pseudoRandom(seed + ':val:' + index);
  const amount = 15 + base * 250; // ~15 - 265
  return Math.round(amount * 100) / 100;
}

function confidence(seed: string, index: number, status: AirdropStatus): number {
  const jitter = pseudoRandom(seed + ':conf:' + index) * 0.18;
  switch (status) {
    case 'eligible':
      return Math.min(0.98, 0.78 + jitter);
    case 'unknown':
      return Math.min(0.9, 0.45 + jitter);
    case 'not_eligible':
      return Math.min(0.85, 0.35 + jitter);
    default:
      return 0.5;
  }
}

function buildResponse(address: string): AirdropResponse {
  const opportunities: AirdropOpportunity[] = baseProjects.map((p, idx) => {
    const status = pickStatus(address, idx);
    const estValueUsd = estimateValue(address, idx, status);
    const conf = confidence(address, idx, status);
    return {
      ...p,
      id: `${idx}-${p.project.toLowerCase().replace(/\s+/g, '-')}`,
      status,
      estValueUsd,
      confidence: conf,
    };
  });

  const eligible = opportunities.filter((o) => o.status === 'eligible');
  const unknown = opportunities.filter((o) => o.status === 'unknown');
  const totalEstimatedUsd = eligible.reduce((sum, o) => sum + o.estValueUsd, 0);

  return {
    address,
    opportunities,
    summary: {
      totalEstimatedUsd: Math.round(totalEstimatedUsd * 100) / 100,
      eligibleCount: eligible.length,
      unknownCount: unknown.length,
    },
    generatedAt: new Date().toISOString(),
  };
}

export default function handler(
  req: NextApiRequest,
  res: NextApiResponse<AirdropResponse | { error: string }>
) {
  const { address } = req.query;

  if (!address || typeof address !== 'string') {
    return res.status(400).json({ error: 'Missing address parameter.' });
  }

  if (!/^0x[a-fA-F0-9]{40}$/.test(address)) {
    return res.status(400).json({ error: 'Invalid EVM address format.' });
  }

  const payload = buildResponse(address.trim());
  return res.status(200).json(payload);
}
