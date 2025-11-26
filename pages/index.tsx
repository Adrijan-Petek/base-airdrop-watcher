import { FormEvent, useState } from 'react';
import type { AirdropResponse, AirdropStatus } from '../types/airdrop';

const shortAddr = (a: string) => (a.length > 12 ? `${a.slice(0, 6)}…${a.slice(-4)}` : a);

const statusLabel: Record<AirdropStatus, string> = {
  eligible: 'Likely eligible',
  not_eligible: 'Not eligible',
  unknown: 'Needs review',
};

const fmtUsd = (n: number) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 2 }).format(n);

interface ViewState {
  loading: boolean;
  error: string | null;
  data: AirdropResponse | null;
}

export default function Home() {
  const [address, setAddress] = useState('');
  const [state, setState] = useState<ViewState>({ loading: false, error: null, data: null });

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const addr = address.trim();

    if (!addr) {
      setState({ loading: false, error: 'Please paste a Base / EVM address.', data: null });
      return;
    }

    if (!/^0x[a-fA-F0-9]{40}$/.test(addr)) {
      setState({
        loading: false,
        error: 'This does not look like a valid address (expected 0x + 40 hex characters).',
        data: null,
      });
      return;
    }

    setState({ loading: true, error: null, data: null });

    try {
      const res = await fetch(`/api/airdrop?address=${encodeURIComponent(addr)}`);
      if (!res.ok) throw new Error('Request failed');
      const json: AirdropResponse = await res.json();
      setState({ loading: false, error: null, data: json });
    } catch (err) {
      console.error(err);
      setState({
        loading: false,
        error: 'Something went wrong while scanning this address. Please try again.',
        data: null,
      });
    }
  };

  const { loading, error, data } = state;

  return (
    <div className="app-root">
      <main className="shell">
        <section>
          <div className="accent-pill">
            <span>Base</span>
            <span>·</span>
            <span>Airdrop Watcher</span>
          </div>
          <h1 className="title">
            Discover potential <span>Base</span> airdrops in seconds.
          </h1>
          <p className="subtitle">
            Paste any EVM-compatible address and generate a simulated overview of projects where you could be in
            line for an airdrop. Use this as a research starting point, not as a definitive source.
          </p>

          <form onSubmit={onSubmit} className="form">
            <label className="label" htmlFor="address">
              Wallet address
            </label>
            <div className="row">
              <input
                id="address"
                className="input"
                placeholder="0x… on Base"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                spellCheck={false}
              />
              <button className="button" type="submit" disabled={loading}>
                {loading ? 'Scanning…' : 'Run scan'}
              </button>
            </div>
            <p className="helper">
              We never store or log your address. All results are generated on the fly and are purely illustrative.
            </p>
            {error && <p className="error">{error}</p>}
          </form>

          <p className="footer-note">
            To connect this to real on-chain data, replace the mock logic in <code>pages/api/airdrop.ts</code> with
            calls to your own indexer, Dune queries, or analytics backend.
          </p>
        </section>

        <section className="results">
          <header className="results-header">
            <div>
              <p className="results-title">Scan results</p>
              <p className="results-sub">
                {data
                  ? `Found ${data.opportunities.length} opportunities for ${shortAddr(data.address)} · ${new Date(
                      data.generatedAt
                    ).toLocaleTimeString()}`
                  : 'Run a scan to see simulated Base airdrop opportunities.'}
              </p>
            </div>
            <span className="badge">Chain: Base</span>
          </header>

          {data ? (
            <>
              <p className="summary">
                Eligible est: <strong>{fmtUsd(data.summary.totalEstimatedUsd)}</strong> · Eligible:{' '}
                <strong>{data.summary.eligibleCount}</strong> · Need review:{' '}
                <strong>{data.summary.unknownCount}</strong>
              </p>
              <div className="op-list">
                {data.opportunities.map((op) => (
                  <article key={op.id} className="op">
                    <div>
                      <h3 className="op-name">{op.project}</h3>
                      <p className="op-desc">{op.description}</p>
                    </div>
                    <div className="meta">
                      <span className={`pill status-pill ${op.status}`}>
                        <span className="dot" />
                        {statusLabel[op.status]}
                      </span>
                      <span className="pill">
                        {fmtUsd(op.estValueUsd)} · {(op.confidence * 100).toFixed(0)}% confidence
                      </span>
                      {op.tags.map((tag) => (
                        <span key={tag} className="pill">
                          {tag}
                        </span>
                      ))}
                    </div>
                  </article>
                ))}
              </div>
            </>
          ) : (
            <p className="results-sub">
              No scan yet. Paste an address and click <strong>Run scan</strong> to generate a demo snapshot of
              potential Base airdrop opportunities.
            </p>
          )}
        </section>
      </main>
    </div>
  );
}
