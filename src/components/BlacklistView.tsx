import React, { useState } from 'react';
import { 
  Ban, 
  ShieldAlert, 
  Search, 
  ExternalLink, 
  AlertTriangle, 
  PlusCircle, 
  CheckCircle2, 
  XCircle, 
  Globe, 
  Mail, 
  Users, 
  Send,
  Fingerprint
} from 'lucide-react';
import { BlacklistEntry, ScamType, BlacklistStatus, RiskLevel } from '../types';
import { formatDate } from '../utils/crypto';

interface BlacklistViewProps {
  blacklist: BlacklistEntry[];
  onAddBlacklistEntry: (entry: BlacklistEntry) => void;
}

export const BlacklistView: React.FC<BlacklistViewProps> = ({
  blacklist,
  onAddBlacklistEntry
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [domainCheckInput, setDomainCheckInput] = useState('');
  const [checkResult, setCheckResult] = useState<{
    status: 'clean' | 'blacklisted' | 'warning';
    title: string;
    description: string;
    matchedEntry?: BlacklistEntry;
  } | null>(null);

  // Add entity modal
  const [showAddModal, setShowAddModal] = useState(false);
  const [entityName, setEntityName] = useState('');
  const [impersonatedBrand, setImpersonatedBrand] = useState('Google');
  const [domains, setDomains] = useState('');
  const [contacts, setContacts] = useState('');
  const [threatType, setThreatType] = useState<ScamType>('Advance Fee / Equipment Deposit');
  const [evidenceSummary, setEvidenceSummary] = useState('');
  const [riskLevel, setRiskLevel] = useState<RiskLevel>('Critical');

  // Instant Domain Checker logic
  const handleCheckDomain = (e: React.FormEvent) => {
    e.preventDefault();
    const query = domainCheckInput.trim().toLowerCase();
    if (!query) return;

    // Check against blacklist
    const match = blacklist.find(entry => 
      entry.flaggedDomains.some(d => query.includes(d.toLowerCase())) ||
      entry.flaggedContacts.some(c => query.includes(c.toLowerCase())) ||
      entry.entityName.toLowerCase().includes(query)
    );

    if (match) {
      setCheckResult({
        status: 'blacklisted',
        title: `CRITICAL THREAT: Listed on OfferTrust Blacklist`,
        description: `"${domainCheckInput}" matches active threat entity "${match.entityName}" impersonating ${match.impersonatedBrand}. Associated with ${match.verifiedVictimsCount} confirmed fraud cases.`,
        matchedEntry: match
      });
      return;
    }

    // Check if it's a known authentic enterprise domain
    const authenticDomains = ['google.com', 'microsoft.com', 'amazon.com', 'apple.com', 'meta.com', 'netflix.com', 'stripe.com', 'tcs.com', 'infosys.com'];
    if (authenticDomains.some(d => query.endsWith(d))) {
      setCheckResult({
        status: 'clean',
        title: `Official Enterprise Domain Verified`,
        description: `"${domainCheckInput}" is an authenticated corporate domain belonging to a recognized global employer.`
      });
      return;
    }

    // Generic warning for free or unusual TLDs
    if (query.includes('.info') || query.includes('.site') || query.includes('.live') || query.includes('.tech') || query.includes('gmail.com') || query.includes('outlook.com')) {
      setCheckResult({
        status: 'warning',
        title: `Caution: Non-Standard Recruiter Domain`,
        description: `"${domainCheckInput}" uses a disposable or free email/domain service. Legitimate Fortune 500 recruiters do not extend formal job offers from non-corporate domains.`
      });
      return;
    }

    setCheckResult({
      status: 'clean',
      title: `No Active Blacklist Matches Found`,
      description: `"${domainCheckInput}" is not currently registered in the OfferTrust Blacklist. We recommend still running the full offer letter verification.`
    });
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!entityName.trim()) return;

    const newEntry: BlacklistEntry = {
      id: `blk-${Date.now()}`,
      entityName,
      impersonatedBrand,
      flaggedDomains: domains.split(',').map(d => d.trim()).filter(Boolean),
      flaggedContacts: contacts.split(',').map(c => c.trim()).filter(Boolean),
      threatType,
      riskLevel,
      evidenceSummary,
      firstReportedDate: new Date().toISOString().split('T')[0],
      verifiedVictimsCount: 1,
      status: 'Active Blacklist',
      associatedHashes: []
    };

    onAddBlacklistEntry(newEntry);
    setShowAddModal(false);
    setEntityName('');
    setEvidenceSummary('');
  };

  const filteredBlacklist = blacklist.filter(b => 
    b.entityName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    b.impersonatedBrand.toLowerCase().includes(searchQuery.toLowerCase()) ||
    b.flaggedDomains.some(d => d.toLowerCase().includes(searchQuery.toLowerCase())) ||
    b.evidenceSummary.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header Banner */}
      <div className="glass-card p-6 rounded-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="p-3 rounded-xl bg-rose-600/20 text-rose-400 border border-rose-500/30 shrink-0">
            <Ban className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-white">Fraudulent Entities & Recruiter Blacklist</h2>
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-rose-950/80 text-rose-300 border border-rose-800/60">
                National Security Registry
              </span>
            </div>
            <p className="text-xs text-slate-300 mt-1 max-w-2xl leading-relaxed">
              Curated database of verified scam syndicates, fake recruitment agencies, typosquatted employer domains, and impersonation rings.
            </p>
          </div>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="px-4 py-2.5 text-xs font-bold text-white bg-slate-800 hover:bg-slate-700 rounded-xl border border-slate-700 transition-colors flex items-center gap-2 shrink-0"
        >
          <PlusCircle className="w-4 h-4 text-cyan-400" />
          <span>Add Suspect Entity</span>
        </button>
      </div>

      {/* Instant Domain & Recruiter Scam Checker Tool */}
      <div className="glass-card p-5 rounded-2xl space-y-4 border border-blue-500/30 bg-navy-950/70">
        <div className="flex items-center gap-2">
          <Globe className="w-4 h-4 text-cyan-400" />
          <h3 className="text-xs font-bold text-white uppercase tracking-wider">
            Instant Domain & Recruiter Threat Checker
          </h3>
        </div>

        <form onSubmit={handleCheckDomain} className="flex flex-col sm:flex-row gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Enter recruiter email or domain (e.g. robert@amazon-hiring-career.info, google.com)..."
              value={domainCheckInput}
              onChange={(e) => setDomainCheckInput(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-xs rounded-xl bg-slate-950 border border-slate-800 text-slate-200 focus:outline-none focus:border-cyan-500 font-mono"
            />
          </div>
          <button
            type="submit"
            className="px-5 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-500 rounded-xl transition-all shadow-glow-blue shrink-0"
          >
            Check Domain
          </button>
        </form>

        {checkResult && (
          <div className={`p-4 rounded-xl border flex items-start gap-3 transition-all animate-in fade-in ${
            checkResult.status === 'blacklisted'
              ? 'bg-rose-950/40 border-rose-600 text-rose-300 shadow-glow-rose'
              : checkResult.status === 'warning'
              ? 'bg-amber-950/40 border-amber-600 text-amber-300'
              : 'bg-emerald-950/40 border-emerald-600 text-emerald-300'
          }`}>
            <div className="mt-0.5">
              {checkResult.status === 'blacklisted' ? (
                <ShieldAlert className="w-5 h-5 text-rose-400" />
              ) : checkResult.status === 'warning' ? (
                <AlertTriangle className="w-5 h-5 text-amber-400" />
              ) : (
                <CheckCircle2 className="w-5 h-5 text-emerald-400" />
              )}
            </div>
            <div className="space-y-1">
              <div className="text-xs font-bold">{checkResult.title}</div>
              <p className="text-xs leading-relaxed opacity-90">{checkResult.description}</p>
            </div>
          </div>
        )}
      </div>

      {/* Directory Search & List */}
      <div className="glass-card rounded-2xl overflow-hidden border border-slate-800 space-y-4 p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
          <div>
            <h3 className="text-sm font-bold text-white">Active Blacklist Directory</h3>
            <p className="text-xs text-slate-400 mt-0.5">Showing {filteredBlacklist.length} flagged entities</p>
          </div>
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
            <input
              type="text"
              placeholder="Search blacklist entries..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg bg-slate-950 border border-slate-800 text-slate-200 focus:outline-none focus:border-blue-500"
            />
          </div>
        </div>

        <div className="space-y-3">
          {filteredBlacklist.map((entry) => (
            <div
              key={entry.id}
              className="p-4 rounded-xl bg-slate-950/60 border border-slate-800/80 hover:border-slate-700 transition-all space-y-3"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="p-1.5 rounded-lg bg-rose-500/10 text-rose-400 border border-rose-500/20">
                    <Ban className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-xs font-bold text-white">{entry.entityName}</span>
                    <span className="text-xs text-slate-400 ml-2">
                      (Targeting: <strong className="text-slate-200">{entry.impersonatedBrand}</strong>)
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                    entry.riskLevel === 'Critical'
                      ? 'bg-rose-950 text-rose-400 border border-rose-800'
                      : 'bg-amber-950 text-amber-300 border border-amber-800'
                  }`}>
                    {entry.riskLevel} Risk
                  </span>
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono font-semibold bg-slate-800 text-slate-300 border border-slate-700">
                    {entry.status}
                  </span>
                </div>
              </div>

              <p className="text-xs text-slate-300 leading-relaxed">
                {entry.evidenceSummary}
              </p>

              {/* Domains & Contacts Pills */}
              <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
                <span className="text-[11px] font-semibold text-slate-400">Flagged Domains:</span>
                {entry.flaggedDomains.map((d, i) => (
                  <span key={i} className="font-mono text-[11px] px-2 py-0.5 rounded bg-rose-950/60 text-rose-300 border border-rose-800/50">
                    {d}
                  </span>
                ))}
              </div>

              {entry.flaggedContacts.length > 0 && (
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="text-[11px] font-semibold text-slate-400">Flagged Contacts:</span>
                  {entry.flaggedContacts.map((c, i) => (
                    <span key={i} className="font-mono text-[11px] px-2 py-0.5 rounded bg-slate-900 text-slate-300 border border-slate-800">
                      {c}
                    </span>
                  ))}
                </div>
              )}

              <div className="pt-2 border-t border-slate-800/60 flex items-center justify-between text-[11px] text-slate-400">
                <span>First Reported: {formatDate(entry.firstReportedDate)}</span>
                <span className="text-rose-400 font-semibold flex items-center gap-1">
                  <Users className="w-3 h-3" />
                  {entry.verifiedVictimsCount} candidate reports
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Add Entity Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-950/80 backdrop-blur-md overflow-y-auto">
          <div className="relative w-full max-w-xl rounded-2xl bg-slate-900 border border-slate-700 shadow-2xl p-6 my-8 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Ban className="w-5 h-5 text-rose-400" />
                <h3 className="text-base font-bold text-white">Add Entity to OfferTrust Blacklist</h3>
              </div>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-slate-400 hover:text-white text-xs font-bold"
              >
                Cancel
              </button>
            </div>

            <form onSubmit={handleAddSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block font-medium text-slate-400 mb-1">Entity / Agency Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Apex Global Placements"
                  value={entityName}
                  onChange={(e) => setEntityName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 focus:outline-none focus:border-rose-500"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-400 mb-1">Impersonated Brand</label>
                <input
                  type="text"
                  placeholder="e.g. Google, Amazon, Microsoft"
                  value={impersonatedBrand}
                  onChange={(e) => setImpersonatedBrand(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 focus:outline-none focus:border-rose-500"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-400 mb-1">Flagged Domains (comma-separated)</label>
                <input
                  type="text"
                  placeholder="e.g. google-careers-portal.site, hiring-apex.com"
                  value={domains}
                  onChange={(e) => setDomains(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 focus:outline-none focus:border-rose-500 font-mono"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-400 mb-1">Flagged Contacts (comma-separated)</label>
                <input
                  type="text"
                  placeholder="e.g. hr@google-careers-portal.site, +91 9845..."
                  value={contacts}
                  onChange={(e) => setContacts(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 focus:outline-none focus:border-rose-500 font-mono"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-400 mb-1">Evidence Summary & Scam Tactics *</label>
                <textarea
                  rows={3}
                  required
                  placeholder="Describe the scam modus operandi, demanded payments, or fake letter characteristics..."
                  value={evidenceSummary}
                  onChange={(e) => setEvidenceSummary(e.target.value)}
                  className="w-full p-3 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 focus:outline-none focus:border-rose-500"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-lg bg-slate-800 text-slate-300 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-rose-600 text-white font-bold hover:bg-rose-500 shadow-glow-rose"
                >
                  Add to Blacklist
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
