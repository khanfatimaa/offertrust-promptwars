import React, { useState } from 'react';
import { 
  ShieldAlert, 
  Building2, 
  CheckCircle2, 
  XCircle, 
  FileText, 
  AlertOctagon, 
  Clock, 
  Globe, 
  Mail, 
  ExternalLink, 
  Paperclip, 
  ThumbsUp,
  AlertTriangle,
  RefreshCw,
  Search
} from 'lucide-react';
import { CompanyProfile, FraudReport, ReportStatus, CompanyVerificationStatus } from '../types';
import { formatDate } from '../utils/crypto';

interface PlatformAdminViewProps {
  companies: CompanyProfile[];
  onUpdateCompany: (company: CompanyProfile) => void;
  reports: FraudReport[];
  onUpdateReport: (report: FraudReport) => void;
}

export const PlatformAdminView: React.FC<PlatformAdminViewProps> = ({
  companies,
  onUpdateCompany,
  reports,
  onUpdateReport
}) => {
  const [activeAdminTab, setActiveAdminTab] = useState<'companies' | 'reports'>('companies');
  const [companySearch, setCompanySearch] = useState('');
  const [reportSearch, setReportSearch] = useState('');

  // Handle Approve Company
  const handleApproveCompany = (company: CompanyProfile) => {
    const updated: CompanyProfile = {
      ...company,
      verificationStatus: 'Verified',
      verifiedAt: new Date().toISOString(),
      verificationNotes: 'Approved by Platform Trust & Safety Administrator. Corporate registry & DNS verified.'
    };
    onUpdateCompany(updated);
  };

  // Handle Reject Company
  const handleRejectCompany = (company: CompanyProfile) => {
    const reason = prompt('Specify rejection reason:', 'Unable to verify corporate filing records with jurisdiction registrar.');
    if (reason === null) return;

    const updated: CompanyProfile = {
      ...company,
      verificationStatus: 'Rejected',
      verificationNotes: `REJECTED: ${reason}`
    };
    onUpdateCompany(updated);
  };

  // Handle update report status
  const handleChangeReportStatus = (report: FraudReport, newStatus: ReportStatus) => {
    const notes = prompt('Update investigator audit notes for this report:', report.investigatorNotes || '');
    const updated: FraudReport = {
      ...report,
      status: newStatus,
      investigatorNotes: notes !== null ? notes : report.investigatorNotes
    };
    onUpdateReport(updated);
  };

  const pendingCompanies = companies.filter(c => c.verificationStatus === 'Pending Review');
  const allCompanies = companies.filter(c => 
    c.name.toLowerCase().includes(companySearch.toLowerCase()) ||
    c.officialDomain.toLowerCase().includes(companySearch.toLowerCase())
  );

  const filteredReports = reports.filter(r =>
    r.targetEntity.toLowerCase().includes(reportSearch.toLowerCase()) ||
    r.impersonatedBrand.toLowerCase().includes(reportSearch.toLowerCase()) ||
    r.reportNumber.toLowerCase().includes(reportSearch.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Top Banner */}
      <div className="glass-card p-6 rounded-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="p-3 rounded-xl bg-purple-600/20 text-purple-400 border border-purple-500/30 shrink-0">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-white">Platform Administrator Console</h2>
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-purple-950/80 text-purple-300 border border-purple-800/60">
                OfferTrust Trust & Safety Operations
              </span>
            </div>
            <p className="text-xs text-slate-300 mt-1 max-w-2xl leading-relaxed">
              Review and decision company registration submissions, audit evidence for candidate fraud reports, and maintain regulatory incident statuses.
            </p>
          </div>
        </div>

        {/* Pending Requests Badge */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="px-3 py-1.5 rounded-xl bg-amber-950/60 border border-amber-800/60 text-xs font-semibold text-amber-300 flex items-center gap-1.5">
            <Clock className="w-4 h-4 text-amber-400" />
            <span>{pendingCompanies.length} Company Reviews Pending</span>
          </div>
        </div>
      </div>

      {/* Admin Navigation Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-800 pb-2">
        <button
          onClick={() => setActiveAdminTab('companies')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
            activeAdminTab === 'companies'
              ? 'bg-blue-600 text-white shadow-glow-blue'
              : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
          }`}
        >
          <Building2 className="w-4 h-4" />
          <span>Company Registration Verifications ({companies.length})</span>
          {pendingCompanies.length > 0 && (
            <span className="px-1.5 py-0.2 rounded-full text-[10px] font-mono bg-amber-400 text-slate-950 font-black">
              {pendingCompanies.length}
            </span>
          )}
        </button>

        <button
          onClick={() => setActiveAdminTab('reports')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
            activeAdminTab === 'reports'
              ? 'bg-blue-600 text-white shadow-glow-blue'
              : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
          }`}
        >
          <AlertOctagon className="w-4 h-4" />
          <span>Fraud Reports & Evidence Review ({reports.length})</span>
        </button>
      </div>

      {/* Tab 1: Company Verifications */}
      {activeAdminTab === 'companies' && (
        <div className="space-y-4">
          <div className="glass-card p-4 rounded-xl flex items-center justify-between gap-3">
            <div className="text-xs font-semibold text-slate-300">
              Audit corporate filing documents and authorized email domains before marking companies as Verified.
            </div>
            <div className="relative w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
              <input
                type="text"
                placeholder="Search companies..."
                value={companySearch}
                onChange={(e) => setCompanySearch(e.target.value)}
                className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg bg-slate-950 border border-slate-800 text-slate-200 focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div className="space-y-3">
            {allCompanies.map((c) => (
              <div
                key={c.id}
                className={`glass-card p-5 rounded-2xl border transition-all space-y-3 ${
                  c.verificationStatus === 'Pending Review'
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
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-white">{c.name}</span>
                        <span className={`px-2 py-0.2 rounded text-[10px] font-mono font-bold ${
                          c.verificationStatus === 'Verified'
                            ? 'bg-emerald-950 text-emerald-400 border border-emerald-700/60'
                            : c.verificationStatus === 'Pending Review'
                            ? 'bg-amber-950 text-amber-300 border border-amber-700/60'
                            : 'bg-rose-950 text-rose-400 border border-rose-700/60'
                        }`}>
                          {c.verificationStatus.toUpperCase()}
                        </span>
                      </div>
                      <div className="text-[11px] font-mono text-slate-400 mt-0.5">
                        Domain: <span className="text-cyan-300">{c.officialDomain}</span> • Reg ID: {c.registrationNumber || 'None'}
                      </div>
                    </div>
                  </div>

                  {/* Approve / Reject Actions */}
                  <div className="flex items-center gap-2 self-start sm:self-auto">
                    {c.verificationStatus !== 'Verified' && (
                      <button
                        onClick={() => handleApproveCompany(c)}
                        className="px-3 py-1.5 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-500 rounded-lg transition-colors flex items-center gap-1 shadow-sm"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Approve Registration</span>
                      </button>
                    )}
                    {c.verificationStatus !== 'Rejected' && (
                      <button
                        onClick={() => handleRejectCompany(c)}
                        className="px-3 py-1.5 text-xs font-bold text-rose-300 bg-rose-950/60 hover:bg-rose-900 border border-rose-800 rounded-lg transition-colors flex items-center gap-1"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        <span>Reject</span>
                      </button>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div>
                    <span className="text-[10px] text-slate-500 uppercase font-bold block">Filing Proof Document:</span>
                    <span className="font-mono text-cyan-400 flex items-center gap-1 mt-0.5">
                      <FileText className="w-3 h-3" />
                      {c.proofDocumentName || 'No document attached'}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 uppercase font-bold block">Authorized HR Representatives:</span>
                    <span className="text-slate-200 font-semibold">{c.authorizedHRs.length} Active HR Contacts</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 uppercase font-bold block">Contact Email:</span>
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
          </div>
        </div>
      )}

      {/* Tab 2: Fraud Reports & Evidence Review */}
      {activeAdminTab === 'reports' && (
        <div className="space-y-4">
          <div className="glass-card p-4 rounded-xl flex items-center justify-between gap-3">
            <div className="text-xs font-semibold text-slate-300">
              Platform Administrator incident response console. Maintain status, examine evidence, and escalate confirmed scams.
            </div>
            <div className="relative w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
              <input
                type="text"
                placeholder="Search reports..."
                value={reportSearch}
                onChange={(e) => setReportSearch(e.target.value)}
                className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg bg-slate-950 border border-slate-800 text-slate-200 focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div className="space-y-4">
            {filteredReports.map((report) => (
              <div
                key={report.id}
                className="glass-card p-5 rounded-2xl border border-slate-800 space-y-3"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800/80 pb-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-cyan-400">{report.reportNumber}</span>
                      <span className="text-slate-600">•</span>
                      <span className="text-xs font-bold text-white">{report.targetEntity}</span>
                      <span className="text-xs text-slate-400">impersonating <strong className="text-slate-200">{report.impersonatedBrand}</strong></span>
                    </div>
                    <div className="text-[11px] text-slate-400 mt-0.5">
                      Reported by {report.reporterName} on {formatDate(report.submittedAt)}
                    </div>
                  </div>

                  {/* Status Change Selector */}
                  <div className="flex items-center gap-2 self-start sm:self-auto">
                    <span className="text-xs text-slate-400 font-semibold">Status:</span>
                    <select
                      value={report.status}
                      onChange={(e) => handleChangeReportStatus(report, e.target.value as ReportStatus)}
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

                {/* Evidence Attachments Inspector */}
                <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 space-y-2">
                  <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                    <Paperclip className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Supporting Evidence & Artifacts ({report.evidenceUrls.length})</span>
                  </div>
                  <div className="flex flex-wrap gap-2 text-xs">
                    {report.evidenceUrls.map((ev, idx) => (
                      <div
                        key={idx}
                        className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-cyan-300 font-mono text-[11px] flex items-center gap-2"
                      >
                        <FileText className="w-3.5 h-3.5 text-cyan-400" />
                        <span>{ev}</span>
                        <span className="text-[10px] text-slate-500">[Simulated Attachment]</span>
                      </div>
                    ))}
                  </div>
                </div>

                {report.investigatorNotes && (
                  <div className="p-3 rounded-xl bg-purple-950/20 border border-purple-800/40 text-xs">
                    <span className="font-bold text-purple-300">Investigator Finding: </span>
                    <span className="text-slate-300">{report.investigatorNotes}</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
