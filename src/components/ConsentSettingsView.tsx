import React, { useState } from 'react';
import { 
  Lock, 
  ShieldCheck, 
  Eye, 
  EyeOff, 
  Key, 
  Share2, 
  CheckCircle2, 
  Sliders, 
  FileCheck2, 
  Sparkles, 
  DollarSign, 
  Copy, 
  Download,
  AlertCircle
} from 'lucide-react';
import { CandidateConsentSettings } from '../types';

interface ConsentSettingsViewProps {
  settings: CandidateConsentSettings;
  onUpdateSettings: (newSettings: CandidateConsentSettings) => void;
}

export const ConsentSettingsView: React.FC<ConsentSettingsViewProps> = ({
  settings,
  onUpdateSettings
}) => {
  const [localSettings, setLocalSettings] = useState<CandidateConsentSettings>(settings);
  const [copiedLink, setCopiedLink] = useState(false);
  const [showSavedToast, setShowSavedToast] = useState(false);

  const handleToggle = (key: keyof CandidateConsentSettings, value: any) => {
    const updated = { ...localSettings, [key]: value };
    setLocalSettings(updated);
    onUpdateSettings(updated);
    setShowSavedToast(true);
    setTimeout(() => setShowSavedToast(false), 2000);
  };

  const shareableUrl = `https://offertrust.verify/cert/OT-CANDIDATE-PRIVACY-VAULT?scope=${localSettings.allowedViewerScope}`;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(shareableUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Banner */}
      <div className="glass-card p-6 rounded-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="p-3 rounded-xl bg-indigo-600/20 text-indigo-400 border border-indigo-500/30 shrink-0">
            <Lock className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-white">Candidate Privacy & Salary Consent Vault</h2>
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-indigo-950/80 text-indigo-300 border border-indigo-800/60">
                Zero-Knowledge Proofs
              </span>
            </div>
            <p className="text-xs text-slate-300 mt-1 max-w-2xl leading-relaxed">
              You own your employment data. Configure granular candidate-controlled consent rules to prove offer authenticity to background checkers without revealing your exact compensation, bonuses, or personal contact info.
            </p>
          </div>
        </div>

        {showSavedToast && (
          <div className="px-3.5 py-1.5 rounded-lg bg-emerald-950 text-emerald-300 border border-emerald-700 text-xs font-semibold flex items-center gap-1.5 animate-in fade-in">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>Privacy Vault Rules Updated!</span>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Granular Privacy Toggles */}
        <div className="lg:col-span-6 space-y-4">
          <div className="glass-card p-5 rounded-2xl space-y-4">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Sliders className="w-4 h-4 text-cyan-400" />
              <span>Granular Disclosure Controls</span>
            </h3>

            {/* Toggle 1: Salary Redaction */}
            <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 flex items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  {localSettings.hideExactSalary ? (
                    <EyeOff className="w-4 h-4 text-cyan-400" />
                  ) : (
                    <Eye className="w-4 h-4 text-slate-400" />
                  )}
                  <span className="text-xs font-bold text-slate-200">
                    Redact Exact Base CTC & Signing Bonuses
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  When enabled, external verifiers and recruiters see a cryptographic proof that the offer is authentic, while compensation numbers are replaced with a zero-knowledge redaction mask.
                </p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer shrink-0 mt-1">
                <input
                  type="checkbox"
                  checked={localSettings.hideExactSalary}
                  onChange={(e) => handleToggle('hideExactSalary', e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-9 h-5 bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
            </div>

            {/* Toggle 2: PII Redaction */}
            <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 flex items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-indigo-400" />
                  <span className="text-xs font-bold text-slate-200">
                    Mask Personal Identifying Information (PII)
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  Masks phone numbers, candidate residential address, and personal email handle from the verification audit ledger.
                </p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer shrink-0 mt-1">
                <input
                  type="checkbox"
                  checked={localSettings.redactPersonalPII}
                  onChange={(e) => handleToggle('redactPersonalPII', e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-9 h-5 bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
            </div>

            {/* Toggle 3: Aggregated Benchmarking */}
            <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 flex items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <DollarSign className="w-4 h-4 text-emerald-400" />
                  <span className="text-xs font-bold text-slate-200">
                    Zero-Knowledge Salary Benchmarking
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  Allow your anonymized offer to contribute to community compensation fairness benchmarks without ever exposing your individual identity or offer letter.
                </p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer shrink-0 mt-1">
                <input
                  type="checkbox"
                  checked={localSettings.allowAggregatedBenchmarking}
                  onChange={(e) => handleToggle('allowAggregatedBenchmarking', e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-9 h-5 bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
            </div>

            {/* Toggle 4: Require One-Time PIN */}
            <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 flex items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Key className="w-4 h-4 text-amber-400" />
                  <span className="text-xs font-bold text-slate-200">
                    Require One-Time PIN for 3rd-Party Verification Link
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  Generate a 6-digit expiring authorization PIN that the background check company must enter to view verified badge metadata.
                </p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer shrink-0 mt-1">
                <input
                  type="checkbox"
                  checked={localSettings.requireOneTimePin}
                  onChange={(e) => handleToggle('requireOneTimePin', e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-9 h-5 bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
            </div>

            {/* Allowed Viewer Scope */}
            <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 space-y-2 text-xs">
              <label className="font-bold text-slate-200 block">Permitted Verifier Scope</label>
              <select
                value={localSettings.allowedViewerScope}
                onChange={(e) => handleToggle('allowedViewerScope', e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-200 focus:outline-none focus:border-blue-500 font-medium"
              >
                <option value="verified_recruiters_only">Verified Recruiters & Background Checkers Only</option>
                <option value="public_badge">Public Cryptographic Verification Badge</option>
                <option value="strict_audit_only">Strict Candidate-Only Audit (Locked)</option>
              </select>
            </div>

            {/* Custom Watermark */}
            <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 space-y-2 text-xs">
              <label className="font-bold text-slate-200 block">Custom Security Watermark on Verification Certificate</label>
              <input
                type="text"
                value={localSettings.customWatermarkText}
                onChange={(e) => handleToggle('customWatermarkText', e.target.value)}
                placeholder="e.g. FOR RECRUITER AUDIT ONLY - NOT FOR DISTRIBUTION"
                className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-200 font-mono text-xs focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>
        </div>

        {/* Right Column: Live Interactive Credential Preview */}
        <div className="lg:col-span-6 space-y-4">
          <div className="glass-card p-5 rounded-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <FileCheck2 className="w-4 h-4 text-cyan-400" />
                <span>Live Certificate View (External Recruiter Perspective)</span>
              </h3>
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-blue-950 text-cyan-300 border border-blue-800">
                Live Simulation
              </span>
            </div>

            {/* Simulated Verifiable Certificate Card */}
            <div className="relative p-6 rounded-2xl bg-gradient-to-b from-slate-950 to-navy-950 border-2 border-blue-500/30 shadow-2xl overflow-hidden space-y-5">
              {/* Dynamic Watermark Stamp */}
              {localSettings.customWatermarkText && (
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none rotate-[-25deg] select-none opacity-5">
                  <span className="text-4xl font-black text-white whitespace-nowrap">
                    {localSettings.customWatermarkText}
                  </span>
                </div>
              )}

              {/* Certificate Header */}
              <div className="flex items-center justify-between border-b border-slate-800/80 pb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-blue-600/20 text-cyan-400 border border-blue-500/30 flex items-center justify-center font-bold">
                    <ShieldCheck className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="text-sm font-extrabold text-white tracking-wide">
                      OFFERTRUST VERIFIED CREDENTIAL
                    </div>
                    <div className="text-[10px] text-slate-400 font-mono">
                      Token ID: OT-CERT-8812-CRYPTOGRAPHIC-PROOF
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <span className="px-2.5 py-1 rounded-full text-[10px] font-bold font-mono bg-emerald-950 text-emerald-400 border border-emerald-500/50">
                    AUTHENTICATED
                  </span>
                </div>
              </div>

              {/* Candidate Info */}
              <div className="space-y-3 text-xs">
                <div className="flex justify-between items-center py-1.5 border-b border-slate-800/60">
                  <span className="text-slate-400">Employer Entity:</span>
                  <span className="font-bold text-white">Google LLC</span>
                </div>

                <div className="flex justify-between items-center py-1.5 border-b border-slate-800/60">
                  <span className="text-slate-400">Candidate Name:</span>
                  <span className="font-semibold text-slate-200">
                    {localSettings.redactPersonalPII ? 'A*** M***** (PII Masked)' : 'Alex Mercer'}
                  </span>
                </div>

                <div className="flex justify-between items-center py-1.5 border-b border-slate-800/60">
                  <span className="text-slate-400">Position Extended:</span>
                  <span className="font-semibold text-slate-200">Senior Software Engineer (L5)</span>
                </div>

                {/* Salary Section - Reacts Live to Toggle */}
                <div className="flex justify-between items-center py-2 bg-slate-900/60 p-2.5 rounded-lg border border-slate-800">
                  <div className="flex items-center gap-2">
                    <DollarSign className="w-4 h-4 text-cyan-400" />
                    <span className="font-bold text-slate-300">Base Compensation:</span>
                  </div>
                  {localSettings.hideExactSalary ? (
                    <div className="flex items-center gap-1.5 font-mono text-[11px] font-bold text-cyan-300 bg-cyan-950/80 px-2.5 py-1 rounded border border-cyan-800/60">
                      <Lock className="w-3 h-3 text-cyan-400" />
                      <span>[REDACTED BY CANDIDATE CONSENT]</span>
                    </div>
                  ) : (
                    <div className="font-mono text-xs font-bold text-emerald-400">
                      $195,000 USD / year (+ $35,000 bonus)
                    </div>
                  )}
                </div>

                <div className="flex justify-between items-center py-1.5 border-b border-slate-800/60">
                  <span className="text-slate-400">SHA-256 Digest:</span>
                  <span className="font-mono text-[11px] text-cyan-400">
                    a8b72e947c61...efbd9a21
                  </span>
                </div>

                <div className="flex justify-between items-center py-1.5">
                  <span className="text-slate-400">One-Time PIN Gate:</span>
                  <span className="font-mono text-[11px] text-slate-300">
                    {localSettings.requireOneTimePin ? 'PIN Protected (6-digit OTP required)' : 'Direct Link Enabled'}
                  </span>
                </div>
              </div>

              {/* Certificate Security Footer */}
              <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-[10px] text-slate-400 font-mono">
                <span>Cryptographically Signed via OfferTrust</span>
                <span>Audit Level: Level 3 Verified</span>
              </div>
            </div>

            {/* Shareable Link Box */}
            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-slate-300 flex items-center gap-1.5">
                  <Share2 className="w-3.5 h-3.5 text-blue-400" />
                  <span>Shareable Verification URL</span>
                </span>
                <span className="text-[11px] text-slate-400 font-mono">Instant Recruiter Access</span>
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  readOnly
                  value={shareableUrl}
                  className="flex-1 px-3 py-1.5 text-xs rounded-lg bg-slate-900 border border-slate-800 text-slate-400 font-mono select-all focus:outline-none"
                />
                <button
                  onClick={handleCopyLink}
                  className="px-3 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-lg transition-colors flex items-center gap-1 shrink-0"
                >
                  {copiedLink ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedLink ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
