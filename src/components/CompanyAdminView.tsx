import React, { useState } from 'react';
import { 
  Building2, 
  ShieldCheck, 
  ShieldAlert, 
  Clock, 
  UserPlus, 
  Users, 
  FileCheck, 
  FileText, 
  Globe, 
  Mail, 
  MapPin, 
  CheckCircle2, 
  XCircle, 
  AlertTriangle,
  Upload,
  Calendar,
  DollarSign
} from 'lucide-react';
import { CompanyProfile, CompanyRegisteredOffer, AuthorizedHRRepresentative } from '../types';
import { formatCurrency, formatDate } from '../utils/crypto';

interface CompanyAdminViewProps {
  company: CompanyProfile;
  registeredOffers: CompanyRegisteredOffer[];
  onUpdateCompany: (updated: CompanyProfile) => void;
  onNavigateToHR: () => void;
}

export const CompanyAdminView: React.FC<CompanyAdminViewProps> = ({
  company,
  registeredOffers,
  onUpdateCompany,
  onNavigateToHR
}) => {
  // Verification submission state
  const [showVerificationModal, setShowVerificationModal] = useState(false);
  const [regNumber, setRegNumber] = useState(company.registrationNumber || '');
  const [officialDomain, setOfficialDomain] = useState(company.officialDomain || '');
  const [corporateEmail, setCorporateEmail] = useState(company.corporateEmail || '');
  const [headquarters, setHeadquarters] = useState(company.headquarters || '');
  const [proofDocName, setProofDocName] = useState(company.proofDocumentName || 'corporate_incorporation_filing.pdf');

  // HR management state
  const [showAddHRModal, setShowAddHRModal] = useState(false);
  const [newHRName, setNewHRName] = useState('');
  const [newHREmail, setNewHREmail] = useState('');
  const [newHRDept, setNewHRDept] = useState('Engineering Talent Acquisition');

  const companyOffers = registeredOffers.filter(o => o.companyId === company.id || o.companyName.toLowerCase() === company.name.toLowerCase());

  // Handle submit company for verification
  const handleSubmitVerification = (e: React.FormEvent) => {
    e.preventDefault();
    const updated: CompanyProfile = {
      ...company,
      registrationNumber: regNumber,
      officialDomain,
      corporateEmail,
      headquarters,
      verificationStatus: 'Pending Review',
      submittedAt: new Date().toISOString(),
      proofDocumentName: proofDocName,
      verificationNotes: 'Submitted for verification by Company Administrator. Awaiting review by Platform Administrator.'
    };
    onUpdateCompany(updated);
    setShowVerificationModal(false);
  };

  // Add HR representative
  const handleAddHR = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newHRName.trim() || !newHREmail.trim()) return;

    const newHR: AuthorizedHRRepresentative = {
      id: `hr-${Date.now()}`,
      name: newHRName,
      email: newHREmail,
      department: newHRDept,
      authorizedDate: new Date().toISOString().split('T')[0],
      status: 'Active',
      authorizedBy: `${company.name} Admin Portal`
    };

    const updated: CompanyProfile = {
      ...company,
      authorizedHRs: [...company.authorizedHRs, newHR]
    };

    onUpdateCompany(updated);
    setShowAddHRModal(false);
    setNewHRName('');
    setNewHREmail('');
  };

  // Toggle HR status (Revoke/Activate)
  const handleToggleHRStatus = (hrId: string) => {
    const updatedHRs = company.authorizedHRs.map(hr => {
      if (hr.id === hrId) {
        return {
          ...hr,
          status: (hr.status === 'Active' ? 'Revoked' : 'Active') as 'Active' | 'Revoked'
        };
      }
      return hr;
    });

    onUpdateCompany({
      ...company,
      authorizedHRs: updatedHRs
    });
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header Banner */}
      <div className="glass-card p-6 rounded-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="p-3 rounded-xl bg-indigo-600/20 text-indigo-400 border border-indigo-500/30 shrink-0">
            <Building2 className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-white">{company.name}</h2>
              <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold font-mono border ${
                company.verificationStatus === 'Verified'
                  ? 'bg-emerald-950/80 text-emerald-300 border-emerald-700/60'
                  : company.verificationStatus === 'Pending Review'
                  ? 'bg-amber-950/80 text-amber-300 border-amber-700/60'
                  : company.verificationStatus === 'Rejected'
                  ? 'bg-rose-950/80 text-rose-300 border-rose-700/60'
                  : 'bg-slate-800 text-slate-300 border-slate-700'
              }`}>
                {company.verificationStatus.toUpperCase()}
              </span>
            </div>
            <p className="text-xs text-slate-300 mt-1 max-w-2xl leading-relaxed">
              Company Administration Portal. Manage authorized talent representatives, submit business entity credentials for platform verification, and audit all recruitment offers issued under {company.name}.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          {company.verificationStatus !== 'Verified' && (
            <button
              onClick={() => setShowVerificationModal(true)}
              className="px-4 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-500 rounded-xl transition-all shadow-glow-blue flex items-center gap-1.5"
            >
              <FileCheck className="w-4 h-4" />
              <span>{company.verificationStatus === 'Pending Review' ? 'Update Verification' : 'Submit for Verification'}</span>
            </button>
          )}
          <button
            onClick={onNavigateToHR}
            className="px-3.5 py-2 text-xs font-semibold text-slate-300 bg-slate-800 hover:bg-slate-700 rounded-xl border border-slate-700 transition-colors"
          >
            Switch to HR View
          </button>
        </div>
      </div>

      {/* Verification Notice */}
      <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 text-xs text-slate-300 flex items-start gap-2.5">
        <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
        <div>
          <span className="font-bold text-amber-300">Notice on Company Verification Status:</span>{' '}
          {company.verificationStatus === 'Verified' ? (
            <span>
              This company has completed platform verification through verified DNS records and tax registration documents. Only authorized HR representatives may issue verifiable recruitment offers.
            </span>
          ) : company.verificationStatus === 'Pending Review' ? (
            <span>
              Company verification documents are currently <strong className="text-amber-300">Under Review</strong> by OfferTrust Platform Administrators. Offers issued will be labeled as provisional until platform approval.
            </span>
          ) : (
            <span>
              This organization is currently unverified. Submit company registration documents to enable verified candidate offer matching.
            </span>
          )}
        </div>
      </div>

      {/* Grid: Profile Details + Quick Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Company Profile Card */}
        <div className="glass-card p-5 rounded-2xl space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider">Corporate Profile</h3>
            <span className="font-mono text-[11px] text-slate-400">ID: {company.id}</span>
          </div>

          <div className="space-y-3 text-xs">
            <div>
              <span className="text-slate-400 block text-[11px]">Official Corporate Domain:</span>
              <span className="font-mono font-bold text-cyan-300 flex items-center gap-1.5 mt-0.5">
                <Globe className="w-3.5 h-3.5" />
                {company.officialDomain}
              </span>
            </div>

            <div>
              <span className="text-slate-400 block text-[11px]">Corporate Registration / Tax ID:</span>
              <span className="font-mono font-semibold text-slate-200 mt-0.5 block">
                {company.registrationNumber || 'Not provided'}
              </span>
            </div>

            <div>
              <span className="text-slate-400 block text-[11px]">Primary Talent Operations Email:</span>
              <span className="font-mono text-slate-200 flex items-center gap-1.5 mt-0.5">
                <Mail className="w-3.5 h-3.5 text-slate-400" />
                {company.corporateEmail}
              </span>
            </div>

            <div>
              <span className="text-slate-400 block text-[11px]">Global Headquarters:</span>
              <span className="text-slate-200 flex items-center gap-1.5 mt-0.5">
                <MapPin className="w-3.5 h-3.5 text-slate-400" />
                {company.headquarters || 'Mountain View, CA'}
              </span>
            </div>

            {company.proofDocumentName && (
              <div className="pt-2 border-t border-slate-800/80">
                <span className="text-slate-400 block text-[11px]">Filing Proof Document:</span>
                <span className="font-mono text-[11px] text-cyan-400 flex items-center gap-1.5 mt-0.5">
                  <FileText className="w-3.5 h-3.5" />
                  {company.proofDocumentName}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Authorized HR Representatives Management */}
        <div className="lg:col-span-2 glass-card p-5 rounded-2xl space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div>
              <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <Users className="w-4 h-4 text-cyan-400" />
                <span>Authorized HR Representatives ({company.authorizedHRs.length})</span>
              </h3>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Only active authorized HR contacts can register verifiable employment offers
              </p>
            </div>
            <button
              onClick={() => setShowAddHRModal(true)}
              className="px-3 py-1.5 text-xs font-bold text-white bg-blue-600 hover:bg-blue-500 rounded-lg transition-colors flex items-center gap-1.5 shadow-sm"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>Authorize HR</span>
            </button>
          </div>

          <div className="divide-y divide-slate-800/60">
            {company.authorizedHRs.length === 0 ? (
              <div className="py-6 text-center text-xs text-slate-400">
                No authorized HR representatives registered yet. Click "Authorize HR" to add talent acquisition partners.
              </div>
            ) : (
              company.authorizedHRs.map((hr) => (
                <div key={hr.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-white">{hr.name}</span>
                      <span className={`px-2 py-0.2 rounded text-[10px] font-mono font-bold ${
                        hr.status === 'Active'
                          ? 'bg-emerald-950 text-emerald-400 border border-emerald-700/60'
                          : 'bg-rose-950 text-rose-400 border border-rose-700/60'
                      }`}>
                        {hr.status.toUpperCase()}
                      </span>
                    </div>
                    <div className="text-[11px] font-mono text-cyan-300 mt-0.5">{hr.email}</div>
                    <div className="text-[10px] text-slate-400 mt-0.5">{hr.department} • Authorized: {hr.authorizedDate}</div>
                  </div>

                  <div className="flex items-center gap-2 self-start sm:self-auto">
                    <button
                      onClick={() => handleToggleHRStatus(hr.id)}
                      className={`px-2.5 py-1 text-[11px] font-semibold rounded-lg border transition-colors ${
                        hr.status === 'Active'
                          ? 'bg-rose-950/40 text-rose-300 border-rose-800 hover:bg-rose-900/60'
                          : 'bg-emerald-950/40 text-emerald-300 border-emerald-800 hover:bg-emerald-900/60'
                      }`}
                    >
                      {hr.status === 'Active' ? 'Revoke Access' : 'Re-Activate'}
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Offers Registered by Company */}
      <div className="glass-card rounded-2xl overflow-hidden border border-slate-800">
        <div className="p-5 border-b border-slate-800 bg-navy-900/40 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <FileCheck className="w-4 h-4 text-cyan-400" />
              <span>Offers Registered by {company.name} ({companyOffers.length})</span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Candidate verification matches are cross-referenced directly against these registered records
            </p>
          </div>
          <button
            onClick={onNavigateToHR}
            className="text-xs font-bold text-blue-400 hover:text-blue-300 flex items-center gap-1"
          >
            <span>+ Register New Offer in HR Portal</span>
            <span>&rarr;</span>
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-950/60 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                <th className="py-3 px-4">Offer Reference</th>
                <th className="py-3 px-4">Candidate Identifier</th>
                <th className="py-3 px-4">Role</th>
                <th className="py-3 px-4">Compensation</th>
                <th className="py-3 px-4">Registered By HR</th>
                <th className="py-3 px-4">Issue Date</th>
                <th className="py-3 px-4 text-right">Candidate Match Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {companyOffers.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-6 text-center text-slate-400">
                    No offers registered for this company yet. Authorized HR representatives can register offers in the HR Portal.
                  </td>
                </tr>
              ) : (
                companyOffers.map((o) => (
                  <tr key={o.id} className="hover:bg-slate-800/30 transition-colors">
                    <td className="py-3 px-4 font-mono font-bold text-cyan-400">{o.offerReference}</td>
                    <td className="py-3 px-4 text-slate-200 font-medium">{o.candidateIdentifier}</td>
                    <td className="py-3 px-4 text-slate-300">{o.role}</td>
                    <td className="py-3 px-4 font-mono font-semibold text-slate-200">
                      {formatCurrency(o.salaryAmount, o.currency)}
                    </td>
                    <td className="py-3 px-4 text-slate-400">
                      <div>{o.registeredByHRName}</div>
                      <div className="text-[10px] font-mono text-slate-500">{o.registeredByHREmail}</div>
                    </td>
                    <td className="py-3 px-4 text-slate-400">{formatDate(o.issueDate)}</td>
                    <td className="py-3 px-4 text-right">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                        o.candidateMatchStatus === 'Matched'
                          ? 'bg-emerald-950 text-emerald-400 border border-emerald-700/60'
                          : o.candidateMatchStatus === 'Discrepancy Reported'
                          ? 'bg-rose-950 text-rose-400 border border-rose-700/60'
                          : 'bg-slate-800 text-slate-300 border border-slate-700'
                      }`}>
                        {o.candidateMatchStatus.toUpperCase()}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Verification Submission Modal */}
      {showVerificationModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-950/80 backdrop-blur-md overflow-y-auto">
          <div className="relative w-full max-w-xl rounded-2xl bg-slate-900 border border-slate-700 shadow-2xl p-6 my-8 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <FileCheck className="w-5 h-5 text-cyan-400" />
                <h3 className="text-base font-bold text-white">Submit Company Verification Credentials</h3>
              </div>
              <button
                onClick={() => setShowVerificationModal(false)}
                className="text-slate-400 hover:text-white text-xs font-bold"
              >
                Cancel
              </button>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              To prevent fraudulent company impersonation, provide your company's official corporate registrar information. OfferTrust Platform Administrators verify these against national corporate databases.
            </p>

            <form onSubmit={handleSubmitVerification} className="space-y-3 text-xs">
              <div>
                <label className="block font-medium text-slate-400 mb-1">Company Legal Entity Name</label>
                <input
                  type="text"
                  disabled
                  value={company.name}
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-400 cursor-not-allowed"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-400 mb-1">Official Domain (e.g. google.com)</label>
                <input
                  type="text"
                  required
                  value={officialDomain}
                  onChange={(e) => setOfficialDomain(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 focus:outline-none focus:border-cyan-500 font-mono"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-400 mb-1">Corporate Registration / Tax / D&B Number</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. US-DE-C2881902 or CIN L22210MH1995"
                  value={regNumber}
                  onChange={(e) => setRegNumber(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 focus:outline-none focus:border-cyan-500 font-mono"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-400 mb-1">Corporate Contact Email</label>
                <input
                  type="email"
                  required
                  value={corporateEmail}
                  onChange={(e) => setCorporateEmail(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 focus:outline-none focus:border-cyan-500 font-mono"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-400 mb-1">Headquarters Location</label>
                <input
                  type="text"
                  value={headquarters}
                  onChange={(e) => setHeadquarters(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-400 mb-1">Incorporation Filing Proof (Simulated Doc Name)</label>
                <input
                  type="text"
                  value={proofDocName}
                  onChange={(e) => setProofDocName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 focus:outline-none focus:border-cyan-500 font-mono"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowVerificationModal(false)}
                  className="px-4 py-2 rounded-lg bg-slate-800 text-slate-300 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-blue-600 text-white font-bold hover:bg-blue-500 shadow-glow-blue"
                >
                  Submit for Review
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Authorized HR Modal */}
      {showAddHRModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-950/80 backdrop-blur-md overflow-y-auto">
          <div className="relative w-full max-w-md rounded-2xl bg-slate-900 border border-slate-700 shadow-2xl p-6 my-8 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <UserPlus className="w-5 h-5 text-cyan-400" />
                <h3 className="text-base font-bold text-white">Authorize New HR Representative</h3>
              </div>
              <button
                onClick={() => setShowAddHRModal(false)}
                className="text-slate-400 hover:text-white text-xs font-bold"
              >
                Cancel
              </button>
            </div>

            <form onSubmit={handleAddHR} className="space-y-3 text-xs">
              <div>
                <label className="block font-medium text-slate-400 mb-1">Representative Full Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. David Marcus"
                  value={newHRName}
                  onChange={(e) => setNewHRName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-400 mb-1">Corporate Email Address *</label>
                <input
                  type="email"
                  required
                  placeholder={`e.g. dmarcus@${company.officialDomain}`}
                  value={newHREmail}
                  onChange={(e) => setNewHREmail(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 focus:outline-none focus:border-blue-500 font-mono"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-400 mb-1">Department</label>
                <input
                  type="text"
                  value={newHRDept}
                  onChange={(e) => setNewHRDept(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddHRModal(false)}
                  className="px-4 py-2 rounded-lg bg-slate-800 text-slate-300 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-blue-600 text-white font-bold hover:bg-blue-500 shadow-glow-blue"
                >
                  Grant Authorization
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
