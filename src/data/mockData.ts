import { 
  OfferDocument, 
  FraudReport, 
  BlacklistEntry, 
  CandidateConsentSettings, 
  VerificationStats,
  CompanyProfile,
  CompanyRegisteredOffer
} from '../types';

export const INITIAL_OFFERS: OfferDocument[] = [
  {
    id: 'off-001',
    offerId: 'GOOG-SWE2-2024-9102',
    candidateName: 'Alex Mercer',
    candidateEmail: 'alex.mercer.dev@gmail.com',
    companyName: 'Google LLC',
    claimedDomain: 'google.com',
    recruiterName: 'Sarah Jenkins',
    recruiterEmail: 'sjenkins@google.com',
    position: 'Senior Software Engineer (L5)',
    department: 'Cloud Infrastructure & Core Systems',
    location: 'Mountain View, CA / Hybrid',
    salary: {
      amount: 195000,
      currency: 'USD',
      period: 'annual',
      isDisclosed: true,
      signingBonus: 35000
    },
    joiningDate: '2025-02-15',
    issueDate: '2024-11-20',
    uploadedAt: '2024-11-22T09:30:00Z',
    sha256Hash: 'a8b72e947c6145398d904724aef0c8d195a63901b0f15c7e12368940efbd9a21',
    status: 'Verified',
    riskScore: 6, // 6% risk = 94% trust
    riskLevel: 'Low',
    isDuplicate: false,
    documentType: 'PDF',
    verificationBadgeId: 'OT-CERT-GOOG-8812',
    summaryNotes: 'All cryptographic and domain authentications passed. Official enterprise signing cert matched Google LLC corporate key repository.',
    checks: [
      {
        id: 'chk-1',
        name: 'Cryptographic Integrity & SHA-256 Check',
        category: 'cryptographic',
        status: 'passed',
        scoreImpact: -25,
        details: 'SHA-256 hash computed successfully. Unique document fingerprint with zero prior collisions.'
      },
      {
        id: 'chk-2',
        name: 'Recruiter Domain & MX/DKIM Validation',
        category: 'domain',
        status: 'passed',
        scoreImpact: -30,
        details: 'Domain "google.com" is an authenticated Fortune 500 employer domain with valid SPF/DKIM records.'
      },
      {
        id: 'chk-3',
        name: 'Advance Fee & Security Deposit Detection',
        category: 'financial',
        status: 'passed',
        scoreImpact: -20,
        details: 'No advance payment requests, training fee demands, or equipment purchase clauses detected.'
      },
      {
        id: 'chk-4',
        name: 'Entity Registration & Blacklist Screen',
        category: 'compliance',
        status: 'passed',
        scoreImpact: -15,
        details: 'Employer entity is in good standing. 0 reports in OfferTrust National Blacklist Database.'
      },
      {
        id: 'chk-5',
        name: 'Compensation Range Benchmark',
        category: 'financial',
        status: 'passed',
        scoreImpact: -10,
        details: 'Base salary of $195k aligns within 92nd percentile for Senior SWE role in Mountain View, CA.'
      }
    ],
    rawTextPreview: `GOOGLE LLC - FORMAL EMPLOYMENT OFFER
Date: November 20, 2024
To: Alex Mercer (alex.mercer.dev@gmail.com)
Position: Senior Software Engineer (Level 5) - Cloud Infrastructure
Reporting to: Director of Engineering, Mountain View Campus

We are pleased to extend this offer of employment with Google LLC.
- Base Compensation: $195,000 per annum
- Sign-on Incentive: $35,000 (payable in first pay cycle)
- Equity Grant: Target GSU value of $220,000 over 4-year standard schedule
- Anticipated Start Date: February 15, 2025
- Benefits: Full comprehensive medical, dental, 401(k) matching, and hybrid work stipend

Signed,
Sarah Jenkins, Senior Talent Partner, Google LLC
Official Certificate Fingerprint: a8b72e947c6145398d904724aef0c8d195a63901b0f15c7e12368940efbd9a21`
  },
  {
    id: 'off-002',
    offerId: 'AMZN-REMOTE-FRAUD-4019',
    candidateName: 'Priya Sharma',
    candidateEmail: 'priya.s.careers@outlook.com',
    companyName: 'Amazon Web Services (Impersonated)',
    claimedDomain: 'amazon-hiring-career.info',
    recruiterName: 'Robert Vance (Fake Recruiter)',
    recruiterEmail: 'robert@amazon-hiring-career.info',
    position: 'Remote Cloud Operations Associate',
    department: 'Global Operations',
    location: 'Fully Remote',
    salary: {
      amount: 140000,
      currency: 'USD',
      period: 'annual',
      isDisclosed: true,
      signingBonus: 10000
    },
    joiningDate: '2024-12-01',
    issueDate: '2024-11-18',
    uploadedAt: '2024-11-21T14:15:00Z',
    sha256Hash: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
    status: 'Flagged',
    riskScore: 94,
    riskLevel: 'Critical',
    isDuplicate: false,
    documentType: 'PDF',
    summaryNotes: 'CRITICAL ALERT: Typosquatting recruiter domain detected. Offer letter includes an illegal $650 home office equipment reimbursement scam clause.',
    checks: [
      {
        id: 'chk-201',
        name: 'Domain Authenticity & Typosquatting Analysis',
        category: 'domain',
        status: 'failed',
        scoreImpact: 45,
        details: 'Sender domain "amazon-hiring-career.info" was registered 14 days ago via anonymous registrar. Official Amazon domain is amazon.com.'
      },
      {
        id: 'chk-202',
        name: 'Advance Fee Scam Heuristic',
        category: 'financial',
        status: 'failed',
        scoreImpact: 35,
        details: 'Section 4 requires candidate to wire $650 via Zelle / Crypto to "Authorized Hardware Vendor" prior to first working day.'
      },
      {
        id: 'chk-203',
        name: 'Recruiter Identity Cross-Reference',
        category: 'compliance',
        status: 'failed',
        scoreImpact: 20,
        details: 'Recruiter name "Robert Vance" does not exist in Amazon corporate directory. Phone origin traces to VOIP disposable carrier.'
      },
      {
        id: 'chk-204',
        name: 'Legal Letterhead & Watermark Forensics',
        category: 'metadata',
        status: 'warning',
        scoreImpact: 15,
        details: 'Amazon logo shows artifact distortion from low-resolution web copy. Font kerning does not conform to Amazon corporate typography.'
      }
    ],
    rawTextPreview: `AMAZON WEB SERVICES (AWS) - EMPLOYMENT CONTRACT
Letter Reference: AMZN-REMOTE-FRAUD-4019
Candidate: Priya Sharma

Congratulations! You have been selected without telephonic interview based on your profile.
Role: Remote Cloud Operations Associate
Salary: $140,000 / year + $10,000 Sign-on

MANDATORY ONBOARDING PROCEDURE:
To deliver your Apple MacBook Pro M3 and cryptographic dual-monitor workstation, you must transfer a refundable security deposit of $650.00 to our verified equipment logistics coordinator via Zelle/Wire within 24 hours of signing.

Send confirmation to: robert@amazon-hiring-career.info`
  },
  {
    id: 'off-003',
    offerId: 'TCS-CONSULTING-DUP-7718',
    candidateName: 'Rohan Verma',
    candidateEmail: 'rohan.verma99@gmail.com',
    companyName: 'Tata Consultancy Services (Unverified)',
    claimedDomain: 'tcs-careers-portal.site',
    recruiterName: 'Deepak Joshi (Apex Placement Agency)',
    recruiterEmail: 'djoshi@tcs-careers-portal.site',
    position: 'Systems Analyst',
    department: 'Enterprise Application Services',
    location: 'Bangalore, India',
    salary: {
      amount: 1150000,
      currency: 'INR',
      period: 'annual',
      isDisclosed: true
    },
    joiningDate: '2025-01-10',
    issueDate: '2024-11-15',
    uploadedAt: '2024-11-23T11:45:00Z',
    sha256Hash: '5e884898da28047151d0e56f8dc6292773603d0d6aabbdd62a11ef721d1542d8',
    status: 'Flagged',
    riskScore: 88,
    riskLevel: 'High',
    isDuplicate: true,
    duplicateOfId: 'off-005-prior',
    duplicateCandidateName: 'Kavita Nair (Scanned 3 days ago)',
    documentType: 'PDF',
    summaryNotes: 'DUPLICATE DOCUMENT COLLISION: The exact binary SHA-256 hash was previously uploaded for candidate "Kavita Nair". Reused fraudulent offer template.',
    checks: [
      {
        id: 'chk-301',
        name: 'SHA-256 Hash Duplicate Detection',
        category: 'cryptographic',
        status: 'failed',
        scoreImpact: 50,
        details: 'EXACT HASH MATCH: 5e884898da280471... matches existing offer issued to another candidate. Indicative of mass fraudulent offer letter mills.'
      },
      {
        id: 'chk-302',
        name: 'Blacklist Entity Cross-Check',
        category: 'compliance',
        status: 'failed',
        scoreImpact: 30,
        details: 'Domain "tcs-careers-portal.site" and agency "Apex Placement" are flagged as Active Threat in OfferTrust Blacklist.'
      },
      {
        id: 'chk-303',
        name: 'Processing Fee Clause Detected',
        category: 'financial',
        status: 'failed',
        scoreImpact: 20,
        details: 'Demands ₹7,500 "Pre-Onboarding Background Verification Fee" payable to private UPI ID.'
      }
    ],
    rawTextPreview: `TATA CONSULTANCY SERVICES - PROVISIONAL APPOINTMENT
Ref: TCS/EAS/2024/7718
Candidate: Rohan Verma
Role: Systems Analyst
Compensation: INR 11,50,000 CTC

NOTE: Background verification gate requires verification voucher processing fee of INR 7,500 payable to onboarding agent. Non-refundable upon document issuance.`
  },
  {
    id: 'off-004',
    offerId: 'MSFT-CORE-SWE-1029',
    candidateName: 'Elena Rostova',
    candidateEmail: 'elena.rostova.code@outlook.com',
    companyName: 'Microsoft Corporation',
    claimedDomain: 'microsoft.com',
    recruiterName: 'David Chen',
    recruiterEmail: 'david.chen@microsoft.com',
    position: 'Software Engineer II (Level 61)',
    department: 'Azure AI & Semantic Kernel Platform',
    location: 'Redmond, WA / Hybrid',
    salary: {
      amount: 168000,
      currency: 'USD',
      period: 'annual',
      isDisclosed: true,
      signingBonus: 25000
    },
    joiningDate: '2025-01-20',
    issueDate: '2024-11-25',
    uploadedAt: '2024-11-26T16:20:00Z',
    sha256Hash: '3f786850e387550fdab836ed7e6dc881de23001b70e87038c01362214cb29588',
    status: 'Verified',
    riskScore: 4,
    riskLevel: 'Low',
    isDuplicate: false,
    documentType: 'PDF',
    verificationBadgeId: 'OT-CERT-MSFT-4401',
    summaryNotes: 'Enterprise cryptographic verification confirmed. Recruiter email verified through Microsoft tenant Azure AD federation.',
    checks: [
      {
        id: 'chk-401',
        name: 'Microsoft Cryptographic Tenant Token',
        category: 'cryptographic',
        status: 'passed',
        scoreImpact: -30,
        details: 'Valid X.509 Microsoft Digital Signature embedded in PDF metadata.'
      },
      {
        id: 'chk-402',
        name: 'Official Domain Verification',
        category: 'domain',
        status: 'passed',
        scoreImpact: -30,
        details: 'Originates from verified corporate domain microsoft.com with valid DMARC enforcement.'
      },
      {
        id: 'chk-403',
        name: 'Financial Safeguard Verification',
        category: 'financial',
        status: 'passed',
        scoreImpact: -20,
        details: 'Standard institutional employment terms. Zero fees, clear stock vesting and benefits.'
      }
    ],
    rawTextPreview: `MICROSOFT CORPORATION - FORMAL OFFER OF EMPLOYMENT
Candidate: Elena Rostova
Role: Software Engineer II (Azure AI Platform)
Base Salary: $168,000 USD Annual
Sign-on Bonus: $25,000 USD
Location: Redmond, WA (Hybrid - 30% In Office)
Start Date: January 20, 2025`
  },
  {
    id: 'off-005',
    offerId: 'STRIPE-PAY-SWE-5521',
    candidateName: 'Marcus Bennett',
    candidateEmail: 'marcus.b@fastmail.com',
    companyName: 'Stripe, Inc.',
    claimedDomain: 'stripe.com',
    recruiterName: 'Claire Laurent',
    recruiterEmail: 'claurent@stripe.com',
    position: 'Staff Infrastructure Engineer',
    department: 'Global Payments & Settlement Engine',
    location: 'San Francisco, CA / Remote',
    salary: {
      amount: 235000,
      currency: 'USD',
      period: 'annual',
      isDisclosed: true,
      signingBonus: 50000
    },
    joiningDate: '2025-03-01',
    issueDate: '2024-11-28',
    uploadedAt: '2024-11-28T18:00:00Z',
    sha256Hash: '9f83c60518b48b252b4c1356f8ec35e5008a268370e5ec88315b263e2b149002',
    status: 'Pending',
    riskScore: 22,
    riskLevel: 'Low',
    isDuplicate: false,
    documentType: 'PDF',
    summaryNotes: 'Automated heuristics passed. Awaiting secondary human recruiter verification callback from Stripe Talent Operations.',
    checks: [
      {
        id: 'chk-501',
        name: 'Domain MX & Header Validation',
        category: 'domain',
        status: 'passed',
        scoreImpact: -20,
        details: 'Domain stripe.com is legitimate. MX records verified.'
      },
      {
        id: 'chk-502',
        name: 'External HR Registry Ping',
        category: 'compliance',
        status: 'warning',
        scoreImpact: 10,
        details: 'Stripe HR automated token exchange is queued for final manual cryptographic audit.'
      }
    ],
    rawTextPreview: `STRIPE, INC. - EMPLOYMENT AGREEMENT (CONFIDENTIAL)
Candidate: Marcus Bennett
Position: Staff Infrastructure Engineer
Salary: $235,000 USD Annual + $50,000 Sign-on bonus + RSU grant
Target Start: March 1, 2025`
  }
];

