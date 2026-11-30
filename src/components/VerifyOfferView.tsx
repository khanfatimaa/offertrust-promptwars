
import React, { useState } from 'react';
import {
  Upload,
  FileText,
  ShieldCheck,
  ShieldAlert,
  AlertTriangle,
  Fingerprint,
  CheckCircle2,
  RefreshCw,
  Eye,
  Lock,
  Building2,
  AlertOctagon,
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
import { computeSHA256, formatCurrency } from '../utils/crypto';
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

  const [hideSalaryOnCert, setHideSalaryOnCert] = useState(true);

  const [isVerifying, setIsVerifying] = useState(false);
  const [verificationStep, setVerificationStep] = useState(0);
  const [computedHash, setComputedHash] = useState('');
  const [verifiedResult, setVerifiedResult] = useState<OfferDocument | null>(null);
  const [reconciliation, setReconciliation] = useState<ReconciliationResult | null>(null);

  const resetResult = () => {
    setVerifiedResult(null);
    setReconciliation(null);
  };

  // Example offer data for exploring the different analysis outcomes.
  const handleLoadSample = async (templateIndex: number) => {
    resetResult();
    setFile(null);

    if (templateIndex === 0) {
      setOfferReference('GOOG-SWE2-2024-9102');
      setCompanyName('Google LLC');
      setCandidateName('Alex Mercer');
      setCandidateEmail('alex.mercer.dev@gmail.com');
      setPosition('Senior Software Engineer (L5)');
      setSalaryAmount(195000);
      setCurrency('USD');
      setRecruiterEmail('sjenkins@google.com');
      setOfferText(
        `GOOGLE LLC - FORMAL EMPLOYMENT OFFER
Ref: GOOG-SWE2-2024-9102
To: Alex Mercer (alex.mercer.dev@gmail.com)
Position: Senior Software Engineer (L5)
Base Compensation: $195,000 / year
Signed, Sarah Jenkins, Google LLC Talent Acquisition`
      );
    } else if (templateIndex === 1) {
      setOfferReference('GOOG-SWE2-2024-9102');
      setCompanyName('Google LLC');
      setCandidateName('Alex Mercer');
      setCandidateEmail('alex.mercer.dev@gmail.com');
      setPosition('Senior Software Engineer (L5)');
      setSalaryAmount(285000);
      setCurrency('USD');
      setRecruiterEmail('sjenkins@google.com');
      setOfferText(
        `GOOGLE LLC - OFFER DOCUMENT
Ref: GOOG-SWE2-2024-9102
To: Alex Mercer
Position: Senior Software Engineer (L5)
Compensation: $285,000 per annum`
      );
    } else if (templateIndex === 2) {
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
    } else if (templateIndex === 3) {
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
    }

    const selectedText =
      templateIndex === 0
        ? `GOOGLE LLC-GOOG-SWE2-2024-9102-195000`
        : templateIndex === 1
          ? `TAMPERED-GOOG-SWE2-2024-9102-285000`
          : templateIndex === 2
            ? SAMPLE_OFFER_TEMPLATES[1].text
            : SAMPLE_OFFER_TEMPLATES[2].text;

    setComputedHash(await computeSHA256(selectedText));
  };

  // Hash the original uploaded bytes. Only TXT files are read as text.
  const handleFileChange = async (selectedFile: File) => {
    resetResult();
    setFile(selectedFile);
    setOfferText('');

    const arrayBuffer = await selectedFile.arrayBuffer();
    const hash = await computeSHA256(arrayBuffer);
    setComputedHash(hash);

    const isTextFile =
      selectedFile.type === 'text/plain' ||
      selectedFile.name.toLowerCase().endsWith('.txt');

    if (isTextFile) {
      const reader = new FileReader();

      reader.onload = (event) => {
        const text = event.target?.result;

        if (typeof text === 'string') {
          setOfferText(text);

          const match = text.match(/Ref:\s*([^\n\r]+)/i);
          if (match) {
            setOfferReference(match[1].trim());
          }
        }
      };

      reader.readAsText(selectedFile);
    }
  };

  const handleRunVerification = async () => {
    if (!companyName.trim()) {
      alert('Please specify the company name.');
      return;
    }

    if (!recruiterEmail.trim() || !recruiterEmail.includes('@')) {
      alert('Please enter a valid recruiter email address.');
      return;
    }

    if (!offerText.trim() && !file) {
      alert('Please upload an offer document or enter its text.');
      return;
    }

    setIsVerifying(true);
    setVerificationStep(1);

    try {
      // Use original file bytes when a file is uploaded.
      // Otherwise, fingerprint the entered offer text.
      const payload = file
        ? await file.arrayBuffer()
        : offerText.trim();

      const hash = await computeSHA256(payload);
      setComputedHash(hash);

      await new Promise(resolve => setTimeout(resolve, 400));
      setVerificationStep(2);

      await new Promise(resolve => setTimeout(resolve, 400));
      setVerificationStep(3);

      await new Promise(resolve => setTimeout(resolve, 400));
      setVerificationStep(4);

      await new Promise(resolve => setTimeout(resolve, 400));
      setVerificationStep(5);

      const lowerRef = offerReference.trim().toLowerCase();
      const lowerEmail = recruiterEmail.trim().toLowerCase();
      const lowerCompany = companyName.trim().toLowerCase();
      const lowerText = offerText.toLowerCase();

      // Exact SHA-256 fingerprint comparison against records in this app.
      const duplicateCollision = existingOffers.find(
        offer => offer.sha256Hash === hash
      );

      // Basic keyword heuristic. This is not semantic document analysis.
      const feeKeywords = [
        'deposit',
        'security deposit',
        'wire',
        'western union',
        'zelle',
        'hardware fee',
        'training fee',
        'voucher'
      ];

      const hasAdvanceFeeClause = feeKeywords.some(
        keyword => lowerText.includes(keyword)
      );

      // Basic string-pattern heuristic. No DNS, MX, DKIM or DMARC lookup occurs.
      const suspiciousDomainPatterns = [
        '.info',
        '.site',
        '.live'
      ];

      const domain = lowerEmail.includes('@')
        ? lowerEmail.split('@')[1]
        : '';

      const companyDomainMismatch =
        (lowerCompany.includes('google') && !domain.endsWith('google.com')) ||
        (lowerCompany.includes('amazon') && !domain.endsWith('amazon.com')) ||
        (lowerCompany.includes('microsoft') && !domain.endsWith('microsoft.com'));

      const hasSuspiciousDomainPattern =
        suspiciousDomainPatterns.some(pattern => domain.includes(pattern));

      const hasDomainWarning =
        hasSuspiciousDomainPattern || companyDomainMismatch;

      // Compare the submitted reference with records stored in OfferTrust.
      const matchedRegOffer = registeredOffers.find(
        registered =>
          registered.offerReference.trim().toLowerCase() === lowerRef
      );

      const registeredCompany = companies.find(
        company =>
          company.name.toLowerCase() === lowerCompany ||
          (matchedRegOffer && company.id === matchedRegOffer.companyId)
      );

      let reconcil: ReconciliationResult;
      let reconciliationImpact = 0;

      const checks: VerificationCheck[] = [];

      if (matchedRegOffer) {
        const discrepancies: string[] = [];

        const salaryDelta = Math.abs(
          matchedRegOffer.salaryAmount - salaryAmount
        );

        if (salaryDelta > 100) {
          discrepancies.push(
            `Compensation differs: submitted document lists ${formatCurrency(
              salaryAmount,
              currency
            )}, while the OfferTrust registry record lists ${formatCurrency(
              matchedRegOffer.salaryAmount,
              matchedRegOffer.currency
            )}.`
          );
        }

        const registeredIdentifier =
          matchedRegOffer.candidateIdentifier.trim().toLowerCase();

        const submittedEmail = candidateEmail.trim().toLowerCase();
        const submittedName = candidateName.trim().toLowerCase();

        const candidateMatches =
          registeredIdentifier === submittedEmail ||
          registeredIdentifier === submittedName ||
          submittedName.includes(registeredIdentifier) ||
          submittedEmail.includes(registeredIdentifier);

        if (!candidateMatches) {
          discrepancies.push(
            `Candidate identifier differs: registry record lists "${matchedRegOffer.candidateIdentifier}", while the submitted details list "${candidateName}".`
          );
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
            name: 'OfferTrust Registry Comparison: Differences Found',
            category: 'compliance',
            status: 'failed',
            scoreImpact: 45,
            details:
              `A record with reference "${offerReference}" exists in the OfferTrust registry, but the submitted details differ. ${discrepancies.join(' ')}`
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
            name: 'OfferTrust Registry Comparison: Record Match',
            category: 'compliance',
            status: 'passed',
            scoreImpact: -40,
            details:
              `The submitted reference and checked candidate and compensation details match the OfferTrust registry record associated with ${matchedRegOffer.companyName}. This is an internal record comparison, not independent confirmation from the employer.`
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
          name: 'OfferTrust Registry Comparison: No Matching Record',
          category: 'compliance',
          status: 'warning',
          scoreImpact: 20,
          details:
            `No matching record for reference "${offerReference}" was found in the OfferTrust registry data currently available to this application. This does not establish whether the employer has issued the offer.`
        });
      }

      setReconciliation(reconcil);

      let riskScore = 15 + reconciliationImpact;

      // Duplicate fingerprint check.
      if (duplicateCollision) {
        riskScore += 50;

        checks.push({
          id: 'chk-dup',
          name: 'Identical SHA-256 Fingerprint Found',
          category: 'cryptographic',
          status: 'failed',
          scoreImpact: 50,
          details:
            `The exact SHA-256 fingerprint matches a previously stored OfferTrust record associated with candidate ${duplicateCollision.candidateName}. This indicates identical file content; it does not establish why the file was reused.`
        });
      } else {
        checks.push({
          id: 'chk-dup',
          name: 'SHA-256 Document Fingerprint',
          category: 'cryptographic',
          status: 'passed',
          scoreImpact: -25,
          details:
            'No identical SHA-256 fingerprint was found among the offer records currently stored in this application. This does not establish that the document is genuine.'
        });
      }

      // Email domain pattern check.
      if (hasDomainWarning) {
        riskScore += 40;

        checks.push({
          id: 'chk-domain',
          name: 'Recruiter Email Domain Pattern',
          category: 'domain',
          status: 'failed',
          scoreImpact: 40,
          details:
            `The email address "${recruiterEmail}" has a domain pattern that warrants additional review based on the company name and simple string-based rules. No DNS, MX, DKIM, DMARC or employer identity verification was performed.`
        });
      } else {
        checks.push({
          id: 'chk-domain',
          name: 'Recruiter Email Domain Pattern',
          category: 'domain',
          status: 'passed',
          scoreImpact: -30,
          details:
            'No warning was triggered by the basic email-domain pattern rules. The domain has not been independently authenticated and should still be confirmed through the employer’s official channels.'
        });
      }

      // Advance-fee keyword check.
      if (hasAdvanceFeeClause) {
        riskScore += 45;

        checks.push({
          id: 'chk-fee',
          name: 'Upfront Payment Keyword Check',
          category: 'financial',
          status: 'failed',
          scoreImpact: 45,
          details:
            'The supplied text contains one or more keywords associated with deposits, equipment fees, transfers or training fees. Review the surrounding wording carefully; keyword detection alone does not establish fraudulent intent.'
        });
      } else {
        checks.push({
          id: 'chk-fee',
          name: 'Upfront Payment Keyword Check',
          category: 'financial',
          status: 'passed',
          scoreImpact: -20,
          details:
            'None of the configured upfront-payment keywords were found in the supplied text. This does not guarantee that the offer contains no payment-related risks.'
        });
      }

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

      const emailDomain = recruiterEmail.includes('@')
        ? recruiterEmail.split('@')[1]
        : 'unknown-domain';

      const summaryNotes =
        reconcil.status === 'matched'
          ? `The submitted details match a record in the OfferTrust registry. This is an internal registry comparison and does not independently authenticate the offer with the employer.`
          : reconcil.status === 'discrepancy'
            ? `Differences were found between the submitted offer details and the corresponding OfferTrust registry record. Contact the employer through independently obtained official channels before relying on this offer.`
            : `No matching offer reference was found in the OfferTrust registry data available to this application. The offer's status with the employer remains unconfirmed.`;

      const newOffer: OfferDocument = {
        id: `off-${Date.now().toString(36)}`,
        offerId:
          offerReference ||
          `OT-${companyName.slice(0, 4).toUpperCase()}-${Math.floor(
            1000 + Math.random() * 9000
          )}`,
        candidateName: candidateName || 'Candidate',
        candidateEmail: candidateEmail || 'candidate@domain.com',
        companyName,
        claimedDomain: emailDomain,
        recruiterName: recruiterEmail
          ? recruiterEmail.split('@')[0]
          : 'Talent Acquisition',
        recruiterEmail: recruiterEmail || `recruiter@${emailDomain}`,
        position: position || 'Unspecified position',
        department: 'Engineering / Operations',
        location: 'Not provided',
        salary: {
          amount: salaryAmount || 0,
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
        summaryNotes,
        verificationBadgeId:
          status === 'Verified'
            ? `OT-REVIEW-${Math.random()
              .toString(36)
              .substring(2, 8)
              .toUpperCase()}`
            : undefined,
        documentType: file
          ? file.type === 'application/pdf' ? 'PDF'
            : file.type.includes('word') || file.name.toLowerCase().endsWith('.docx') ? 'DOCX'
              : file.type.startsWith('image/') ? 'Image'
                : 'Text'
          : 'Text',
        rawTextPreview:
          offerText ||
          (file
            ? `Text extraction is not available for this uploaded file. Original file fingerprint was calculated from its bytes. File name: ${file.name}`
            : `Offer for ${candidateName} at ${companyName} as ${position}`)
      };

      setVerifiedResult(newOffer);
      onAddOffer(newOffer);
    } catch (error) {
      console.error('Offer analysis failed:', error);
      alert('Unable to analyse this offer. Please try again.');
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <div className="space-y-5 animate-in fade-in duration-200">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-1 border-b border-slate-800/60">
        <div>
          <h1 className="text-lg font-bold text-slate-100 tracking-tight">
            Verify an Offer
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Review document fingerprints, potential risk indicators and available OfferTrust registry records.
          </p>
        </div>

        <div className="flex items-center gap-1.5 text-[11px] text-amber-400/90 font-mono">
          <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
          <span>Heuristic Analysis</span>
        </div>
      </div>

      {/* Example offers */}
      <div className="p-3.5 rounded-xl bg-slate-900/70 border border-slate-800 space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-slate-300">
            Explore example offers
          </span>
          <span className="text-[11px] text-slate-500">
            Optional
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          <button
            onClick={() => handleLoadSample(0)}
            className="p-2.5 rounded-lg text-left bg-slate-950 border border-slate-800 hover:border-slate-700 transition-colors"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-emerald-400">
                Registry match
              </span>
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            </div>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Matching offer details
            </p>
          </button>

          <button
            onClick={() => handleLoadSample(1)}
            className="p-2.5 rounded-lg text-left bg-slate-950 border border-slate-800 hover:border-slate-700 transition-colors"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-rose-400">
                Record discrepancy
              </span>
              <AlertTriangle className="w-3.5 h-3.5 text-rose-400" />
            </div>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Different compensation details
            </p>
          </button>

          <button
            onClick={() => handleLoadSample(2)}
            className="p-2.5 rounded-lg text-left bg-slate-950 border border-slate-800 hover:border-slate-700 transition-colors"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-rose-400">
                Suspicious indicators
              </span>
              <ShieldAlert className="w-3.5 h-3.5 text-rose-400" />
            </div>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Domain and payment keywords
            </p>
          </button>

          <button
            onClick={() => handleLoadSample(3)}
            className="p-2.5 rounded-lg text-left bg-slate-950 border border-slate-800 hover:border-slate-700 transition-colors"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-cyan-400">
                Identical fingerprint
              </span>
              <AlertOctagon className="w-3.5 h-3.5 text-cyan-400" />
            </div>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Duplicate document comparison
            </p>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Side: Upload & Input Form */}
        <div className="lg:col-span-7 space-y-5">
          {/* File Upload Zone */}
          <div
            onDragOver={(event) => {
              event.preventDefault();
              setDragActive(true);
            }}
            onDragLeave={() => setDragActive(false)}
            onDrop={(event) => {
              event.preventDefault();
              setDragActive(false);

              if (event.dataTransfer.files?.[0]) {
                void handleFileChange(event.dataTransfer.files[0]);
              }
            }}
            className={`p-5 rounded-2xl border-2 border-dashed transition-all text-center flex flex-col items-center justify-center gap-2.5 ${dragActive
              ? 'border-blue-400 bg-blue-950/20'
              : 'border-slate-800 bg-slate-950/40 hover:border-slate-700'
              }`}
          >
            <div className="p-2.5 rounded-xl bg-blue-600/10 text-blue-400 border border-blue-500/20">
              <Upload className="w-5 h-5" />
            </div>

            <div>
              <p className="text-xs font-bold text-slate-200">
                Upload your offer document
              </p>
              <p className="text-[11px] text-slate-400 mt-0.5">
                PDF, DOCX, TXT or image files
              </p>
              <p className="text-[10px] text-slate-500 mt-1">
                Original file fingerprint is calculated locally. Text extraction is available for TXT files only.
              </p>
            </div>

            <label className="cursor-pointer px-3.5 py-1 text-xs font-semibold text-white bg-slate-800 hover:bg-slate-700 rounded-lg border border-slate-700 transition-colors">
              Browse Files
              <input
                type="file"
                className="hidden"
                accept=".pdf,.docx,.txt,.png,.jpg,.jpeg"
                onChange={(event) => {
                  if (event.target.files?.[0]) {
                    void handleFileChange(event.target.files[0]);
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
              <span>Offer Details</span>
              <span className="text-[10px] text-blue-400 font-mono">
                Registry comparison
              </span>
            </h3>

            <div className="p-3 rounded-xl bg-slate-950/90 border border-blue-500/40 space-y-1">
              <label className="block text-xs font-bold text-white flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-blue-400" />
                <span>Offer Reference Code *</span>
                <span className="text-[10px] font-normal text-slate-400">
                  (If available)
                </span>
              </label>

              <input
                type="text"
                placeholder="e.g. GOOG-SWE2-2024-9102"
                value={offerReference}
                onChange={(event) => {
                  setOfferReference(event.target.value);
                  resetResult();
                }}
                className="w-full px-3 py-2 text-xs rounded-lg bg-slate-900 border border-slate-700 text-blue-300 font-mono font-bold focus:outline-none focus:border-blue-400"
              />

              <p className="text-[10px] text-slate-400">
                Compared only with offer records currently available in OfferTrust.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">
                  Company / Hiring Entity *
                </label>
                <input
                  type="text"
                  placeholder="e.g. Google LLC"
                  value={companyName}
                  onChange={(event) => {
                    setCompanyName(event.target.value);
                    resetResult();
                  }}
                  className="w-full px-3 py-2 text-xs rounded-lg bg-slate-950 border border-slate-800 text-slate-200 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">
                  Recruiter Email *
                </label>
                <input
                  type="email"
                  placeholder="e.g. recruiter@company.com"
                  value={recruiterEmail}
                  onChange={(event) => {
                    setRecruiterEmail(event.target.value);
                    resetResult();
                  }}
                  className="w-full px-3 py-2 text-xs rounded-lg bg-slate-950 border border-slate-800 text-slate-200 focus:outline-none focus:border-blue-500 font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">
                  Candidate Name
                </label>
                <input
                  type="text"
                  placeholder="Candidate name"
                  value={candidateName}
                  onChange={(event) => {
                    setCandidateName(event.target.value);
                    resetResult();
                  }}
                  className="w-full px-3 py-2 text-xs rounded-lg bg-slate-950 border border-slate-800 text-slate-200 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">
                  Candidate Email
                </label>
                <input
                  type="email"
                  placeholder="Candidate email"
                  value={candidateEmail}
                  onChange={(event) => {
                    setCandidateEmail(event.target.value);
                    resetResult();
                  }}
                  className="w-full px-3 py-2 text-xs rounded-lg bg-slate-950 border border-slate-800 text-slate-200 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">
                  Position / Job Title
                </label>
                <input
                  type="text"
                  placeholder="e.g. Software Engineer"
                  value={position}
                  onChange={(event) => {
                    setPosition(event.target.value);
                    resetResult();
                  }}
                  className="w-full px-3 py-2 text-xs rounded-lg bg-slate-950 border border-slate-800 text-slate-200 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">
                  Annual Compensation
                </label>
                <div className="flex gap-2">
                  <select
                    value={currency}
                    onChange={(event) => {
                      setCurrency(event.target.value);
                      resetResult();
                    }}
                    className="px-2 py-2 text-xs rounded-lg bg-slate-950 border border-slate-800 text-slate-200 font-mono"
                  >
                    <option value="USD">USD ($)</option>
                    <option value="INR">INR (₹)</option>
                    <option value="EUR">EUR (€)</option>
                  </select>

                  <input
                    type="number"
                    value={salaryAmount}
                    onChange={(event) => {
                      setSalaryAmount(Number(event.target.value));
                      resetResult();
                    }}
                    className="flex-1 px-3 py-2 text-xs rounded-lg bg-slate-950 border border-slate-800 text-slate-200 focus:outline-none focus:border-blue-500 font-mono"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">
                Offer Letter Text / Clauses
              </label>
              <textarea
                rows={4}
                placeholder="Paste the offer letter text here to check for configured payment-related keywords..."
                value={offerText}
                onChange={async (event) => {
                  setOfferText(event.target.value);
                  resetResult();

                  if (!file && event.target.value) {
                    setComputedHash(
                      await computeSHA256(event.target.value)
                    );
                  }
                }}
                className="w-full p-3 text-xs rounded-lg bg-slate-950 border border-slate-800 text-slate-300 font-mono placeholder-slate-600 focus:outline-none focus:border-blue-500"
              />
              <p className="text-[10px] text-slate-500 mt-1">
                Keyword checks use the text entered here. They do not inspect PDF, DOCX or image contents.
              </p>
            </div>

            <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800/80 flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <Lock className="w-3.5 h-3.5 text-blue-400" />
                <span className="text-slate-300">
                  Hide salary on public credential
                </span>
              </div>
              <input
                type="checkbox"
                checked={hideSalaryOnCert}
                onChange={(event) => setHideSalaryOnCert(event.target.checked)}
                className="rounded border-slate-700 text-blue-600 focus:ring-0 bg-slate-900"
              />
            </div>

            <button
              onClick={handleRunVerification}
              disabled={isVerifying}
              className={`w-full py-3 rounded-xl text-xs font-bold text-white transition-all flex items-center justify-center gap-2 shadow-glow-blue ${isVerifying
                ? 'bg-blue-700 cursor-wait'
                : 'bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-500 hover:from-blue-500 hover:to-blue-400'
                }`}
            >
              {isVerifying ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Reviewing Offer ({verificationStep}/5)...</span>
                </>
              ) : (
                <>
                  <ShieldCheck className="w-4 h-4" />
                  <span>Analyse Offer</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Right Side: Analysis & Fingerprint */}
        <div className="lg:col-span-5 space-y-5">
          <div className="glass-card p-5 rounded-2xl space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Fingerprint className="w-4 h-4 text-blue-400" />
                <span className="text-xs font-bold text-white">
                  SHA-256 Document Fingerprint
                </span>
              </div>
              <span className="text-[10px] font-mono text-emerald-400 font-semibold bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-800/40">
                Web Crypto
              </span>
            </div>

            <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 font-mono text-xs text-blue-300 break-all select-all">
              {computedHash || 'Fingerprint will appear after entering text or uploading a file.'}
            </div>
            <p className="text-[10px] text-slate-500">
              A fingerprint identifies exact file content. It does not establish document authenticity.
            </p>
          </div>

          {reconciliation && (
            <div
              className={`p-5 rounded-2xl border transition-all animate-in zoom-in-95 space-y-4 ${reconciliation.status === 'matched'
                ? 'bg-emerald-950/30 border-emerald-500/50'
                : reconciliation.status === 'discrepancy'
                  ? 'bg-rose-950/40 border-rose-500/60'
                  : 'bg-amber-950/30 border-amber-500/50'
                }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  OfferTrust Registry Comparison
                </span>

                <span
                  className={`px-2.5 py-1 rounded-full text-xs font-bold flex items-center gap-1.5 ${reconciliation.status === 'matched'
                    ? 'bg-emerald-950 text-emerald-400 border border-emerald-500'
                    : reconciliation.status === 'discrepancy'
                      ? 'bg-rose-950 text-rose-300 border border-rose-500'
                      : 'bg-amber-950 text-amber-400 border border-amber-500'
                    }`}
                >
                  {reconciliation.status === 'matched' && <CheckCircle2 className="w-4 h-4" />}
                  {reconciliation.status === 'discrepancy' && <AlertTriangle className="w-4 h-4" />}
                  {reconciliation.status === 'unregistered' && <HelpCircle className="w-4 h-4" />}

                  {reconciliation.status === 'matched' && 'RECORD MATCH'}
                  {reconciliation.status === 'discrepancy' && 'DIFFERENCES FOUND'}
                  {reconciliation.status === 'unregistered' && 'NO MATCHING RECORD'}
                </span>
              </div>

              {reconciliation.status === 'matched' && (
                <div className="space-y-1.5 text-xs text-emerald-200">
                  <div className="font-bold text-sm text-white">
                    Matching record in OfferTrust
                  </div>
                  <p className="text-[11px] leading-relaxed opacity-90">
                    Reference <strong className="font-mono text-white">
                      {reconciliation.matchedOffer?.offerReference}
                    </strong> matches a record associated with{' '}
                    <strong className="text-white">
                      {reconciliation.matchedOffer?.companyName}
                    </strong>.
                    The submitted details checked by this application align with that record. This is not independent employer authentication.
                  </p>
                </div>
              )}

              {reconciliation.status === 'discrepancy' && (
                <div className="space-y-2 text-xs text-rose-200">
                  <div className="font-bold text-sm text-white flex items-center gap-1.5">
                    <AlertTriangle className="w-4 h-4 text-rose-400" />
                    Differences between submitted details and registry record
                  </div>

                  <p className="text-[11px] leading-relaxed text-rose-300">
                    The reference exists in the OfferTrust registry, but some submitted details do not match:
                  </p>

                  <div className="space-y-1 p-2.5 rounded-lg bg-rose-950/60 border border-rose-800 text-[11px] text-rose-200">
                    {reconciliation.discrepancies?.map((difference, index) => (
                      <div key={index} className="flex items-start gap-1.5">
                        <span className="text-rose-400 font-bold">•</span>
                        <span>{difference}</span>
                      </div>
                    ))}
                  </div>

                  <p className="text-[10px] text-rose-300/90">
                    Contact the employer through independently obtained official contact details before relying on the offer.
                  </p>
                </div>
              )}

              {reconciliation.status === 'unregistered' && (
                <div className="space-y-1.5 text-xs text-amber-200">
                  <div className="font-bold text-sm text-white">
                    No matching OfferTrust record
                  </div>
                  <p className="text-[11px] leading-relaxed opacity-90">
                    No record for reference{' '}
                    <strong className="font-mono text-white">{offerReference}</strong>{' '}
                    was found in the registry data available to this application. This does not prove that the employer has not issued the offer.
                  </p>
                </div>
              )}

              {reconciliation.matchedOffer && (
                <div className="rounded-xl overflow-hidden border border-slate-800 bg-slate-950/80 text-xs">
                  <div className="px-3 py-1.5 bg-slate-900 border-b border-slate-800 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Record Comparison
                  </div>

                  <table className="w-full text-left text-[11px]">
                    <thead>
                      <tr className="border-b border-slate-800/80 text-slate-500 font-semibold">
                        <th className="py-1.5 px-3">Field</th>
                        <th className="py-1.5 px-3">Submitted</th>
                        <th className="py-1.5 px-3">Registry</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60 font-mono">
                      <tr>
                        <td className="py-1.5 px-3 text-slate-400 font-sans">Reference</td>
                        <td className="py-1.5 px-3 text-white">{offerReference}</td>
                        <td className="py-1.5 px-3 text-blue-300">
                          {reconciliation.matchedOffer.offerReference}
                        </td>
                      </tr>

                      <tr>
                        <td className="py-1.5 px-3 text-slate-400 font-sans">Compensation</td>
                        <td
                          className={`py-1.5 px-3 font-bold ${reconciliation.matchedOffer.salaryAmount !== salaryAmount
                            ? 'text-rose-400'
                            : 'text-emerald-400'
                            }`}
                        >
                          {formatCurrency(salaryAmount, currency)}
                        </td>
                        <td className="py-1.5 px-3 text-slate-200">
                          {formatCurrency(
                            reconciliation.matchedOffer.salaryAmount,
                            reconciliation.matchedOffer.currency
                          )}
                        </td>
                      </tr>

                      <tr>
                        <td className="py-1.5 px-3 text-slate-400 font-sans">Registry entry</td>
                        <td className="py-1.5 px-3 text-slate-300 font-sans">
                          {recruiterEmail}
                        </td>
                        <td className="py-1.5 px-3 text-slate-200 font-sans">
                          {reconciliation.matchedOffer.registeredByHRName}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              )}

              {verifiedResult && (
                <div className="pt-2 flex justify-end">
                  <button
                    onClick={() => onSelectOffer(verifiedResult)}
                    className="px-3 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-lg transition-colors flex items-center gap-1.5"
                  >
                    <span>View Analysis Details</span>
                    <Eye className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          )}

          {verifiedResult && !reconciliation && (
            <div className="glass-card p-5 rounded-2xl space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-xs font-bold text-white">Analysis Result</span>
                <span className="text-xs font-mono font-bold text-blue-400">
                  {verifiedResult.status}
                </span>
              </div>
              <p className="text-xs text-slate-300">
                {verifiedResult.summaryNotes}
              </p>
            </div>
          )}

          <div className="p-3 rounded-xl bg-slate-950/50 border border-slate-800 flex items-start gap-2">
            <AlertTriangle className="w-3.5 h-3.5 text-amber-400 mt-0.5 shrink-0" />
            <p className="text-[10px] leading-relaxed text-slate-400">
              OfferTrust provides preliminary, rule-based indicators. A low-risk result is not proof of authenticity. Confirm employment offers directly with the employer using independently sourced contact information.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
