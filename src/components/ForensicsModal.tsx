
import React from 'react';
import {
  X,
  ShieldCheck,
  ShieldAlert,
  AlertTriangle,
  Clock,
  Fingerprint,
  Copy,
  CheckCircle2,
  Building2,
  User,
  Mail,
  Calendar,
  DollarSign,
  FileText,
  Lock,
  Eye,
  AlertOctagon
} from 'lucide-react';
import { OfferDocument } from '../types';
import {
  formatCurrency,
  formatDate,
  formatHash
} from '../utils/crypto';

interface ForensicsModalProps {
  offer: OfferDocument | null;
  onClose: () => void;
  onNavigateToConsent?: () => void;
}

export const ForensicsModal: React.FC<ForensicsModalProps> = ({
  offer,
  onClose,
  onNavigateToConsent
}) => {
  const [copiedHash, setCopiedHash] = React.useState(false);
  const [activeTab, setActiveTab] = React.useState<
    'overview' | 'checks' | 'preview'
  >('overview');

  if (!offer) return null;

  const handleCopyHash = async () => {
    try {
      await navigator.clipboard.writeText(offer.sha256Hash);
      setCopiedHash(true);
      window.setTimeout(() => setCopiedHash(false), 2000);
    } catch (error) {
      console.error('Unable to copy fingerprint:', error);
    }
  };

  const getStatusBadge = () => {
    switch (offer.status) {
      case 'Verified':
        return (
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-950/60 border border-emerald-500/50 text-emerald-400 text-xs font-semibold">
            <ShieldCheck className="w-4 h-4" />
            <span>LOW RISK INDICATORS</span>
          </div>
        );

      case 'Flagged':
        return (
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-950/60 border border-rose-500/50 text-rose-400 text-xs font-semibold">
            <ShieldAlert className="w-4 h-4" />
            <span>HIGH RISK INDICATORS</span>
          </div>
        );

      case 'Pending':
        return (
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-950/60 border border-amber-500/50 text-amber-400 text-xs font-semibold">
            <Clock className="w-4 h-4" />
            <span>REVIEW RECOMMENDED</span>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-navy-950/80 backdrop-blur-md overflow-y-auto animate-in fade-in duration-200">
      <div className="relative w-full max-w-3xl rounded-2xl bg-slate-900 border border-slate-700 shadow-2xl overflow-hidden my-8">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-navy-900/60">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className={`p-2.5 rounded-xl border ${offer.status === 'Verified'
                  ? 'bg-emerald-950/50 border-emerald-500/40 text-emerald-400'
                  : offer.status === 'Flagged'
                    ? 'bg-rose-950/50 border-rose-500/40 text-rose-400'
                    : 'bg-amber-950/50 border-amber-500/40 text-amber-400'
                }`}
            >
              {offer.status === 'Verified' ? (
                <ShieldCheck className="w-6 h-6" />
              ) : offer.status === 'Flagged' ? (
                <ShieldAlert className="w-6 h-6" />
              ) : (
                <Clock className="w-6 h-6" />
              )}
            </div>

            <div className="min-w-0">
              <div className="flex items-center flex-wrap gap-2">
                <h2 className="text-lg font-bold text-white">
                  {offer.companyName}
                </h2>
                {getStatusBadge()}
              </div>

              <p className="text-xs text-slate-400 font-mono mt-0.5">
                Analysis Ref:{' '}
                <span className="text-slate-300 font-bold">
                  {offer.offerId}
                </span>
                {' '}• Analysed {formatDate(offer.uploadedAt)}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            aria-label="Close analysis details"
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Consistent disclaimer */}
        <div className="px-6 py-2.5 bg-amber-950/30 border-b border-amber-900/40 flex items-start gap-2 text-xs text-amber-300">
          <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <p>
            <strong className="font-semibold">Analysis limitation:</strong>{' '}
            OfferTrust uses local rule-based checks and records available to this application. It does not independently authenticate an employer, recruiter or offer. A low-risk result is not a guarantee of authenticity. Confirm directly through independently sourced official employer channels.
          </p>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-2 px-6 pt-3 border-b border-slate-800 bg-slate-900/80">
          <button
            onClick={() => setActiveTab('overview')}
            className={`px-4 py-2 text-xs font-semibold border-b-2 transition-all ${activeTab === 'overview'
                ? 'border-blue-500 text-blue-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
          >
            Analysis Overview
          </button>

          <button
            onClick={() => setActiveTab('checks')}
            className={`px-4 py-2 text-xs font-semibold border-b-2 transition-all flex items-center gap-1.5 ${activeTab === 'checks'
                ? 'border-blue-500 text-blue-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
          >
            <span>Analysis Checks</span>
            <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-slate-800 text-slate-300 font-mono">
              {offer.checks.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('preview')}
            className={`px-4 py-2 text-xs font-semibold border-b-2 transition-all flex items-center gap-1.5 ${activeTab === 'preview'
                ? 'border-blue-500 text-blue-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
          >
            <span>Document Preview</span>
            <FileText className="w-3.5 h-3.5 text-slate-400" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 max-h-[60vh] overflow-y-auto space-y-6">
          {activeTab === 'overview' && (
            <div className="space-y-5">
              {/* Risk Score and Fingerprint Summary */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 flex items-center justify-between">
                  <div>
                    <div className="text-xs text-slate-400 font-medium">
                      Heuristic Risk Score
                    </div>

                    <div
                      className={`text-2xl font-black mt-1 font-mono ${offer.riskScore > 60
                          ? 'text-rose-400'
                          : offer.riskScore > 20
                            ? 'text-amber-400'
                            : 'text-emerald-400'
                        }`}
                    >
                      {offer.riskScore}/100
                    </div>

                    <div className="text-[11px] text-slate-400 font-medium">
                      Risk category:{' '}
                      <span className="font-bold text-slate-200">
                        {offer.riskLevel}
                      </span>
                    </div>
                  </div>

                  <div
                    className={`w-12 h-12 rounded-full border-4 flex items-center justify-center font-bold text-xs ${offer.riskScore > 60
                        ? 'border-rose-500 text-rose-400 bg-rose-950/30'
                        : offer.riskScore > 20
                          ? 'border-amber-500 text-amber-400 bg-amber-950/30'
                          : 'border-emerald-500 text-emerald-400 bg-emerald-950/30'
                      }`}
                  >
                    {offer.riskScore}%
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 flex flex-col justify-between">
                  <div className="text-xs text-slate-400 font-medium">
                    Fingerprint Comparison
                  </div>

                  <div className="mt-1">
                    {offer.isDuplicate ? (
                      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-rose-950/60 text-rose-300 border border-rose-700/60 text-xs font-bold">
                        <AlertOctagon className="w-3.5 h-3.5 text-rose-400" />
                        IDENTICAL FINGERPRINT
                      </div>
                    ) : (
                      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-emerald-950/60 text-emerald-300 border border-emerald-700/60 text-xs font-semibold">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                        NO MATCH FOUND
                      </div>
                    )}
                  </div>

                  <div className="text-[11px] text-slate-400 mt-1">
                    {offer.isDuplicate
                      ? 'Exact file-content match in stored records'
                      : 'No identical fingerprint in stored records'}
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 flex flex-col justify-between">
                  <div className="text-xs text-slate-400 font-medium">
                    Recruiter Email Domain
                  </div>

                  <div className="text-sm font-bold text-slate-100 truncate mt-1">
                    {offer.claimedDomain}
                  </div>

                  <div className="text-[11px] text-slate-400">
                    Pattern-based review only
                  </div>
                </div>
              </div>

              {/* Duplicate Details */}
              {offer.isDuplicate && (
                <div className="p-4 rounded-xl bg-rose-950/40 border border-rose-800/80 text-rose-200 space-y-2">
                  <div className="flex items-center gap-2 font-bold text-sm text-rose-300">
                    <AlertOctagon className="w-4 h-4 text-rose-400" />
                    <span>Identical Document Fingerprint Found</span>
                  </div>

                  <p className="text-xs leading-relaxed text-rose-200/90">
                    The SHA-256 fingerprint of this document exactly matches a previously stored file in OfferTrust.
                  </p>

                  <span className="font-mono text-[11px] font-bold text-white bg-rose-900/50 px-2 py-1 rounded inline-block">
                    Previous record:{' '}
                    {offer.duplicateCandidateName ||
                      'Record ID: ' + offer.duplicateOfId}
                  </span>

                  <p className="text-[11px] text-rose-300/80">
                    An identical fingerprint indicates identical file content. It does not, by itself, establish fraud or explain why the file appears in multiple records.
                  </p>
                </div>
              )}

              {/* SHA-256 Fingerprint */}
              <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-semibold text-slate-300">
                    <Fingerprint className="w-4 h-4 text-blue-400" />
                    <span>SHA-256 Document Fingerprint</span>
                  </div>

                  <button
                    onClick={handleCopyHash}
                    className="flex items-center gap-1 text-[11px] text-blue-400 hover:text-blue-300 font-medium"
                  >
                    {copiedHash ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                        <span className="text-emerald-400">Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy Hash</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800/90 font-mono text-xs text-blue-300 break-all select-all">
                  {offer.sha256Hash}
                </div>

                <p className="text-[10px] text-slate-500">
                  This fingerprint identifies the exact content that was hashed. It does not verify who created or issued the document.
                </p>
              </div>

              {/* Offer Details */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                <div className="p-3 rounded-lg bg-slate-950/40 border border-slate-800/80">
                  <div className="text-slate-400 font-medium flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5" />
                    <span>Candidate</span>
                  </div>
                  <div className="font-semibold text-slate-200 mt-1">
                    {offer.candidateName}
                  </div>
                  <div className="text-[11px] text-slate-400 truncate">
                    {offer.candidateEmail}
                  </div>
                </div>

                <div className="p-3 rounded-lg bg-slate-950/40 border border-slate-800/80">
                  <div className="text-slate-400 font-medium flex items-center gap-1.5">
                    <Building2 className="w-3.5 h-3.5" />
                    <span>Role & Department</span>
                  </div>
                  <div className="font-semibold text-slate-200 mt-1 truncate">
                    {offer.position}
                  </div>
                  <div className="text-[11px] text-slate-400 truncate">
                    {offer.department}
                  </div>
                </div>

                <div className="p-3 rounded-lg bg-slate-950/40 border border-slate-800/80">
                  <div className="text-slate-400 font-medium flex items-center gap-1.5">
                    <DollarSign className="w-3.5 h-3.5" />
                    <span>Compensation</span>
                  </div>
                  <div className="font-semibold text-slate-200 mt-1 font-mono">
                    {formatCurrency(
                      offer.salary.amount,
                      offer.salary.currency
                    )}{' '}
                    / yr
                  </div>

                  {offer.salary.signingBonus ? (
                    <div className="text-[11px] text-emerald-400">
                      +{formatCurrency(
                        offer.salary.signingBonus,
                        offer.salary.currency
                      )}{' '}
                      bonus
                    </div>
                  ) : (
                    <div className="text-[11px] text-slate-400">
                      Annual compensation
                    </div>
                  )}
                </div>

                <div className="p-3 rounded-lg bg-slate-950/40 border border-slate-800/80">
                  <div className="text-slate-400 font-medium flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5" />
                    <span>Recruiter</span>
                  </div>
                  <div className="font-semibold text-slate-200 mt-1 truncate">
                    {offer.recruiterName}
                  </div>
                  <div className="text-[11px] text-slate-400 truncate">
                    {offer.recruiterEmail}
                  </div>
                </div>

                <div className="p-3 rounded-lg bg-slate-950/40 border border-slate-800/80">
                  <div className="text-slate-400 font-medium flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>Timeline</span>
                  </div>
                  <div className="font-semibold text-slate-200 mt-1">
                    Issued: {formatDate(offer.issueDate)}
                  </div>
                  <div className="text-[11px] text-slate-400">
                    Join: {formatDate(offer.joiningDate)}
                  </div>
                </div>

                <div className="p-3 rounded-lg bg-slate-950/40 border border-slate-800/80">
                  <div className="text-slate-400 font-medium flex items-center gap-1.5">
                    <Lock className="w-3.5 h-3.5" />
                    <span>Privacy Settings</span>
                  </div>
                  <div className="font-semibold text-blue-400 mt-1">
                    Candidate Controls
                  </div>
                  <button
                    onClick={() => {
                      onClose();
                      onNavigateToConsent?.();
                    }}
                    className="text-[11px] text-blue-400 hover:underline flex items-center gap-1 mt-0.5"
                  >
                    Adjust privacy rules →
                  </button>
                </div>
              </div>

              {/* Summary */}
              <div className="p-4 rounded-xl bg-slate-950/50 border border-slate-800 space-y-1">
                <div className="text-xs font-semibold text-slate-300">
                  Analysis Summary
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {offer.summaryNotes}
                </p>
              </div>
            </div>
          )}

          {/* Checks */}
          {activeTab === 'checks' && (
            <div className="space-y-3">
              <div className="text-xs text-slate-400 mb-2">
                These checks use the submitted information, simple keyword and email-domain rules, exact SHA-256 comparisons, and records available in this OfferTrust application. They do not perform external employer or domain authentication.
              </div>

              {offer.checks.map((check) => (
                <div
                  key={check.id}
                  className={`p-3.5 rounded-xl border flex items-start gap-3 transition-all ${check.status === 'passed'
                      ? 'bg-emerald-950/20 border-emerald-800/40'
                      : check.status === 'failed'
                        ? 'bg-rose-950/20 border-rose-800/40'
                        : 'bg-amber-950/20 border-amber-800/40'
                    }`}
                >
                  <div className="mt-0.5">
                    {check.status === 'passed' ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    ) : check.status === 'failed' ? (
                      <ShieldAlert className="w-4 h-4 text-rose-400" />
                    ) : (
                      <AlertTriangle className="w-4 h-4 text-amber-400" />
                    )}
                  </div>

                  <div className="flex-1 space-y-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-slate-200">
                        {check.name}
                      </span>

                      <span
                        className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded uppercase shrink-0 ${check.status === 'passed'
                            ? 'bg-emerald-900/50 text-emerald-300 border border-emerald-700/50'
                            : check.status === 'failed'
                              ? 'bg-rose-900/50 text-rose-300 border border-rose-700/50'
                              : 'bg-amber-900/50 text-amber-300 border border-amber-700/50'
                          }`}
                      >
                        {check.status}
                      </span>
                    </div>

                    <p className="text-xs text-slate-400 leading-relaxed">
                      {check.details}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Preview */}
          {activeTab === 'preview' && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 font-mono text-xs text-slate-300 whitespace-pre-wrap leading-relaxed max-h-96 overflow-y-auto">
                {offer.rawTextPreview ||
                  'No text preview is available for this record.'}
              </div>

              <div className="flex items-center justify-between gap-2 text-xs text-slate-400">
                <span>Document Format: {offer.documentType}</span>
                <span>
                  SHA-256: {formatHash(offer.sha256Hash, 8, 8)}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-800 bg-navy-950 flex items-center justify-between gap-3">
          <div className="text-xs text-slate-400">
            {offer.verificationBadgeId && (
              <span className="font-mono text-blue-400">
                Analysis ID: {offer.verificationBadgeId}
              </span>
            )}
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-300 bg-slate-800 rounded-lg hover:bg-slate-700 transition-colors"
            >
              Close
            </button>

            <button
              onClick={() => {
                const jsonBlob = new Blob(
                  [JSON.stringify(offer, null, 2)],
                  { type: 'application/json' }
                );

                const url = URL.createObjectURL(jsonBlob);
                const anchor = document.createElement('a');

                anchor.href = url;
                anchor.download = `OfferTrust_Analysis_${offer.offerId}.json`;
                anchor.click();

                URL.revokeObjectURL(url);
              }}
              className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-500 transition-colors shadow-glow-blue"
            >
              Export Analysis (JSON)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
