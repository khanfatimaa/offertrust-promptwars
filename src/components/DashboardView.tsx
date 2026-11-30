
import React from 'react';
import {
  ShieldCheck,
  ShieldAlert,
  FileSearch,
  CheckCircle2,
  XCircle,
  Clock,
  ArrowUpRight,
  Info,
  ChevronRight
} from 'lucide-react';

import {
  OfferDocument,
  VerificationStats,
  FraudReport
} from '../types';

import {
  formatDate,
  formatHash
} from '../utils/crypto';

interface DashboardViewProps {
  stats: VerificationStats;
  offers: OfferDocument[];
  reports: FraudReport[];
  onSelectOffer: (offer: OfferDocument) => void;
  onNavigate: (tab: string) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  offers,
  onSelectOffer,
  onNavigate
}) => {
  const recentOffers = offers.slice(0, 3);

  return (
    <div className="space-y-10 animate-in fade-in duration-300">

      {/* Hero */}
      <section className="relative overflow-hidden rounded-2xl border border-blue-500/15 bg-gradient-to-br from-[#101d35] via-[#0c1527] to-[#080e1b] px-6 py-10 sm:px-10 sm:py-14">
        <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-blue-500/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-28 left-1/3 h-64 w-64 rounded-full bg-blue-600/[0.08] blur-3xl" />

        <div className="relative z-10 max-w-3xl">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-blue-400/20 bg-blue-500/10 px-3 py-1.5 text-xs font-medium text-blue-300">
            <ShieldCheck className="h-3.5 w-3.5" />
            Recruitment offer verification
          </div>

          <h1 className="max-w-2xl text-3xl font-bold leading-tight tracking-tight text-white sm:text-5xl">
            Every offer deserves a closer look.
          </h1>

          <p className="mt-5 max-w-xl text-sm leading-7 text-slate-300 sm:text-base">
            Check suspicious job offers, inspect document integrity, and
            identify potential recruitment fraud before sharing personal
            information or paying fees.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <button
              onClick={() => onNavigate('verify')}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-[0_0_25px_rgba(59,130,246,0.2)] transition hover:bg-blue-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-300"
            >
              <FileSearch className="h-4 w-4" />
              Verify an Offer
              <ArrowUpRight className="h-4 w-4" />
            </button>

            <button
              onClick={() => onNavigate('history')}
              className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.04] px-5 py-3 text-sm font-medium text-slate-200 transition hover:border-blue-400/30 hover:bg-white/[0.07] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
            >
              Explore Test Cases
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>

      {/* Sample test case */}
      <section>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-blue-400">
              See how it works
            </p>
            <h2 className="mt-1 text-xl font-semibold text-white">
              Sample test case
            </h2>
          </div>

          <span className="rounded-full border border-blue-400/20 bg-blue-500/10 px-3 py-1 text-[11px] font-medium text-blue-300">
            Illustrative example
          </span>
        </div>

        <div className="overflow-hidden rounded-xl border border-slate-800 bg-[#0c1423]">
          <div className="flex flex-col gap-5 p-5 sm:flex-row sm:items-start sm:justify-between sm:p-6">
            <div className="flex min-w-0 gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-slate-700 bg-slate-800/80">
                <FileSearch className="h-5 w-5 text-blue-400" />
              </div>

              <div className="min-w-0">
                <h3 className="font-semibold text-white">
                  Suspicious job offer with an advance payment request
                </h3>
                <p className="mt-1 text-sm text-slate-400">
                  Example Software Company · Junior Software Engineer
                </p>
                <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-300">
                  A candidate receives an offer that asks for an upfront
                  equipment deposit before joining. The payment request is
                  a warning sign that should be independently verified.
                </p>
              </div>
            </div>

            <div className="shrink-0 sm:text-right">
              <span className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/20 bg-rose-500/10 px-3 py-2 text-xs font-semibold text-rose-300">
                <ShieldAlert className="h-3.5 w-3.5" />
                Potential warning signs
              </span>
              <p className="mt-2 text-[11px] text-slate-500">
                Example scenario, not a live verification
              </p>
            </div>
          </div>

          <div className="grid gap-3 border-t border-slate-800 bg-slate-950/30 p-5 sm:grid-cols-2 sm:p-6">
            <div className="flex items-start gap-3">
              <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
              <div>
                <p className="text-sm font-medium text-slate-200">
                  Advance payment requested
                </p>
                <p className="mt-1 text-xs leading-5 text-slate-400">
                  Requests for deposits or equipment fees deserve careful
                  scrutiny.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-blue-400" />
              <div>
                <p className="text-sm font-medium text-slate-200">
                  What to do next
                </p>
                <p className="mt-1 text-xs leading-5 text-slate-400">
                  Confirm the role and payment request through the company's
                  independently verified official contact details.
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 px-5 py-4 sm:px-6">
            <p className="text-xs text-slate-500">
              This example illustrates a common recruitment scam pattern.
            </p>
            <button
              onClick={() => onNavigate('verify')}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-400 transition hover:text-blue-300"
            >
              Try offer verification
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </section>

      {/* Recent actual records */}
      <section className="overflow-hidden rounded-xl border border-slate-800 bg-[#0c1423]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 px-5 py-4 sm:px-6">
          <div>
            <h2 className="text-base font-semibold text-white">
              Recent verification records
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              Offers recorded in this application
            </p>
          </div>

          <button
            onClick={() => onNavigate('history')}
            className="inline-flex items-center gap-1 text-xs font-medium text-blue-400 transition hover:text-blue-300"
          >
            View all
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>

        {recentOffers.length === 0 ? (
          <div className="flex flex-col items-center px-5 py-10 text-center">
            <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl border border-slate-700 bg-slate-800">
              <FileSearch className="h-5 w-5 text-slate-400" />
            </div>

            <h3 className="text-sm font-medium text-slate-200">
              No verification records yet
            </h3>
            <p className="mt-1 max-w-sm text-xs leading-5 text-slate-400">
              Your completed offer checks will appear here.
            </p>

            <button
              onClick={() => onNavigate('verify')}
              className="mt-4 rounded-lg bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-blue-500"
            >
              Verify your first offer
            </button>
          </div>
        ) : (
          <div className="divide-y divide-slate-800/80">
            {recentOffers.map(offer => (
              <div
                key={offer.id}
                className="flex flex-col gap-3 px-5 py-4 transition hover:bg-white/[0.02] sm:flex-row sm:items-center sm:justify-between sm:px-6"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-slate-200">
                    {offer.companyName}
                  </p>
                  <p className="mt-1 truncate text-xs text-slate-400">
                    {offer.position}
                  </p>
                  <p className="mt-1 text-[10px] font-mono text-slate-500">
                    SHA-256: {formatHash(offer.sha256Hash, 5, 5)}
                  </p>
                </div>

                <div className="flex shrink-0 items-center justify-between gap-4 sm:justify-end">
                  <div>
                    {offer.status === 'Verified' && (
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-400">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Verified
                      </span>
                    )}

                    {offer.status === 'Flagged' && (
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-rose-400">
                        <XCircle className="h-3.5 w-3.5" />
                        Flagged
                      </span>
                    )}

                    {offer.status === 'Pending' && (
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-400">
                        <Clock className="h-3.5 w-3.5" />
                        Pending
                      </span>
                    )}

                    <p className="mt-1 text-[10px] text-slate-500">
                      {formatDate(offer.issueDate)}
                    </p>
                  </div>

                  <button
                    onClick={() => onSelectOffer(offer)}
                    className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-xs font-medium text-slate-200 transition hover:border-blue-400/40 hover:text-white"
                  >
                    View audit
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Safety note */}
      <section className="flex items-start gap-3 rounded-xl border border-blue-500/15 bg-blue-500/[0.04] px-4 py-4">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-blue-400" />
        <div>
          <h2 className="text-sm font-semibold text-slate-200">
            Stay cautious with recruitment payments
          </h2>
          <p className="mt-1 text-xs leading-6 text-slate-400">
            Be careful with requests for security deposits, background-check
            fees, or equipment payments. Always confirm unusual requests
            directly with the employer through independently verified
            contact details.
          </p>
        </div>
      </section>
    </div>
  );
};
