import React, { useState, useEffect } from 'react';
import { ShieldCheck, RefreshCcw, Clock } from 'lucide-react';
import { getUserRateLimit } from '../services/api';

export default function UserProfile({ user }) {
  const [rateLimit, setRateLimit] = useState(null);
  const [countdown, setCountdown] = useState(60);

  const fetchQuota = async () => {
    try {
      const q = await getUserRateLimit(user ? user.email : 'analyst@cypr.sec');
      setRateLimit(q);
      if (q && typeof q.resetInSeconds === 'number') {
        setCountdown(q.resetInSeconds);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchQuota();
    const interval = setInterval(() => {
      setCountdown((prev) => (prev > 1 ? prev - 1 : 60));
    }, 1000);
    return () => clearInterval(interval);
  }, [user]);

  const defaultUser = {
    displayName: (user && user.displayName) || "Security Analyst",
    email: (user && user.email) || "analyst@cypr.sec",
    provider: "Client Isolated Session"
  };

  const usagePercent =
    rateLimit && typeof rateLimit.maxLimit === 'number' && rateLimit.maxLimit > 0
      ? Math.min(100, Math.round((rateLimit.usedQuota / rateLimit.maxLimit) * 100))
      : 0;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
      {/* User Information */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-lg p-5">
        <div className="flex items-center gap-4">
          <div className="w-11 h-11 rounded bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-200 font-bold font-mono text-sm">
            SA
          </div>
          <div>
            <h3 className="text-sm font-semibold text-slate-100">{defaultUser.displayName}</h3>
            <p className="text-xs text-slate-400 font-mono">{defaultUser.email}</p>
            <div className="flex items-center gap-2 mt-1">
              <span className="px-2 py-0.5 rounded text-[10px] font-mono text-slate-400 bg-slate-950 border border-slate-800">
                {defaultUser.provider}
              </span>
              <span className="text-[11px] text-emerald-400 flex items-center gap-1 font-mono">
                <ShieldCheck className="w-3 h-3" /> Session Active
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Rate Limit Meter */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-lg p-5 space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-mono font-semibold text-slate-300">
            PUBLIC RATE LIMIT ALLOCATION
          </span>
          <button 
            onClick={fetchQuota}
            className="text-slate-400 hover:text-slate-200 p-1 rounded hover:bg-slate-800 transition cursor-pointer"
            title="Refresh quota"
          >
            <RefreshCcw className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="space-y-2.5">
          <div className="flex items-center justify-between text-xs font-mono">
            <span className="text-slate-400">XposedOrNot SDK:</span>
            <span className="font-semibold text-slate-200">
              {rateLimit ? rateLimit.usedQuota : 2} / {rateLimit ? rateLimit.maxLimit : 10} Requests Used
            </span>
          </div>

          {/* Progress Bar */}
          <div className="w-full bg-slate-950 h-2 rounded overflow-hidden border border-slate-800">
            <div 
              className={`h-full transition-all duration-300 ${
                usagePercent > 80 ? 'bg-rose-500' : usagePercent > 50 ? 'bg-amber-500' : 'bg-sky-400'
              }`}
              style={{ width: `${usagePercent}%` }}
            />
          </div>

          <div className="flex items-center justify-between text-[11px] font-mono text-slate-500 pt-1">
            <span className="flex items-center gap-1">
              <Clock className="w-3 h-3" />
              Quota window resets in <strong className="text-slate-300 font-normal">{countdown}s</strong>
            </span>
            <span className="text-emerald-400">Normal</span>
          </div>
        </div>
      </div>

    </div>
  );
}
