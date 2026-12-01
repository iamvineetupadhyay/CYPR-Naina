import React, { useState } from 'react';
import { Eye, EyeOff, ShieldCheck, ShieldAlert } from 'lucide-react';
import { checkPasswordPwned } from '../services/api';

export default function PasswordChecker({ initialValue = '' }) {
  const [password, setPassword] = useState(initialValue);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const handleCheck = async (e) => {
    e.preventDefault();
    if (!password) return;
    setLoading(true);
    setError('');
    try {
      const res = await checkPasswordPwned(password);
      setResult(res);
    } catch (err) {
      setError(err.message || 'Failed to check password exposure.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Input Form */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-lg p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-100">Password Hash Exposure</h2>
          <span className="text-[11px] font-mono text-slate-500">k-anonymity SHA-1</span>
        </div>
        <form onSubmit={handleCheck}>
          <div className="relative flex items-center">
            <input
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (!e.target.value) setResult(null);
              }}
              placeholder="Enter password to check against 800M+ breached hashes..."
              className="w-full bg-slate-950 border border-slate-700/80 rounded-md px-3.5 py-2.5 text-slate-100 placeholder:text-slate-500 font-mono text-sm focus:border-sky-500 focus:outline-none pr-24"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-20 text-slate-400 hover:text-slate-200 p-1 cursor-pointer"
              aria-label="Toggle password visibility"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
            <button
              type="submit"
              disabled={loading || !password}
              className="absolute right-1.5 bg-sky-500 hover:bg-sky-400 disabled:opacity-50 text-slate-950 font-semibold text-xs px-3.5 py-1.5 rounded transition cursor-pointer"
            >
              {loading ? 'Checking...' : 'Check'}
            </button>
          </div>
        </form>
        <div className="flex items-center justify-between text-[11px] font-mono text-slate-500 pt-1">
          <span>Client-side SHA-1 hashing</span>
          <span>Only 5-character prefix transmitted</span>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="p-3.5 rounded-lg bg-rose-950/30 border border-rose-900/60 text-rose-300 text-xs font-mono">
          {error}
        </div>
      )}

      {/* Results */}
      {result && (
        <div className={`p-5 rounded-lg border space-y-4 ${
          result.isExposed 
            ? 'bg-rose-950/20 border-rose-900/50' 
            : 'bg-emerald-950/20 border-emerald-900/50'
        }`}>
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className={`p-2 rounded ${
                result.isExposed ? 'bg-rose-900/40 text-rose-400' : 'bg-emerald-900/40 text-emerald-400'
              }`}>
                {result.isExposed ? <ShieldAlert className="w-5 h-5" /> : <ShieldCheck className="w-5 h-5" />}
              </div>
              <div>
                <h3 className="text-sm font-semibold text-slate-100">
                  {result.isExposed ? 'Exposed in public breach databases' : 'No compromises found in public records'}
                </h3>
                <p className="text-xs text-slate-400 font-mono mt-0.5">
                  Rating: <span className="font-semibold text-slate-200">{result.strengthRating}</span>
                </p>
              </div>
            </div>

            <span className={`px-2 py-0.5 text-xs font-mono rounded font-semibold ${
              result.isExposed ? 'bg-rose-900/60 text-rose-300' : 'bg-emerald-900/60 text-emerald-300'
            }`}>
              {result.isExposed ? 'Compromised' : 'Clean'}
            </span>
          </div>

          <div className="grid grid-cols-3 gap-3 text-xs font-mono pt-2 border-t border-slate-800">
            <div className="bg-slate-900/80 p-3 rounded border border-slate-800">
              <span className="text-[10px] text-slate-500 uppercase block">Leak Count</span>
              <p className={`text-base font-bold mt-0.5 ${result.isExposed ? 'text-rose-400' : 'text-emerald-400'}`}>
                {result.pwnCount.toLocaleString()}
              </p>
            </div>
            <div className="bg-slate-900/80 p-3 rounded border border-slate-800">
              <span className="text-[10px] text-slate-500 uppercase block">Entropy</span>
              <p className="text-base font-bold text-sky-400 mt-0.5">{result.entropyScore} bits</p>
            </div>
            <div className="bg-slate-900/80 p-3 rounded border border-slate-800">
              <span className="text-[10px] text-slate-500 uppercase block">SHA-1 Prefix</span>
              <p className="text-sm font-bold text-slate-300 mt-0.5">{result.sha1Prefix}</p>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
