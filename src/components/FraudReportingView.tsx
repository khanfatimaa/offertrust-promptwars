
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
  Send,
  X,
  Eye,
  AlertTriangle
} from 'lucide-react';
import { FraudReport, ScamType } from '../types';
import { formatCurrency, formatDate } from '../utils/crypto';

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
  const [selectedStatusFilter, setSelectedStatusFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedReport, setSelectedReport] = useState<FraudReport | null>(null);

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
      suspiciousContact: suspiciousContact || 'Not provided',
      demandedAmount: demandedAmount > 0 ? { amount: demandedAmount, currency } : undefined,
      description,
      evidenceUrls: evidenceName.trim() ? [evidenceName.trim()] : [],
      status: 'Under Review',
      submittedAt: new Date().toISOString(),
      upvotesCount: 1,
      hasUserUpvoted: true,
      investigatorNotes: 'This report has been submitted and is awaiting review. The reported claims have not been independently verified.',
      riskSeverity: demandedAmount > 500 ? 'Critical' : 'High'
    };

    onAddReport(newReport);
    setShowSubmitModal(false);
    setDescription('');
    setTargetEntity('');
    setSuspiciousContact('');
    setDemandedAmount(0);
    setEvidenceName('');
    setSelectedStatusFilter('All');
    setSearchQuery('');
  };

  const filteredReports = reports.filter(report => {
    const matchesStatus =
      selectedStatusFilter === 'All' ||
      report.status === selectedStatusFilter;

    const query = searchQuery.toLowerCase();

    const matchesSearch =
      report.targetEntity.toLowerCase().includes(query) ||
      report.impersonatedBrand.toLowerCase().includes(query) ||
      report.description.toLowerCase().includes(query) ||
      report.reportNumber.toLowerCase().includes(query);

    return matchesStatus && matchesSearch;
  });

  const statusCounts = {
    total: reports.length,
    review: reports.filter(r => r.status === 'Under Review').length,
    confirmed: reports.filter(r => r.status === 'Confirmed Scam').length,
    escalated: reports.filter(r => r.status === 'Escalated to Cyber Cell').length
  };

  const getStatusStyle = (status: string) => {
    switch (status) {
      case 'Confirmed Scam':
        return 'bg-rose-950/60 text-rose-300 border-rose-800/60';
      case 'Escalated to Cyber Cell':
        return 'bg-purple-950/60 text-purple-300 border-purple-800/60';
      case 'Under Review':
        return 'bg-amber-950/50 text-amber-300 border-amber-800/60';
      default:
        return 'bg-slate-800 text-slate-400 border-slate-700';
    }
  };

  const closeModal = () => {
    setShowSubmitModal(false);
    setSelectedReport(null);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">

      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <AlertOctagon className="w-5 h-5 text-blue-400" />
            <h2 className="text-xl font-bold text-white">
              Recruitment Fraud Reports
            </h2>
          </div>
          <p className="text-sm text-slate-400 mt-1">
            Review community-submitted recruitment fraud reports.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowSubmitModal(true)}
          className="px-4 py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-xl transition-colors flex items-center justify-center gap-2"
        >
          <PlusCircle className="w-4 h-4" />
          Submit a Report
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          {
            label: 'Total Reports',
            value: statusCounts.total,
            icon: FileText,
            color: 'text-blue-400',
            bg: 'bg-blue-500/10'
          },
          {
            label: 'Under Review',
            value: statusCounts.review,
            icon: Clock,
            color: 'text-amber-400',
            bg: 'bg-amber-500/10'
          },
          {
            label: 'Confirmed Scams',
            value: statusCounts.confirmed,
            icon: ShieldAlert,
            color: 'text-rose-400',
            bg: 'bg-rose-500/10'
          },
          {
            label: 'Escalated',
            value: statusCounts.escalated,
            icon: AlertTriangle,
            color: 'text-purple-400',
            bg: 'bg-purple-500/10'
          }
        ].map(item => (
          <div key={item.label} className="glass-card p-4 rounded-xl border border-slate-800">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs text-slate-400">{item.label}</span>
              <span className={`p-2 rounded-lg ${item.bg} ${item.color}`}>
                <item.icon className="w-4 h-4" />
              </span>
            </div>
            <div className="text-2xl font-bold text-white mt-2">
              {item.value}
            </div>
          </div>
        ))}
      </div>

      {/* Report List Toolbar */}
      <div className="glass-card p-4 rounded-xl space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-white">All Reports</h3>
            <p className="text-xs text-slate-400 mt-0.5">
              {filteredReports.length} report(s) found
            </p>
          </div>
          <Filter className="w-4 h-4 text-slate-500" />
        </div>

        <div className="flex flex-col lg:flex-row gap-3 lg:items-center lg:justify-between">
          <div className="flex gap-2 overflow-x-auto pb-1">
            {[
              'All',
              'Under Review',
              'Confirmed Scam',
              'Escalated to Cyber Cell',
              'Dismissed'
            ].map(status => (
              <button
                key={status}
                type="button"
                onClick={() => setSelectedStatusFilter(status)}
                className={`px-3 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${selectedStatusFilter === status
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-900 text-slate-400 border border-slate-800 hover:text-white'
                  }`}
              >
                {status}
              </button>
            ))}
          </div>

          <div className="relative w-full lg:w-64 shrink-0">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input
              type="text"
              placeholder="Search reports..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2.5 text-xs rounded-lg bg-slate-950 border border-slate-800 text-slate-200 focus:outline-none focus:border-blue-500"
            />
          </div>
        </div>
      </div>

      {/* Reports */}
      <div className="space-y-3">
        {filteredReports.length === 0 ? (
          <div className="glass-card rounded-xl p-10 text-center border border-slate-800">
            <FileText className="w-9 h-9 text-slate-600 mx-auto mb-3" />
            <h3 className="text-sm font-semibold text-white">
              No reports found
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Try changing the filters or search terms.
            </p>
          </div>
        ) : (
          filteredReports.map(report => (
            <div
              key={report.id}
              className="glass-card rounded-xl border border-slate-800 hover:border-slate-700 transition-colors"
            >
              <div className="p-4 sm:p-5 space-y-4">

                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono text-xs text-blue-400">
                        {report.reportNumber}
                      </span>
                      <span className="text-slate-700">•</span>
                      <span className="text-xs text-slate-400">
                        {formatDate(report.submittedAt)}
                      </span>
                    </div>

                    <h3 className="text-base font-semibold text-white mt-2">
                      {report.targetEntity}
                    </h3>

                    <p className="text-xs text-slate-400 mt-1">
                      Impersonated brand:{' '}
                      <span className="text-slate-200">
                        {report.impersonatedBrand}
                      </span>
                    </p>
                  </div>

                  <div className="flex items-center gap-2 flex-wrap">
                    <span className={`px-2.5 py-1 rounded-full text-[10px] font-semibold border ${getStatusStyle(report.status)}`}>
                      {report.status}
                    </span>

                    <span className={`px-2.5 py-1 rounded-full text-[10px] font-semibold ${report.riskSeverity === 'Critical'
                        ? 'bg-rose-950/60 text-rose-300'
                        : 'bg-amber-950/50 text-amber-300'
                      }`}>
                      {report.riskSeverity} Risk
                    </span>
                  </div>
                </div>

                <p className="text-sm text-slate-300 leading-relaxed line-clamp-2">
                  {report.description}
                </p>

                <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs">
                  <span className="text-slate-400">
                    Category: <span className="text-slate-200">{report.scamType}</span>
                  </span>

                  {report.demandedAmount && (
                    <span className="text-slate-400">
                      Demanded amount:{' '}
                      <span className="font-semibold text-slate-200">
                        {formatCurrency(report.demandedAmount.amount, report.demandedAmount.currency)}
                      </span>
                    </span>
                  )}

                  {report.evidenceUrls.length > 0 && (
                    <span className="flex items-center gap-1 text-slate-400">
                      <Paperclip className="w-3 h-3" />
                      {report.evidenceUrls.length} evidence file(s)
                    </span>
                  )}
                </div>

                <div className="flex items-center justify-between gap-3 pt-3 border-t border-slate-800/80">
                  <span className="text-xs text-slate-500">
                    Reported by {report.isAnonymous ? 'Anonymous' : report.reporterName}
                  </span>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedReport(report)}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold text-slate-300 bg-slate-900 border border-slate-700 hover:text-white transition-colors"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      View Details
                    </button>

                    <button
                      type="button"
                      onClick={() => onUpvoteReport(report.id)}
                      className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-colors ${report.hasUserUpvoted
                          ? 'bg-blue-600/20 text-blue-300 border border-blue-500/40'
                          : 'bg-slate-900 text-slate-300 border border-slate-700 hover:text-white'
                        }`}
                    >
                      <ThumbsUp className="w-3.5 h-3.5" />
                      {report.upvotesCount}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Report Details Modal */}
      {selectedReport && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-2xl bg-slate-900 border border-slate-700 shadow-2xl p-6 space-y-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-mono text-blue-400">
                  {selectedReport.reportNumber}
                </p>
                <h3 className="text-lg font-bold text-white mt-1">
                  Report Details
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedReport(null)}
                className="p-2 rounded-lg text-slate-400 hover:bg-slate-800 hover:text-white"
                aria-label="Close details"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex gap-2 flex-wrap">
              <span className={`px-2.5 py-1 rounded-full text-xs border ${getStatusStyle(selectedReport.status)}`}>
                {selectedReport.status}
              </span>
              <span className="px-2.5 py-1 rounded-full text-xs bg-slate-800 text-slate-300">
                {selectedReport.riskSeverity} Risk
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-xs text-slate-500">Target Entity</p>
                <p className="text-slate-200 mt-1">{selectedReport.targetEntity}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Impersonated Brand</p>
                <p className="text-slate-200 mt-1">{selectedReport.impersonatedBrand}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Scam Category</p>
                <p className="text-slate-200 mt-1">{selectedReport.scamType}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Suspicious Contact</p>
                <p className="text-slate-200 mt-1 break-all">{selectedReport.suspiciousContact}</p>
              </div>
              {selectedReport.demandedAmount && (
                <div>
                  <p className="text-xs text-slate-500">Demanded Amount</p>
                  <p className="text-slate-200 mt-1">
                    {formatCurrency(selectedReport.demandedAmount.amount, selectedReport.demandedAmount.currency)}
                  </p>
                </div>
              )}
              <div>
                <p className="text-xs text-slate-500">Submitted</p>
                <p className="text-slate-200 mt-1">{formatDate(selectedReport.submittedAt)}</p>
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold text-slate-400">Description</p>
              <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-wrap">
                {selectedReport.description}
              </p>
            </div>

            {selectedReport.evidenceUrls.length > 0 && (
              <div className="space-y-2">
                <p className="text-xs font-semibold text-slate-400">Evidence References</p>
                {selectedReport.evidenceUrls.map((evidence, index) => (
                  <div key={index} className="flex items-center gap-2 text-xs text-blue-300 bg-slate-950 rounded-lg p-3">
                    <Paperclip className="w-3.5 h-3.5" />
                    {evidence}
                  </div>
                ))}
              </div>
            )}

            {selectedReport.investigatorNotes && (
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-blue-400">
                  <ShieldAlert className="w-3.5 h-3.5" />
                  Review Notes
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">
                  {selectedReport.investigatorNotes}
                </p>
              </div>
            )}

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedReport(null)}
                className="px-4 py-2 rounded-lg bg-slate-800 text-slate-300 hover:bg-slate-700 text-xs font-semibold"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Submit Report Modal */}
      {showSubmitModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm overflow-y-auto">
          <div className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-slate-900 border border-slate-700 shadow-2xl p-6 my-6 space-y-5">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div className="flex items-center gap-2">
                <AlertOctagon className="w-5 h-5 text-blue-400" />
                <div>
                  <h3 className="text-base font-bold text-white">
                    Submit Recruitment Fraud Report
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Provide details about the suspicious recruitment activity.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={closeModal}
                className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg"
                aria-label="Close form"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-slate-400 mb-1.5">
                    Target Entity / Fake Recruiter *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Apex Placement / Recruiter name"
                    value={targetEntity}
                    onChange={e => setTargetEntity(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block font-medium text-slate-400 mb-1.5">
                    Impersonated Brand / Company
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Google, Amazon, Microsoft"
                    value={impersonatedBrand}
                    onChange={e => setImpersonatedBrand(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block font-medium text-slate-400 mb-1.5">
                    Scam Threat Category
                  </label>
                  <select
                    value={scamType}
                    onChange={e => setScamType(e.target.value as ScamType)}
                    className="w-full px-3 py-2.5 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 focus:outline-none focus:border-blue-500"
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
                  <label className="block font-medium text-slate-400 mb-1.5">
                    Suspicious Contact (Email / Phone / URL)
                  </label>
                  <input
                    type="text"
                    placeholder="Email, phone number or website"
                    value={suspiciousContact}
                    onChange={e => setSuspiciousContact(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 focus:outline-none focus:border-blue-500 font-mono"
                  />
                </div>

                <div>
                  <label className="block font-medium text-slate-400 mb-1.5">
                    Demanded Scam Payment
                  </label>
                  <div className="flex gap-2">
                    <select
                      value={currency}
                      onChange={e => setCurrency(e.target.value)}
                      className="px-2 py-2.5 rounded-lg bg-slate-950 border border-slate-800 text-slate-200"
                    >
                      <option value="USD">USD ($)</option>
                      <option value="INR">INR (₹)</option>
                      <option value="EUR">EUR (€)</option>
                    </select>
                    <input
                      type="number"
                      min="0"
                      value={demandedAmount}
                      onChange={e => setDemandedAmount(Number(e.target.value))}
                      className="flex-1 min-w-0 px-3 py-2.5 rounded-lg bg-slate-950 border border-slate-800 text-slate-200"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-medium text-slate-400 mb-1.5">
                    Simulated Evidence File Name
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. fake_offer_screenshot.png"
                    value={evidenceName}
                    onChange={e => setEvidenceName(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 font-mono"
                  />
                  <p className="text-[10px] text-slate-500 mt-1">
                    Enter a reference filename only; this does not upload a file.
                  </p>
                </div>
              </div>

              <div>
                <label className="block font-medium text-slate-400 mb-1.5">
                  Detailed Description of Scam *
                </label>
                <textarea
                  rows={4}
                  required
                  placeholder="Explain how the recruiter contacted you and what suspicious activity occurred."
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  className="w-full p-3 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 space-y-2">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isAnonymous}
                    onChange={e => setIsAnonymous(e.target.checked)}
                    className="rounded border-slate-700 text-blue-500 focus:ring-0 bg-slate-900"
                  />
                  <span className="font-semibold text-slate-200">
                    Submit Anonymously (Hide your name in public reports)
                  </span>
                </label>

                {!isAnonymous && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                    <input
                      type="text"
                      placeholder="Your Name"
                      value={reporterName}
                      onChange={e => setReporterName(e.target.value)}
                      className="px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-200"
                    />
                    <input
                      type="email"
                      placeholder="Your Email"
                      value={reporterEmail}
                      onChange={e => setReporterEmail(e.target.value)}
                      className="px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-200"
                    />
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
                <button
                  type="button"
                  onClick={closeModal}
                  className="px-4 py-2.5 rounded-lg bg-slate-800 text-slate-300 hover:bg-slate-700 font-semibold"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="px-4 py-2.5 rounded-lg bg-blue-600 text-white font-semibold hover:bg-blue-500 flex items-center gap-2"
                >
                  <Send className="w-3.5 h-3.5" />
                  Submit Report
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
