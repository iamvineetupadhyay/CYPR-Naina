import React, { useState, useEffect } from 'react';
import {
  ShieldCheck, KeyRound, Search, Globe, Activity, User, Database, Radio, BarChart3
} from 'lucide-react';
import PasswordChecker from './components/PasswordChecker';
import IdentityScanner from './components/IdentityScanner';
import DomainAuditor from './components/DomainAuditor';
import ScraperControl from './components/ScraperControl';
import ThreatFeed from './components/ThreatFeed';
import AnalyticsDashboard from './components/AnalyticsDashboard';
import UserProfile from './components/UserProfile';
import CyprLogo from './components/CyprLogo';
import { getSystemStats } from './services/api';

const resolveInitialState = () => {
  if (typeof window === 'undefined') return { section: 'scanner', tool: 'password' };
  const params = new URLSearchParams(window.location.search);
  const tab = params.get('tab') || 'scanner';

  if (tab === 'password' || tab === 'identity' || tab === 'domain') {
    return { section: 'scanner', tool: tab };
  }
  if (tab === 'intelligence' || tab === 'scraper' || tab === 'threats' || tab === 'analytics') {
    return { section: 'intelligence', tool: 'password' };
  }
  if (tab === 'system' || tab === 'profile') {
    return { section: 'system', tool: 'password' };
  }
  return { section: 'scanner', tool: 'password' };
};

export default function App() {
  const initial = resolveInitialState();
  const [activeSection, setActiveSection] = useState(initial.section);
  const [scannerTool, setScannerTool] = useState(initial.tool);
  const [stats, setStats] = useState(null);

  useEffect(() => {
    getSystemStats().then(setStats).catch(() => {});
  }, []);

  const handleSectionChange = (section) => {
    setActiveSection(section);
    if (typeof window !== 'undefined') {
      const url = new URL(window.location);
      url.searchParams.set('tab', section);
      url.searchParams.delete('landing');
      window.history.replaceState({}, '', url);
    }
  };

  const navSections = [
    {
      id: 'scanner',
      label: 'Security Scanner',
      description: 'Passwords, emails & domains',
      icon: ShieldCheck,
    },
    {
      id: 'intelligence',
      label: 'Threat Intelligence',
      description: 'Breach DB, analytics & CVEs',
      icon: Activity,
    },
    {
      id: 'system',
      label: 'System & Quota',
      description: 'Session & API rate limits',
      icon: User,
    },
  ];

  const scannerTools = [
    { id: 'password', label: 'Password Check', icon: KeyRound },
    { id: 'identity', label: 'Email / Identity', icon: Search },
    { id: 'domain', label: 'Domain Audit', icon: Globe },
  ];

  return (
    <div className="min-h-screen bg-[#07090e] text-slate-100 flex flex-col font-sans selection:bg-sky-500/30 selection:text-white">
      {/* Top Bar */}
      <header className="bg-[#07090e]/95 border-b border-slate-800/80 sticky top-0 z-50 px-6 py-3.5 backdrop-blur-md w-full">
        <div className="w-full flex items-center justify-between">
          <CyprLogo className="h-7" />

          <div className="flex items-center gap-3 text-xs font-mono">
            {stats && (
              <span className="hidden md:inline-block text-slate-400">
                {stats.indexedBreaches} breaches indexed
              </span>
            )}
            <div className="flex items-center gap-2 px-2.5 py-1 rounded bg-slate-900 border border-slate-800 text-slate-300">
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  stats?.engineStatus === 'ONLINE' ? 'bg-emerald-400' : 'bg-amber-400'
                }`}
              />
              <span>{stats?.engineStatus === 'ONLINE' ? 'Engine Online' : 'Demo Mode'}</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Workspace */}
      <div className="w-full px-6 py-6 flex-1 flex flex-col md:flex-row gap-6">
        {/* Clean Sidebar Navigation */}
        <aside className="md:w-60 shrink-0">
          <nav className="flex md:flex-col gap-1.5 overflow-x-auto pb-2 md:pb-0">
            {navSections.map((item) => {
              const Icon = item.icon;
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleSectionChange(item.id)}
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-left transition whitespace-nowrap md:whitespace-normal cursor-pointer border ${
                    isActive
                      ? 'bg-slate-900 border-slate-700 text-slate-100'
                      : 'bg-transparent border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-900/40'
                  }`}
                >
                  <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-sky-400' : 'text-slate-500'}`} />
                  <div>
                    <div className="text-xs font-semibold">{item.label}</div>
                    <div className="hidden md:block text-[11px] text-slate-500">{item.description}</div>
                  </div>
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Active Section Content */}
        <main className="flex-1 min-w-0 space-y-6">
          {activeSection === 'scanner' && (
            <div className="space-y-6">
              {/* Segmented Tool Switcher */}
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800/80 pb-4">
                <div>
                  <h1 className="text-xl font-bold text-slate-100 font-heading">Security Scanner</h1>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Check passwords, email addresses, or domain DNS posture in one place.
                  </p>
                </div>

                <div className="inline-flex p-1 rounded-lg bg-slate-900 border border-slate-800">
                  {scannerTools.map((tool) => {
                    const Icon = tool.icon;
                    const active = scannerTool === tool.id;
                    return (
                      <button
                        key={tool.id}
                        onClick={() => setScannerTool(tool.id)}
                        className={`px-3 py-1.5 rounded-md text-xs font-medium flex items-center gap-1.5 transition cursor-pointer ${
                          active
                            ? 'bg-sky-500 text-slate-950 font-semibold'
                            : 'text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                        {tool.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                {scannerTool === 'password' && <PasswordChecker />}
                {scannerTool === 'identity' && <IdentityScanner />}
                {scannerTool === 'domain' && <DomainAuditor />}
              </div>
            </div>
          )}

          {activeSection === 'intelligence' && (
            <div className="space-y-8">
              <div className="border-b border-slate-800/80 pb-4">
                <h1 className="text-xl font-bold text-slate-100 font-heading">Threat Intelligence</h1>
                <p className="text-xs text-slate-400 mt-0.5">
                  Public breach database crawler, exposure analytics, and recent CVE advisories.
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
                <div className="space-y-6">
                  <ScraperControl />
                  <ThreatFeed />
                </div>
                <div>
                  <AnalyticsDashboard />
                </div>
              </div>
            </div>
          )}

          {activeSection === 'system' && (
            <div className="space-y-6">
              <div className="border-b border-slate-800/80 pb-4">
                <h1 className="text-xl font-bold text-slate-100 font-heading">System & Quota</h1>
                <p className="text-xs text-slate-400 mt-0.5">
                  Active session details and public API rate-limit status.
                </p>
              </div>

              <UserProfile />
            </div>
          )}
        </main>
      </div>

      {/* Minimal Footer */}
      <footer className="border-t border-slate-800/80 py-4 px-6 text-xs text-slate-500 font-mono w-full">
        <div className="w-full flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>CYPR Naina Engine &middot; Spring Boot + React</span>
          <span>Client-Isolated &middot; Public Threat Intelligence</span>
        </div>
      </footer>
    </div>
  );
}
