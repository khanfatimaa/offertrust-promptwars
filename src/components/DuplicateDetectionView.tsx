import React, { useState } from 'react';
import { 
  CopyCheck, 
  Fingerprint, 
  AlertOctagon, 
  ShieldAlert, 
  CheckCircle2, 
  FileText, 
  ArrowRightLeft, 
  Search, 
  Layers, 
  Info,
  Clock,
  Sparkles,
  ExternalLink
} from 'lucide-react';
import { OfferDocument } from '../types';
import { computeSHA256, formatHash, formatDate } from '../utils/crypto';

interface DuplicateDetectionViewProps {
  offers: OfferDocument[];
  onSelectOffer: (offer: OfferDocument) => void;
}

export const DuplicateDetectionView: React.FC<DuplicateDetectionViewProps> = ({
  offers,
  onSelectOffer
}) => {
  // Live Hash Comparator states
  const [textA, setTextA] = useState(`TATA CONSULTANCY SERVICES - PROVISIONAL APPOINTMENT
Ref: TCS/EAS/2024/7718
Candidate: Rohan Verma
Role: Systems Analyst
Compensation: INR 11,50,000 CTC

NOTE: Background verification gate requires verification voucher processing fee of INR 7,500 payable to onboarding agent. Non-refundable upon document issuance.`);
  
  const [textB, setTextB] = useState(`TATA CONSULTANCY SERVICES - PROVISIONAL APPOINTMENT
Ref: TCS/EAS/2024/7718
Candidate: Rohan Verma
Role: Systems Analyst
Compensation: INR 11,50,000 CTC

NOTE: Background verification gate requires verification voucher processing fee of INR 7,500 payable to onboarding agent. Non-refundable upon document issuance.`);

  const [hashA, setHashA] = useState('');
  const [hashB, setHashB] = useState('');
  const [isComparing, setIsComparing] = useState(false);

  // Compute hashes for comparator
  const handleCompare = async () => {
    setIsComparing(true);
    const hA = await computeSHA256(textA);
    const hB = await computeSHA256(textB);
    setHashA(hA);
    setHashB(hB);
    setIsComparing(false);
  };

  // Run initial compare
  React.useEffect(() => {
    handleCompare();
  }, []);

  const duplicateOffers = offers.filter(o => o.isDuplicate || offers.filter(x => x.sha256Hash === o.sha256Hash).length > 1);

  const isExactMatch = hashA && hashB && hashA === hashB;

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Overview Banner */}
      <div className="glass-card p-6 rounded-2xl relative overflow-hidden">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="p-3 rounded-xl bg-cyan-600/20 text-cyan-400 border border-cyan-500/30 shrink-0">
              <CopyCheck className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-white">SHA-256 Duplicate Collision Engine</h2>
                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-cyan-950/80 text-cyan-300 border border-cyan-800/60">
                  Cryptographic Audit
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-1 max-w-2xl leading-relaxed">
                Recruitment scams frequently reuse a single fake offer template across hundreds of unsuspecting candidates. OfferTrust computes 256-bit SHA-256 document digests to detect unauthorized template recycling and document duplication.
              </p>
            </div>
          </div>
          <div className="text-right shrink-0">
            <div className="text-2xl font-black font-mono text-cyan-300">
              {duplicateOffers.length} Collisions
            </div>
            <div className="text-[11px] text-slate-400">Flagged in current database</div>
          </div>
        </div>
      </div>

      {/* Interactive Cryptographic Collision Comparator */}
      <div className="glass-card p-6 rounded-2xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-3">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Fingerprint className="w-4 h-4 text-cyan-400" />
              <span>Interactive SHA-256 Dual-Hash Comparator</span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Modify text in Document B by even 1 character (or add a comma) to observe cryptographic avalanche effect.
            </p>
          </div>
          <button
            onClick={handleCompare}
            className="px-3.5 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-lg transition-colors shadow-glow-blue flex items-center gap-1.5 self-start sm:self-auto"
          >
            <ArrowRightLeft className="w-3.5 h-3.5" />
            <span>Re-compute Hashes</span>
          </button>
        </div>

        {/* Dual Input Panels */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Doc A */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-slate-300 flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-cyan-400" />
                Document A (Reference Offer)
              </span>
              <span className="text-[10px] font-mono text-slate-500">Length: {textA.length} chars</span>
            </div>
            <textarea
              rows={6}
              value={textA}
              onChange={(e) => {
                setTextA(e.target.value);
                computeSHA256(e.target.value).then(setHashA);
              }}
              className="w-full p-3 text-xs rounded-xl bg-slate-950 border border-slate-800 font-mono text-slate-300 focus:outline-none focus:border-cyan-500"
            />
            <div className="p-2.5 rounded-lg bg-slate-950/80 border border-slate-800 space-y-1">
              <div className="text-[10px] uppercase font-bold text-slate-500 font-mono">SHA-256 (Doc A)</div>
              <div className="font-mono text-xs text-cyan-400 break-all select-all">
                {hashA || 'Computing...'}
              </div>
            </div>
          </div>

          {/* Doc B */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-slate-300 flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-blue-400" />
                Document B (Target Candidate Offer)
              </span>
              <span className="text-[10px] font-mono text-slate-500">Length: {textB.length} chars</span>
            </div>
            <textarea
              rows={6}
              value={textB}
              onChange={(e) => {
                setTextB(e.target.value);
                computeSHA256(e.target.value).then(setHashB);
              }}
              className="w-full p-3 text-xs rounded-xl bg-slate-950 border border-slate-800 font-mono text-slate-300 focus:outline-none focus:border-cyan-500"
            />
            <div className="p-2.5 rounded-lg bg-slate-950/80 border border-slate-800 space-y-1">
              <div className="text-[10px] uppercase font-bold text-slate-500 font-mono">SHA-256 (Doc B)</div>
              <div className="font-mono text-xs text-blue-400 break-all select-all">
                {hashB || 'Computing...'}
              </div>
            </div>
          </div>
        </div>

        {/* Comparison Verdict Bar */}
        <div className={`p-4 rounded-xl border flex items-center justify-between transition-all ${
          isExactMatch
            ? 'bg-rose-950/40 border-rose-500/60 shadow-glow-rose'
            : 'bg-emerald-950/30 border-emerald-500/40'
        }`}>
          <div className="flex items-center gap-3">
            {isExactMatch ? (
              <AlertOctagon className="w-5 h-5 text-rose-400 shrink-0" />
            ) : (
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
            )}
            <div>
              <div className="text-xs font-bold text-white">
                {isExactMatch 
                  ? 'COLLISION CONFIRMED: Identical SHA-256 Cryptographic Hashes' 
                  : 'DISTINCT HASHES: Documents have different binary digests'}
              </div>
              <p className="text-[11px] text-slate-400 mt-0.5">
                {isExactMatch
                  ? 'Both documents are byte-for-byte duplicates. In recruitment auditing, identical offers across multiple candidates are strong indicators of fraudulent job mills.'
                  : 'Document fingerprints differ. The cryptographic avalanche effect guarantees completely different hashes even upon a single character change.'}
              </p>
            </div>
          </div>
          <div className="shrink-0 text-right">
            <span className={`px-2.5 py-1 rounded text-xs font-mono font-bold ${
              isExactMatch 
                ? 'bg-rose-900 text-rose-300 border border-rose-700' 
                : 'bg-emerald-900 text-emerald-300 border border-emerald-700'
            }`}>
              {isExactMatch ? 'DUPLICATE MATCH' : 'UNIQUE'}
            </span>
          </div>
        </div>
      </div>

      {/* Flagged Duplicate Records in OfferTrust Database */}
      <div className="glass-card rounded-2xl overflow-hidden border border-slate-800">
        <div className="p-5 border-b border-slate-800 bg-navy-900/40">
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-bold text-white">Duplicate Document Collisions Detected in OfferTrust Ledger</h3>
            <span className="px-2 py-0.5 text-[10px] font-mono font-bold rounded bg-rose-950 text-rose-400 border border-rose-800/60">
              High Risk Pattern
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Known cases where fraudsters re-issued the same offer letter template to multiple candidates
          </p>
        </div>

        <div className="divide-y divide-slate-800/60">
          {duplicateOffers.map((offer) => (
            <div 
              key={offer.id} 
              className="p-4 hover:bg-slate-800/30 transition-colors flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-white">{offer.companyName}</span>
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-rose-950/60 text-rose-400 border border-rose-800/50">
                    COLLISION DETECTED
                  </span>
                  <span className="text-xs text-slate-400">• Ref: {offer.offerId}</span>
                </div>
                <div className="text-xs text-slate-300">
                  Target Candidate: <strong className="text-white">{offer.candidateName}</strong> ({offer.candidateEmail})
                </div>
                <div className="text-[11px] text-rose-300/90 flex items-center gap-1.5 font-mono">
                  <AlertOctagon className="w-3 h-3 text-rose-400 shrink-0" />
                  <span>Duplicate collision with prior record: {offer.duplicateCandidateName || 'Prior scanned candidate'}</span>
                </div>
                <div className="text-[11px] font-mono text-cyan-400">
                  Digest: {offer.sha256Hash}
                </div>
              </div>

              <div className="flex items-center gap-2.5 shrink-0">
                <button
                  onClick={() => onSelectOffer(offer)}
                  className="px-3 py-1.5 text-xs font-semibold text-blue-400 bg-blue-950/40 border border-blue-800/50 rounded-lg hover:bg-blue-900/60 transition-colors"
                >
                  Inspect Forensics
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