export const INITIAL_FRAUD_REPORTS: FraudReport[] = [
  {
    id: 'rep-101',
    reportNumber: 'FR-2024-8841',
    reporterName: 'Karthik Rao',
    reporterEmail: 'karthik.rao@gmail.com',
    isAnonymous: false,
    targetEntity: 'Apex Placement Agency (claiming Google affiliate)',
    impersonatedBrand: 'Google',
    scamType: 'Advance Fee / Equipment Deposit',
    suspiciousContact: '+91 98450 11234 / hr@google-careers-portal.site',
    demandedAmount: {
      amount: 250,
      currency: 'USD'
    },
    description: 'Received an offer letter with Google letterhead after only a Telegram text interview. The recruiter demanded $250 for "Courier & Insurance of Corporate MacBook Pro". Provided an Indian UPI QR code for payment.',
    evidenceUrls: ['offer_letter_telegram_screen.png', 'upi_payment_request_receipt.pdf'],
    status: 'Confirmed Scam',
    submittedAt: '2024-11-20T10:30:00Z',
    upvotesCount: 38,
    investigatorNotes: 'Domain seized by registrar after abuse notice. Confirmed fraudulent syndication targeting college graduates.',
    riskSeverity: 'Critical'
  },
  {
    id: 'rep-102',
    reportNumber: 'FR-2024-8842',
    reporterName: 'Anonymous Candidate',
    reporterEmail: 'confidential@offertrust.org',
    isAnonymous: true,
    targetEntity: 'Global Tech Solutions UK Ltd',
    impersonatedBrand: 'Infosys',
    scamType: 'Identity Theft / PII Harvesting',
    suspiciousContact: 'onboarding@infosys-talent-portal.net',
    description: 'Website clone of Infosys career portal requesting full scans of Passport, Driver License, Social Security Number, and Mother Maiden Name before scheduling an interview.',
    evidenceUrls: ['fake_portal_phishing_url.txt'],
    status: 'Confirmed Scam',
    submittedAt: '2024-11-22T15:45:00Z',
    upvotesCount: 24,
    investigatorNotes: 'Phishing domain reported to Google Safe Browsing and Cloudflare abuse desk.',
    riskSeverity: 'High'
  },
  {
    id: 'rep-103',
    reportNumber: 'FR-2024-8843',
    reporterName: 'Emily Watson',
    reporterEmail: 'emily.w@yahoo.com',
    isAnonymous: false,
    targetEntity: 'Robert Vance (WhatsApp Talent Scout)',
    impersonatedBrand: 'Amazon Web Services',
    scamType: 'WhatsApp / Telegram Job Scam',
    suspiciousContact: '+1 (415) 890-4412 / robert@amazon-hiring-career.info',
    demandedAmount: {
      amount: 650,
      currency: 'USD'
    },
    description: 'Recruiter contacted on WhatsApp offering $140,000 remote cloud job with zero technical interviews. Sent PDF offer letter demanding $650 equipment deposit.',
    evidenceUrls: ['whatsapp_chat_transcript.pdf', 'fake_aws_offer.pdf'],
    status: 'Confirmed Scam',
    submittedAt: '2024-11-23T08:15:00Z',
    upvotesCount: 47,
    investigatorNotes: 'Matches OfferTrust flagged offer AMZN-REMOTE-FRAUD-4019. Active scam ring operating out of VOIP numbers.',
    riskSeverity: 'Critical'
  },
  {
    id: 'rep-104',
    reportNumber: 'FR-2024-8844',
    reporterName: 'Sanjay Patel',
    reporterEmail: 'sanjay.patel.swe@gmail.com',
    isAnonymous: false,
    targetEntity: 'CloudMatrix Staffing LLC',
    impersonatedBrand: 'Direct Hire / Startup',
    scamType: 'Fake Interview Portal',
    suspiciousContact: 'interviews@cloudmatrix-onboarding.tech',
    description: 'Requires candidates to download a custom "Screen Recording & Proctored Interview Tool" exe file which Windows Defender flagged as Trojan Stealer malware.',
    evidenceUrls: ['virustotal_analysis_report.pdf'],
    status: 'Escalated to Cyber Cell',
    submittedAt: '2024-11-25T12:00:00Z',
    upvotesCount: 56,
    investigatorNotes: 'Malware sample submitted to CERT-In and US CISA. Binary contains keylogger and browser session cookie extraction payload.',
    riskSeverity: 'Critical'
  },
  {
    id: 'rep-105',
    reportNumber: 'FR-2024-8845',
    reporterName: 'Maria Garcia',
    reporterEmail: 'mgarcia.designer@gmail.com',
    isAnonymous: false,
    targetEntity: 'DesignTalent Partners UK',
    impersonatedBrand: 'Figma',
    scamType: 'Brand Impersonation',
    suspiciousContact: 'hr@figma-creative-careers.co.uk',
    description: 'Fake creative director sending unsolicited freelance contracts requesting bank details for international direct deposit before any work is assigned.',
    evidenceUrls: ['contract_screenshot.png'],
    status: 'Under Review',
    submittedAt: '2024-11-27T17:20:00Z',
    upvotesCount: 12,
    investigatorNotes: 'Under active investigation by OfferTrust security analyst team.',
    riskSeverity: 'Medium'
  }
];

