import React from 'react';
import { 
  ShieldCheck, 
  ShieldAlert, 
  CopyCheck, 
  TrendingUp, 
  FileCheck, 
  ArrowUpRight,
  Fingerprint,
  FileSearch,
  CheckCircle2,
  XCircle,
  Clock,
  ChevronRight,
  Info
} from 'lucide-react';
import { OfferDocument, VerificationStats, FraudReport } from '../types';
import { formatCurrency, formatDate, formatHash } from '../utils/crypto';

interface DashboardViewProps {
  stats: VerificationStats;
  offers: OfferDocument[];
  reports: FraudReport[];
  onSelectOffer: (offer: OfferDocument) => void;
  onNavigate: (tab: string) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  stats,
  offers,
  onSelectOffer,
  onNavigate
}) => {
  const verifiedPercentage = Math.round((stats.verifiedCount / stats.totalScanned) * 100);
  const flaggedPercentage = Math.round((stats.flaggedCount / stats.totalScanned) * 100);

  return (
    <div className="space-y-5 animate-in fade-in duration-200">
      {/* 1. Page Header: Title & Description separated from top controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-1 border-b border-slate-800/60">
        <div>
          <h1 className="text-lg font-bold text-slate-100 tracking-tight">Offer Verification Dashboard</h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Recruitment offer integrity, cryptographic SHA-256 duplicate auditing & candidate fraud protection.
          </p>
        </div>
        <div className="flex items-center gap-1.5 text-[11px] text-slate-400 self-start sm:self-auto font-mono">
          <Info className="w-3.5 h-3.5 text-slate-500" />
          <span>Demo Environment • Simulated Heuristics</span>
        </div>
      </div>

      {/* 2. Compact Threat Intelligence Banner (Significantly reduced height) */}
      <div className="rounded-xl bg-slate-900 border border-slate-800 p-4 flex flex-col md:flex-row md:items-center justify-between gap-3 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-blue-600/10 border border-blue-500/20 text-blue-400 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-white">Active Threat Advisory</span>
              <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-amber-950/60 text-amber-300 border border-amber-800/40">
                Surge Alert
              </span>
            </div>
            <p className="text-xs text-slate-300 mt-0.5">
              Beware of unsolicited WhatsApp and Telegram recruiters requesting equipment deposits or using spoofed domains.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => onNavigate('verify')}
            className="px-3 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-lg transition-colors flex items-center gap-1.5 shadow-sm"
          >
            <FileSearch className="w-3.5 h-3.5" />
            <span>Verify Offer</span>
          </button>
          <button
            onClick={() => onNavigate('blacklist')}
            className="px-3 py-1.5 text-xs font-medium text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg transition-colors flex items-center gap-1"
          >
            <span>Check Blacklist</span>
            <ArrowUpRight className="w-3 h-3 text-slate-400" />
          </button>
        </div>
      </div>

      {/* 3. Compact & Consistent KPI Cards (Clear simulated demo label) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {/* Total Scanned */}
        <div className="rounded-xl bg-slate-900/70 border border-slate-800 p-3.5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Total Scanned</span>
            <span className="text-[10px] font-mono text-slate-500">Demo dataset</span>
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-xl font-bold font-mono text-white">{stats.totalScanned.toLocaleString()}</span>
            <span className="text-[11px] font-medium text-emerald-400 flex items-center gap-0.5">
              <TrendingUp className="w-3 h-3" />
              +{stats.scannedToday} today
            </span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1">
            <strong className="text-slate-300 font-mono">{verifiedPercentage}%</strong> verified authentic
          </p>
        </div>

        {/* Flagged High Risk */}
        <div className="rounded-xl bg-slate-900/70 border border-slate-800 p-3.5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Flagged Fraudulent</span>
            <span className="text-[10px] font-mono text-slate-500">Simulated</span>
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-xl font-bold font-mono text-rose-400">{stats.flaggedCount}</span>
            <span className="text-[11px] font-mono font-medium text-rose-300 bg-rose-950/50 px-1.5 py-0.2 rounded border border-rose-800/40">
              {flaggedPercentage}% risk
            </span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1">
            Advance fee & domain spoof threats
          </p>
        </div>

        {/* Duplicate Collisions */}
        <div className="rounded-xl bg-slate-900/70 border border-slate-800 p-3.5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">SHA-256 Collisions</span>
            <span className="text-[10px] font-mono text-cyan-400/80">Cryptographic</span>
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-xl font-bold font-mono text-cyan-300">{stats.duplicateDetectedCount}</span>
            <span className="text-[11px] font-mono text-slate-400">Exact digests</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1">
            Template recycling across candidates
          </p>
        </div>

        {/* Prevented Scam Loss */}
        <div className="rounded-xl bg-slate-900/70 border border-slate-800 p-3.5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Estimated Loss Blocked</span>
            <span className="text-[10px] font-mono text-slate-500">Benchmark</span>
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-xl font-bold font-mono text-emerald-400">
              ${(stats.scamLossPreventedUsd / 1000).toFixed(0)}k
            </span>
            <span className="text-[11px] text-slate-400">Candidate fees</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1">
            Based on average $450 deposit demanded
          </p>
        </div>
      </div>

      {/* 4. Structured Grid: Trends & Threat Vectors */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Verification Velocity Trends (8 cols) */}
        <div className="lg:col-span-8 rounded-xl bg-slate-900/70 border border-slate-800 p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-white">Monthly Verification Volume & Risk Outcomes</h2>
              <p className="text-xs text-slate-400 mt-0.5">Distribution of verified authentic versus flagged fraudulent records</p>
            </div>
            <div className="flex items-center gap-3 text-[11px] font-medium text-slate-400">
              <div className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                <span>Verified ({verifiedPercentage}%)</span>
              </div>
              <div className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-rose-500" />
                <span>Flagged ({flaggedPercentage}%)</span>
              </div>
            </div>
          </div>

          {/* Clean Muted Bar Chart */}
          <div className="pt-2 space-y-2.5">
            {[
              { month: 'Jun 2024', verified: 120, flagged: 32 },
              { month: 'Jul 2024', verified: 154, flagged: 45 },
              { month: 'Aug 2024', verified: 188, flagged: 58 },
              { month: 'Sep 2024', verified: 210, flagged: 64 },
              { month: 'Oct 2024', verified: 260, flagged: 78 },
              { month: 'Nov 2024 (Demo)', verified: 310, flagged: 92 },
            ].map((bar) => {
              const total = bar.verified + bar.flagged;
              const vWidth = Math.round((bar.verified / total) * 100);
              const fWidth = 100 - vWidth;
              return (
                <div key={bar.month} className="space-y-1">
                  <div className="flex justify-between text-[11px] font-mono text-slate-400">
                    <span>{bar.month}</span>
                    <span className="text-slate-300 font-medium">{total} scanned ({bar.flagged} threats)</span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-slate-950 flex overflow-hidden border border-slate-800">
                    <div style={{ width: `${vWidth}%` }} className="bg-emerald-500/70 hover:bg-emerald-500 transition-colors" />
                    <div style={{ width: `${fWidth}%` }} className="bg-rose-500/70 hover:bg-rose-500 transition-colors" />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="pt-2 border-t border-slate-800/60 flex items-center justify-between text-xs text-slate-400">
            <span className="font-mono text-[11px] text-slate-400 flex items-center gap-1">
              <Fingerprint className="w-3.5 h-3.5 text-blue-400" />
              Real-time SHA-256 duplicate collision auditing
            </span>
            <button 
              onClick={() => onNavigate('history')}
              className="text-blue-400 hover:text-blue-300 font-medium flex items-center gap-0.5"
            >
              <span>View full ledger</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Scam Vectors Breakdown (4 cols) */}
        <div className="lg:col-span-4 rounded-xl bg-slate-900/70 border border-slate-800 p-5 space-y-4 flex flex-col justify-between">
          <div className="space-y-3.5">
            <div>
              <h2 className="text-sm font-semibold text-white">Top Recruitment Scam Vectors</h2>
              <p className="text-xs text-slate-400 mt-0.5">Common fraud tactics identified in reports</p>
            </div>

            <div className="space-y-3 pt-1">
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-300 font-medium">Advance Equipment Deposit</span>
                  <span className="font-mono text-rose-400 font-bold">42%</span>
                </div>
                <div className="h-1.5 rounded-full bg-slate-950 overflow-hidden border border-slate-800">
                  <div className="h-full bg-rose-500 rounded-full" style={{ width: '42%' }} />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-300 font-medium">Typosquatted Domain Spoof</span>
                  <span className="font-mono text-amber-400 font-bold">28%</span>
                </div>
                <div className="h-1.5 rounded-full bg-slate-950 overflow-hidden border border-slate-800">
                  <div className="h-full bg-amber-500 rounded-full" style={{ width: '28%' }} />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-300 font-medium">WhatsApp / Telegram Impersonation</span>
                  <span className="font-mono text-blue-400 font-bold">18%</span>
                </div>
                <div className="h-1.5 rounded-full bg-slate-950 overflow-hidden border border-slate-800">
                  <div className="h-full bg-blue-500 rounded-full" style={{ width: '18%' }} />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-300 font-medium">Fake Proctoring Tool Malware</span>
                  <span className="font-mono text-purple-400 font-bold">12%</span>
                </div>
                <div className="h-1.5 rounded-full bg-slate-950 overflow-hidden border border-slate-800">
                  <div className="h-full bg-purple-500 rounded-full" style={{ width: '12%' }} />
                </div>
              </div>
            </div>
          </div>

          <div className="p-3 rounded-lg bg-slate-950/60 border border-slate-800 text-[11px] text-slate-400 leading-relaxed">
            <strong className="text-slate-300 block mb-0.5">Candidate Guidance:</strong>
            Fortune 500 employers never demand security deposits, background fees, or equipment transfer wires.
          </div>
        </div>
      </div>

      {/* 5. Clean Audit Table */}
      <div className="rounded-xl bg-slate-900/70 border border-slate-800 overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-800 flex items-center justify-between">
          <div>
            <h2 className="text-sm font-semibold text-white">Recent Verification Audits</h2>
            <p className="text-xs text-slate-400">Latest evaluated documents with cryptographic integrity status</p>
          </div>
          <button
            onClick={() => onNavigate('history')}
            className="text-xs font-medium text-blue-400 hover:text-blue-300 flex items-center gap-1"
          >
            <span>Full Ledger</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-950/40 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                <th className="py-2.5 px-4">Company & Position</th>
                <th className="py-2.5 px-4">Candidate</th>
                <th className="py-2.5 px-4">Claimed Domain</th>
                <th className="py-2.5 px-4">SHA-256 Digest</th>
                <th className="py-2.5 px-4">Status</th>
                <th className="py-2.5 px-4">Risk Severity</th>
                <th className="py-2.5 px-4 text-right">Audit</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {offers.slice(0, 5).map((offer) => (
                <tr 
                  key={offer.id}
                  onClick={() => onSelectOffer(offer)}
                  className="hover:bg-slate-800/30 cursor-pointer transition-colors"
                >
                  <td className="py-2.5 px-4">
                    <div className="font-semibold text-slate-200">{offer.companyName}</div>
                    <div className="text-[11px] text-slate-400 truncate max-w-[180px]">{offer.position}</div>
                  </td>
                  <td className="py-2.5 px-4 whitespace-nowrap">
                    <div className="text-slate-200 font-medium">{offer.candidateName}</div>
                    <div className="text-[11px] text-slate-400">{formatDate(offer.issueDate)}</div>
                  </td>
                  <td className="py-2.5 px-4 font-mono text-[11px] text-slate-300 whitespace-nowrap">
                    {offer.claimedDomain}
                  </td>
                  <td className="py-2.5 px-4">
                    <div className="font-mono text-[11px] text-cyan-400 bg-slate-950 px-2 py-0.5 rounded border border-slate-800 inline-block">
                      {formatHash(offer.sha256Hash, 6, 6)}
                    </div>
                    {offer.isDuplicate && (
                      <span className="block text-[10px] text-rose-400 font-bold mt-0.5">
                        Collision
                      </span>
                    )}
                  </td>
                  <td className="py-2.5 px-4">
                    {offer.status === 'Verified' && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-emerald-950/60 text-emerald-400 border border-emerald-800/50">
                        <CheckCircle2 className="w-3 h-3" />
                        Verified
                      </span>
                    )}
                    {offer.status === 'Flagged' && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-rose-950/60 text-rose-400 border border-rose-800/50">
                        <XCircle className="w-3 h-3" />
                        Flagged
                      </span>
                    )}
                    {offer.status === 'Pending' && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-amber-950/60 text-amber-400 border border-amber-800/50">
                        <Clock className="w-3 h-3" />
                        Pending
                      </span>
                    )}
                  </td>
                  <td className="py-2.5 px-4 whitespace-nowrap">
                    <span className={`text-[11px] font-mono font-medium px-2 py-0.5 rounded whitespace-nowrap ${
                      offer.riskLevel === 'Critical'
                        ? 'bg-rose-950 text-rose-400 border border-rose-800'
                        : offer.riskLevel === 'High'
                        ? 'bg-rose-950/50 text-rose-300 border border-rose-900'
                        : offer.riskLevel === 'Medium'
                        ? 'bg-amber-950/50 text-amber-300 border border-amber-900'
                        : 'bg-emerald-950/50 text-emerald-300 border border-emerald-900'
                    }`}>
                      {offer.riskScore}% ({offer.riskLevel})
                    </span>
                  </td>
                  <td className="py-2.5 px-4 text-right">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectOffer(offer);
                      }}
                      className="px-2.5 py-1 text-xs font-medium text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-md transition-colors"
                    >
                      Audit
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
