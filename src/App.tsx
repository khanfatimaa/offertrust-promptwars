import React, { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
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

export const App: React.FC = () => {
  // Stakeholder Role State
  const [currentRole, setCurrentRole] = useState<UserRole>('candidate');

  // Persistent or initial state
  const [activeTab, setActiveTab] = useState<string>('dashboard');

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

  const [registeredOffers, setRegisteredOffers] = useState<CompanyRegisteredOffer[]>(() => {
    try {
      const saved = localStorage.getItem('offertrust_registered_offers');
      return saved ? JSON.parse(saved) : INITIAL_REGISTERED_OFFERS;
    } catch {
      return INITIAL_REGISTERED_OFFERS;
    }
  });

  const [consentSettings, setConsentSettings] = useState<CandidateConsentSettings>(() => {
    try {
      const saved = localStorage.getItem('offertrust_consent');
      return saved ? JSON.parse(saved) : DEFAULT_CONSENT_SETTINGS;
    } catch {
      return DEFAULT_CONSENT_SETTINGS;
    }
  });

  const [selectedOffer, setSelectedOffer] = useState<OfferDocument | null>(null);
  const [globalSearch, setGlobalSearch] = useState<string>('');

  // Save to local storage on changes (Demo storage notice: client-side simulated store)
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
      localStorage.setItem('offertrust_registered_offers', JSON.stringify(registeredOffers));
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

  // Current company object
  const currentCompany = companies.find(c => c.id === selectedCompanyId) || companies[0];

  // Dynamic stats calculation
  const stats: VerificationStats = {
    totalScanned: INITIAL_STATS.totalScanned + (offers.length - INITIAL_OFFERS.length),
    verifiedCount: INITIAL_STATS.verifiedCount + offers.filter(o => o.status === 'Verified').length - INITIAL_OFFERS.filter(o => o.status === 'Verified').length,
    flaggedCount: INITIAL_STATS.flaggedCount + offers.filter(o => o.status === 'Flagged').length - INITIAL_OFFERS.filter(o => o.status === 'Flagged').length,
    pendingCount: offers.filter(o => o.status === 'Pending').length,
    duplicateDetectedCount: INITIAL_STATS.duplicateDetectedCount + offers.filter(o => o.isDuplicate).length - INITIAL_OFFERS.filter(o => o.isDuplicate).length,
    fraudRiskIndex: 23.4,
    scamLossPreventedUsd: INITIAL_STATS.scamLossPreventedUsd + (offers.filter(o => o.status === 'Flagged').length - INITIAL_OFFERS.filter(o => o.status === 'Flagged').length) * 450,
    activeBlacklistCount: blacklist.filter(b => b.status === 'Active Blacklist').length,
    scannedToday: INITIAL_STATS.scannedToday + (offers.length - INITIAL_OFFERS.length)
  };

  // Add new verified offer
  const handleAddOffer = (newOffer: OfferDocument) => {
    setOffers(prev => [newOffer, ...prev]);
  };

  // Add new fraud report
  const handleAddReport = (newReport: FraudReport) => {
    setReports(prev => [newReport, ...prev]);
  };

  // Update existing fraud report (e.g. from Platform Admin)
  const handleUpdateReport = (updatedReport: FraudReport) => {
    setReports(prev => prev.map(r => r.id === updatedReport.id ? updatedReport : r));
  };

  // Upvote report
  const handleUpvoteReport = (reportId: string) => {
    setReports(prev => prev.map(r => {
      if (r.id === reportId) {
        const hasUpvoted = r.hasUserUpvoted;
        return {
          ...r,
          hasUserUpvoted: !hasUpvoted,
          upvotesCount: hasUpvoted ? r.upvotesCount - 1 : r.upvotesCount + 1
        };
      }
      return r;
    }));
  };

  // Add new blacklist entry
  const handleAddBlacklist = (newEntry: BlacklistEntry) => {
    setBlacklist(prev => [newEntry, ...prev]);
  };

  // Update company profile
  const handleUpdateCompany = (updatedCompany: CompanyProfile) => {
    setCompanies(prev => prev.map(c => c.id === updatedCompany.id ? updatedCompany : c));
  };

  // Register company-issued offer
  const handleRegisterOffer = (newOffer: CompanyRegisteredOffer) => {
    setRegisteredOffers(prev => [newOffer, ...prev]);
  };

  // Role Switch Handler
  const handleSelectRole = (role: UserRole) => {
    setCurrentRole(role);
    if (role === 'hr_professional') {
      setActiveTab('hr-portal');
    } else if (role === 'company_admin') {
      setActiveTab('company-admin');
    } else if (role === 'platform_admin') {
      setActiveTab('platform-admin');
    } else if (role === 'candidate') {
      setActiveTab('verify');
    }
  };

  return (
    <div className="flex min-h-screen bg-[#070b14] text-slate-100 font-sans">
      {/* Sidebar Navigation */}
      <Sidebar
        activeTab={activeTab}
        onNavigate={(tab) => {
          setActiveTab(tab);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        pendingCount={offers.filter(o => o.status === 'Pending').length}
        flaggedCount={offers.filter(o => o.status === 'Flagged').length}
        currentRole={currentRole}
        onSelectRole={handleSelectRole}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <Header
          activeTab={activeTab}
          onNavigate={setActiveTab}
          searchQuery={globalSearch}
          onSearchChange={(q) => {
            setGlobalSearch(q);
            if (q.trim() && activeTab !== 'history' && activeTab !== 'blacklist') {
              setActiveTab('history');
            }
          }}
          onOpenQuickVerify={() => {
            setCurrentRole('candidate');
            setActiveTab('verify');
          }}
          onOpenReportFraud={() => setActiveTab('reports')}
          currentRole={currentRole}
          onSelectRole={handleSelectRole}
        />

        <main className="flex-1 p-6 max-w-7xl w-full mx-auto pb-16">
          {/* Core Feature Tabs */}
          {activeTab === 'dashboard' && (
            <DashboardView
              stats={stats}
              offers={offers}
              reports={reports}
              onSelectOffer={setSelectedOffer}
              onNavigate={setActiveTab}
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
                setActiveTab('verify');
              }}
            />
          )}

          {activeTab === 'blacklist' && (
            <BlacklistView
              blacklist={blacklist}
              onAddBlacklistEntry={handleAddBlacklist}
            />
          )}

          {/* Stakeholder Workflow Tabs */}
          {activeTab === 'company-admin' && (
            <CompanyAdminView
              company={currentCompany}
              registeredOffers={registeredOffers}
              onUpdateCompany={handleUpdateCompany}
              onNavigateToHR={() => {
                setCurrentRole('hr_professional');
                setActiveTab('hr-portal');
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
            />
          )}
        </main>
      </div>

      {/* Forensics Inspection Modal */}
      <ForensicsModal
        offer={selectedOffer}
        onClose={() => setSelectedOffer(null)}
        onNavigateToConsent={() => setActiveTab('consent')}
      />
    </div>
  );
};

export default App;
