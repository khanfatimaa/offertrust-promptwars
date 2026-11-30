
import React, { useState, useEffect } from 'react';
import {
  Ban,
  ShieldAlert,
  Search,
  AlertTriangle,
  PlusCircle,
  CheckCircle2,
  Globe,
  Users
} from 'lucide-react';
import {
  BlacklistEntry,
  ScamType,
  RiskLevel
} from '../types';
import { formatDate } from '../utils/crypto';

interface BlacklistViewProps {
  blacklist: BlacklistEntry[];
  onAddBlacklistEntry: (entry: BlacklistEntry) => void;
  /**
   * Increment this number to programmatically open the "Report Suspicious
   * Entity" modal from a parent component (e.g. the Platform Admin
   * "Report Entity" action). The modal opens whenever this value changes
   * and is greater than zero.
   */
  openAddModalSignal?: number;
}

export const BlacklistView: React.FC<BlacklistViewProps> = ({
  blacklist,
  onAddBlacklistEntry,
  openAddModalSignal = 0
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [domainCheckInput, setDomainCheckInput] = useState('');

  const [checkResult, setCheckResult] = useState<{
    status: 'clean' | 'blacklisted' | 'warning';
    title: string;
    description: string;
  } | null>(null);

  const [showAddModal, setShowAddModal] = useState(false);
  const [entityName, setEntityName] = useState('');
  const [impersonatedBrand, setImpersonatedBrand] = useState('');
  const [domains, setDomains] = useState('');
  const [contacts, setContacts] = useState('');
  const [threatType, setThreatType] = useState<ScamType>(
    'Advance Fee / Equipment Deposit'
  );
  const [evidenceSummary, setEvidenceSummary] = useState('');
  const [riskLevel, setRiskLevel] = useState<RiskLevel>('Critical');

  // Open the "Report Suspicious Entity" modal when the parent signals it
  // (e.g. when the Platform Admin clicks "Report Entity"). Avoids
  // duplicating the reporting form elsewhere in the app.
  useEffect(() => {
    if (openAddModalSignal > 0) {
      setShowAddModal(true);
    }
  }, [openAddModalSignal]);

  const normalizeDomain = (value: string) => {
    let normalized = value.trim().toLowerCase();

    if (normalized.includes('@')) {
      normalized = normalized.split('@').pop() || '';
    }

    return normalized
      .replace(/^https?:\/\//, '')
      .replace(/^www\./, '')
      .split('/')[0]
      .split(':')[0]
      .trim();
  };

  const handleCheckDomain = (e: React.FormEvent) => {
    e.preventDefault();

    const query = domainCheckInput.trim().toLowerCase();
    if (!query) return;

    const normalizedQuery = normalizeDomain(query);

    const matchesEntry = (entry: BlacklistEntry) => {
      const domainMatch = entry.flaggedDomains.some(domain => {
        const normalizedEntryDomain = normalizeDomain(domain);
        return normalizedQuery === normalizedEntryDomain ||
          normalizedQuery.endsWith(`.${normalizedEntryDomain}`);
      });

      const contactMatch = entry.flaggedContacts.some(contact =>
        contact.trim().toLowerCase() === query
      );

      const entityMatch =
        query.includes(entry.entityName.toLowerCase()) ||
        entry.entityName.toLowerCase().includes(query);

      return domainMatch || contactMatch || entityMatch;
    };

    const activeMatch = blacklist.find(
      entry => entry.status === 'Active Blacklist' && matchesEntry(entry)
    );

    if (activeMatch) {
      setCheckResult({
        status: 'blacklisted',
        title: 'Active Blacklist Match',
        description:
          `"${domainCheckInput}" matches "${activeMatch.entityName}", which is currently listed in the OfferTrust blacklist. Review the associated evidence before taking action.`
      });
      return;
    }

    const pendingMatch = blacklist.find(
      entry => entry.status === 'Under Review' && matchesEntry(entry)
    );

    if (pendingMatch) {
      setCheckResult({
        status: 'warning',
        title: 'Matching Report Under Review',
        description:
          `"${domainCheckInput}" matches a report concerning "${pendingMatch.entityName}". The report has not yet been verified and should not be treated as a confirmed fraud case.`
      });
      return;
    }

    const resolvedMatch = blacklist.find(
      entry => entry.status === 'Resolved / Disputed' && matchesEntry(entry)
    );

    if (resolvedMatch) {
      setCheckResult({
        status: 'warning',
        title: 'Resolved or Disputed Record',
        description:
          `"${domainCheckInput}" matches a resolved or disputed record for "${resolvedMatch.entityName}". Check the record details before drawing conclusions.`
      });
      return;
    }

    setCheckResult({
      status: 'clean',
      title: 'No Active Blacklist Match Found',
      description:
        `"${domainCheckInput}" does not match an entry in the current OfferTrust blacklist. This does not establish that the recruiter, email or domain is legitimate.`
    });
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!entityName.trim() || !evidenceSummary.trim()) return;

    const newEntry: BlacklistEntry = {
      id: `blk-${Date.now()}`,
      entityName: entityName.trim(),
      impersonatedBrand: impersonatedBrand.trim() || 'Not specified',
      flaggedDomains: domains
        .split(',')
        .map(d => d.trim())
        .filter(Boolean),
      flaggedContacts: contacts
        .split(',')
        .map(c => c.trim())
        .filter(Boolean),
      threatType,
      riskLevel,
      evidenceSummary: evidenceSummary.trim(),
      firstReportedDate: new Date().toISOString().split('T')[0],
      verifiedVictimsCount: 0,
      status: 'Under Review',
      associatedHashes: []
    };

    onAddBlacklistEntry(newEntry);

    setShowAddModal(false);
    setEntityName('');
    setImpersonatedBrand('');
    setDomains('');
    setContacts('');
    setEvidenceSummary('');
    setThreatType('Advance Fee / Equipment Deposit');
    setRiskLevel('Critical');
  };

  const filteredBlacklist = blacklist.filter(entry =>
    entry.entityName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    entry.impersonatedBrand.toLowerCase().includes(searchQuery.toLowerCase()) ||
    entry.flaggedDomains.some(d =>
      d.toLowerCase().includes(searchQuery.toLowerCase())
    ) ||
    entry.evidenceSummary.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const statusStyle = (status: BlacklistEntry['status']) => {
    if (status === 'Active Blacklist') {
      return 'bg-rose-950 text-rose-300 border-rose-800';
    }

    if (status === 'Under Review') {
      return 'bg-amber-950 text-amber-300 border-amber-800';
    }

    return 'bg-slate-800 text-slate-300 border-slate-700';
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">

      {/* Page Header */}
      <div className="glass-card p-6 rounded-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="p-3 rounded-xl bg-blue-600/20 text-blue-400 border border-blue-500/30 shrink-0">
            <Ban className="w-6 h-6" />
          </div>

          <div>
            <h2 className="text-base font-bold text-white">
              Fraud Reports & Blacklist
            </h2>
            <p className="text-xs text-slate-300 mt-1 max-w-2xl leading-relaxed">
              Review reported entities, suspicious recruiter contacts and
              domains. New submissions remain under review until verified.
            </p>
          </div>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="px-4 py-2.5 text-xs font-bold text-white bg-blue-600 hover:bg-blue-500 rounded-xl transition-colors flex items-center gap-2 shrink-0"
        >
          <PlusCircle className="w-4 h-4" />
          Report Suspicious Entity
        </button>
      </div>

      {/* Domain Checker */}
      <div className="glass-card p-5 rounded-2xl space-y-4 border border-blue-500/30 bg-navy-950/70">
        <div className="flex items-center gap-2">
          <Globe className="w-4 h-4 text-blue-400" />
          <h3 className="text-xs font-bold text-white uppercase tracking-wider">
            Recruiter & Domain Blacklist Check
          </h3>
        </div>

        <form
          onSubmit={handleCheckDomain}
          className="flex flex-col sm:flex-row gap-2"
        >
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />

            <input
              type="text"
              required
              placeholder="Enter recruiter email or domain..."
              value={domainCheckInput}
              onChange={e => setDomainCheckInput(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-xs rounded-xl bg-slate-950 border border-slate-800 text-slate-200 focus:outline-none focus:border-blue-500 font-mono"
            />
          </div>

          <button
            type="submit"
            className="px-5 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-500 rounded-xl transition-all shrink-0"
          >
            Check
          </button>
        </form>

        {checkResult && (
          <div
            className={`p-4 rounded-xl border flex items-start gap-3 ${checkResult.status === 'blacklisted'
                ? 'bg-rose-950/40 border-rose-600 text-rose-300'
                : checkResult.status === 'warning'
                  ? 'bg-amber-950/40 border-amber-600 text-amber-300'
                  : 'bg-slate-900 border-slate-700 text-slate-300'
              }`}
          >
            <div className="mt-0.5">
              {checkResult.status === 'blacklisted' ? (
                <ShieldAlert className="w-5 h-5 text-rose-400" />
              ) : checkResult.status === 'warning' ? (
                <AlertTriangle className="w-5 h-5 text-amber-400" />
              ) : (
                <CheckCircle2 className="w-5 h-5 text-slate-400" />
              )}
            </div>

            <div className="space-y-1">
              <div className="text-xs font-bold">
                {checkResult.title}
              </div>
              <p className="text-xs leading-relaxed opacity-90">
                {checkResult.description}
              </p>
            </div>
          </div>
        )}

        <p className="text-[11px] text-slate-500">
          This checker searches OfferTrust's local records only. It does not
          independently authenticate domains or recruiter identities.
        </p>
      </div>

      {/* Blacklist Directory */}
      <div className="glass-card rounded-2xl overflow-hidden border border-slate-800 space-y-4 p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
          <div>
            <h3 className="text-sm font-bold text-white">
              Blacklist Directory
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              {filteredBlacklist.length} records
            </p>
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />

            <input
              type="text"
              placeholder="Search records..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg bg-slate-950 border border-slate-800 text-slate-200 focus:outline-none focus:border-blue-500"
            />
          </div>
        </div>

        <div className="space-y-3">
          {filteredBlacklist.length === 0 && (
            <div className="text-center py-10 text-slate-400 text-xs">
              No matching records found.
            </div>
          )}

          {filteredBlacklist.map(entry => (
            <div
              key={entry.id}
              className="p-4 rounded-xl bg-slate-950/60 border border-slate-800/80 space-y-3"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="p-1.5 rounded-lg bg-blue-500/10 text-blue-400 border border-blue-500/20">
                    <Ban className="w-4 h-4" />
                  </div>

                  <div>
                    <span className="text-xs font-bold text-white">
                      {entry.entityName}
                    </span>

                    <span className="text-xs text-slate-400 ml-2">
                      (Targeting: {entry.impersonatedBrand})
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${statusStyle(entry.status)}`}>
                    {entry.status}
                  </span>

                  <span className="px-2 py-0.5 rounded text-[10px] font-mono font-semibold bg-slate-800 text-slate-300 border border-slate-700">
                    {entry.riskLevel} Risk
                  </span>
                </div>
              </div>

              <p className="text-xs text-slate-300 leading-relaxed">
                {entry.evidenceSummary}
              </p>

              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="text-[11px] font-semibold text-slate-400">
                  Flagged Domains:
                </span>

                {entry.flaggedDomains.length > 0 ? (
                  entry.flaggedDomains.map((domain, i) => (
                    <span
                      key={i}
                      className="font-mono text-[11px] px-2 py-0.5 rounded bg-slate-900 text-slate-300 border border-slate-800"
                    >
                      {domain}
                    </span>
                  ))
                ) : (
                  <span className="text-[11px] text-slate-500">
                    None provided
                  </span>
                )}
              </div>

              {entry.flaggedContacts.length > 0 && (
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="text-[11px] font-semibold text-slate-400">
                    Flagged Contacts:
                  </span>

                  {entry.flaggedContacts.map((contact, i) => (
                    <span
                      key={i}
                      className="font-mono text-[11px] px-2 py-0.5 rounded bg-slate-900 text-slate-300 border border-slate-800"
                    >
                      {contact}
                    </span>
                  ))}
                </div>
              )}

              <div className="pt-2 border-t border-slate-800/60 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
                <span>
                  First Reported: {formatDate(entry.firstReportedDate)}
                </span>

                <span className="flex items-center gap-1">
                  <Users className="w-3 h-3" />
                  {entry.verifiedVictimsCount} verified victims
                </span>
              </div>

              {entry.status === 'Under Review' && (
                <p className="text-[11px] text-amber-400">
                  This report is awaiting review. It is not a confirmed
                  blacklist entry.
                </p>
              )}

              {entry.status === 'Resolved / Disputed' && (
                <p className="text-[11px] text-slate-400">
                  This record has been marked resolved or disputed.
                </p>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Report Entity Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-950/80 backdrop-blur-md overflow-y-auto">
          <div className="relative w-full max-w-xl rounded-2xl bg-slate-900 border border-slate-700 shadow-2xl p-6 my-8 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Ban className="w-5 h-5 text-blue-400" />
                <h3 className="text-base font-bold text-white">
                  Report Suspicious Entity
                </h3>
              </div>

              <button
                onClick={() => setShowAddModal(false)}
                className="text-slate-400 hover:text-white text-xs font-bold"
              >
                Cancel
              </button>
            </div>

            <div className="p-3 rounded-lg bg-amber-950/30 border border-amber-800/50 text-amber-300 text-xs leading-relaxed">
              New submissions are saved as Under Review. They will not be
              presented as confirmed fraud or active blacklist entries.
            </div>

            <form onSubmit={handleAddSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block font-medium text-slate-400 mb-1">
                  Entity / Agency Name *
                </label>

                <input
                  type="text"
                  required
                  placeholder="e.g. Apex Global Placements"
                  value={entityName}
                  onChange={e => setEntityName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-400 mb-1">
                  Impersonated Brand
                </label>

                <input
                  type="text"
                  placeholder="e.g. Google, Amazon, Microsoft"
                  value={impersonatedBrand}
                  onChange={e => setImpersonatedBrand(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-400 mb-1">
                  Flagged Domains (comma-separated)
                </label>

                <input
                  type="text"
                  placeholder="e.g. fake-careers.site, hiring-example.com"
                  value={domains}
                  onChange={e => setDomains(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 focus:outline-none focus:border-blue-500 font-mono"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-400 mb-1">
                  Flagged Contacts (comma-separated)
                </label>

                <input
                  type="text"
                  placeholder="e.g. recruiter@example.com"
                  value={contacts}
                  onChange={e => setContacts(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 focus:outline-none focus:border-blue-500 font-mono"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-400 mb-1">
                  Threat Category
                </label>

                <select
                  value={threatType}
                  onChange={e => setThreatType(e.target.value as ScamType)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 focus:outline-none focus:border-blue-500"
                >
                  <option value="Advance Fee / Equipment Deposit">
                    Advance Fee / Equipment Deposit
                  </option>
                  <option value="Brand Impersonation">
                    Brand Impersonation
                  </option>
                  <option value="Fake Domain / Phishing">
                    Fake Domain / Phishing
                  </option>
                  <option value="Identity Theft / PII Harvesting">
                    Identity Theft / PII Harvesting
                  </option>
                  <option value="WhatsApp / Telegram Job Scam">
                    WhatsApp / Telegram Job Scam
                  </option>
                  <option value="Fake Interview Portal">
                    Fake Interview Portal
                  </option>
                </select>
              </div>

              <div>
                <label className="block font-medium text-slate-400 mb-1">
                  Risk Level
                </label>

                <select
                  value={riskLevel}
                  onChange={e => setRiskLevel(e.target.value as RiskLevel)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 focus:outline-none focus:border-blue-500"
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                  <option value="Critical">Critical</option>
                </select>
              </div>

              <div>
                <label className="block font-medium text-slate-400 mb-1">
                  Evidence Summary *
                </label>

                <textarea
                  rows={4}
                  required
                  placeholder="Describe what happened and the evidence available. Do not include unsupported accusations."
                  value={evidenceSummary}
                  onChange={e => setEvidenceSummary(e.target.value)}
                  className="w-full p-3 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 focus:outline-none focus:border-blue-500"
                />

                <p className="text-[10px] text-slate-500 mt-1">
                  This is an evidence summary/reference, not an actual file
                  upload or independent verification.
                </p>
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
                  className="px-4 py-2 rounded-lg bg-blue-600 text-white font-bold hover:bg-blue-500"
                >
                  Submit for Review
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