export const INITIAL_BLACKLIST: BlacklistEntry[] = [
  {
    id: 'blk-001',
    entityName: 'Apex Global Placements / Google Careers Portal Clone',
    impersonatedBrand: 'Google',
    flaggedDomains: ['google-careers-portal.site', 'google-hiring-online.org', 'apexglobal-talent.in'],
    flaggedContacts: ['hr@google-careers-portal.site', '+91 98450 11234', 'Telegram: @GoogleHR_Desk'],
    threatType: 'Advance Fee / Equipment Deposit',
    riskLevel: 'Critical',
    evidenceSummary: 'Syndicate issuing fake Google offers demanding $250 - $400 for IT logistics and training kit. Operates fake Telegram channels.',
    firstReportedDate: '2024-08-14',
    verifiedVictimsCount: 42,
    status: 'Active Blacklist',
    associatedHashes: ['a9993e364706816aba3e25717850c26c9cd0d89d', '5e884898da28047151d0e56f8dc6292773603d0d']
  },
  {
    id: 'blk-002',
    entityName: 'Robert Vance Fraud Ring / Amazon Hiring Info',
    impersonatedBrand: 'Amazon Web Services',
    flaggedDomains: ['amazon-hiring-career.info', 'aws-workstation-dispatch.com'],
    flaggedContacts: ['robert@amazon-hiring-career.info', '+1 (415) 890-4412'],
    threatType: 'Advance Fee / Equipment Deposit',
    riskLevel: 'Critical',
    evidenceSummary: 'Uses WhatsApp to send unprompted high-salary job offers ($140k+) and demands $650 home office equipment wire transfer via Zelle.',
    firstReportedDate: '2024-10-02',
    verifiedVictimsCount: 68,
    status: 'Active Blacklist',
    associatedHashes: ['e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855']
  },
  {
    id: 'blk-003',
    entityName: 'TCS Fake Interview Desk',
    impersonatedBrand: 'Tata Consultancy Services',
    flaggedDomains: ['tcs-careers-portal.site', 'tcs-onboarding-desk.in'],
    flaggedContacts: ['onboarding@tcs-careers-portal.site', '+91 91234 56789'],
    threatType: 'Advance Fee / Equipment Deposit',
    riskLevel: 'High',
    evidenceSummary: 'Reuses a single fake appointment letter template with duplicated SHA-256 hash across hundreds of college candidates, charging ₹7,500 background verification fee.',
    firstReportedDate: '2024-09-19',
    verifiedVictimsCount: 89,
    status: 'Active Blacklist',
    associatedHashes: ['5e884898da28047151d0e56f8dc6292773603d0d6aabbdd62a11ef721d1542d8']
  },
  {
    id: 'blk-004',
    entityName: 'CloudMatrix Staffing Malware Distributor',
    impersonatedBrand: 'Direct Hire / Startups',
    flaggedDomains: ['cloudmatrix-onboarding.tech', 'proctor-secure-test.live'],
    flaggedContacts: ['interviews@cloudmatrix-onboarding.tech'],
    threatType: 'Fake Interview Portal',
    riskLevel: 'Critical',
    evidenceSummary: 'Tricks software engineers into installing a Trojan/Stealer disguised as a video proctoring test app for technical interviews.',
    firstReportedDate: '2024-11-05',
    verifiedVictimsCount: 19,
    status: 'Active Blacklist',
    associatedHashes: ['c123456789abcdef0123456789abcdef01234567']
  },
  {
    id: 'blk-005',
    entityName: 'TalentBridge HR Recruitment Consultants',
    impersonatedBrand: 'Various Tech Firms',
    flaggedDomains: ['talentbridge-hiring.net'],
    flaggedContacts: ['contact@talentbridge-hiring.net'],
    threatType: 'Identity Theft / PII Harvesting',
    riskLevel: 'Medium',
    evidenceSummary: 'Harvests candidate passport details, credit scores, and bank account numbers under the guise of pre-employment background clearance.',
    firstReportedDate: '2024-10-28',
    verifiedVictimsCount: 15,
    status: 'Under Review',
    associatedHashes: []
  }
];

