import React, { useState } from 'react';
import { auditDomain } from '../services/api';

export default function DomainAuditor() {
  const [domain, setDomain] = useState('');
  const [loading, setLoading] = useState(false);
  const [audit, setAudit] = useState(null);
  const [error, setError] = useState('');

  const handleAudit = async (e) => {
    e.preventDefault();
    if (!domain.trim()) return;
    setLoading(true);
    setError('');
    try {
      const res = await auditDomain(domain);
      setAudit(res);
    } catch (err) {
      setError(err.message || 'Domain audit failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Input Form */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-lg p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-100">Domain Security Posture</h2>
          <span className="text-[11px] font-mono text-slate-500">SPF &amp; DMARC via DoH</span>
        </div>
        <form onSubmit={handleAudit}>
          <div className="relative flex items-center">
            <input
              type="text"
              value={domain}
              onChange={(e) => {
                setDomain(e.target.value);
                if (!e.target.value) setAudit(null);
              }}
              placeholder="Enter root domain (e.g. google.com, github.com)..."
              className="w-full bg-slate-950 border border-slate-700/80 rounded-md px-3.5 py-2.5 text-slate-100 placeholder:text-slate-500 font-mono text-sm focus:border-sky-500 focus:outline-none pr-24"
            />
            <button
              type="submit"
              disabled={loading || !domain}
              className="absolute right-1.5 bg-sky-500 hover:bg-sky-400 disabled:opacity-50 text-slate-950 font-semibold text-xs px-3.5 py-1.5 rounded transition cursor-pointer"
            >
              {loading ? 'Auditing...' : 'Audit'}
            </button>
          </div>
        </form>
        <div className="flex items-center gap-2 text-[11px] font-mono text-slate-500">
          <span>Try:</span>
          {['google.com', 'github.com', 'adobe.com'].map((sample) => (
            <button
              key={sample}
              type="button"
              onClick={() => setDomain(sample)}
              className="text-sky-400 hover:underline cursor-pointer"
            >
              {sample}
            </button>
          ))}
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="p-3.5 rounded-lg bg-rose-950/30 border border-rose-900/60 text-rose-300 text-xs font-mono">
          {error}
        </div>
      )}

      {/* Results */}
      {audit && (
        <div className="bg-slate-900/60 border border-slate-800 rounded-lg p-5 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded flex items-center justify-center text-lg font-bold font-mono border ${
                audit.grade === 'A' 
                  ? 'bg-emerald-950/60 border-emerald-800 text-emerald-400' 
                  : 'bg-amber-950/60 border-amber-800 text-amber-400'
              }`}>
                {audit.grade}
              </div>
              <div>
                <h3 className="text-sm font-semibold text-slate-100 font-mono">{audit.domain}</h3>
                <p className="text-xs text-slate-400 font-mono">
                  Score: <strong className="text-sky-400">{audit.securityScore}/100</strong>
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className={`px-2 py-0.5 rounded text-xs font-mono font-medium border ${
                audit.hasSpfRecord 
                  ? 'bg-emerald-950/40 border-emerald-900 text-emerald-300' 
                  : 'bg-rose-950/40 border-rose-900 text-rose-300'
              }`}>
                SPF: {audit.hasSpfRecord ? 'Pass' : 'Missing'}
              </span>
              <span className={`px-2 py-0.5 rounded text-xs font-mono font-medium border ${
                audit.hasDmarcRecord 
                  ? 'bg-emerald-950/40 border-emerald-900 text-emerald-300' 
                  : 'bg-rose-950/40 border-rose-900 text-rose-300'
              }`}>
                DMARC: {audit.hasDmarcRecord ? 'Pass' : 'Missing'}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs font-mono">
            <div className="p-3 bg-slate-950 rounded border border-slate-800 space-y-1">
              <span className="text-[10px] text-slate-500 uppercase block">SPF Record</span>
              <p className="text-slate-300 break-all">{audit.spfRecord || 'No SPF record found'}</p>
            </div>
            <div className="p-3 bg-slate-950 rounded border border-slate-800 space-y-1">
              <span className="text-[10px] text-slate-500 uppercase block">DMARC Policy</span>
              <p className="text-slate-300 break-all">{audit.dmarcRecord || 'No DMARC policy found'}</p>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
