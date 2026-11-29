import React, { useState } from 'react';
import { 
  Upload, 
  FileText, 
  ShieldCheck, 
  ShieldAlert, 
  AlertTriangle, 
  Fingerprint, 
  CheckCircle2, 
  Sparkles, 
  RefreshCw, 
  Eye, 
  Lock, 
  Building2, 
  AlertOctagon,
  ArrowRightLeft,
  XCircle,
  HelpCircle
} from 'lucide-react';
import { 
  OfferDocument, 
  VerificationStatus, 
  RiskLevel, 
  VerificationCheck, 
  CompanyRegisteredOffer, 
  CompanyProfile 
} from '../types';
import { computeSHA256, formatCurrency, formatHash } from '../utils/crypto';
import { SAMPLE_OFFER_TEMPLATES } from '../data/mockData';

interface VerifyOfferViewProps {
  onAddOffer: (newOffer: OfferDocument) => void;
  existingOffers: OfferDocument[];
  registeredOffers: CompanyRegisteredOffer[];
  companies: CompanyProfile[];
  onSelectOffer: (offer: OfferDocument) => void;
}

interface ReconciliationResult {
  status: 'matched' | 'discrepancy' | 'unregistered';
  matchedOffer?: CompanyRegisteredOffer;
  discrepancies?: string[];
  registeredCompany?: CompanyProfile;
}

