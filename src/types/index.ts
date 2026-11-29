export type VerificationStatus = 'Verified' | 'Flagged' | 'Pending';

export type RiskLevel = 'Low' | 'Medium' | 'High' | 'Critical';

export type ScamType = 
  | 'Advance Fee / Equipment Deposit'
  | 'Brand Impersonation'
  | 'Fake Domain / Phishing'
  | 'Identity Theft / PII Harvesting'
  | 'WhatsApp / Telegram Job Scam'
  | 'Fake Interview Portal';

export type ReportStatus = 'Under Review' | 'Confirmed Scam' | 'Dismissed' | 'Escalated to Cyber Cell';

export type BlacklistStatus = 'Active Blacklist' | 'Under Review' | 'Resolved / Disputed';

export interface VerificationCheck {
  id: string;
  name: string;
  category: 'cryptographic' | 'domain' | 'financial' | 'metadata' | 'compliance';
  status: 'passed' | 'warning' | 'failed';
  scoreImpact: number; // e.g. +20 or -40
  details: string;
  evidence?: string;
}

export interface OfferDocument {
  id: string;
  offerId: string;
  candidateName: string;
  candidateEmail: string;
  companyName: string;
  claimedDomain: string;
  recruiterName: string;
  recruiterEmail: string;
  position: string;
  department: string;
  location: string;
  salary: {
    amount: number;
    currency: string;
    period: 'annual' | 'monthly';
    isDisclosed: boolean;
    signingBonus?: number;
  };
  joiningDate: string;
  issueDate: string;
  uploadedAt: string;
  sha256Hash: string;
  status: VerificationStatus;
  riskScore: number; // 0 (safest) - 100 (high risk)
  riskLevel: RiskLevel;
  isDuplicate: boolean;
  duplicateOfId?: string;
  duplicateCandidateName?: string;
  checks: VerificationCheck[];
  summaryNotes: string;
  verificationBadgeId?: string;
  documentType: 'PDF' | 'DOCX' | 'Image' | 'Text';
  rawTextPreview?: string;
}

export interface FraudReport {
  id: string;
  reportNumber: string;
  reporterName: string;
  reporterEmail: string;
  isAnonymous: boolean;
  targetEntity: string;
  impersonatedBrand: string;
  scamType: ScamType;
  suspiciousContact: string;
  demandedAmount?: {
    amount: number;
    currency: string;
  };
  description: string;
  evidenceUrls: string[];
  status: ReportStatus;
  submittedAt: string;
  upvotesCount: number;
  hasUserUpvoted?: boolean;
  investigatorNotes?: string;
  riskSeverity: RiskLevel;
}

export interface BlacklistEntry {
  id: string;
  entityName: string;
  impersonatedBrand: string;
  flaggedDomains: string[];
  flaggedContacts: string[];
  threatType: ScamType;
  riskLevel: RiskLevel;
  evidenceSummary: string;
  firstReportedDate: string;
  verifiedVictimsCount: number;
  status: BlacklistStatus;
  associatedHashes: string[];
}

export interface CandidateConsentSettings {
  hideExactSalary: boolean;
  redactPersonalPII: boolean;
  allowAggregatedBenchmarking: boolean;
  requireOneTimePin: boolean;
  allowedViewerScope: 'public_badge' | 'verified_recruiters_only' | 'strict_audit_only';
  customWatermarkText: string;
  maskEmail: boolean;
  maskPhone: boolean;
  redactionMaskColor: 'dark' | 'blur' | 'hash';
}

export interface VerificationStats {
  totalScanned: number;
  verifiedCount: number;
  flaggedCount: number;
  pendingCount: number;
  duplicateDetectedCount: number;
  fraudRiskIndex: number; // avg score
  scamLossPreventedUsd: number;
  activeBlacklistCount: number;
  scannedToday: number;
}

// Stakeholder Roles & Workflows
export type UserRole = 'candidate' | 'hr_professional' | 'company_admin' | 'platform_admin';

export type CompanyVerificationStatus = 'Verified' | 'Pending Review' | 'Rejected' | 'Unverified';

export interface AuthorizedHRRepresentative {
  id: string;
  name: string;
  email: string;
  department: string;
  authorizedDate: string;
  status: 'Active' | 'Revoked';
  authorizedBy: string;
}

export interface CompanyProfile {
  id: string;
  name: string;
  registrationNumber: string;
  officialDomain: string;
  corporateEmail: string;
  headquarters: string;
  verificationStatus: CompanyVerificationStatus;
  submittedAt?: string;
  verifiedAt?: string;
  proofDocumentName?: string;
  verificationNotes?: string;
  authorizedHRs: AuthorizedHRRepresentative[];
}

export interface CompanyRegisteredOffer {
  id: string;
  companyId: string;
  companyName: string;
  offerReference: string;
  candidateIdentifier: string; // candidate email or full name
  role: string;
  salaryAmount: number;
  currency: string;
  issueDate: string;
  expiryDate?: string;
  registeredByHRName: string;
  registeredByHREmail: string;
  registeredAt: string;
  candidateMatchStatus: 'Unclaimed' | 'Matched' | 'Discrepancy Reported';
  sha256Fingerprint?: string;
}

