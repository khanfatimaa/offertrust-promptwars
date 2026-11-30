# OfferTrust 🛡️
### Recruitment Offer Verification & Fraud Prevention Platform
**Built for the PromptWars – Codex Monarch Hackathon**

OfferTrust is an enterprise-grade recruitment offer verification and fraud prevention platform designed to protect job seekers and employers from fake job offers, advance-fee equipment scams, and recruiter impersonation.

---

## 🚀 Core Features

1. **Dashboard Analytics & Threat Intelligence**
   - Live KPI metrics: Total offers analyzed, authenticity pass rate, flagged fraudulent letters, and cryptographic duplicate collisions.
   - Monthly outcome velocity trends and threat vector breakdown (advance fees, typosquatted domains, WhatsApp scams, malware).
   - Urgent security advisories alerting candidates of emerging recruitment attack patterns.

2. **Offer Verification & Document Preview**
   - Upload offer letters via drag-and-drop (PDF, DOCX, TXT, Images) or test with 1-click pre-configured realistic scenarios (Legitimate Google L5, Phishing AWS Impersonation, Duplicate TCS letter).
   - Live client-side SHA-256 binary hash computation using browser Web Crypto API.
   - Structured preview showing candidate, position, department, compensation, and raw text representation.

3. **Multi-Vector Verification Engine**
   - Simulated 5-stage heuristic verification pipeline:
     1. Cryptographic SHA-256 hashing & signature validation
     2. OfferTrust duplicate collision registry check
     3. Recruiter email & corporate domain MX/DMARC alignment
     4. Advance-fee & laptop courier payment clause detector
     5. Entity blacklist cross-reference
   - Status indicators: `Verified` (emerald), `Flagged` (rose), and `Pending` (amber).
   - Forensics modal with itemized check-by-check scoring breakdown and clear simulated verification labels.

4. **SHA-256 Duplicate Document Collision Detection**
   - Real-time client-side hashing with collision lookup across the OfferTrust registry.
   - Exposes mass fraudulent offer mills where scammers reuse identical offer templates across different candidates.
   - Interactive dual-hash comparator demonstrating the cryptographic avalanche effect.

5. **Community Recruitment Fraud Reports**
   - Report recruitment scams, fake recruiters, and fraudulent interview portals.
   - Attach evidence, document demanded amounts (e.g. laptop deposits), and toggle anonymous reporting.
   - Public incident response feed with status tracking (`Under Review`, `Confirmed Scam`, `Dismissed`, `Escalated to Cyber Cell`) and community corroboration upvotes.

6. **Candidate-Controlled Salary & PII Privacy Vault**
   - Granular privacy toggles:
     - Redact base salary and total CTC from verification certificates
     - Mask personal identifying information (phone, email handle)
     - Enable zero-knowledge aggregated compensation benchmarking
     - Require one-time PIN (OTP) for third-party verifier access
     - Configure custom security watermarks
   - Live interactive credential preview displaying the certificate from an external recruiter's perspective in real-time.

7. **Verification Audit Trail & Ledger**
   - Searchable, filterable historical record of all scanned offers.
   - Filter by status, company, or duplicate state.
   - Instant CSV export of the verification audit ledger.

8. **Recruiter & Entity Blacklist**
   - Curated directory of confirmed scam syndicates, fake recruitment agencies, and phishing domains.
   - Instant Domain & Recruiter Scam Checker tool for instant risk evaluation.
   - Community submission mechanism to flag new suspect entities.

---

## 🛠️ Tech Stack

- **Framework**: React 18 + TypeScript + Vite
- **Styling**: Tailwind CSS with custom Dark Navy & Cyber Blue theme
- **Icons**: Lucide React
- **Cryptography**: Web Crypto API (`crypto.subtle.digest('SHA-256', ...)`)
- **Persistence**: LocalStorage with automatic fallback and pre-seeded realistic demo data

---

## ⚡ How to Run Locally

### Prerequisites
- Node.js (v18+)
- npm

### Running the Application

```bash
# 1. Start the Vite development server
npm run dev
```

The application will be live at:
**[http://localhost:5173](http://localhost:5173)**

To preview the production build:
```bash
npm run build
npm run preview
```

### Running the Tests
```bash
# Run the full test suite once
npm test

# Run tests in watch mode
npm run test:watch

# Open the Vitest UI
npm run test:ui
```

The test suite uses **Vitest**, **React Testing Library** and **jsdom**.
Configuration lives in `vitest.config.ts` and the test setup (Web Crypto,
matchMedia, scrollTo polyfills) lives in `src/test/setup.ts`. Tests are
co-located in `src/__tests__/`.

### Type checking and production build
```bash
# Type-check without emitting files
npx tsc --noEmit

# Type-check + production build
npm run build
```

---

## 🔒 Security & Privacy Notice
All automated verification scores and heuristics in OfferTrust are simulated for demonstration purposes. Documents are fingerprinted client-side via SHA-256 hashing. Candidates retain full control over what compensation and personal data is disclosed on verification certificates.
