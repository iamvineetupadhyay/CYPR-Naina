import React, { useState } from 'react';
import { Search, ShieldAlert, ShieldCheck, Database, Zap } from 'lucide-react';
import { searchIdentity } from '../services/api';

export default function IdentityScanner({ initialValue = '' }) {
  const [query, setQuery] = useState(initialValue);
  const [useXonSdk, setUseXonSdk] = useState(true);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState(null);
  const [error, setError] = useState('');

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!query.trim()) return;
    setLoading(true);
    setError('');
    const mode = useXonSdk ? 'XPOSEDORNOT' : 'LOCAL';
    try {
      const data = await searchIdentity(query, 'analyst@cypr.sec', mode);
      setResults(data);
    } catch (err) {
      setResults(null);
      setError(err.message || 'Search failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Engine Switch */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-lg p-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded bg-slate-950 border border-slate-800 text-sky-400">
            {useXonSdk ? <Zap className="w-4 h-4" /> : <Database className="w-4 h-4" />}
          </div>
          <div>
            <h4 className="text-xs font-semibold text-slate-200 font-mono">
              {useXonSdk ? 'XposedOrNot Public API' : 'Local H2 Scraped Cache'}
            </h4>
            <span className="text-[11px] text-slate-500 font-mono block">
              {useXonSdk ? '10 queries/minute rate limit' : 'Local offline search'}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setUseXonSdk(!useXonSdk)}
          className={`relative inline-flex h-5 w-10 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
            useXonSdk ? 'bg-sky-500' : 'bg-slate-700'
          }`}
        >
          <span
            className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-slate-950 shadow ring-0 transition duration-200 ease-in-out ${
              useXonSdk ? 'translate-x-5' : 'translate-x-0'
            }`}
          />
        </button>
      </div>

      {/* Search Input */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-lg p-5">
        <form onSubmit={handleSearch}>
          <div className="relative flex items-center">
            <input
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                if (!e.target.value) setResults(null);
              }}
              placeholder="Enter email address (e.g. user@example.com)..."
              className="w-full bg-slate-950 border border-slate-700/80 rounded-md px-3.5 py-2.5 text-slate-100 placeholder:text-slate-500 font-mono text-sm focus:border-sky-500 focus:outline-none pr-24"
            />
            <button
              type="submit"
              disabled={loading || !query}
              className="absolute right-1.5 bg-sky-500 hover:bg-sky-400 disabled:opacity-50 text-slate-950 font-semibold text-xs px-3.5 py-1.5 rounded transition cursor-pointer"
            >
              {loading ? 'Searching...' : 'Search'}
            </button>
          </div>
        </form>
        <div className="flex items-center gap-2 text-[11px] font-mono text-slate-500 mt-3">
          <span>Try:</span>
          {['user@adobe.com', 'test@canva.com'].map((sample) => (
            <button
              key={sample}
              type="button"
              onClick={() => setQuery(sample)}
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
      {results && (
        <div className={`p-5 rounded-lg border space-y-4 ${
          results.isExposed ? 'bg-rose-950/20 border-rose-900/50' : 'bg-emerald-950/20 border-emerald-900/50'
        }`}>
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className={`p-2 rounded ${
                results.isExposed ? 'bg-rose-900/40 text-rose-400' : 'bg-emerald-900/40 text-emerald-400'
              }`}>
                {results.isExposed ? <ShieldAlert className="w-5 h-5" /> : <ShieldCheck className="w-5 h-5" />}
              </div>
              <div>
                <h3 className="text-sm font-semibold text-slate-100">
                  {results.isExposed ? 'Exposure records found' : 'No records discovered'}
                </h3>
                <p className="text-xs text-slate-400 font-mono mt-0.5">{results.identifier || results.query}</p>
              </div>
            </div>

            <span className={`px-2 py-0.5 text-xs font-mono rounded font-semibold ${
              results.isExposed ? 'bg-rose-900/60 text-rose-300' : 'bg-emerald-900/60 text-emerald-300'
            }`}>
              {results.isExposed ? `${results.breachesCount ?? results.exposureCount ?? 0} Breaches` : 'Clean'}
            </span>
          </div>

          {results.validationError && (
            <p className="text-xs text-amber-300 font-mono bg-amber-950/30 border border-amber-900/50 rounded p-2.5">
              {results.validationError} &mdash; Switch to Local H2 Cache for keyword/domain queries.
            </p>
          )}

          {results.breaches && results.breaches.length > 0 && (
            <div className="pt-3 border-t border-slate-800 space-y-2">
              <span className="text-[10px] text-slate-500 font-mono uppercase block">Associated Incidents</span>
              <div className="flex flex-wrap gap-1.5">
                {results.breaches.map((b, i) => (
                  <span key={i} className="px-2 py-1 bg-slate-900 border border-slate-800 rounded text-xs font-mono text-slate-300">
                    {typeof b === 'string' ? b : b.breachName || b.name || b.title}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

    </div>
  );
}
