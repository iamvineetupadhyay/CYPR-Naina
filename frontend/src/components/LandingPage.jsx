import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, ArrowRight, Database, Lock, Globe, Zap, Search, Terminal, ArrowUpRight
} from 'lucide-react';
import CyprLogo from './CyprLogo';
import { getSystemStats } from '../services/api';

const formatAccountCount = (count) => {
  if (count === null || count === undefined || count === 0) return '0';
  const num = typeof count === 'number' ? count : parseFloat(count);
  if (isNaN(num) || num === 0) return '0';
  
  if (num >= 1000000000) {
    return (num / 1000000000).toFixed(2) + 'B';
  }
  if (num >= 1000000) {
    return (num / 1000000).toFixed(1) + 'M';
  }
  if (num >= 1000) {
    return (num / 1000).toFixed(1) + 'K';
  }
  return num.toLocaleString();
};

export default function LandingPage({ onLaunchApp }) {
  const [liveStats, setLiveStats] = useState(null);
  const [quickInput, setQuickInput] = useState('');

  useEffect(() => {
    getSystemStats().then((s) => setLiveStats(s)).catch(() => {});
  }, []);

  const handleHeroSubmit = (e) => {
    e.preventDefault();
    const trimmed = quickInput.trim();
    const isEmail = trimmed.includes('@');
    onLaunchApp(isEmail ? 'identity' : 'password', trimmed);
  };

  const totalExposed = liveStats?.totalExposedAccounts ? formatAccountCount(liveStats.totalExposedAccounts) : '800M+';
  const indexedBreaches = liveStats?.indexedBreaches || 15;

  return (
    <div className="min-h-screen bg-[#07090e] text-slate-100 flex flex-col font-sans selection:bg-sky-500/30 selection:text-white">
      
      {/* Precision Top Bar */}
      <header className="border-b border-slate-800/80 bg-[#07090e]/95 backdrop-blur-md sticky top-0 z-50 px-6 sm:px-8 py-3.5">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <CyprLogo className="h-7" />

          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-2 text-xs font-mono text-slate-400">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
              <span>k-anonymity SHA-1</span>
            </div>
            
            <button
              onClick={() => onLaunchApp('password')}
              className="bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-xs px-3.5 py-1.5 rounded-md transition cursor-pointer"
            >
              Open Console
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-6xl mx-auto px-6 pt-16 pb-24 flex-1 w-full space-y-16">
        
        {/* Core Hero Section */}
        <div className="max-w-3xl space-y-6">
          <h1 className="text-4xl sm:text-6xl font-bold text-slate-50 tracking-tight leading-[1.12]">
            Investigate credential leaks and perimeter exposure.
          </h1>

          <p className="text-slate-400 text-base sm:text-lg leading-relaxed max-w-2xl">
            CYPR Naina queries public breach indexes using 5-character SHA-1 hash prefixes. Passwords and identity queries remain private on your device.
          </p>

          {/* Search Input */}
          <form onSubmit={handleHeroSubmit} className="pt-2 max-w-xl">
            <div className="flex items-center bg-slate-900 border border-slate-700/80 rounded-lg p-1.5 focus-within:border-sky-500 transition shadow-lg shadow-black/40">
              <Search className="w-4 h-4 text-slate-400 ml-3 shrink-0" />
              <input
                type="text"
                value={quickInput}
                onChange={(e) => setQuickInput(e.target.value)}
                placeholder="Enter email address or password to test exposure..."
                className="w-full bg-transparent px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 font-mono focus:outline-none"
              />
              <button
                type="submit"
                className="bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-medium text-xs px-4 py-2 rounded-md transition shrink-0 cursor-pointer"
              >
                Inspect
              </button>
            </div>
            <p className="text-[11px] text-slate-500 font-mono mt-2 ml-1">
              Zero plaintext transmission &middot; Evaluated against {totalExposed} breached hashes
            </p>
          </form>
        </div>

        {/* 3 Balanced Module Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 pt-4 border-t border-slate-800/80">
          
          <div className="p-5 rounded-lg bg-slate-900/40 border border-slate-800/90 space-y-3 flex flex-col justify-between">
            <div className="space-y-2.5">
              <div className="flex items-center justify-between text-xs font-mono text-slate-400">
                <span>Cryptographic Range</span>
                <Lock className="w-4 h-4 text-sky-400" />
              </div>
              <h3 className="text-base font-semibold text-slate-100">Zero-Knowledge Verification</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Calculates SHA-1 client-side and transmits only 5 characters to retrieve matching candidate hash buckets.
              </p>
            </div>
            <div className="pt-3 border-t border-slate-800/60 text-xs font-mono text-sky-400 flex items-center justify-between">
              <span className="text-slate-500">Exposure Database</span>
              <span>{totalExposed}</span>
            </div>
          </div>

          <div className="p-5 rounded-lg bg-slate-900/40 border border-slate-800/90 space-y-3 flex flex-col justify-between">
            <div className="space-y-2.5">
              <div className="flex items-center justify-between text-xs font-mono text-slate-400">
                <span>Perimeter Defense</span>
                <Globe className="w-4 h-4 text-emerald-400" />
              </div>
              <h3 className="text-base font-semibold text-slate-100">Automated DNS Audit</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Verifies SPF, DMARC, and email domain configuration policies directly against authoritative nameservers.
              </p>
            </div>
            <div className="pt-3 border-t border-slate-800/60 text-xs font-mono text-emerald-400 flex items-center justify-between">
              <span className="text-slate-500">Policy Validation</span>
              <span>RFC Compliant</span>
            </div>
          </div>

          <div className="p-5 rounded-lg bg-slate-900/40 border border-slate-800/90 space-y-3 flex flex-col justify-between">
            <div className="space-y-2.5">
              <div className="flex items-center justify-between text-xs font-mono text-slate-400">
                <span>Public Feed Engine</span>
                <Terminal className="w-4 h-4 text-indigo-400" />
              </div>
              <h3 className="text-base font-semibold text-slate-100">Java JSoup Aggregator</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Synchronizes public disclosures from Wikipedia and CISA repositories directly into the persistent local store.
              </p>
            </div>
            <div className="pt-3 border-t border-slate-800/60 text-xs font-mono text-indigo-400 flex items-center justify-between">
              <span className="text-slate-500">Indexed Breaches</span>
              <span>{indexedBreaches} Leaks</span>
            </div>
          </div>

        </div>

      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800/80 py-5 text-xs text-slate-500 font-mono">
        <div className="max-w-6xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-sky-400" />
            <span className="text-slate-300 font-medium">CYPR Naina Engine</span>
            <span>&middot;</span>
            <span>Spring Boot + React</span>
          </div>
          <div className="flex items-center gap-4 text-[11px]">
            <span>No Telemetry</span>
            <span>Client-Isolated</span>
            <span>Public Threat Intelligence</span>
          </div>
        </div>
      </footer>

    </div>
  );
}
