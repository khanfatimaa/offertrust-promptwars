
import React, { useEffect, useState } from 'react';
import {
  Lock,
  ShieldCheck,
  Eye,
  EyeOff,
  Key,
  CheckCircle2,
  SlidersHorizontal,
  FileCheck2,
  DollarSign,
  Copy,
  AlertCircle,
  UserRound,
  Building2,
  Fingerprint,
  ShieldAlert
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
  const [localSettings, setLocalSettings] =
    useState<CandidateConsentSettings>(settings);

  const [copied, setCopied] = useState(false);
  const [showSavedToast, setShowSavedToast] = useState(false);

  useEffect(() => {
    setLocalSettings(settings);
  }, [settings]);

  const handleToggle = (
    key: keyof CandidateConsentSettings,
    value: any
  ) => {
    const updated = { ...localSettings, [key]: value };

    setLocalSettings(updated);
    onUpdateSettings(updated);

    setShowSavedToast(true);
    window.setTimeout(() => setShowSavedToast(false), 2000);
  };

  const consentSummary = [
    'OfferTrust - Candidate Privacy Preferences',
    `Exact salary hidden: ${localSettings.hideExactSalary ? 'Yes' : 'No'}`,
    `Personal information masked: ${localSettings.redactPersonalPII ? 'Yes' : 'No'}`,
    `Aggregated benchmarking: ${localSettings.allowAggregatedBenchmarking ? 'Allowed' : 'Not allowed'}`,
    `One-time PIN preference: ${localSettings.requireOneTimePin ? 'Required' : 'Not required'}`,
    `Permitted viewer scope: ${localSettings.allowedViewerScope}`,
    `Custom watermark: ${localSettings.customWatermarkText || 'None'}`
  ].join('\n');

  const handleCopySummary = async () => {
    try {
      await navigator.clipboard.writeText(consentSummary);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const Toggle = ({
    checked,
    onChange
  }: {
    checked: boolean;
    onChange: (value: boolean) => void;
  }) => (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`relative w-10 h-6 rounded-full transition-colors shrink-0 ${checked ? 'bg-blue-600' : 'bg-slate-700'
        }`}
    >
      <span
        className={`absolute top-1 left-1 w-4 h-4 rounded-full bg-white transition-transform ${checked ? 'translate-x-4' : ''
          }`}
      />
    </button>
  );

  const settingsItems = [
    {
      title: 'Hide exact compensation',
      description:
        'Hide base salary and signing bonus amounts in the certificate preview.',
      icon: localSettings.hideExactSalary ? EyeOff : Eye,
      color: 'text-blue-400',
      checked: localSettings.hideExactSalary,
      key: 'hideExactSalary' as const
    },
    {
      title: 'Mask personal information',
      description:
        'Display a masked candidate name instead of the full sample identity.',
      icon: UserRound,
      color: 'text-indigo-400',
      checked: localSettings.redactPersonalPII,
      key: 'redactPersonalPII' as const
    },
    {
      title: 'Allow aggregated benchmarking',
      description:
        'Set your preference to allow anonymized compensation data to contribute to benchmarking.',
      icon: DollarSign,
      color: 'text-emerald-400',
      checked: localSettings.allowAggregatedBenchmarking,
      key: 'allowAggregatedBenchmarking' as const
    },
    {
      title: 'Require one-time PIN',
      description:
        'Set a preference for PIN-based access to third-party verification.',
      icon: Key,
      color: 'text-cyan-400',
      checked: localSettings.requireOneTimePin,
      key: 'requireOneTimePin' as const
    }
  ];

  return (
    <div className="space-y-6 animate-in fade-in duration-300">

      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <div className="w-9 h-9 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center">
              <Lock className="w-4 h-4 text-blue-400" />
            </div>
            <h2 className="text-xl font-bold text-white">
              Salary Privacy Vault
            </h2>
          </div>
          <p className="text-sm text-slate-400">
            Control what information is displayed when your offer is shared.
          </p>
        </div>

        {showSavedToast && (
          <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-medium">
            <CheckCircle2 className="w-4 h-4" />
            Preferences updated
          </div>
        )}
      </div>

      {/* Privacy Notice */}
      <div className="flex items-start gap-3 p-4 rounded-xl bg-blue-500/5 border border-blue-500/20">
        <ShieldCheck className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
        <div>
          <p className="text-sm font-semibold text-blue-300">
            Your data, your choice
          </p>
          <p className="text-xs text-slate-400 mt-1 leading-relaxed">
            Configure your privacy preferences and see how they affect a
            sample certificate. These settings update the local application
            preview; they do not independently enforce access restrictions
            on external services.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">

        {/* LEFT: PRIVACY SETTINGS */}
        <div className="xl:col-span-5 space-y-5">

          <div className="glass-card rounded-2xl p-5 space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-blue-400" />
                <h3 className="text-sm font-bold text-white">
                  Disclosure Preferences
                </h3>
              </div>
              <span className="text-[10px] text-slate-500 uppercase tracking-wider">
                Candidate controls
              </span>
            </div>

            <div className="space-y-4">
              {settingsItems.map((item) => {
                const Icon = item.icon;

                return (
                  <div
                    key={item.key}
                    className="flex items-start justify-between gap-4 p-3.5 rounded-xl bg-slate-900/60 border border-slate-800 hover:border-slate-700 transition-colors"
                  >
                    <div className="flex gap-3 min-w-0">
                      <div className="w-9 h-9 rounded-lg bg-slate-800 flex items-center justify-center shrink-0">
                        <Icon className={`w-4 h-4 ${item.color}`} />
                      </div>

                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-slate-200">
                          {item.title}
                        </p>
                        <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                          {item.description}
                        </p>
                      </div>
                    </div>

                    <Toggle
                      checked={item.checked}
                      onChange={(value) => handleToggle(item.key, value)}
                    />
                  </div>
                );
              })}
            </div>
          </div>

          {/* ACCESS SCOPE */}
          <div className="glass-card rounded-2xl p-5 space-y-3">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-blue-400" />
              <h3 className="text-sm font-bold text-white">
                Permitted Verifier Scope
              </h3>
            </div>

            <p className="text-xs text-slate-400">
              Choose the intended audience for your verification information.
            </p>

            <select
              value={localSettings.allowedViewerScope}
              onChange={(e) =>
                handleToggle('allowedViewerScope', e.target.value)
              }
              className="w-full px-3 py-3 rounded-xl bg-slate-900 border border-slate-700 text-sm text-slate-200 focus:outline-none focus:border-blue-500"
            >
              <option value="verified_recruiters_only">
                Verified Recruiters & Background Checkers Only
              </option>
              <option value="public_badge">
                Public Verification Badge
              </option>
              <option value="strict_audit_only">
                Candidate-Only Audit
              </option>
            </select>
          </div>

          {/* WATERMARK */}
          <div className="glass-card rounded-2xl p-5 space-y-3">
            <div className="flex items-center gap-2">
              <Fingerprint className="w-4 h-4 text-blue-400" />
              <h3 className="text-sm font-bold text-white">
                Certificate Watermark
              </h3>
            </div>

            <p className="text-xs text-slate-400">
              Add a custom label to the sample certificate preview.
            </p>

            <input
              type="text"
              value={localSettings.customWatermarkText}
              onChange={(e) =>
                handleToggle('customWatermarkText', e.target.value)
              }
              placeholder="e.g. FOR RECRUITER REVIEW ONLY"
              className="w-full px-3 py-3 rounded-xl bg-slate-900 border border-slate-700 text-sm text-slate-200 placeholder:text-slate-600 focus:outline-none focus:border-blue-500"
            />
          </div>
        </div>

        {/* RIGHT: CERTIFICATE PREVIEW */}
        <div className="xl:col-span-7 space-y-5">

          <div className="glass-card rounded-2xl p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <FileCheck2 className="w-4 h-4 text-blue-400" />
                <h3 className="text-sm font-bold text-white">
                  Certificate Preview
                </h3>
              </div>

              <span className="w-fit text-[10px] font-semibold px-2.5 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-300">
                SAMPLE SIMULATION
              </span>
            </div>

            <div className="relative overflow-hidden rounded-xl border border-slate-700 bg-slate-950">

              {/* Watermark */}
              {localSettings.customWatermarkText && (
                <div className="absolute inset-0 flex items-center justify-center overflow-hidden pointer-events-none">
                  <span className="text-3xl sm:text-4xl font-black text-white opacity-[0.035] -rotate-12 whitespace-nowrap">
                    {localSettings.customWatermarkText}
                  </span>
                </div>
              )}

              <div className="relative p-5 sm:p-6 space-y-5">

                {/* Certificate Header */}
                <div className="flex items-start justify-between gap-3 pb-4 border-b border-slate-800">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center">
                      <ShieldCheck className="w-5 h-5 text-blue-400" />
                    </div>

                    <div>
                      <p className="text-sm font-bold text-white">
                        OFFERTRUST
                      </p>
                      <p className="text-xs text-slate-400">
                        Offer information preview
                      </p>
                    </div>
                  </div>

                  <span className="text-[10px] font-semibold px-2 py-1 rounded-md bg-amber-500/10 border border-amber-500/20 text-amber-400">
                    NOT VERIFIED
                  </span>
                </div>

                {/* Preview Notice */}
                <div className="flex items-start gap-2 p-3 rounded-lg bg-amber-500/5 border border-amber-500/15">
                  <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    This is illustrative sample information to demonstrate
                    your disclosure preferences. It is not an issued,
                    signed or independently verified credential.
                  </p>
                </div>

                {/* Candidate Details */}
                <div className="space-y-3">
                  <div className="flex justify-between gap-3 text-xs py-2 border-b border-slate-800/70">
                    <span className="text-slate-400 flex items-center gap-2">
                      <Building2 className="w-3.5 h-3.5" />
                      Employer
                    </span>
                    <span className="font-semibold text-slate-200 text-right">
                      Google LLC (Sample)
                    </span>
                  </div>

                  <div className="flex justify-between gap-3 text-xs py-2 border-b border-slate-800/70">
                    <span className="text-slate-400">Candidate</span>
                    <span className="font-semibold text-slate-200 text-right">
                      {localSettings.redactPersonalPII
                        ? 'A*** M*****'
                        : 'Alex Mercer (Sample)'}
                    </span>
                  </div>

                  <div className="flex justify-between gap-3 text-xs py-2 border-b border-slate-800/70">
                    <span className="text-slate-400">Position</span>
                    <span className="font-semibold text-slate-200 text-right">
                      Senior Software Engineer (L5)
                    </span>
                  </div>

                  {/* Compensation */}
                  <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
                    <div className="flex justify-between items-center gap-3">
                      <span className="text-xs font-semibold text-slate-300 flex items-center gap-2">
                        <DollarSign className="w-4 h-4 text-blue-400" />
                        Compensation
                      </span>

                      {localSettings.hideExactSalary ? (
                        <span className="text-xs font-semibold text-blue-300 flex items-center gap-1.5">
                          <Lock className="w-3.5 h-3.5" />
                          REDACTED
                        </span>
                      ) : (
                        <span className="text-xs font-bold text-emerald-400 text-right">
                          $195,000 / year
                          <br />
                          <span className="text-[10px] text-slate-400">
                            + $35,000 sample bonus
                          </span>
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex justify-between gap-3 text-xs py-2 border-b border-slate-800/70">
                    <span className="text-slate-400">One-time PIN preference</span>
                    <span className="font-semibold text-slate-200 text-right">
                      {localSettings.requireOneTimePin
                        ? 'Required'
                        : 'Not required'}
                    </span>
                  </div>

                  <div className="flex justify-between gap-3 text-xs py-2">
                    <span className="text-slate-400">Personal information</span>
                    <span className="font-semibold text-slate-200 text-right">
                      {localSettings.redactPersonalPII
                        ? 'Masked'
                        : 'Visible in preview'}
                    </span>
                  </div>
                </div>

                {/* Footer */}
                <div className="pt-4 border-t border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <span className="text-[10px] text-slate-500">
                    OfferTrust · Sample certificate
                  </span>
                  <span className="text-[10px] text-slate-500">
                    Illustrative preview only
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* PREFERENCE SUMMARY */}
          <div className="glass-card rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-white">
                  Privacy Summary
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  A copy of your current preference settings.
                </p>
              </div>

              <button
                type="button"
                onClick={handleCopySummary}
                className="flex items-center gap-2 px-3 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold transition-colors"
              >
                {copied ? (
                  <CheckCircle2 className="w-3.5 h-3.5" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
                {copied ? 'Copied' : 'Copy Summary'}
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 rounded-xl bg-slate-900/70 border border-slate-800">
                <p className="text-[11px] text-slate-400">Salary disclosure</p>
                <p className="text-sm font-semibold text-white mt-1">
                  {localSettings.hideExactSalary ? 'Hidden' : 'Visible'}
                </p>
              </div>

              <div className="p-3 rounded-xl bg-slate-900/70 border border-slate-800">
                <p className="text-[11px] text-slate-400">Personal information</p>
                <p className="text-sm font-semibold text-white mt-1">
                  {localSettings.redactPersonalPII ? 'Masked' : 'Visible'}
                </p>
              </div>

              <div className="p-3 rounded-xl bg-slate-900/70 border border-slate-800">
                <p className="text-[11px] text-slate-400">Benchmarking</p>
                <p className="text-sm font-semibold text-white mt-1">
                  {localSettings.allowAggregatedBenchmarking
                    ? 'Allowed'
                    : 'Disabled'}
                </p>
              </div>

              <div className="p-3 rounded-xl bg-slate-900/70 border border-slate-800">
                <p className="text-[11px] text-slate-400">PIN preference</p>
                <p className="text-sm font-semibold text-white mt-1">
                  {localSettings.requireOneTimePin
                    ? 'Required'
                    : 'Not required'}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleCopySummary}
              className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg border border-slate-700 hover:border-blue-500/50 text-slate-300 hover:text-white text-xs font-medium transition-colors"
            >
              <Copy className="w-3.5 h-3.5" />
              Copy consent preferences
            </button>
          </div>

          {/* SCOPE NOTE */}
          <div className="flex items-start gap-2 px-1">
            <ShieldAlert className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
            <p className="text-[11px] text-slate-500 leading-relaxed">
              These preferences are currently managed by the application.
              Actual third-party access control, PIN delivery and secure
              credential signing require backend implementation.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
