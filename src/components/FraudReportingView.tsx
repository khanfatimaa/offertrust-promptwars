import React, { useState } from 'react';
import { 
  AlertOctagon, 
  ShieldAlert, 
  PlusCircle, 
  ThumbsUp, 
  CheckCircle2, 
  Clock, 
  FileText, 
  Paperclip, 
  Filter, 
  Search, 
  User, 
  DollarSign, 
  Mail, 
  Phone, 
  Send,
  AlertTriangle,
  ExternalLink,
  ChevronDown
} from 'lucide-react';
import { FraudReport, ScamType, ReportStatus, RiskLevel } from '../types';
import { formatCurrency, formatDate, formatDateTime } from '../utils/crypto';

interface FraudReportingViewProps {
  reports: FraudReport[];
  onAddReport: (report: FraudReport) => void;
  onUpvoteReport: (reportId: string) => void;
}

export const FraudReportingView: React.FC<FraudReportingViewProps> = ({
  reports,
  onAddReport,
  onUpvoteReport
}) => {
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [selectedStatusFilter, setSelectedStatusFilter] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');

  // Form states
  const [reporterName, setReporterName] = useState('');
  const [reporterEmail, setReporterEmail] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [targetEntity, setTargetEntity] = useState('');
  const [impersonatedBrand, setImpersonatedBrand] = useState('Amazon Web Services');
  const [scamType, setScamType] = useState<ScamType>('Advance Fee / Equipment Deposit');
  const [suspiciousContact, setSuspiciousContact] = useState('');
  const [demandedAmount, setDemandedAmount] = useState<number>(350);
  const [currency, setCurrency] = useState('USD');
  const [description, setDescription] = useState('');
  const [evidenceName, setEvidenceName] = useState('scam_chat_screenshot.png');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetEntity.trim() || !description.trim()) {
      alert('Please fill out the target entity and description.');
      return;
    }

    const newReport: FraudReport = {
      id: `rep-${Date.now()}`,
      reportNumber: `FR-2024-${Math.floor(1000 + Math.random() * 9000)}`,
      reporterName: isAnonymous ? 'Anonymous Candidate' : reporterName || 'Community Contributor',
      reporterEmail: isAnonymous ? 'confidential@offertrust.org' : reporterEmail || 'candidate@gmail.com',
      isAnonymous,
      targetEntity,
      impersonatedBrand,
      scamType,
      suspiciousContact: suspiciousContact || 'hr-desk@suspicious-recruiter.site',
      demandedAmount: demandedAmount > 0 ? { amount: demandedAmount, currency } : undefined,
      description,
      evidenceUrls: [evidenceName || 'evidence_document.pdf'],
      status: 'Under Review',
      submittedAt: new Date().toISOString(),
      upvotesCount: 1,
      hasUserUpvoted: true,
      investigatorNotes: 'New report submitted to OfferTrust Incident Intelligence Queue. Under review by security audit team.',
      riskSeverity: demandedAmount > 500 ? 'Critical' : 'High'
    };

    onAddReport(newReport);
    setShowSubmitModal(false);
    // Reset
    setDescription('');
    setTargetEntity('');
  };

  const filteredReports = reports.filter(r => {
    const matchesStatus = selectedStatusFilter === 'All' || r.status === selectedStatusFilter;
    const matchesSearch = 
      r.targetEntity.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.impersonatedBrand.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.reportNumber.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header Banner */}
      <div className="glass-card p-6 rounded-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="p-3 rounded-xl bg-rose-600/20 text-rose-400 border border-rose-500/30 shrink-0">
            <AlertOctagon className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-white">Community Recruitment Fraud Reports</h2>
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-rose-950/80 text-rose-300 border border-rose-800/60">
                Incident Response Registry
              </span>
            </div>
            <p className="text-xs text-slate-300 mt-1 max-w-2xl leading-relaxed">
              Crowdsourced recruitment scam warnings, fake offer letter investigations, and advance-fee alert feeds. Submitted reports are cross-indexed against the OfferTrust Blacklist.
            </p>
          </div>
        </div>
        <button
          onClick={() => setShowSubmitModal(true)}
          className="px-4 py-2.5 text-xs font-bold text-white bg-gradient-to-r from-rose-600 to-amber-600 hover:from-rose-500 hover:to-amber-500 rounded-xl transition-all shadow-glow-rose flex items-center gap-2 shrink-0"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Report Recruitment Scam</span>
        </button>
      </div>

      {/* Filters & Search Bar */}
      <div className="glass-card p-4 rounded-xl flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
          <span className="text-xs font-semibold text-slate-400 flex items-center gap-1">
            <Filter className="w-3.5 h-3.5" />
            <span>Status:</span>
          </span>
          {['All', 'Under Review', 'Confirmed Scam', 'Escalated to Cyber Cell', 'Dismissed'].map((status) => (
            <button
              key={status}
              onClick={() => setSelectedStatusFilter(status)}
              className={`px-3 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                selectedStatusFilter === status
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
              }`}
            >
              {status}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
          <input
            type="text"
            placeholder="Search reports or entities..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg bg-slate-950 border border-slate-800 text-slate-200 focus:outline-none focus:border-blue-500"
          />
        </div>
      </div>

      {/* Reports Feed */}
      <div className="space-y-4">
        {filteredReports.map((report) => (
          <div 
            key={report.id}
            className="glass-card p-5 rounded-2xl space-y-4 border border-slate-800 hover:border-slate-700 transition-all"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800/80 pb-3">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-mono text-xs font-bold text-cyan-400">{report.reportNumber}</span>
                <span className="text-slate-600">•</span>
                <span className="text-xs font-bold text-white">{report.targetEntity}</span>
                <span className="text-xs text-slate-400">impersonating <strong className="text-slate-200">{report.impersonatedBrand}</strong></span>
              </div>
              <div className="flex items-center gap-2">
                <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold font-mono ${
                  report.status === 'Confirmed Scam'
                    ? 'bg-rose-950/80 text-rose-400 border border-rose-800'
                    : report.status === 'Escalated to Cyber Cell'
                    ? 'bg-purple-950/80 text-purple-300 border border-purple-800'
                    : report.status === 'Under Review'
                    ? 'bg-amber-950/80 text-amber-300 border border-amber-800'
                    : 'bg-slate-800 text-slate-400'
                }`}>
                  {report.status.toUpperCase()}
                </span>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                  report.riskSeverity === 'Critical'
                    ? 'bg-rose-900/60 text-rose-300'
                    : 'bg-amber-900/60 text-amber-300'
                }`}>
                  {report.riskSeverity} Risk
                </span>
              </div>
            </div>

            {/* Description & Contact Details */}
            <div className="space-y-2">
              <p className="text-xs text-slate-300 leading-relaxed">
                {report.description}
              </p>

              <div className="flex flex-wrap gap-4 text-xs pt-1">
                <div className="flex items-center gap-1.5 text-slate-400">
                  <span className="font-semibold text-slate-300">Scam Type:</span>
                  <span className="text-rose-300 font-medium">{report.scamType}</span>
                </div>
                <div className="flex items-center gap-1.5 text-slate-400 font-mono text-[11px]">
                  <span className="font-semibold text-slate-300 font-sans">Contact / Channel:</span>
                  <span className="text-cyan-300">{report.suspiciousContact}</span>
                </div>
                {report.demandedAmount && (
                  <div className="flex items-center gap-1.5 text-slate-400">
                    <span className="font-semibold text-slate-300">Demanded Deposit:</span>
                    <span className="font-mono font-bold text-amber-400">
                      {formatCurrency(report.demandedAmount.amount, report.demandedAmount.currency)}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Investigator Notes */}
            {report.investigatorNotes && (
              <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800/80 text-xs space-y-1">
                <div className="flex items-center gap-1.5 text-[11px] font-bold text-blue-400">
                  <ShieldAlert className="w-3.5 h-3.5" />
                  <span>OfferTrust Security Analyst Assessment:</span>
                </div>
                <p className="text-slate-400 leading-relaxed text-[11px]">
                  {report.investigatorNotes}
                </p>
              </div>
            )}

            {/* Footer with Upvotes & Meta */}
            <div className="flex items-center justify-between pt-2 border-t border-slate-800/60 text-xs text-slate-400">
              <div className="flex items-center gap-3">
                <span>Reported {formatDate(report.submittedAt)} by {report.reporterName}</span>
                {report.evidenceUrls.length > 0 && (
                  <span className="flex items-center gap-1 text-[11px] text-cyan-400 font-mono">
                    <Paperclip className="w-3 h-3" />
                    {report.evidenceUrls.length} evidence attachment(s)
                  </span>
                )}
              </div>

              {/* Upvote / Corroborate Button */}
              <button
                onClick={() => onUpvoteReport(report.id)}
                className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                  report.hasUserUpvoted
                    ? 'bg-blue-600/30 text-cyan-300 border border-blue-500/50'
                    : 'bg-slate-900 text-slate-300 hover:bg-slate-800 border border-slate-700'
                }`}
                title="Click if you were also targeted by this recruiter or scam"
              >
                <ThumbsUp className="w-3.5 h-3.5" />
                <span>Corroborate ({report.upvotesCount})</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Submit Fraud Report Modal */}
      {showSubmitModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-950/80 backdrop-blur-md overflow-y-auto">
          <div className="relative w-full max-w-2xl rounded-2xl bg-slate-900 border border-slate-700 shadow-2xl p-6 my-8 space-y-5">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <AlertOctagon className="w-5 h-5 text-rose-400" />
                <h3 className="text-base font-bold text-white">Submit Recruitment Fraud Report</h3>
              </div>
              <button
                onClick={() => setShowSubmitModal(false)}
                className="text-slate-400 hover:text-white text-xs font-bold"
              >
                Cancel
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-slate-400 mb-1">Target Entity / Fake Recruiter *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Apex Placement / Robert Vance"
                    value={targetEntity}
                    onChange={(e) => setTargetEntity(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 focus:outline-none focus:border-rose-500"
                  />
                </div>

                <div>
                  <label className="block font-medium text-slate-400 mb-1">Impersonated Brand / Company</label>
                  <input
                    type="text"
                    placeholder="e.g. Google, Amazon, Microsoft"
                    value={impersonatedBrand}
                    onChange={(e) => setImpersonatedBrand(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 focus:outline-none focus:border-rose-500"
                  />
                </div>

                <div>
                  <label className="block font-medium text-slate-400 mb-1">Scam Threat Category</label>
                  <select
                    value={scamType}
                    onChange={(e) => setScamType(e.target.value as ScamType)}
                    className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 focus:outline-none focus:border-rose-500"
                  >
                    <option value="Advance Fee / Equipment Deposit">Advance Fee / Equipment Deposit</option>
                    <option value="Brand Impersonation">Brand Impersonation</option>
                    <option value="Fake Domain / Phishing">Fake Domain / Phishing</option>
                    <option value="Identity Theft / PII Harvesting">Identity Theft / PII Harvesting</option>
                    <option value="WhatsApp / Telegram Job Scam">WhatsApp / Telegram Job Scam</option>
                    <option value="Fake Interview Portal">Fake Interview Portal (Malware)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-medium text-slate-400 mb-1">Suspicious Contact (Email / Phone / URL)</label>
                  <input
                    type="text"
                    placeholder="e.g. hr@amazon-hiring.info / +1 (415)..."
                    value={suspiciousContact}
                    onChange={(e) => setSuspiciousContact(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 focus:outline-none focus:border-rose-500 font-mono"
                  />
                </div>

                <div>
                  <label className="block font-medium text-slate-400 mb-1">Demanded Scam Payment ($ or ₹)</label>
                  <div className="flex gap-2">
                    <select
                      value={currency}
                      onChange={(e) => setCurrency(e.target.value)}
                      className="px-2 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 font-mono"
                    >
                      <option value="USD">USD ($)</option>
                      <option value="INR">INR (₹)</option>
                      <option value="EUR">EUR (€)</option>
                    </select>
                    <input
                      type="number"
                      value={demandedAmount}
                      onChange={(e) => setDemandedAmount(Number(e.target.value))}
                      className="flex-1 px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-medium text-slate-400 mb-1">Simulated Evidence File Name</label>
                  <input
                    type="text"
                    placeholder="e.g. fake_offer_screenshot.png"
                    value={evidenceName}
                    onChange={(e) => setEvidenceName(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block font-medium text-slate-400 mb-1">Detailed Description of Scam *</label>
                <textarea
                  rows={4}
                  required
                  placeholder="Explain how the recruiter contacted you, what platform was used, whether they demanded fees for laptops or background verification, etc."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full p-3 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 focus:outline-none focus:border-rose-500"
                />
              </div>

              <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 space-y-2">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isAnonymous}
                    onChange={(e) => setIsAnonymous(e.target.checked)}
                    className="rounded border-slate-700 text-rose-500 focus:ring-0 bg-slate-900"
                  />
                  <span className="font-semibold text-slate-200">Submit Anonymously (Hide your name in public reports)</span>
                </label>
                {!isAnonymous && (
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <input
                      type="text"
                      placeholder="Your Name"
                      value={reporterName}
                      onChange={(e) => setReporterName(e.target.value)}
                      className="px-2 py-1.5 rounded bg-slate-900 border border-slate-800 text-slate-200"
                    />
                    <input
                      type="email"
                      placeholder="Your Email"
                      value={reporterEmail}
                      onChange={(e) => setReporterEmail(e.target.value)}
                      className="px-2 py-1.5 rounded bg-slate-900 border border-slate-800 text-slate-200"
                    />
                  </div>
                )}
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowSubmitModal(false)}
                  className="px-4 py-2 rounded-lg bg-slate-800 text-slate-300 hover:bg-slate-700 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-gradient-to-r from-rose-600 to-amber-600 text-white font-bold hover:from-rose-500 hover:to-amber-500 shadow-glow-rose flex items-center gap-1.5"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Submit Fraud Report</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
