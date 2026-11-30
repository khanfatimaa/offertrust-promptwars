import React, { useState, useEffect } from 'react';
import { DashboardView } from './components/DashboardView';
import { VerifyOfferView } from './components/VerifyOfferView';
import { DuplicateDetectionView } from './components/DuplicateDetectionView';
import { FraudReportingView } from './components/FraudReportingView';
import { ConsentSettingsView } from './components/ConsentSettingsView';
import { VerificationHistoryView } from './components/VerificationHistoryView';
import { BlacklistView } from './components/BlacklistView';
import { ForensicsModal } from './components/ForensicsModal';
import { CompanyAdminView } from './components/CompanyAdminView';
import { HRProfessionalView } from './components/HRProfessionalView';
import { PlatformAdminView } from './components/PlatformAdminView';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';

import {
  INITIAL_OFFERS,
  INITIAL_FRAUD_REPORTS,
  INITIAL_BLACKLIST,
  DEFAULT_CONSENT_SETTINGS,
  INITIAL_STATS,
  INITIAL_COMPANIES,
  INITIAL_REGISTERED_OFFERS
} from './data/mockData';

import {
  OfferDocument,
  FraudReport,
  BlacklistEntry,
  CandidateConsentSettings,
  VerificationStats,
  UserRole,
  CompanyProfile,
  CompanyRegisteredOffer
} from './types';

// Page headlines for each tab — used to restore a visible, per-page title
const PAGE_TITLES: Record<string, { title: string; subtitle: string }> = {
  dashboard: {
    title: 'Dashboard',
    subtitle:
      'Recruitment offer verification, duplicate detection and fraud-prevention overview.'
  },
  verify: {
    title: 'Verify an Offer',
    subtitle:
      'Review document fingerprints, potential risk indicators and available OfferTrust registry records.'
  },
  duplicates: {
    title: 'Duplicate Detection',
    subtitle:
      'Compare SHA-256 fingerprints to identify identical file or text content.'
  },
  reports: {
    title: 'Recruitment Fraud Reports',
    subtitle: 'Review community-submitted recruitment fraud reports.'
  },
  consent: {
    title: 'Salary Privacy Vault',
    subtitle: 'Control what information is displayed when your offer is shared.'
  },
  history: {
    title: 'Verification Ledger',
    subtitle: 'Searchable historical record of all scanned offers.'
  },
  blacklist: {
    title: 'Fraud Reports & Blacklist',
    subtitle:
      'Review reported entities, suspicious recruiter contacts and domains.'
  },
  'hr-portal': {
    title: 'HR Professional Portal',
    subtitle:
      'Register legitimate employment offers issued by your company for candidate verification.'
  },
  'company-admin': {
    title: 'Company Administrator Portal',
    subtitle:
      'Manage authorized talent representatives and submit company verification documents.'
  },
  'platform-admin': {
    title: 'Platform Administrator Console',
    subtitle:
      'Review company registrations, fraud reports and reported entities through a review-based blacklist process.'
  }
};