export const VerifyOfferView: React.FC<VerifyOfferViewProps> = ({
  onAddOffer,
  existingOffers,
  registeredOffers,
  companies,
  onSelectOffer
}) => {
  const [dragActive, setDragActive] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [offerReference, setOfferReference] = useState('GOOG-SWE2-2024-9102');
  const [offerText, setOfferText] = useState('');
  const [companyName, setCompanyName] = useState('Google LLC');
  const [candidateName, setCandidateName] = useState('Alex Mercer');
  const [candidateEmail, setCandidateEmail] = useState('alex.mercer.dev@gmail.com');
  const [position, setPosition] = useState('Senior Software Engineer (L5)');
  const [salaryAmount, setSalaryAmount] = useState<number>(195000);
  const [currency, setCurrency] = useState('USD');
  const [recruiterEmail, setRecruiterEmail] = useState('sjenkins@google.com');
  
  // Privacy preferences
  const [hideSalaryOnCert, setHideSalaryOnCert] = useState(true);
  const [redactPII, setRedactPII] = useState(false);

  // Verification state
  const [isVerifying, setIsVerifying] = useState(false);
  const [verificationStep, setVerificationStep] = useState<number>(0);
  const [computedHash, setComputedHash] = useState<string>('');
  const [verifiedResult, setVerifiedResult] = useState<OfferDocument | null>(null);
  const [reconciliation, setReconciliation] = useState<ReconciliationResult | null>(null);

  // Load sample templates
  const handleLoadSample = async (templateIndex: number) => {
    setVerifiedResult(null);
    setReconciliation(null);
    setFile(null);

    if (templateIndex === 0) {
      // 1. Legitimate Google Offer (Exact Match)
      setOfferReference('GOOG-SWE2-2024-9102');
      setCompanyName('Google LLC');
      setCandidateName('Alex Mercer');
      setCandidateEmail('alex.mercer.dev@gmail.com');
      setPosition('Senior Software Engineer (L5)');
      setSalaryAmount(195000);
      setCurrency('USD');
      setRecruiterEmail('sjenkins@google.com');
      setOfferText(`GOOGLE LLC - FORMAL EMPLOYMENT OFFER\nRef: GOOG-SWE2-2024-9102\nTo: Alex Mercer (alex.mercer.dev@gmail.com)\nPosition: Senior Software Engineer (L5)\nBase Compensation: $195,000 / year\nSigned, Sarah Jenkins, Google LLC Talent Acquisition`);
      const h = await computeSHA256(`GOOGLE LLC-GOOG-SWE2-2024-9102-195000`);
      setComputedHash(h);
    } else if (templateIndex === 1) {
      // 2. Discrepancy Offer: Ref matches Google, but salary altered to $285k
      setOfferReference('GOOG-SWE2-2024-9102');
      setCompanyName('Google LLC');
      setCandidateName('Alex Mercer');
      setCandidateEmail('alex.mercer.dev@gmail.com');
      setPosition('Senior Software Engineer (L5)');
      setSalaryAmount(285000); // Altered from registered 195k!
      setCurrency('USD');
      setRecruiterEmail('sjenkins@google.com');
      setOfferText(`GOOGLE LLC - TAMPERED SALARY OFFER\nRef: GOOG-SWE2-2024-9102\nTo: Alex Mercer\nCompensation: $285,000 per annum (Tampered clause)`);
      const h = await computeSHA256(`TAMPERED-GOOG-SWE2-2024-9102-285000`);
      setComputedHash(h);
    } else if (templateIndex === 2) {
      // 3. Phishing AWS Remote Job Scam
      const sample = SAMPLE_OFFER_TEMPLATES[1];
      setOfferReference('AMZN-REMOTE-FRAUD-4019');
      setCompanyName(sample.company);
      setCandidateName(sample.candidate);
      setCandidateEmail(sample.email);
      setPosition(sample.role);
      setSalaryAmount(sample.salary);
      setCurrency(sample.currency);
      setRecruiterEmail('robert@amazon-hiring-career.info');
      setOfferText(sample.text);
      const h = await computeSHA256(sample.text);
      setComputedHash(h);
    } else if (templateIndex === 3) {
      // 4. Duplicate TCS Letter (Duplicate collision)
      const sample = SAMPLE_OFFER_TEMPLATES[2];
      setOfferReference('TCS-CONSULTING-DUP-7718');
      setCompanyName(sample.company);
      setCandidateName(sample.candidate);
      setCandidateEmail(sample.email);
      setPosition(sample.role);
      setSalaryAmount(sample.salary);
      setCurrency(sample.currency);
      setRecruiterEmail('djoshi@tcs-careers-portal.site');
      setOfferText(sample.text);
      const h = await computeSHA256(sample.text);
      setComputedHash(h);
    }
  };

  // Handle file drop/upload
  const handleFileChange = async (selectedFile: File) => {
    setFile(selectedFile);
    setVerifiedResult(null);
    setReconciliation(null);
    
    const arrayBuffer = await selectedFile.arrayBuffer();
    const hash = await computeSHA256(arrayBuffer);
    setComputedHash(hash);

    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      if (text && typeof text === 'string') {
        setOfferText(text);
        if (text.includes('Ref:')) {
          const match = text.match(/Ref:\s*([^\n\r]+)/i);
          if (match) setOfferReference(match[1].trim());
        }
      }
    };
    reader.readAsText(selectedFile);
  };

  // Run the multi-vector verification engine + Cross-Registry Reconciliation
  const handleRunVerification = async () => {
    if (!companyName.trim()) {
      alert('Please specify the company name.');
      return;
    }

    setIsVerifying(true);
    setVerificationStep(1);

    // Step 1: Compute SHA-256
    const payload = offerText.trim() || `${companyName}-${candidateName}-${position}-${salaryAmount}-${offerReference}-${Date.now()}`;
    const hash = await computeSHA256(payload);
    setComputedHash(hash);

    await new Promise(r => setTimeout(r, 400));
    setVerificationStep(2); // Duplicate collision check

    await new Promise(r => setTimeout(r, 400));
    setVerificationStep(3); // Domain authenticity

    await new Promise(r => setTimeout(r, 400));
    setVerificationStep(4); // Advance fee heuristics

    await new Promise(r => setTimeout(r, 400));
    setVerificationStep(5); // Corporate Registry Cross-Reconciliation

    const lowerRef = offerReference.trim().toLowerCase();
    const lowerEmail = recruiterEmail.toLowerCase();
    const lowerCompany = companyName.toLowerCase();
    const lowerText = offerText.toLowerCase();

    // Check 1: Duplicate SHA-256 collision
    const duplicateCollision = existingOffers.find(o => o.sha256Hash === hash);

    // Check 2: Advance fee scam heuristic
    const feeKeywords = ['deposit', 'security deposit', 'wire', 'western union', 'zelle', 'hardware fee', 'training fee', 'voucher'];
    const hasAdvanceFeeClause = feeKeywords.some(k => lowerText.includes(k));

    // Check 3: Domain spoofing heuristic
    const isDomainSpoof = 
      lowerEmail.includes('.info') || 
      lowerEmail.includes('.site') || 
      lowerEmail.includes('.live') || 
      lowerEmail.includes('.tech') ||
      (lowerCompany.includes('google') && !lowerEmail.includes('google.com')) ||
      (lowerCompany.includes('amazon') && !lowerEmail.includes('amazon.com')) ||
      (lowerCompany.includes('microsoft') && !lowerEmail.includes('microsoft.com'));

    // Check 4: Cross-Registry Reconciliation with Company-Registered Offers
    const matchedRegOffer = registeredOffers.find(
      r => r.offerReference.trim().toLowerCase() === lowerRef
    );

    const registeredCompany = companies.find(
      c => c.name.toLowerCase() === companyName.toLowerCase() || (matchedRegOffer && c.id === matchedRegOffer.companyId)
    );

    let reconcil: ReconciliationResult;
    let reconciliationImpact = 0;
    const checks: VerificationCheck[] = [];

    if (matchedRegOffer) {
      // Reference exists in company database! Check for discrepancies
      const discrepancies: string[] = [];
      
      const salaryDelta = Math.abs(matchedRegOffer.salaryAmount - salaryAmount);
      if (salaryDelta > 100) {
        discrepancies.push(`Compensation discrepancy: Received document claims ${formatCurrency(salaryAmount, currency)} but company registered record is ${formatCurrency(matchedRegOffer.salaryAmount, matchedRegOffer.currency)}`);
      }

      const candIdLower = matchedRegOffer.candidateIdentifier.toLowerCase();
      const candEmailLower = candidateEmail.toLowerCase();
      const candNameLower = candidateName.toLowerCase();
      if (!candEmailLower.includes(candIdLower) && !candIdLower.includes(candEmailLower) && !candNameLower.includes(candIdLower)) {
        discrepancies.push(`Candidate identifier mismatch: Registered for "${matchedRegOffer.candidateIdentifier}", received offer lists "${candidateName}"`);
      }

      if (discrepancies.length > 0) {
        reconcil = {
          status: 'discrepancy',
          matchedOffer: matchedRegOffer,
          discrepancies,
          registeredCompany
        };
        reconciliationImpact = 45;
        checks.push({
          id: 'chk-reconcil-discrepancy',
          name: 'Company Registry Reconciliation: Discrepancy Found',
          category: 'compliance',
          status: 'failed',
          scoreImpact: 45,
          details: `DISCREPANCY ALERT: Offer ref "${offerReference}" exists in ${matchedRegOffer.companyName} corporate registry, but terms differ! ${discrepancies.join('. ')}.`
        });
      } else {
        reconcil = {
          status: 'matched',
          matchedOffer: matchedRegOffer,
          registeredCompany
        };
        reconciliationImpact = -40;
        checks.push({
          id: 'chk-reconcil-matched',
          name: 'Company Registry Reconciliation: Match Confirmed',
          category: 'compliance',
          status: 'passed',
          scoreImpact: -40,
          details: `MATCH CONFIRMED: Offer ref "${offerReference}" matches official corporate record registered by authorized HR (${matchedRegOffer.registeredByHRName}) at ${matchedRegOffer.companyName}.`
        });
      }
    } else {
      reconcil = {
        status: 'unregistered',
        registeredCompany
      };
      reconciliationImpact = 20;
      checks.push({
        id: 'chk-reconcil-unregistered',
        name: 'Company Registry Reconciliation: Unregistered Offer',
        category: 'compliance',
        status: 'warning',
        scoreImpact: 20,
        details: `UNREGISTERED RECORD: No authorized HR representative has registered offer reference "${offerReference}" in the OfferTrust database. Offer remains unverified with the employer.`
      });
    }

    setReconciliation(reconcil);

    // Compute composite risk score
    let riskScore = 15 + reconciliationImpact;

    // Cryptographic duplicate check
    if (duplicateCollision) {
      riskScore += 50;
      checks.push({
        id: 'chk-dup',
        name: 'SHA-256 Duplicate Collision Detected',
        category: 'cryptographic',
        status: 'failed',
        scoreImpact: 50,
        details: `COLLISION ALERT: Exact SHA-256 binary hash was previously scanned for candidate: ${duplicateCollision.candidateName}. Reused offer letter template detected.`
      });
    } else {
      checks.push({
        id: 'chk-dup',
        name: 'SHA-256 Cryptographic Hash Check',
        category: 'cryptographic',
        status: 'passed',
        scoreImpact: -25,
        details: 'Unique document fingerprint. Zero collisions with prior offer records in OfferTrust ledger.'
      });
    }

    // Domain check
    if (isDomainSpoof) {
      riskScore += 40;
      checks.push({
        id: 'chk-domain',
        name: 'Recruiter Domain & MX/DKIM Authenticity',
        category: 'domain',
        status: 'failed',
        scoreImpact: 40,
        details: `Suspicious or unauthenticated domain format for "${recruiterEmail}". Does not match official enterprise corporate registrar.`
      });
    } else {
      checks.push({
        id: 'chk-domain',
        name: 'Recruiter Domain & DMARC Validation',
        category: 'domain',
        status: 'passed',
        scoreImpact: -30,
        details: `Sender domain passes corporate MX alignment test.`
      });
    }

    // Advance fee check
    if (hasAdvanceFeeClause) {
      riskScore += 45;
      checks.push({
        id: 'chk-fee',
        name: 'Advance Fee & Security Deposit Heuristics',
        category: 'financial',
        status: 'failed',
        scoreImpact: 45,
        details: 'DETECTED: Clauses demanding upfront security deposit or equipment payment. High probability of advance-fee recruitment fraud.'
      });
    } else {
      checks.push({
        id: 'chk-fee',
        name: 'Advance Fee Heuristic Filter',
        category: 'financial',
        status: 'passed',
        scoreImpact: -20,
        details: 'No upfront equipment wire transfers or training fees detected.'
      });
    }

    // Determine status
    let status: VerificationStatus = 'Verified';
    let riskLevel: RiskLevel = 'Low';

    if (riskScore >= 60 || reconcil.status === 'discrepancy') {
      status = 'Flagged';
      riskLevel = riskScore >= 80 ? 'Critical' : 'High';
    } else if (riskScore >= 25 || reconcil.status === 'unregistered') {
      status = 'Pending';
      riskLevel = 'Medium';
    } else {
      status = 'Verified';
      riskLevel = 'Low';
    }

    const domain = recruiterEmail.includes('@') ? recruiterEmail.split('@')[1] : 'unverified-source.org';

    const newOffer: OfferDocument = {
      id: `off-${Date.now().toString(36)}`,
      offerId: offerReference || `OT-${companyName.slice(0, 4).toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`,
      candidateName: candidateName || 'Candidate',
      candidateEmail: candidateEmail || 'candidate@domain.com',
      companyName,
      claimedDomain: domain,
      recruiterName: recruiterEmail ? recruiterEmail.split('@')[0] : 'Talent Acquisition',
      recruiterEmail: recruiterEmail || `recruiter@${domain}`,
      position: position || 'Software Professional',
      department: 'Engineering / Operations',
      location: 'Hybrid / Remote',
      salary: {
        amount: salaryAmount || 120000,
        currency: currency || 'USD',
        period: 'annual',
        isDisclosed: !hideSalaryOnCert
      },
      joiningDate: '2025-02-01',
      issueDate: new Date().toISOString().split('T')[0],
      uploadedAt: new Date().toISOString(),
      sha256Hash: hash,
      status,
      riskScore: Math.min(100, Math.max(5, riskScore)),
      riskLevel,
      isDuplicate: Boolean(duplicateCollision),
      duplicateCandidateName: duplicateCollision?.candidateName,
      duplicateOfId: duplicateCollision?.id,
      checks,
      summaryNotes: reconcil.status === 'matched'
        ? `VERIFIED: Matches authorized offer record registered by ${reconcil.matchedOffer?.registeredByHRName} at ${reconcil.matchedOffer?.companyName}.`
        : reconcil.status === 'discrepancy'
        ? `FLAGGED DISCREPANCY: Offer reference exists in ${reconcil.matchedOffer?.companyName} registry, but salary or candidate terms do not match company record.`
        : 'UNREGISTERED: Offer reference has not been registered in the corporate database. Exercise caution.',
      verificationBadgeId: status === 'Verified' ? `OT-CERT-${Math.random().toString(36).substring(2, 8).toUpperCase()}` : undefined,
      documentType: file ? 'PDF' : 'Text',
      rawTextPreview: offerText || `Offer for ${candidateName} at ${companyName} as ${position}`
    };

    setIsVerifying(false);
    setVerifiedResult(newOffer);
    onAddOffer(newOffer);
  };

  return (
    <div className="space-y-5 animate-in fade-in duration-200">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-1 border-b border-slate-800/60">
        <div>
          <h1 className="text-lg font-bold text-slate-100 tracking-tight">Offer Verification & Cross-Reconciliation</h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Verify offer authenticity, inspect SHA-256 duplicate digests, and reconcile against company HR registries.
          </p>
        </div>
        <div className="flex items-center gap-1.5 text-[11px] text-amber-400/90 font-mono">
          <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
          <span>Simulated Forensics</span>
        </div>
      </div>

      {/* Quick Test Scenarios Bar */}
      <div className="p-3.5 rounded-xl bg-slate-900/70 border border-slate-800 space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-slate-300">
            Select a Demo Test Case to Evaluate Reconciliation:
          </span>
          <span className="text-[11px] text-slate-500 font-mono">1-Click Scenarios</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          <button
            onClick={() => handleLoadSample(0)}
            className="p-2.5 rounded-lg text-left bg-slate-950 border border-slate-800 hover:border-slate-700 transition-colors"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-emerald-400">1. Exact Match</span>
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            </div>
            <p className="text-[11px] text-slate-400 mt-0.5">Ref: GOOG-SWE2 (Authorized)</p>
          </button>

          <button
            onClick={() => handleLoadSample(1)}
            className="p-2.5 rounded-lg text-left bg-slate-950 border border-slate-800 hover:border-slate-700 transition-colors"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-rose-400">2. Discrepancy</span>
              <AlertTriangle className="w-3.5 h-3.5 text-rose-400" />
            </div>
            <p className="text-[11px] text-slate-400 mt-0.5">Altered salary ($285k vs $195k)</p>
          </button>

          <button
            onClick={() => handleLoadSample(2)}
            className="p-2.5 rounded-lg text-left bg-slate-950 border border-slate-800 hover:border-slate-700 transition-colors"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-rose-400">3. Phishing Scam</span>
              <ShieldAlert className="w-3.5 h-3.5 text-rose-400" />
            </div>
            <p className="text-[11px] text-slate-400 mt-0.5">Unregistered ref + fee scam</p>
          </button>

          <button
            onClick={() => handleLoadSample(3)}
            className="p-2.5 rounded-lg text-left bg-slate-950 border border-slate-800 hover:border-slate-700 transition-colors"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-cyan-400">4. SHA-256 Duplicate</span>
              <AlertOctagon className="w-3.5 h-3.5 text-cyan-400" />
            </div>
            <p className="text-[11px] text-slate-400 mt-0.5">Reused template collision</p>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Side: Upload & Input Form */}
        <div className="lg:col-span-7 space-y-5">
          {/* File Upload Zone */}
          <div 
            onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
            onDragLeave={() => setDragActive(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragActive(false);
              if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                handleFileChange(e.dataTransfer.files[0]);
              }
            }}
            className={`p-5 rounded-2xl border-2 border-dashed transition-all text-center flex flex-col items-center justify-center gap-2.5 ${
              dragActive 
                ? 'border-cyan-400 bg-cyan-950/20' 
                : 'border-slate-800 bg-slate-950/40 hover:border-slate-700'
            }`}
          >
            <div className="p-2.5 rounded-xl bg-blue-600/10 text-cyan-400 border border-blue-500/20">
              <Upload className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-bold text-slate-200">
                Drag and drop offer letter (PDF, Image, Text)
              </p>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Client-side SHA-256 hashing executes immediately upon selection
              </p>
            </div>
            <label className="cursor-pointer px-3.5 py-1 text-xs font-semibold text-white bg-slate-800 hover:bg-slate-700 rounded-lg border border-slate-700 transition-colors">
              Browse Files
              <input
                type="file"
                className="hidden"
                accept=".pdf,.docx,.txt,.png,.jpg,.jpeg"
                onChange={(e) => {
                  if (e.target.files && e.target.files[0]) {
                    handleFileChange(e.target.files[0]);
                  }
                }}
              />
            </label>

            {file && (
              <div className="mt-1 flex items-center gap-2 text-xs text-emerald-400 bg-emerald-950/40 px-3 py-1 rounded-lg border border-emerald-800/40">
                <FileText className="w-3.5 h-3.5" />
                <span>Selected: {file.name}</span>
              </div>
            )}
          </div>

          {/* Form Metadata Fields */}
          <div className="glass-card p-5 rounded-2xl space-y-4">
            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center justify-between">
              <span>Offer Details & Reference Code</span>
              <span className="text-[10px] text-cyan-400 font-mono">Cross-reconciliation enabled</span>
            </h3>

            {/* Offer Reference Code */}
            <div className="p-3 rounded-xl bg-slate-950/90 border border-blue-500/40 space-y-1">
              <label className="block text-xs font-bold text-white flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-cyan-400" />
                <span>Offer Reference Code *</span>
                <span className="text-[10px] font-normal text-slate-400">(Printed on the offer letter)</span>
              </label>
              <input
                type="text"
                required
                placeholder="e.g. GOOG-SWE2-2024-9102"
                value={offerReference}
                onChange={(e) => setOfferReference(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg bg-slate-900 border border-slate-700 text-cyan-300 font-mono font-bold focus:outline-none focus:border-cyan-400"
              />
              <p className="text-[10px] text-slate-400">
                The engine compares this code with the issuing company's registered HR records.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Company / Hiring Entity *</label>
                <input
                  type="text"
                  placeholder="e.g. Google LLC"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-lg bg-slate-950 border border-slate-800 text-slate-200 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Recruiter Email Domain *</label>
                <input
                  type="text"
                  placeholder="e.g. sjenkins@google.com"
                  value={recruiterEmail}
                  onChange={(e) => setRecruiterEmail(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-lg bg-slate-950 border border-slate-800 text-slate-200 focus:outline-none focus:border-blue-500 font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Candidate Name</label>
                <input
                  type="text"
                  placeholder="e.g. Alex Mercer"
                  value={candidateName}
                  onChange={(e) => setCandidateName(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-lg bg-slate-950 border border-slate-800 text-slate-200 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Candidate Email Identifier</label>
                <input
                  type="text"
                  placeholder="e.g. alex.mercer.dev@gmail.com"
                  value={candidateEmail}
                  onChange={(e) => setCandidateEmail(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-lg bg-slate-950 border border-slate-800 text-slate-200 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Position / Job Title</label>
                <input
                  type="text"
                  placeholder="e.g. Senior Software Engineer"
                  value={position}
                  onChange={(e) => setPosition(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-lg bg-slate-950 border border-slate-800 text-slate-200 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Annual Compensation</label>
                <div className="flex gap-2">
                  <select
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value)}
                    className="px-2 py-2 text-xs rounded-lg bg-slate-950 border border-slate-800 text-slate-200 font-mono"
                  >
                    <option value="USD">USD ($)</option>
                    <option value="INR">INR (₹)</option>
                    <option value="EUR">EUR (€)</option>
                  </select>
                  <input
                    type="number"
                    value={salaryAmount}
                    onChange={(e) => setSalaryAmount(Number(e.target.value))}
                    className="flex-1 px-3 py-2 text-xs rounded-lg bg-slate-950 border border-slate-800 text-slate-200 focus:outline-none focus:border-blue-500 font-mono"
                  />
                </div>
              </div>
            </div>

            {/* Offer Letter Content */}
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">
                Offer Letter Text / Clauses for Heuristic Scanning
              </label>
              <textarea
                rows={4}
                placeholder="Paste the full offer letter clauses or text here..."
                value={offerText}
                onChange={async (e) => {
                  setOfferText(e.target.value);
                  if (e.target.value) {
                    const hash = await computeSHA256(e.target.value);
                    setComputedHash(hash);
                  }
                }}
                className="w-full p-3 text-xs rounded-lg bg-slate-950 border border-slate-800 text-slate-300 font-mono placeholder-slate-600 focus:outline-none focus:border-blue-500"
              />
            </div>

            {/* Privacy toggle */}
            <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800/80 flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <Lock className="w-3.5 h-3.5 text-cyan-400" />
                <span className="text-slate-300">Candidate Privacy Vault: Redact salary on public credential</span>
              </div>
              <input
                type="checkbox"
                checked={hideSalaryOnCert}
                onChange={(e) => setHideSalaryOnCert(e.target.checked)}
                className="rounded border-slate-700 text-blue-600 focus:ring-0 bg-slate-900"
              />
            </div>

            {/* Run Verification Button */}
            <button
              onClick={handleRunVerification}
              disabled={isVerifying}
              className={`w-full py-3 rounded-xl text-xs font-bold text-white transition-all flex items-center justify-center gap-2 shadow-glow-blue ${
                isVerifying
                  ? 'bg-blue-700 cursor-wait'
                  : 'bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500'
              }`}
            >
              {isVerifying ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin text-cyan-300" />
                  <span>Cross-Reconciling Offer Record ({verificationStep}/5)...</span>
                </>
              ) : (
                <>
                  <ShieldCheck className="w-4 h-4" />
                  <span>Verify Offer & Reconcile Against Company Registry</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Right Side: Reconciliation Status & Forensics */}
        <div className="lg:col-span-5 space-y-5">
          {/* Live SHA-256 Display */}
          <div className="glass-card p-5 rounded-2xl space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Fingerprint className="w-4 h-4 text-cyan-400" />
                <span className="text-xs font-bold text-white">SHA-256 Cryptographic Digest</span>
              </div>
              <span className="text-[10px] font-mono text-emerald-400 font-semibold bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-800/40">
                WebCrypto
              </span>
            </div>

            <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 font-mono text-xs text-cyan-300 break-all select-all">
              {computedHash || 'Compute hash by typing or uploading offer...'}
            </div>
          </div>

          {/* Reconciliation Status Card (Requirement 4) */}
          {reconciliation && (
            <div className={`p-5 rounded-2xl border transition-all animate-in zoom-in-95 space-y-4 ${
              reconciliation.status === 'matched'
                ? 'bg-emerald-950/30 border-emerald-500/50 shadow-glow-emerald'
                : reconciliation.status === 'discrepancy'
                ? 'bg-rose-950/40 border-rose-500/60 shadow-glow-rose'
                : 'bg-amber-950/30 border-amber-500/50'
            }`}>
              {/* Header */}
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Company Registry Reconciliation
                </span>
                <span className={`px-2.5 py-1 rounded-full text-xs font-bold flex items-center gap-1.5 ${
                  reconciliation.status === 'matched'
                    ? 'bg-emerald-950 text-emerald-400 border border-emerald-500'
                    : reconciliation.status === 'discrepancy'
                    ? 'bg-rose-950 text-rose-300 border border-rose-500'
                    : 'bg-amber-950 text-amber-400 border border-amber-500'
                }`}>
                  {reconciliation.status === 'matched' && <CheckCircle2 className="w-4 h-4" />}
                  {reconciliation.status === 'discrepancy' && <AlertTriangle className="w-4 h-4" />}
                  {reconciliation.status === 'unregistered' && <HelpCircle className="w-4 h-4" />}
                  <span>
                    {reconciliation.status === 'matched' && 'MATCH CONFIRMED'}
                    {reconciliation.status === 'discrepancy' && 'DISCREPANCY DETECTED'}
                    {reconciliation.status === 'unregistered' && 'UNREGISTERED RECORD'}
                  </span>
                </span>
              </div>

              {/* Status Explanation */}
              {reconciliation.status === 'matched' && (
                <div className="space-y-1.5 text-xs text-emerald-200">
                  <div className="font-bold text-sm text-white">
                    Authorized Offer Record at {reconciliation.matchedOffer?.companyName}
                  </div>
                  <p className="text-[11px] leading-relaxed opacity-90">
                    This offer reference (<strong className="font-mono text-white">{reconciliation.matchedOffer?.offerReference}</strong>) was officially registered by authorized HR representative <strong className="text-white">{reconciliation.matchedOffer?.registeredByHRName}</strong>. All compensation and candidate identifiers align with corporate filing.
                  </p>
                </div>
              )}

              {reconciliation.status === 'discrepancy' && (
                <div className="space-y-2 text-xs text-rose-200">
                  <div className="font-bold text-sm text-white flex items-center gap-1.5">
                    <AlertTriangle className="w-4 h-4 text-rose-400" />
                    <span>Discrepancy Between Received Offer & Company Record</span>
                  </div>
                  <p className="text-[11px] leading-relaxed text-rose-300">
                    Offer reference exists in {reconciliation.matchedOffer?.companyName}'s database, but terms do NOT match corporate records:
                  </p>
                  <div className="space-y-1 p-2.5 rounded-lg bg-rose-950/60 border border-rose-800 text-[11px] text-rose-200">
                    {reconciliation.discrepancies?.map((d, i) => (
                      <div key={i} className="flex items-start gap-1.5">
                        <span className="text-rose-400 font-bold">•</span>
                        <span>{d}</span>
                      </div>
                    ))}
                  </div>
                  <p className="text-[10px] text-rose-400/90 italic">
                    Warning: Scammers often alter salaries on authentic templates to mislead candidates into paying upfront equipment deposits.
                  </p>
                </div>
              )}

              {reconciliation.status === 'unregistered' && (
                <div className="space-y-1.5 text-xs text-amber-200">
                  <div className="font-bold text-sm text-white">
                    Offer Unregistered with {companyName}
                  </div>
                  <p className="text-[11px] leading-relaxed opacity-90">
                    No authorized HR representative has registered offer reference <strong className="font-mono text-white">{offerReference}</strong> in the corporate ledger. The employer has not verified this offer.
                  </p>
                </div>
              )}

              {/* Side-by-Side Comparison Table if reference matched */}
              {reconciliation.matchedOffer && (
                <div className="rounded-xl overflow-hidden border border-slate-800 bg-slate-950/80 text-xs">
                  <div className="px-3 py-1.5 bg-slate-900 border-b border-slate-800 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Reconciliation Comparison Audit
                  </div>
                  <table className="w-full text-left text-[11px]">
                    <thead>
                      <tr className="border-b border-slate-800/80 text-slate-500 font-semibold">
                        <th className="py-1.5 px-3">Field</th>
                        <th className="py-1.5 px-3">Candidate Received</th>
                        <th className="py-1.5 px-3">Company Registered</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60 font-mono">
                      <tr>
                        <td className="py-1.5 px-3 text-slate-400 font-sans">Reference:</td>
                        <td className="py-1.5 px-3 text-white">{offerReference}</td>
                        <td className="py-1.5 px-3 text-cyan-300">{reconciliation.matchedOffer.offerReference}</td>
                      </tr>
                      <tr>
                        <td className="py-1.5 px-3 text-slate-400 font-sans">Compensation:</td>
                        <td className={`py-1.5 px-3 font-bold ${
                          reconciliation.matchedOffer.salaryAmount !== salaryAmount ? 'text-rose-400 underline' : 'text-emerald-400'
                        }`}>
                          {formatCurrency(salaryAmount, currency)}
                        </td>
                        <td className="py-1.5 px-3 text-slate-200">
                          {formatCurrency(reconciliation.matchedOffer.salaryAmount, reconciliation.matchedOffer.currency)}
                        </td>
                      </tr>
                      <tr>
                        <td className="py-1.5 px-3 text-slate-400 font-sans">Authorized HR:</td>
                        <td className="py-1.5 px-3 text-slate-300 font-sans">{recruiterEmail}</td>
                        <td className="py-1.5 px-3 text-emerald-400 font-sans">{reconciliation.matchedOffer.registeredByHRName}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              )}

              {/* Action buttons */}
              {verifiedResult && (
                <div className="pt-2 flex justify-end">
                  <button
                    onClick={() => onSelectOffer(verifiedResult)}
                    className="px-3 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-lg transition-colors flex items-center gap-1.5"
                  >
                    <span>View Complete Forensics Modal</span>
                    <Eye className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Verification Result Card if not yet reconciled */}
          {verifiedResult && !reconciliation && (
            <div className="glass-card p-5 rounded-2xl space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-xs font-bold text-white">Verification Verdict</span>
                <span className="text-xs font-mono font-bold text-cyan-400">{verifiedResult.status}</span>
              </div>
              <p className="text-xs text-slate-300">{verifiedResult.summaryNotes}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