export const DEFAULT_CONSENT_SETTINGS: CandidateConsentSettings = {
  hideExactSalary: true,
  redactPersonalPII: false,
  allowAggregatedBenchmarking: true,
  requireOneTimePin: false,
  allowedViewerScope: 'verified_recruiters_only',
  customWatermarkText: 'VERIFIED VIA OFFERTRUST - FOR RECRUITER AUDIT ONLY',
  maskEmail: false,
  maskPhone: true,
  redactionMaskColor: 'dark'
};

export const INITIAL_STATS: VerificationStats = {
  totalScanned: 1428,
  verifiedCount: 1042,
  flaggedCount: 326,
  pendingCount: 60,
  duplicateDetectedCount: 184,
  fraudRiskIndex: 23.4, // out of 100
  scamLossPreventedUsd: 486500,
  activeBlacklistCount: 38,
  scannedToday: 47
};

export const INITIAL_COMPANIES: CompanyProfile[] = [
  {
    id: 'comp-001',
    name: 'Google LLC',
    registrationNumber: 'US-DE-C2881902',
    officialDomain: 'google.com',
    corporateEmail: 'talent-ops@google.com',
    headquarters: '1600 Amphitheatre Pkwy, Mountain View, CA',
    verificationStatus: 'Verified',
    submittedAt: '2024-05-10T08:00:00Z',
    verifiedAt: '2024-05-12T14:30:00Z',
    proofDocumentName: 'google_delaware_certificate_of_incorporation.pdf',
    verificationNotes: 'Official D&B number matched and DNS TXT verification token confirmed by Platform Administrator.',
    authorizedHRs: [
      {
        id: 'hr-001',
        name: 'Sarah Jenkins',
        email: 'sjenkins@google.com',
        department: 'Cloud & Infrastructure Talent Acquisition',
        authorizedDate: '2024-06-01',
        status: 'Active',
        authorizedBy: 'Google Legal & Security Team'
      },
      {
        id: 'hr-002',
        name: 'David Marcus',
        email: 'dmarcus@google.com',
        department: 'Core Engineering Recruiting',
        authorizedDate: '2024-07-15',
        status: 'Active',
        authorizedBy: 'Google Talent Operations'
      }
    ]
  },
  {
    id: 'comp-002',
    name: 'Stripe, Inc.',
    registrationNumber: 'US-DE-STR4401',
    officialDomain: 'stripe.com',
    corporateEmail: 'talent@stripe.com',
    headquarters: '354 Oyster Point Blvd, South San Francisco, CA',
    verificationStatus: 'Pending Review',
    submittedAt: '2024-11-27T10:00:00Z',
    proofDocumentName: 'stripe_inc_corporate_filing_2024.pdf',
    verificationNotes: 'Awaiting platform administrator review of company registration documents.',
    authorizedHRs: [
      {
        id: 'hr-003',
        name: 'Claire Laurent',
        email: 'claurent@stripe.com',
        department: 'Global Payments Recruiting',
        authorizedDate: '2024-11-27',
        status: 'Active',
        authorizedBy: 'Stripe Talent Admin'
      }
    ]
  },
  {
    id: 'comp-003',
    name: 'Tata Consultancy Services',
    registrationNumber: 'IN-MH-TCS1968',
    officialDomain: 'tcs.com',
    corporateEmail: 'corporate.hiring@tcs.com',
    headquarters: 'TCS House, Raveline Street, Mumbai, India',
    verificationStatus: 'Verified',
    submittedAt: '2024-04-01T09:00:00Z',
    verifiedAt: '2024-04-03T11:00:00Z',
    proofDocumentName: 'tcs_mca_certificate.pdf',
    verificationNotes: 'CIN L22210MH1995PLC084781 verified via Ministry of Corporate Affairs.',
    authorizedHRs: [
      {
        id: 'hr-004',
        name: 'Meera Sen',
        email: 'meera.sen@tcs.com',
        department: 'Enterprise Application Services HR',
        authorizedDate: '2024-04-10',
        status: 'Active',
        authorizedBy: 'TCS Corporate HR'
      }
    ]
  },
  {
    id: 'comp-004',
    name: 'Apex Placement Agency (Unverified Entity)',
    registrationNumber: 'UNKNOWN-REG-000',
    officialDomain: 'careers-apexglobal.com',
    corporateEmail: 'contact@careers-apexglobal.com',
    headquarters: 'Unregistered Virtual Office, Bengaluru',
    verificationStatus: 'Rejected',
    submittedAt: '2024-11-15T12:00:00Z',
    proofDocumentName: 'suspicious_tax_receipt.png',
    verificationNotes: 'REJECTED: Entity flagged for mass advance-fee scam reports. Added to OfferTrust Blacklist.',
    authorizedHRs: []
  }
];

