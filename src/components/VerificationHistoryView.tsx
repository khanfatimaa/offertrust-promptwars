import React, { useState } from 'react';
import { 
  History, 
  Search, 
  Filter, 
  Download, 
  ShieldCheck, 
  ShieldAlert, 
  Clock, 
  CheckCircle2, 
  XCircle, 
  AlertOctagon, 
  Eye, 
  Fingerprint,
  FileSpreadsheet
} from 'lucide-react';
import { OfferDocument, VerificationStatus } from '../types';
import { formatCurrency, formatDate, formatHash } from '../utils/crypto';

interface VerificationHistoryViewProps {
  offers: OfferDocument[];
  onSelectOffer: (offer: OfferDocument) => void;
  onNavigateToVerify: () => void;
}

export const VerificationHistoryView: React.FC<VerificationHistoryViewProps> = ({
  offers,
  onSelectOffer,
  onNavigateToVerify
}) => {
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredOffers = offers.filter(o => {
    const matchesStatus = 
      statusFilter === 'All' 
        ? true 
        : statusFilter === 'Duplicate'
        ? o.isDuplicate
        : o.status === statusFilter;

    const matchesSearch =
      o.companyName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      o.candidateName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      o.offerId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      o.sha256Hash.toLowerCase().includes(searchQuery.toLowerCase()) ||
      o.claimedDomain.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesStatus && matchesSearch;
  });

  const handleExportCSV = () => {
    const headers = ['Offer ID', 'Company', 'Candidate', 'Domain', 'Status', 'Risk Score', 'Is Duplicate', 'SHA-256 Hash', 'Issue Date'];
    const rows = filteredOffers.map(o => [
      o.offerId,
      `"${o.companyName}"`,
      `"${o.candidateName}"`,
      o.claimedDomain,
      o.status,
      o.riskScore,
      o.isDuplicate ? 'YES' : 'NO',
      o.sha256Hash,
      o.issueDate
    ]);
    const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `OfferTrust_Audit_Ledger_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header Banner */}
      <div className="glass-card p-6 rounded-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="p-3 rounded-xl bg-blue-600/20 text-cyan-400 border border-blue-500/30 shrink-0">
            <History className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-white">Verification Audit Trail & Ledger</h2>
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-blue-950/80 text-blue-300 border border-blue-800/60">
                Immutable Log
              </span>
            </div>
            <p className="text-xs text-slate-300 mt-1 max-w-2xl leading-relaxed">
              Historical ledger of recruitment offer verifications. Search by candidate name, company domain, or SHA-256 cryptographic digest to audit prior assessments.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={handleExportCSV}
            className="px-3.5 py-2 text-xs font-semibold text-slate-300 bg-slate-800 hover:bg-slate-700 rounded-xl border border-slate-700 transition-colors flex items-center gap-1.5"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
            <span>Export CSV</span>
          </button>
          <button
            onClick={onNavigateToVerify}
            className="px-4 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-500 rounded-xl transition-all shadow-glow-blue"
          >
            Verify New Offer
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="glass-card p-4 rounded-xl flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
          <span className="text-xs font-semibold text-slate-400 flex items-center gap-1">
            <Filter className="w-3.5 h-3.5" />
            <span>Filter:</span>
          </span>
          {['All', 'Verified', 'Flagged', 'Pending', 'Duplicate'].map((status) => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={`px-3 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                statusFilter === status
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
              }`}
            >
              {status}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
          <input
            type="text"
            placeholder="Search company, hash, candidate..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg bg-slate-950 border border-slate-800 text-slate-200 focus:outline-none focus:border-blue-500"
          />
        </div>
      </div>

      {/* Ledger Table */}
      <div className="glass-card rounded-2xl overflow-hidden border border-slate-800">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-950/60 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                <th className="py-3 px-4">Offer / Reference</th>
                <th className="py-3 px-4">Company & Domain</th>
                <th className="py-3 px-4">Candidate</th>
                <th className="py-3 px-4">Compensation</th>
                <th className="py-3 px-4">SHA-256 Digest</th>
                <th className="py-3 px-4">Verdict</th>
                <th className="py-3 px-4">Risk Threat</th>
                <th className="py-3 px-4 text-right">Audit</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-xs">
              {filteredOffers.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-slate-400">
                    No offer verification records matched the specified filter criteria.
                  </td>
                </tr>
              ) : (
                filteredOffers.map((offer) => (
                  <tr
                    key={offer.id}
                    onClick={() => onSelectOffer(offer)}
                    className="hover:bg-slate-800/40 cursor-pointer transition-colors group"
                  >
                    <td className="py-3 px-4">
                      <div className="font-mono text-xs font-bold text-slate-200 group-hover:text-cyan-300 transition-colors">
                        {offer.offerId}
                      </div>
                      <div className="text-[11px] text-slate-400">{formatDate(offer.uploadedAt)}</div>
                    </td>

                    <td className="py-3 px-4">
                      <div className="font-bold text-white">{offer.companyName}</div>
                      <div className="font-mono text-[11px] text-slate-400">{offer.claimedDomain}</div>
                    </td>

                    <td className="py-3 px-4">
                      <div className="text-slate-200 font-medium">{offer.candidateName}</div>
                      <div className="text-[11px] text-slate-400 truncate max-w-[150px]">{offer.position}</div>
                    </td>

                    <td className="py-3 px-4 font-mono">
                      {offer.salary.isDisclosed ? (
                        <span className="text-slate-200">
                          {formatCurrency(offer.salary.amount, offer.salary.currency)} / yr
                        </span>
                      ) : (
                        <span className="text-[11px] text-cyan-400 bg-cyan-950/60 px-1.5 py-0.5 rounded border border-cyan-800/40">
                          Redacted
                        </span>
                      )}
                    </td>

                    <td className="py-3 px-4">
                      <div className="font-mono text-[11px] text-cyan-400 bg-cyan-950/40 px-2 py-0.5 rounded border border-cyan-800/40 inline-block">
                        {formatHash(offer.sha256Hash, 6, 6)}
                      </div>
                      {offer.isDuplicate && (
                        <span className="block text-[10px] text-rose-400 font-bold mt-0.5">
                          Duplicate Collision!
                        </span>
                      )}
                    </td>

                    <td className="py-3 px-4">
                      {offer.status === 'Verified' && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-950/60 text-emerald-400 border border-emerald-800/50">
                          <CheckCircle2 className="w-3 h-3" />
                          Verified
                        </span>
                      )}
                      {offer.status === 'Flagged' && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-rose-950/60 text-rose-400 border border-rose-800/50">
                          <XCircle className="w-3 h-3" />
                          Flagged
                        </span>
                      )}
                      {offer.status === 'Pending' && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-950/60 text-amber-400 border border-amber-800/50">
                          <Clock className="w-3 h-3" />
                          Pending
                        </span>
                      )}
                    </td>

                    <td className="py-3 px-4">
                      <span className={`text-[11px] font-bold font-mono px-2 py-0.5 rounded ${
                        offer.riskLevel === 'Critical'
                          ? 'bg-rose-950 text-rose-400 border border-rose-800'
                          : offer.riskLevel === 'High'
                          ? 'bg-rose-950/50 text-rose-300 border border-rose-900'
                          : offer.riskLevel === 'Medium'
                          ? 'bg-amber-950/50 text-amber-300 border border-amber-900'
                          : 'bg-emerald-950/50 text-emerald-300 border border-emerald-900'
                      }`}>
                        {offer.riskScore}%
                      </span>
                    </td>

                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectOffer(offer);
                        }}
                        className="px-2.5 py-1 text-xs font-semibold text-blue-400 bg-blue-950/40 border border-blue-800/50 rounded-lg hover:bg-blue-900/60 transition-colors flex items-center gap-1 ml-auto"
                      >
                        <Eye className="w-3 h-3" />
                        <span>Inspect</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
