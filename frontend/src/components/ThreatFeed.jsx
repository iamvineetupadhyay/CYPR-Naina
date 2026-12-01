import React from 'react';
import { ExternalLink } from 'lucide-react';

const SAMPLE_THREATS = [
  {
    id: "CVE-2024-30078",
    title: "Windows Wi-Fi Driver Remote Code Execution Vulnerability",
    cve: "CVE-2024-30078",
    score: 8.8,
    date: "2024-06-11",
    vendor: "Microsoft Windows",
    description: "An unauthenticated attacker could execute arbitrary code remotely on a target system within Wi-Fi range by sending a specially crafted packet."
  },
  {
    id: "CVE-2024-21626",
    title: "runc Container Escape & Arbitrary File Read Vulnerability",
    cve: "CVE-2024-21626",
    score: 9.0,
    date: "2024-01-31",
    vendor: "Docker / Kubernetes / OCI runc",
    description: "Flaw in runc allows attackers to escape container isolation and gain host file system write access via malicious image builds."
  },
  {
    id: "CVE-2024-1709",
    title: "ConnectWise ScreenConnect Authentication Bypass",
    cve: "CVE-2024-1709",
    score: 10.0,
    date: "2024-02-19",
    vendor: "ConnectWise",
    description: "Authentication bypass vulnerability allowing remote unauthenticated attackers to create admin accounts on vulnerable ScreenConnect servers."
  }
];

export default function ThreatFeed() {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-slate-100">Public Threat Advisories</h2>
        <span className="text-[11px] font-mono text-slate-500">NVD CVSS Telemetry</span>
      </div>

      <div className="space-y-3">
        {SAMPLE_THREATS.map((t) => (
          <div key={t.id} className="p-4 rounded-lg bg-slate-900/60 border border-slate-800 space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 bg-rose-950/60 border border-rose-900/80 text-rose-300 font-mono text-xs font-semibold rounded">
                  CVSS {t.score}
                </span>
                <span className="text-sky-400 font-mono text-xs font-semibold">{t.cve}</span>
              </div>
              <span className="text-xs text-slate-500 font-mono">{t.date}</span>
            </div>

            <h4 className="text-sm font-semibold text-slate-100">{t.title}</h4>
            <p className="text-xs text-slate-400 leading-relaxed">{t.description}</p>

            <div className="pt-2 flex items-center justify-between border-t border-slate-800/80 text-[11px] font-mono text-slate-500">
              <span>Target: <strong className="text-slate-300 font-normal">{t.vendor}</strong></span>
              <a 
                href={`https://nvd.nist.gov/vuln/detail/${t.cve}`} 
                target="_blank" 
                rel="noreferrer" 
                className="text-sky-400 hover:text-sky-300 flex items-center gap-1 transition"
              >
                NVD Record <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
