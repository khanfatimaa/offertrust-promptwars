
import React, { useState } from 'react';
import {
  ShieldAlert,
  Building2,
  CheckCircle2,
  XCircle,
  FileText,
  AlertOctagon,
  Clock,
  Paperclip,
  Search,
  ShieldCheck,
  AlertTriangle,
  Globe,
  Mail,
  Fingerprint,
  PlusCircle
} from 'lucide-react';
import {
  CompanyProfile,
  FraudReport,
  ReportStatus,
  BlacklistEntry,
  BlacklistStatus
} from '../types';
import { formatDate } from '../utils/crypto';

interface PlatformAdminViewProps {
  companies: CompanyProfile[];
  onUpdateCompany: (company: CompanyProfile) => void;
  reports: FraudReport[];
  onUpdateReport: (report: FraudReport) => void;
  blacklist: BlacklistEntry[];
  onUpdateBlacklist: (updatedEntry: BlacklistEntry) => void;
  onReportEntity?: () => void;
}

export const PlatformAdminView: React.FC<PlatformAdminViewProps> = ({
  companies,
  onUpdateCompany,
  reports,
  onUpdateReport,
  blacklist,
  onUpdateBlacklist,
  onReportEntity
}) => {
  const [activeAdminTab, setActiveAdminTab] = useState<
    'companies' | 'reports' | 'blacklist'
  >('companies');

  const [companySearch, setCompanySearch] = useState('');
  const [reportSearch, setReportSearch] = useState('');
  const [blacklistSearch, setBlacklistSearch] = useState('');

  // Company verification
  const handleApproveCompany = (company: CompanyProfile) => {
    const updated: CompanyProfile = {
      ...company,
      verificationStatus: 'Verified',
      verifiedAt: new Date().toISOString(),
      verificationNotes: 'Approved by Platform Trust & Safety Administrator.'
    };
    onUpdateCompany(updated);
  };

  const handleRejectCompany = (company: CompanyProfile) => {
    const reason = prompt('Specify rejection reason:');
    if (reason === null) return;

    const updated: CompanyProfile = {
      ...company,
      verificationStatus: 'Rejected',
      verificationNotes: `REJECTED: ${reason}`
    };
    onUpdateCompany(updated);
  };

  // Fraud report review
  const handleChangeReportStatus = (
    report: FraudReport,
    newStatus: ReportStatus
  ) => {
    const notes = prompt(
      'Update investigator audit notes for this report:',
      report.investigatorNotes || ''
    );

    if (notes === null) return;

    onUpdateReport({
      ...report,
      status: newStatus,
      investigatorNotes: notes
    });
  };

  // Blacklist review
  const handleChangeBlacklistStatus = (
    entry: BlacklistEntry,
    newStatus: BlacklistStatus
  ) => {
    if (newStatus === 'Active Blacklist') {
      const confirmed = window.confirm(
        `You are about to mark "${entry.entityName}" as an Active Blacklist entry. Only proceed after reviewing the available evidence. Continue?`
      );

      if (!confirmed) return;
    }

    onUpdateBlacklist({
      ...entry,
      status: newStatus
    });
  };

  // Search and filtering
  const pendingCompanies = companies.filter(
    c => c.verificationStatus === 'Pending Review'
  );

  const allCompanies = companies.filter(c =>
    c.name.toLowerCase().includes(companySearch.toLowerCase()) ||
    c.officialDomain.toLowerCase().includes(companySearch.toLowerCase())
  );

  const filteredReports = reports.filter(r =>
    r.targetEntity.toLowerCase().includes(reportSearch.toLowerCase()) ||
    r.impersonatedBrand.toLowerCase().includes(reportSearch.toLowerCase()) ||
    r.reportNumber.toLowerCase().includes(reportSearch.toLowerCase())
  );

  const filteredBlacklist = blacklist.filter(entry =>
    entry.entityName.toLowerCase().includes(blacklistSearch.toLowerCase()) ||
    entry.impersonatedBrand.toLowerCase().includes(blacklistSearch.toLowerCase()) ||
    entry.flaggedDomains.some(domain =>
      domain.toLowerCase().includes(blacklistSearch.toLowerCase())
    ) ||
    entry.flaggedContacts.some(contact =>
      contact.toLowerCase().includes(blacklistSearch.toLowerCase())
    )
  );

  const pendingBlacklist = blacklist.filter(
    entry => entry.status === 'Under Review'
  ).length;

  const activeBlacklist = blacklist.filter(
    entry => entry.status === 'Active Blacklist'
  ).length;

  const getBlacklistStatusStyle = (status: BlacklistStatus) => {
    switch (status) {
      case 'Active Blacklist':
        return 'bg-rose-950 text-rose-300 border-rose-800';
      case 'Under Review':
        return 'bg-amber-950 text-amber-300 border-amber-800';
      case 'Resolved / Disputed':
        return 'bg-slate-800 text-slate-300 border-slate-700';
      default:
        return 'bg-slate-800 text-slate-300 border-slate-700';
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">

      {/* Top Banner */}
      <div className="glass-card p-6 rounded-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="p-3 rounded-xl bg-purple-600/20 text-purple-400 border border-purple-500/30 shrink-0">
            <ShieldAlert className="w-6 h-6" />
          </div>

          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-base font-bold text-white">
                Platform Administrator Console
              </h2>
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-purple-950/80 text-purple-300 border border-purple-800/60">
                OfferTrust Trust & Safety Operations
              </span>
            </div>

            <p className="text-xs text-slate-300 mt-1 max-w-2xl leading-relaxed">
              Review company registrations, examine fraud reports and manage
              reported entities through a review-based blacklist process.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <div className="px-3 py-1.5 rounded-xl bg-amber-950/60 border border-amber-800/60 text-xs font-semibold text-amber-300 flex items-center gap-1.5">
            <Clock className="w-4 h-4" />
            {pendingCompanies.length} Company Reviews Pending
          </div>
        </div>
      </div>

      {/* Internal Admin Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-800 pb-2">

        <button
          onClick={() => setActiveAdminTab('companies')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${activeAdminTab === 'companies'
              ? 'bg-blue-600 text-white shadow-glow-blue'
              : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
            }`}
        >
          <Building2 className="w-4 h-4" />
          Company Verifications ({companies.length})
          {pendingCompanies.length > 0 && (
            <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-amber-400 text-slate-950 font-black">
              {pendingCompanies.length}
            </span>
          )}
        </button>

        <button
          onClick={() => setActiveAdminTab('reports')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${activeAdminTab === 'reports'
              ? 'bg-blue-600 text-white shadow-glow-blue'
              : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
            }`}
        >
          <AlertOctagon className="w-4 h-4" />
          Fraud Reports ({reports.length})
        </button>

        <button
          onClick={() => setActiveAdminTab('blacklist')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${activeAdminTab === 'blacklist'
              ? 'bg-blue-600 text-white shadow-glow-blue'
              : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
            }`}
        >
          <ShieldCheck className="w-4 h-4" />
          Blacklist Review ({blacklist.length})
          {pendingBlacklist > 0 && (
            <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-amber-400 text-slate-950 font-black">
              {pendingBlacklist}
            </span>
          )}
        </button>
      </div>

      {/* TAB 1: Company Verifications */}
      {activeAdminTab === 'companies' && (
        <div className="space-y-4">

          <div className="glass-card p-4 rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="text-xs font-semibold text-slate-300">
              Review company registration submissions and their provided details.
            </div>

            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
              <input
                type="text"
                placeholder="Search companies..."
                value={companySearch}
                onChange={e => setCompanySearch(e.target.value)}
                className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg bg-slate-950 border border-slate-800 text-slate-200 focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div className="space-y-3">
            {allCompanies.map(c => (
              <div
                key={c.id}
                className={`glass-card p-5 rounded-2xl border transition-all space-y-3 ${c.verificationStatus === 'Pending Review'
                    ? 'border-amber-500/50 bg-amber-950/10'
                    : 'border-slate-800'
                  }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800/80 pb-3">
                  <div className="flex items-center gap-2.5">
                    <div className="p-2 rounded-xl bg-slate-950 border border-slate-800 text-cyan-400">
                      <Building2 className="w-5 h-5" />
                    </div>

                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm font-bold text-white">{c.name}</span>
                        <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${c.verificationStatus === 'Verified'
                            ? 'bg-emerald-950 text-emerald-400 border border-emerald-700/60'
                            : c.verificationStatus === 'Pending Review'
                              ? 'bg-amber-950 text-amber-300 border border-amber-700/60'
                              : 'bg-rose-950 text-rose-400 border border-rose-700/60'
                          }`}>
                          {c.verificationStatus.toUpperCase()}
                        </span>
                      </div>

                      <div className="text-[11px] font-mono text-slate-400 mt-0.5">
                        Domain: <span className="text-cyan-300">{c.officialDomain}</span>
                        {' • '}Reg ID: {c.registrationNumber || 'None'}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-start sm:self-auto">
                    {c.verificationStatus !== 'Verified' && (
                      <button
                        onClick={() => handleApproveCompany(c)}
                        className="px-3 py-1.5 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-500 rounded-lg transition-colors flex items-center gap-1"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Approve
                      </button>
                    )}

                    {c.verificationStatus !== 'Rejected' && (
                      <button
                        onClick={() => handleRejectCompany(c)}
                        className="px-3 py-1.5 text-xs font-bold text-rose-300 bg-rose-950/60 hover:bg-rose-900 border border-rose-800 rounded-lg transition-colors flex items-center gap-1"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        Reject
                      </button>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div>
                    <span className="text-[10px] text-slate-500 uppercase font-bold block">
                      Filing Proof Document
                    </span>
                    <span className="font-mono text-cyan-400 flex items-center gap-1 mt-0.5">
                      <FileText className="w-3 h-3" />
                      {c.proofDocumentName || 'No document attached'}
                    </span>
                  </div>

                  <div>
                    <span className="text-[10px] text-slate-500 uppercase font-bold block">
                      Authorized HR Representatives
                    </span>
                    <span className="text-slate-200 font-semibold">
                      {c.authorizedHRs.length} Active HR Contacts
                    </span>
                  </div>

                  <div>
                    <span className="text-[10px] text-slate-500 uppercase font-bold block">
                      Contact Email
                    </span>
                    <span className="font-mono text-slate-300">{c.corporateEmail}</span>
                  </div>
                </div>

                {c.verificationNotes && (
                  <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800/80 text-xs">
                    <span className="font-semibold text-slate-400">Auditor Notes: </span>
                    <span className="text-slate-300">{c.verificationNotes}</span>
                  </div>
                )}
              </div>
            ))}

            {allCompanies.length === 0 && (
              <div className="glass-card p-8 rounded-xl text-center text-sm text-slate-400">
                No matching company records found.
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: Fraud Reports */}
      {activeAdminTab === 'reports' && (
        <div className="space-y-4">

          <div className="glass-card p-4 rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="text-xs font-semibold text-slate-300">
              Review submitted fraud reports, examine their descriptions and update their status.
            </div>

            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
              <input
                type="text"
                placeholder="Search reports..."
                value={reportSearch}
                onChange={e => setReportSearch(e.target.value)}
                className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg bg-slate-950 border border-slate-800 text-slate-200 focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div className="space-y-4">
            {filteredReports.map(report => (
              <div
                key={report.id}
                className="glass-card p-5 rounded-2xl border border-slate-800 space-y-3"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800/80 pb-3">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono text-xs font-bold text-cyan-400">
                        {report.reportNumber}
                      </span>
                      <span className="text-slate-600">•</span>
                      <span className="text-xs font-bold text-white">
                        {report.targetEntity}
                      </span>
                      <span className="text-xs text-slate-400">
                        impersonating <strong className="text-slate-200">{report.impersonatedBrand}</strong>
                      </span>
                    </div>

                    <div className="text-[11px] text-slate-400 mt-0.5">
                      Reported by {report.reporterName} on {formatDate(report.submittedAt)}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-start sm:self-auto">
                    <span className="text-xs text-slate-400 font-semibold">Status:</span>
                    <select
                      value={report.status}
                      onChange={e =>
                        handleChangeReportStatus(report, e.target.value as ReportStatus)
                      }
                      className="px-2.5 py-1 text-xs rounded-lg bg-slate-950 border border-slate-700 text-slate-200 font-bold focus:outline-none focus:border-purple-500"
                    >
                      <option value="Under Review">Under Review</option>
                      <option value="Confirmed Scam">Confirmed Scam</option>
                      <option value="Escalated to Cyber Cell">Escalated to Cyber Cell</option>
                      <option value="Dismissed">Dismissed</option>
                    </select>
                  </div>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed">
                  {report.description}
                </p>

                <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 space-y-2">
                  <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                    <Paperclip className="w-3.5 h-3.5 text-cyan-400" />
                    Supporting Evidence References ({report.evidenceUrls.length})
                  </div>

                  <div className="flex flex-wrap gap-2 text-xs">
                    {report.evidenceUrls.map((ev, idx) => (
                      <div
                        key={idx}
                        className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-cyan-300 font-mono text-[11px] flex items-center gap-2"
                      >
                        <FileText className="w-3.5 h-3.5 text-cyan-400" />
                        <span>{ev}</span>
                        <span className="text-[10px] text-slate-500">[Reference only]</span>
                      </div>
                    ))}
                  </div>
                </div>

                {report.investigatorNotes && (
                  <div className="p-3 rounded-xl bg-purple-950/20 border border-purple-800/40 text-xs">
                    <span className="font-bold text-purple-300">Investigator Notes: </span>
                    <span className="text-slate-300">{report.investigatorNotes}</span>
                  </div>
                )}
              </div>
            ))}

            {filteredReports.length === 0 && (
              <div className="glass-card p-8 rounded-xl text-center text-sm text-slate-400">
                No matching fraud reports found.
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: Blacklist Review */}
      {activeAdminTab === 'blacklist' && (
        <div className="space-y-4">

          {/* Summary */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="glass-card p-4 rounded-xl">
              <p className="text-[10px] uppercase font-bold text-slate-400">
                Total Entries
              </p>
              <p className="text-2xl font-bold text-white mt-1">
                {blacklist.length}
              </p>
            </div>

            <div className="glass-card p-4 rounded-xl">
              <p className="text-[10px] uppercase font-bold text-amber-400">
                Awaiting Review
              </p>
              <p className="text-2xl font-bold text-amber-300 mt-1">
                {pendingBlacklist}
              </p>
            </div>

            <div className="glass-card p-4 rounded-xl">
              <p className="text-[10px] uppercase font-bold text-rose-400">
                Active Blacklist
              </p>
              <p className="text-2xl font-bold text-rose-300 mt-1">
                {activeBlacklist}
              </p>
            </div>
          </div>

          <div className="glass-card p-4 rounded-xl space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-white">
                  Reported Entities & Review
                </h3>
                <p className="text-[11px] text-slate-400 mt-1">
                  Examine the submitted information before changing an entry's status.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <div className="relative w-full sm:w-64">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search entities or domains..."
                    value={blacklistSearch}
                    onChange={e => setBlacklistSearch(e.target.value)}
                    className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg bg-slate-950 border border-slate-800 text-slate-200 focus:outline-none focus:border-blue-500"
                  />
                </div>

                {onReportEntity && (
                  <button
                    type="button"
                    onClick={onReportEntity}
                    className="shrink-0 px-3 py-1.5 text-xs font-bold text-white bg-blue-600 hover:bg-blue-500 rounded-lg transition-colors flex items-center gap-1.5"
                  >
                    <PlusCircle className="w-3.5 h-3.5" />
                    Report Entity
                  </button>
                )}
              </div>
            </div>

            <div className="text-[11px] text-slate-400 flex items-start gap-2 p-3 rounded-lg bg-slate-950/70 border border-slate-800">
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <span>
                A submitted report is an allegation, not proof by itself.
                Review the available evidence before marking an entity as Active Blacklist.
              </span>
            </div>
          </div>

          {/* Blacklist Entries */}
          <div className="space-y-4">
            {filteredBlacklist.map(entry => (
              <div
                key={entry.id}
                className="glass-card p-5 rounded-2xl border border-slate-800 space-y-4"
              >
                {/* Entity Header */}
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 border-b border-slate-800 pb-3">
                  <div className="flex items-start gap-3">
                    <div className="p-2 rounded-xl bg-slate-950 border border-slate-800 text-cyan-400">
                      <ShieldAlert className="w-5 h-5" />
                    </div>

                    <div>
                      <h3 className="text-sm font-bold text-white">
                        {entry.entityName}
                      </h3>

                      <p className="text-xs text-slate-400 mt-1">
                        Impersonated brand: {entry.impersonatedBrand}
                      </p>

                      <p className="text-[10px] text-slate-500 mt-1">
                        First reported: {entry.firstReportedDate}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col items-start sm:items-end gap-2">
                    <span className={`px-2.5 py-1 rounded-lg border text-[10px] font-bold ${getBlacklistStatusStyle(entry.status)}`}>
                      {entry.status}
                    </span>

                    <span className="text-[10px] text-slate-400">
                      {entry.threatType} • {entry.riskLevel} Risk
                    </span>
                  </div>
                </div>

                {/* Evidence Summary */}
                <div className="space-y-1">
                  <h4 className="text-[10px] uppercase tracking-wider font-bold text-slate-400">
                    Submitted Evidence Summary
                  </h4>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    {entry.evidenceSummary || 'No evidence summary provided.'}
                  </p>
                </div>

                {/* Evidence Details */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">

                  <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800 space-y-2">
                    <div className="flex items-center gap-2 text-[10px] uppercase font-bold text-slate-400">
                      <Globe className="w-3.5 h-3.5 text-cyan-400" />
                      Flagged Domains
                    </div>

                    {entry.flaggedDomains.length > 0 ? (
                      entry.flaggedDomains.map((domain, index) => (
                        <p key={index} className="text-xs font-mono text-cyan-300 break-all">
                          {domain}
                        </p>
                      ))
                    ) : (
                      <p className="text-xs text-slate-500">No domains provided.</p>
                    )}
                  </div>

                  <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800 space-y-2">
                    <div className="flex items-center gap-2 text-[10px] uppercase font-bold text-slate-400">
                      <Mail className="w-3.5 h-3.5 text-cyan-400" />
                      Flagged Contacts
                    </div>

                    {entry.flaggedContacts.length > 0 ? (
                      entry.flaggedContacts.map((contact, index) => (
                        <p key={index} className="text-xs font-mono text-slate-300 break-all">
                          {contact}
                        </p>
                      ))
                    ) : (
                      <p className="text-xs text-slate-500">No contacts provided.</p>
                    )}
                  </div>
                </div>

                {/* Hashes and Victim Count */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800">
                    <div className="flex items-center gap-2 text-[10px] uppercase font-bold text-slate-400 mb-2">
                      <Fingerprint className="w-3.5 h-3.5 text-cyan-400" />
                      Associated File Hashes
                    </div>

                    {entry.associatedHashes.length > 0 ? (
                      entry.associatedHashes.map((hash, index) => (
                        <p key={index} className="text-[10px] font-mono text-slate-300 break-all mb-1">
                          {hash}
                        </p>
                      ))
                    ) : (
                      <p className="text-xs text-slate-500">No hashes provided.</p>
                    )}
                  </div>

                  <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800">
                    <div className="text-[10px] uppercase font-bold text-slate-400 mb-2">
                      Verified Victims Count
                    </div>

                    <p className="text-xl font-bold text-white">
                      {entry.verifiedVictimsCount}
                    </p>

                    <p className="text-[10px] text-slate-500 mt-1">
                      Based on the count currently recorded for this entry.
                    </p>
                  </div>
                </div>

                {/* Admin Status Update */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-slate-800">
                  <div>
                    <p className="text-xs font-bold text-white">
                      Review Decision
                    </p>
                    <p className="text-[10px] text-slate-400 mt-1">
                      Change the status after reviewing the submitted information.
                    </p>
                  </div>

                  <select
                    value={entry.status}
                    onChange={e =>
                      handleChangeBlacklistStatus(
                        entry,
                        e.target.value as BlacklistStatus
                      )
                    }
                    className="px-3 py-2 text-xs rounded-lg bg-slate-950 border border-slate-700 text-slate-200 font-bold focus:outline-none focus:border-blue-500"
                  >
                    <option value="Under Review">Under Review</option>
                    <option value="Active Blacklist">Active Blacklist</option>
                    <option value="Resolved / Disputed">Resolved / Disputed</option>
                  </select>
                </div>
              </div>
            ))}

            {filteredBlacklist.length === 0 && (
              <div className="glass-card p-8 rounded-xl text-center">
                <ShieldCheck className="w-8 h-8 text-slate-500 mx-auto mb-3" />
                <p className="text-sm font-semibold text-slate-300">
                  No blacklist entries found
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  Entries submitted through the fraud reporting process will appear here when available.
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
