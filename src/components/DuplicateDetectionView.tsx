
import React, { useState, useEffect, useCallback } from 'react';
import {
  CopyCheck,
  Fingerprint,
  AlertOctagon,
  CheckCircle2,
  FileText,
  ArrowRightLeft
} from 'lucide-react';
import { OfferDocument } from '../types';
import { computeSHA256 } from '../utils/crypto';

interface DuplicateDetectionViewProps {
  offers: OfferDocument[];
  onSelectOffer: (offer: OfferDocument) => void;
}

export const DuplicateDetectionView: React.FC<DuplicateDetectionViewProps> = ({
  offers,
  onSelectOffer
}) => {
  const initialText = `TATA CONSULTANCY SERVICES - PROVISIONAL APPOINTMENT
Ref: TCS/EAS/2024/7718
Candidate: Rohan Verma
Role: Systems Analyst
Compensation: INR 11,50,000 CTC

NOTE: Background verification gate requires verification voucher processing fee of INR 7,500 payable to onboarding agent. Non-refundable upon document issuance.`;

  const [textA, setTextA] = useState(initialText);
  const [textB, setTextB] = useState(initialText);

  const [hashA, setHashA] = useState('');
  const [hashB, setHashB] = useState('');
  const [isComparing, setIsComparing] = useState(false);
  const [comparisonError, setComparisonError] = useState('');

  const handleCompare = useCallback(async () => {
    if (isComparing) return;

    setIsComparing(true);
    setComparisonError('');
    setHashA('');
    setHashB('');

    try {
      const [computedHashA, computedHashB] = await Promise.all([
        computeSHA256(textA),
        computeSHA256(textB)
      ]);

      setHashA(computedHashA);
      setHashB(computedHashB);
    } catch (error) {
      console.error('Hash computation failed:', error);
      setComparisonError('Unable to compute hashes. Please try again.');
    } finally {
      setIsComparing(false);
    }
  }, [textA, textB, isComparing]);

  useEffect(() => {
    void handleCompare();
  }, []);

  const duplicateOffers = offers.filter(offer => {
    const hasMatchingHash =
      Boolean(offer.sha256Hash) &&
      offers.filter(
        item => item.sha256Hash === offer.sha256Hash
      ).length > 1;

    return offer.isDuplicate || hasMatchingHash;
  });

  const isExactMatch =
    Boolean(hashA && hashB && hashA === hashB);

  const hasComparison =
    Boolean(hashA && hashB && !comparisonError);

  return (
    <div className="space-y-6 animate-in fade-in duration-300">

      {/* Overview Banner */}
      <div className="glass-card p-6 rounded-2xl relative overflow-hidden">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="p-3 rounded-xl bg-blue-600/20 text-blue-400 border border-blue-500/30 shrink-0">
              <CopyCheck className="w-6 h-6" />
            </div>

            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-base font-bold text-white">
                  SHA-256 Duplicate Detection
                </h2>

                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-blue-950/80 text-blue-300 border border-blue-800/60">
                  Fingerprint Analysis
                </span>
              </div>

              <p className="text-xs text-slate-300 mt-1 max-w-2xl leading-relaxed">
                OfferTrust compares SHA-256 fingerprints to identify
                identical file or text content. A matching fingerprint
                indicates identical input, not necessarily fraud.
                Modified documents may have different fingerprints.
              </p>
            </div>
          </div>

          <div className="text-right shrink-0">
            <div className="text-2xl font-black font-mono text-blue-300">
              {duplicateOffers.length} Matches
            </div>
            <div className="text-[11px] text-slate-400">
              Duplicate records in current database
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Hash Comparator */}
      <div className="glass-card p-6 rounded-2xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-3">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Fingerprint className="w-4 h-4 text-blue-400" />
              <span>SHA-256 Hash Comparator</span>
            </h3>

            <p className="text-xs text-slate-400 mt-0.5">
              Edit either document and click Re-compute Hashes to compare
              their fingerprints.
            </p>
          </div>

          <button
            type="button"
            onClick={() => void handleCompare()}
            disabled={isComparing}
            className="px-3.5 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg transition-colors shadow-glow-blue flex items-center gap-1.5 self-start sm:self-auto"
          >
            <ArrowRightLeft className="w-3.5 h-3.5" />
            <span>
              {isComparing ? 'Computing...' : 'Re-compute Hashes'}
            </span>
          </button>
        </div>

        {/* Dual Input Panels */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

          {/* Document A */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-slate-300 flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-blue-400" />
                Document A
              </span>

              <span className="text-[10px] font-mono text-slate-500">
                Length: {textA.length} chars
              </span>
            </div>

            <textarea
              rows={6}
              value={textA}
              disabled={isComparing}
              onChange={e => {
                setTextA(e.target.value);
                setHashA('');
                setComparisonError('');
              }}
              className="w-full p-3 text-xs rounded-xl bg-slate-950 border border-slate-800 font-mono text-slate-300 focus:outline-none focus:border-blue-500 disabled:opacity-60"
            />

            <div className="p-2.5 rounded-lg bg-slate-950/80 border border-slate-800 space-y-1">
              <div className="text-[10px] uppercase font-bold text-slate-500 font-mono">
                SHA-256 (Document A)
              </div>

              <div className="font-mono text-xs text-blue-400 break-all select-all">
                {hashA || (isComparing ? 'Computing...' : 'Not computed — click Re-compute Hashes')}
              </div>
            </div>
          </div>

          {/* Document B */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-slate-300 flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-blue-400" />
                Document B
              </span>

              <span className="text-[10px] font-mono text-slate-500">
                Length: {textB.length} chars
              </span>
            </div>

            <textarea
              rows={6}
              value={textB}
              disabled={isComparing}
              onChange={e => {
                setTextB(e.target.value);
                setHashB('');
                setComparisonError('');
              }}
              className="w-full p-3 text-xs rounded-xl bg-slate-950 border border-slate-800 font-mono text-slate-300 focus:outline-none focus:border-blue-500 disabled:opacity-60"
            />

            <div className="p-2.5 rounded-lg bg-slate-950/80 border border-slate-800 space-y-1">
              <div className="text-[10px] uppercase font-bold text-slate-500 font-mono">
                SHA-256 (Document B)
              </div>

              <div className="font-mono text-xs text-blue-400 break-all select-all">
                {hashB || (isComparing ? 'Computing...' : 'Not computed — click Re-compute Hashes')}
              </div>
            </div>
          </div>
        </div>

        {/* Comparison Error */}
        {comparisonError && (
          <div className="p-3 rounded-lg bg-rose-950/30 border border-rose-800/50 text-xs text-rose-300">
            {comparisonError}
          </div>
        )}

        {/* Comparison Verdict */}
        <div
          className={`p-4 rounded-xl border flex items-center justify-between gap-3 transition-all ${!hasComparison
              ? 'bg-slate-900/50 border-slate-700'
              : isExactMatch
                ? 'bg-rose-950/40 border-rose-500/60'
                : 'bg-emerald-950/30 border-emerald-500/40'
            }`}
        >
          <div className="flex items-center gap-3 min-w-0">
            {!hasComparison ? (
              <Fingerprint className="w-5 h-5 text-slate-400 shrink-0" />
            ) : isExactMatch ? (
              <AlertOctagon className="w-5 h-5 text-rose-400 shrink-0" />
            ) : (
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
            )}

            <div>
              <div className="text-xs font-bold text-white">
                {!hasComparison
                  ? 'WAITING FOR HASH COMPARISON'
                  : isExactMatch
                    ? 'IDENTICAL FINGERPRINT FOUND'
                    : 'DIFFERENT FINGERPRINTS'}
              </div>

              <p className="text-[11px] text-slate-400 mt-0.5">
                {!hasComparison
                  ? 'Edit the documents if needed, then click Re-compute Hashes.'
                  : isExactMatch
                    ? 'Both inputs produce the same SHA-256 hash. Their supplied content is identical.'
                    : 'The SHA-256 hashes differ. The supplied content is not identical.'}
              </p>
            </div>
          </div>

          {hasComparison && (
            <div className="shrink-0 text-right">
              <span
                className={`px-2.5 py-1 rounded text-xs font-mono font-bold ${isExactMatch
                    ? 'bg-rose-900 text-rose-300 border border-rose-700'
                    : 'bg-emerald-900 text-emerald-300 border border-emerald-700'
                  }`}
              >
                {isExactMatch ? 'EXACT MATCH' : 'NO EXACT MATCH'}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Duplicate Records */}
      <div className="glass-card rounded-2xl overflow-hidden border border-slate-800">
        <div className="p-5 border-b border-slate-800 bg-navy-900/40">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="text-sm font-bold text-white">
              Duplicate Records in OfferTrust
            </h3>

            <span className="px-2 py-0.5 text-[10px] font-mono font-bold rounded bg-blue-950 text-blue-300 border border-blue-800/60">
              Record Comparison
            </span>
          </div>

          <p className="text-xs text-slate-400 mt-0.5">
            Records marked as duplicates or sharing an identical stored fingerprint.
          </p>
        </div>

        <div className="divide-y divide-slate-800/60">
          {duplicateOffers.length === 0 ? (
            <div className="p-8 text-center">
              <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto mb-2" />
              <p className="text-sm font-semibold text-white">
                No duplicate records found
              </p>
              <p className="text-xs text-slate-400 mt-1">
                No records are currently marked as duplicates or share an identical stored fingerprint.
              </p>
            </div>
          ) : (
            duplicateOffers.map(offer => (
              <div
                key={offer.id}
                className="p-4 hover:bg-slate-800/30 transition-colors flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-bold text-white">
                      {offer.companyName}
                    </span>

                    <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-rose-950/60 text-rose-400 border border-rose-800/50">
                      DUPLICATE RECORD
                    </span>

                    <span className="text-xs text-slate-400">
                      • Ref: {offer.offerId}
                    </span>
                  </div>

                  <div className="text-xs text-slate-300">
                    Candidate:{' '}
                    <strong className="text-white">
                      {offer.candidateName}
                    </strong>{' '}
                    ({offer.candidateEmail})
                  </div>

                  <div className="text-[11px] text-slate-400 font-mono">
                    Matching record candidate:{' '}
                    {offer.duplicateCandidateName || 'Not specified'}
                  </div>

                  <div className="text-[11px] font-mono text-blue-400 break-all">
                    SHA-256: {offer.sha256Hash || 'Fingerprint unavailable'}
                  </div>
                </div>

                <div className="flex items-center gap-2.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => onSelectOffer(offer)}
                    className="px-3 py-1.5 text-xs font-semibold text-blue-400 bg-blue-950/40 border border-blue-800/50 rounded-lg hover:bg-blue-900/60 transition-colors"
                  >
                    Inspect Analysis
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