export const INITIAL_REGISTERED_OFFERS: CompanyRegisteredOffer[] = [
  {
    id: 'reg-001',
    companyId: 'comp-001',
    companyName: 'Google LLC',
    offerReference: 'GOOG-SWE2-2024-9102',
    candidateIdentifier: 'alex.mercer.dev@gmail.com',
    role: 'Senior Software Engineer (L5)',
    salaryAmount: 195000,
    currency: 'USD',
    issueDate: '2024-11-20',
    expiryDate: '2025-01-15',
    registeredByHRName: 'Sarah Jenkins',
    registeredByHREmail: 'sjenkins@google.com',
    registeredAt: '2024-11-20T10:00:00Z',
    candidateMatchStatus: 'Matched',
    sha256Fingerprint: 'a8b72e947c6145398d904724aef0c8d195a63901b0f15c7e12368940efbd9a21'
  },
  {
    id: 'reg-002',
    companyId: 'comp-002',
    companyName: 'Stripe, Inc.',
    offerReference: 'STRIPE-PAY-SWE-5521',
    candidateIdentifier: 'marcus.b@fastmail.com',
    role: 'Staff Infrastructure Engineer',
    salaryAmount: 235000,
    currency: 'USD',
    issueDate: '2024-11-28',
    expiryDate: '2025-01-30',
    registeredByHRName: 'Claire Laurent',
    registeredByHREmail: 'claurent@stripe.com',
    registeredAt: '2024-11-28T14:30:00Z',
    candidateMatchStatus: 'Unclaimed',
    sha256Fingerprint: '9f83c60518b48b252b4c1356f8ec35e5008a268370e5ec88315b263e2b149002'
  },
  {
    id: 'reg-003',
    companyId: 'comp-003',
    companyName: 'Tata Consultancy Services',
    offerReference: 'TCS-LEGIT-ENG-3001',
    candidateIdentifier: 'priya.s.careers@outlook.com',
    role: 'Systems Engineer',
    salaryAmount: 900000,
    currency: 'INR',
    issueDate: '2024-11-10',
    expiryDate: '2024-12-30',
    registeredByHRName: 'Meera Sen',
    registeredByHREmail: 'meera.sen@tcs.com',
    registeredAt: '2024-11-10T09:00:00Z',
    candidateMatchStatus: 'Unclaimed'
  }
];

