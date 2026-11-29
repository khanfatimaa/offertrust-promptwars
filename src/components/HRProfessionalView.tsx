import React, { useState } from 'react';
import { 
  Briefcase, 
  PlusCircle, 
  CheckCircle2, 
  FileText, 
  Clock, 
  Building2, 
  Mail, 
  Calendar, 
  DollarSign, 
  User, 
  Fingerprint, 
  ShieldCheck,
  AlertCircle
} from 'lucide-react';
import { CompanyProfile, CompanyRegisteredOffer } from '../types';
import { formatCurrency, formatDate, computeSHA256 } from '../utils/crypto';

interface HRProfessionalViewProps {
  currentCompany: CompanyProfile;
  companies: CompanyProfile[];
  onSelectCompany: (companyId: string) => void;
  registeredOffers: CompanyRegisteredOffer[];
  onRegisterOffer: (newOffer: CompanyRegisteredOffer) => void;
}

export const HRProfessionalView: React.FC<HRProfessionalViewProps> = ({
  currentCompany,
  companies,
  onSelectCompany,
  registeredOffers,
  onRegisterOffer
}) => {
  // Form states
  const [offerReference, setOfferReference] = useState('');
  const [candidateIdentifier, setCandidateIdentifier] = useState('');
  const [role, setRole] = useState('');
  const [salaryAmount, setSalaryAmount] = useState<number>(180000);
  const [currency, setCurrency] = useState('USD');
  const [issueDate, setIssueDate] = useState(new Date().toISOString().split('T')[0]);
  const [expiryDate, setExpiryDate] = useState('2025-02-28');
  const [hrRepName, setHrRepName] = useState(
    currentCompany.authorizedHRs[0]?.name || 'Sarah Jenkins'
  );
  const [hrRepEmail, setHrRepEmail] = useState(
    currentCompany.authorizedHRs[0]?.email || `hr@${currentCompany.officialDomain}`
  );

  const [justRegistered, setJustRegistered] = useState<CompanyRegisteredOffer | null>(null);

  // Filter offers for this company
  const companyOffers = registeredOffers.filter(
    o => o.companyId === currentCompany.id || o.companyName.toLowerCase() === currentCompany.name.toLowerCase()
  );

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!offerReference.trim() || !candidateIdentifier.trim() || !role.trim()) {
      alert('Please fill out all required fields.');
      return;
    }

    // Compute cryptographic fingerprint of the registration payload
    const payload = `${currentCompany.name}-${offerReference}-${candidateIdentifier}-${role}-${salaryAmount}-${currency}-${issueDate}`;
    const sha256 = await computeSHA256(payload);

    const newOffer: CompanyRegisteredOffer = {
      id: `reg-${Date.now()}`,
      companyId: currentCompany.id,
      companyName: currentCompany.name,
      offerReference: offerReference.trim().toUpperCase(),
      candidateIdentifier: candidateIdentifier.trim(),
      role: role.trim(),
      salaryAmount,
      currency,
      issueDate,
      expiryDate,
      registeredByHRName: hrRepName,
      registeredByHREmail: hrRepEmail,
      registeredAt: new Date().toISOString(),
      candidateMatchStatus: 'Unclaimed',
      sha256Fingerprint: sha256
    };

    onRegisterOffer(newOffer);
    setJustRegistered(newOffer);

    // Reset fields
    setOfferReference('');
    setCandidateIdentifier('');
    setRole('');
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Top Banner */}
      <div className="glass-card p-6 rounded-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="p-3 rounded-xl bg-blue-600/20 text-cyan-400 border border-blue-500/30 shrink-0">
            <Briefcase className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-white">HR Professional Offer Registration Desk</h2>
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-blue-950/80 text-blue-300 border border-blue-800/60">
                Authorized Talent Desk
              </span>
            </div>
            <p className="text-xs text-slate-300 mt-1 max-w-2xl leading-relaxed">
              Register legitimate employment offers issued by <strong className="text-white">{currentCompany.name}</strong>. Candidates will verify their received offer letters directly against these authorized corporate records.
            </p>
          </div>
        </div>

        {/* Company Context Selector for Demo */}
        <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs space-y-1 shrink-0">
          <span className="text-[10px] uppercase font-bold text-slate-400 block">Active Company Scope:</span>
          <select
            value={currentCompany.id}
            onChange={(e) => onSelectCompany(e.target.value)}
            className="px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 font-semibold focus:outline-none focus:border-blue-500 text-xs"
          >
            {companies.map(c => (
              <option key={c.id} value={c.id}>{c.name} ({c.verificationStatus})</option>
            ))}
          </select>
        </div>
      </div>

      {/* Grid: Registration Form + Recent Registered Offers */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Register Offer Form */}
        <div className="lg:col-span-5 space-y-4">
          <div className="glass-card p-5 rounded-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <PlusCircle className="w-4 h-4 text-cyan-400" />
                <span>Register Company-Issued Offer</span>
              </h3>
              <span className="text-[10px] font-mono text-emerald-400 bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-800/50">
                HR Authorized
              </span>
            </div>

            <form onSubmit={handleRegister} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-medium text-slate-400 mb-1">
                  Offer Reference Code * <span className="text-[10px] text-slate-500">(Candidates use this to verify)</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. GOOG-SWE2-2024-9102"
                  value={offerReference}
                  onChange={(e) => setOfferReference(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 focus:outline-none focus:border-blue-500 font-mono"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-400 mb-1">
                  Candidate Identifier * <span className="text-[10px] text-slate-500">(Email address or Full Name)</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. alex.mercer.dev@gmail.com"
                  value={candidateIdentifier}
                  onChange={(e) => setCandidateIdentifier(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-400 mb-1">Position / Job Role *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Senior Software Engineer (L5)"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-400 mb-1">Annual Compensation / CTC *</label>
                <div className="flex gap-2">
                  <select
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value)}
                    className="px-2 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 font-mono text-xs"
                  >
                    <option value="USD">USD ($)</option>
                    <option value="INR">INR (₹)</option>
                    <option value="EUR">EUR (€)</option>
                    <option value="GBP">GBP (£)</option>
                  </select>
                  <input
                    type="number"
                    required
                    value={salaryAmount}
                    onChange={(e) => setSalaryAmount(Number(e.target.value))}
                    className="flex-1 px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 focus:outline-none focus:border-blue-500 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-slate-400 mb-1">Issue Date</label>
                  <input
                    type="date"
                    value={issueDate}
                    onChange={(e) => setIssueDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 font-mono"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-400 mb-1">Offer Expiration Date</label>
                  <input
                    type="date"
                    value={expiryDate}
                    onChange={(e) => setExpiryDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 font-mono"
                  />
                </div>
              </div>

              <div className="p-3 rounded-lg bg-slate-950/80 border border-slate-800 space-y-1">
                <span className="text-[11px] text-slate-400 block">Logged Signing HR Representative:</span>
                <span className="text-xs font-semibold text-slate-200">{hrRepName} ({hrRepEmail})</span>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 transition-all shadow-glow-blue flex items-center justify-center gap-1.5"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>Register Offer in Corporate Ledger</span>
              </button>
            </form>
          </div>

          {justRegistered && (
            <div className="p-4 rounded-xl bg-emerald-950/40 border border-emerald-500/50 text-xs text-emerald-300 space-y-1.5 animate-in fade-in shadow-glow-emerald">
              <div className="flex items-center gap-2 font-bold text-white">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>Offer Successfully Registered!</span>
              </div>
              <p className="text-[11px] text-emerald-200/90 leading-relaxed">
                Offer Ref <strong className="font-mono text-white">{justRegistered.offerReference}</strong> is now registered. When candidate <span className="font-semibold text-white">{justRegistered.candidateIdentifier}</span> enters this reference in the verification portal, the system will confirm the authentic record.
              </p>
            </div>
          )}
        </div>

        {/* Right Column: List of Previously Registered Offers */}
        <div className="lg:col-span-7 space-y-4">
          <div className="glass-card p-5 rounded-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
                  <FileText className="w-4 h-4 text-cyan-400" />
                  <span>Previously Registered Offers ({companyOffers.length})</span>
                </h3>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Offers registered by talent acquisition for {currentCompany.name}
                </p>
              </div>
            </div>

            <div className="space-y-3">
              {companyOffers.length === 0 ? (
                <div className="py-8 text-center text-xs text-slate-400">
                  No offers registered for this company yet. Complete the registration form on the left.
                </div>
              ) : (
                companyOffers.map((offer) => (
                  <div
                    key={offer.id}
                    className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 hover:border-slate-700 transition-all space-y-2.5"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 border-b border-slate-800/60 pb-2">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-black text-cyan-400">{offer.offerReference}</span>
                        <span className="text-slate-600">•</span>
                        <span className="text-xs font-bold text-white">{offer.role}</span>
                      </div>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold self-start sm:self-auto ${
                        offer.candidateMatchStatus === 'Matched'
                          ? 'bg-emerald-950 text-emerald-400 border border-emerald-700/60'
                          : offer.candidateMatchStatus === 'Discrepancy Reported'
                          ? 'bg-rose-950 text-rose-400 border border-rose-700/60'
                          : 'bg-slate-800 text-slate-300 border border-slate-700'
                      }`}>
                        {offer.candidateMatchStatus.toUpperCase()}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                      <div>
                        <span className="text-[10px] text-slate-500 uppercase font-bold block">Candidate:</span>
                        <span className="text-slate-200 font-medium">{offer.candidateIdentifier}</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-500 uppercase font-bold block">Annual Salary:</span>
                        <span className="font-mono text-slate-200 font-bold">
                          {formatCurrency(offer.salaryAmount, offer.currency)}
                        </span>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-500 uppercase font-bold block">Issued:</span>
                        <span className="text-slate-400">{formatDate(offer.issueDate)}</span>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-slate-800/60 flex items-center justify-between text-[11px] text-slate-400">
                      <span>Registered by: {offer.registeredByHRName}</span>
                      {offer.sha256Fingerprint && (
                        <span className="font-mono text-[10px] text-cyan-400 flex items-center gap-1">
                          <Fingerprint className="w-3 h-3" />
                          {offer.sha256Fingerprint.slice(0, 12)}...
                        </span>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