export const App: React.FC = () => {
  const [currentRole, setCurrentRole] = useState<UserRole>('candidate');
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [searchQuery, setSearchQuery] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [openBlacklistModalSignal, setOpenBlacklistModalSignal] = useState(0);

  const [offers, setOffers] = useState<OfferDocument[]>(() => {
    try {
      const saved = localStorage.getItem('offertrust_offers');
      return saved ? JSON.parse(saved) : INITIAL_OFFERS;
    } catch {
      return INITIAL_OFFERS;
    }
  });

  const [reports, setReports] = useState<FraudReport[]>(() => {
    try {
      const saved = localStorage.getItem('offertrust_reports');
      return saved ? JSON.parse(saved) : INITIAL_FRAUD_REPORTS;
    } catch {
      return INITIAL_FRAUD_REPORTS;
    }
  });

  const [blacklist, setBlacklist] = useState<BlacklistEntry[]>(() => {
    try {
      const saved = localStorage.getItem('offertrust_blacklist');
      return saved ? JSON.parse(saved) : INITIAL_BLACKLIST;
    } catch {
      return INITIAL_BLACKLIST;
    }
  });

  const [companies, setCompanies] = useState<CompanyProfile[]>(() => {
    try {
      const saved = localStorage.getItem('offertrust_companies');
      return saved ? JSON.parse(saved) : INITIAL_COMPANIES;
    } catch {
      return INITIAL_COMPANIES;
    }
  });

  const [selectedCompanyId, setSelectedCompanyId] = useState<string>('comp-001');

  const [registeredOffers, setRegisteredOffers] = useState<
    CompanyRegisteredOffer[]
  >(() => {
    try {
      const saved = localStorage.getItem('offertrust_registered_offers');
      return saved ? JSON.parse(saved) : INITIAL_REGISTERED_OFFERS;
    } catch {
      return INITIAL_REGISTERED_OFFERS;
    }
  });

  const [consentSettings, setConsentSettings] =
    useState<CandidateConsentSettings>(() => {
      try {
        const saved = localStorage.getItem('offertrust_consent');
        return saved ? JSON.parse(saved) : DEFAULT_CONSENT_SETTINGS;
      } catch {
        return DEFAULT_CONSENT_SETTINGS;
      }
    });

  const [selectedOffer, setSelectedOffer] = useState<OfferDocument | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem('offertrust_offers', JSON.stringify(offers));
    } catch (e) {
      console.warn('LocalStorage save failed', e);
    }
  }, [offers]);

  useEffect(() => {
    try {
      localStorage.setItem('offertrust_reports', JSON.stringify(reports));
    } catch (e) {
      console.warn('LocalStorage save failed', e);
    }
  }, [reports]);

  useEffect(() => {
    try {
      localStorage.setItem('offertrust_blacklist', JSON.stringify(blacklist));
    } catch (e) {
      console.warn('LocalStorage save failed', e);
    }
  }, [blacklist]);

  useEffect(() => {
    try {
      localStorage.setItem('offertrust_companies', JSON.stringify(companies));
    } catch (e) {
      console.warn('LocalStorage save failed', e);
    }
  }, [companies]);

  useEffect(() => {
    try {
      localStorage.setItem(
        'offertrust_registered_offers',
        JSON.stringify(registeredOffers)
      );
    } catch (e) {
      console.warn('LocalStorage save failed', e);
    }
  }, [registeredOffers]);

  useEffect(() => {
    try {
      localStorage.setItem('offertrust_consent', JSON.stringify(consentSettings));
    } catch (e) {
      console.warn('LocalStorage save failed', e);
    }
  }, [consentSettings]);

  const currentCompany =
    companies.find((c) => c.id === selectedCompanyId) || companies[0];

  const stats: VerificationStats = {
    totalScanned:
      INITIAL_STATS.totalScanned + (offers.length - INITIAL_OFFERS.length),
    verifiedCount:
      INITIAL_STATS.verifiedCount +
      offers.filter((o) => o.status === 'Verified').length -
      INITIAL_OFFERS.filter((o) => o.status === 'Verified').length,
    flaggedCount:
      INITIAL_STATS.flaggedCount +
      offers.filter((o) => o.status === 'Flagged').length -
      INITIAL_OFFERS.filter((o) => o.status === 'Flagged').length,
    pendingCount: offers.filter((o) => o.status === 'Pending').length,
    duplicateDetectedCount:
      INITIAL_STATS.duplicateDetectedCount +
      offers.filter((o) => o.isDuplicate).length -
      INITIAL_OFFERS.filter((o) => o.isDuplicate).length,
    fraudRiskIndex: 23.4,
    scamLossPreventedUsd:
      INITIAL_STATS.scamLossPreventedUsd +
      (offers.filter((o) => o.status === 'Flagged').length -
        INITIAL_OFFERS.filter((o) => o.status === 'Flagged').length) *
        450,
    activeBlacklistCount: blacklist.filter(
      (b) => b.status === 'Active Blacklist'
    ).length,
    scannedToday:
      INITIAL_STATS.scannedToday + (offers.length - INITIAL_OFFERS.length)
  };

  const handleAddOffer = (newOffer: OfferDocument) => {
    setOffers((prev) => [newOffer, ...prev]);
  };

  const handleAddReport = (newReport: FraudReport) => {
    setReports((prev) => [newReport, ...prev]);
  };

  const handleUpdateReport = (updatedReport: FraudReport) => {
    setReports((prev) =>
      prev.map((r) => (r.id === updatedReport.id ? updatedReport : r))
    );
  };

  const handleUpvoteReport = (reportId: string) => {
    setReports((prev) =>
      prev.map((r) => {
        if (r.id === reportId) {
          const hasUpvoted = r.hasUserUpvoted;
          return {
            ...r,
            hasUserUpvoted: !hasUpvoted,
            upvotesCount: hasUpvoted
              ? r.upvotesCount - 1
              : r.upvotesCount + 1
          };
        }
        return r;
      })
    );
  };

  const handleAddBlacklist = (newEntry: BlacklistEntry) => {
    setBlacklist((prev) => [newEntry, ...prev]);
  };

  const handleUpdateBlacklist = (updatedEntry: BlacklistEntry) => {
    setBlacklist((prev) =>
      prev.map((entry) =>
        entry.id === updatedEntry.id ? updatedEntry : entry
      )
    );
  };

  const handleUpdateCompany = (updatedCompany: CompanyProfile) => {
    setCompanies((prev) =>
      prev.map((c) => (c.id === updatedCompany.id ? updatedCompany : c))
    );
  };

  const handleRegisterOffer = (newOffer: CompanyRegisteredOffer) => {
    setRegisteredOffers((prev) => [newOffer, ...prev]);
  };

  const handleSelectRole = (role: UserRole) => {
    setCurrentRole(role);
    if (role === 'hr_professional') {
      setActiveTab('hr-portal');
    } else if (role === 'company_admin') {
      setActiveTab('company-admin');
    } else if (role === 'platform_admin') {
      setActiveTab('platform-admin');
    } else {
      setActiveTab('verify');
    }
  };

  const navigate = (tab: string) => {
    setActiveTab(tab);
    setSidebarOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigateRole = (tab: string, role: UserRole) => {
    setCurrentRole(role);
    navigate(tab);
  };

  // Opens the existing blacklist reporting form (no duplicate page is created)
  const handleReportEntity = () => {
    setCurrentRole('candidate');
    setActiveTab('blacklist');
    setOpenBlacklistModalSignal((n) => n + 1);
    setSidebarOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const pendingCount = offers.filter((o) => o.status === 'Pending').length;
  const flaggedCount = offers.filter((o) => o.status === 'Flagged').length;

  const pageTitle = PAGE_TITLES[activeTab] || PAGE_TITLES.dashboard;

  return (
    <div className="min-h-screen bg-[#070b14] text-slate-100 font-sans">
      <div className="flex">
        <Sidebar
          activeTab={activeTab}
          onNavigate={navigate}
          pendingCount={pendingCount}
          flaggedCount={flaggedCount}
          currentRole={currentRole}
          onSelectRole={handleSelectRole}
          isMobileOpen={sidebarOpen}
          onCloseMobile={() => setSidebarOpen(false)}
        />

        <div className="flex-1 min-w-0">
          <Header
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            onOpenQuickVerify={() => {
              setCurrentRole('candidate');
              navigate('verify');
            }}
            onOpenReportFraud={() => navigate('reports')}
            currentRole={currentRole}
            onSelectRole={handleSelectRole}
            onOpenSidebar={() => setSidebarOpen(true)}
            onNavigateRole={handleNavigateRole}
          />

          <main className="mx-auto w-full max-w-7xl px-4 py-7 pb-16 sm:px-8 sm:py-10">
            {/* Restored page headline */}
            <div className="mb-6 sm:mb-8">
              <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
                {pageTitle.title}
              </h1>
              <p className="mt-1.5 text-sm text-slate-400 max-w-3xl">
                {pageTitle.subtitle}
              </p>
            </div>

            {activeTab === 'dashboard' && (
              <DashboardView
                stats={stats}
                offers={offers}
                reports={reports}
                onSelectOffer={setSelectedOffer}
                onNavigate={navigate}
              />
            )}

            {activeTab === 'verify' && (
              <VerifyOfferView
                onAddOffer={handleAddOffer}
                existingOffers={offers}
                registeredOffers={registeredOffers}
                companies={companies}
                onSelectOffer={setSelectedOffer}
              />
            )}

            {activeTab === 'duplicates' && (
              <DuplicateDetectionView
                offers={offers}
                onSelectOffer={setSelectedOffer}
              />
            )}

            {activeTab === 'reports' && (
              <FraudReportingView
                reports={reports}
                onAddReport={handleAddReport}
                onUpvoteReport={handleUpvoteReport}
              />
            )}

            {activeTab === 'consent' && (
              <ConsentSettingsView
                settings={consentSettings}
                onUpdateSettings={setConsentSettings}
              />
            )}

            {activeTab === 'history' && (
              <VerificationHistoryView
                offers={offers}
                onSelectOffer={setSelectedOffer}
                onNavigateToVerify={() => {
                  setCurrentRole('candidate');
                  navigate('verify');
                }}
              />
            )}

            {activeTab === 'blacklist' && (
              <BlacklistView
                blacklist={blacklist}
                onAddBlacklistEntry={handleAddBlacklist}
                openAddModalSignal={openBlacklistModalSignal}
              />
            )}

            {activeTab === 'company-admin' && (
              <CompanyAdminView
                company={currentCompany}
                registeredOffers={registeredOffers}
                onUpdateCompany={handleUpdateCompany}
                onNavigateToHR={() => {
                  setCurrentRole('hr_professional');
                  navigate('hr-portal');
                }}
              />
            )}

            {activeTab === 'hr-portal' && (
              <HRProfessionalView
                currentCompany={currentCompany}
                companies={companies}
                onSelectCompany={setSelectedCompanyId}
                registeredOffers={registeredOffers}
                onRegisterOffer={handleRegisterOffer}
              />
            )}

            {activeTab === 'platform-admin' && (
              <PlatformAdminView
                companies={companies}
                onUpdateCompany={handleUpdateCompany}
                reports={reports}
                onUpdateReport={handleUpdateReport}
                blacklist={blacklist}
                onUpdateBlacklist={handleUpdateBlacklist}
                onReportEntity={handleReportEntity}
              />
            )}
          </main>
        </div>
      </div>

      <ForensicsModal
        offer={selectedOffer}
        onClose={() => setSelectedOffer(null)}
        onNavigateToConsent={() => navigate('consent')}
      />
    </div>
  );
};

export default App;