export const SAMPLE_OFFER_TEMPLATES = [
  {
    name: 'Legitimate Google L5 Offer Letter (PDF Format)',
    type: 'legit' as const,
    company: 'Google LLC',
    candidate: 'Jordan Lee',
    email: 'jordan.lee@example.com',
    role: 'Senior Staff Software Engineer',
    domain: 'google.com',
    salary: 210000,
    currency: 'USD',
    text: `GOOGLE LLC
1600 Amphitheatre Parkway, Mountain View, CA 94043
OFFER OF EMPLOYMENT
Candidate: Jordan Lee
Role: Senior Staff Software Engineer
Base Salary: $210,000 USD / year
Signing Bonus: $40,000 USD
Start Date: March 1, 2025
Verified Recruiter: talent-ops@google.com
Digital Cert: Passed corporate key audit.`
  },
  {
    name: 'Suspicious Phishing Offer (Fake Domain & Advance Fee)',
    type: 'phishing' as const,
    company: 'Microsoft Technologies (Unverified)',
    candidate: 'Samantha Cole',
    email: 'scole@freemail.com',
    role: 'Remote Cloud Specialist',
    domain: 'microsoft-careers-portal.live',
    salary: 165000,
    currency: 'USD',
    text: `MICROSOFT CAREERS GLOBAL INC
Notice: Samantha Cole
Position: Remote Cloud Specialist
Compensation: $165,000 / year
SECURITY DEPOSIT CLAUSE: You are required to deposit $499 via Western Union / Wire to our equipment distribution agent prior to laptop dispatch.
Email: hr@microsoft-careers-portal.live`
  },
  {
    name: 'Duplicate Mass-Scam Offer Letter (SHA-256 Collision)',
    type: 'duplicate' as const,
    company: 'Tata Consultancy Services (Unverified)',
    candidate: 'Aditya Rao',
    email: 'aditya.rao.work@gmail.com',
    role: 'Systems Analyst',
    domain: 'tcs-careers-portal.site',
    salary: 1150000,
    currency: 'INR',
    text: `TATA CONSULTANCY SERVICES - PROVISIONAL APPOINTMENT
Ref: TCS/EAS/2024/7718
Candidate: Rohan Verma
Role: Systems Analyst
Compensation: INR 11,50,000 CTC

NOTE: Background verification gate requires verification voucher processing fee of INR 7,500 payable to onboarding agent. Non-refundable upon document issuance.`
  }
];
