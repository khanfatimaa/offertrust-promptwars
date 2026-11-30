import React from 'react';
import {
  Search,
  PlusCircle,
  ShieldAlert,
  UserCheck,
  Briefcase,
  Building2,
  ShieldCheck,
  Menu,
  FileCheck2
} from 'lucide-react';
import { UserRole } from '../types';

interface HeaderProps {
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onOpenQuickVerify: () => void;
  onOpenReportFraud: () => void;
  currentRole: UserRole;
  onSelectRole: (role: UserRole) => void;
  onOpenSidebar?: () => void;
  onNavigateRole?: (tab: string, role: UserRole) => void;
}

const ROLES: {
  id: UserRole;
  label: string;
  persona: string;
  icon: React.ElementType;
  tone: string;
  ring: string;
}[] = [
  {
    id: 'candidate',
    label: 'Candidate',
    persona: 'Alex Mercer (Candidate)',
    icon: UserCheck,
    tone: 'text-cyan-200 bg-cyan-500/10 border-cyan-500/40',
    ring: 'text-cyan-300'
  },
  {
    id: 'hr_professional',
    label: 'HR Professional',
    persona: 'Sarah Jenkins (Google HR)',
    icon: Briefcase,
    tone: 'text-blue-200 bg-blue-500/10 border-blue-500/40',
    ring: 'text-blue-300'
  },
  {
    id: 'company_admin',
    label: 'Company Admin',
    persona: 'Google LLC Administrator',
    icon: Building2,
    tone: 'text-teal-200 bg-teal-500/10 border-teal-500/40',
    ring: 'text-teal-300'
  },
  {
    id: 'platform_admin',
    label: 'Platform Admin',
    persona: 'OfferTrust Security Officer',
    icon: ShieldCheck,
    tone: 'text-sky-200 bg-sky-500/10 border-sky-500/40',
    ring: 'text-sky-300'
  }
];

export const Header: React.FC<HeaderProps> = ({
  searchQuery,
  onSearchChange,
  onOpenQuickVerify,
  onOpenReportFraud,
  currentRole,
  onSelectRole,
  onOpenSidebar,
  onNavigateRole
}) => {
  const currentRoleObj = ROLES.find((r) => r.id === currentRole) || ROLES[0];
  const CurrentRoleIcon = currentRoleObj.icon;

  const handleQuickAction = () => {
    if (currentRole === 'hr_professional') {
      onNavigateRole?.('hr-portal', 'hr_professional');
    } else if (currentRole === 'company_admin') {
      onNavigateRole?.('company-admin', 'company_admin');
    } else if (currentRole === 'platform_admin') {
      onNavigateRole?.('platform-admin', 'platform_admin');
    }
  };

  const renderQuickAction = () => {
    if (currentRole === 'hr_professional') {
      return (
        <button
          type="button"
          onClick={handleQuickAction}
          className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-200 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-lg transition-colors"
        >
          <FileCheck2 className={`w-3.5 h-3.5 ${currentRoleObj.ring}`} />
          Register Offer
        </button>
      );
    }
    if (currentRole === 'company_admin') {
      return (
        <button
          type="button"
          onClick={handleQuickAction}
          className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-200 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-lg transition-colors"
        >
          <ShieldCheck className={`w-3.5 h-3.5 ${currentRoleObj.ring}`} />
          Verify Company
        </button>
      );
    }
    if (currentRole === 'platform_admin') {
      return (
        <button
          type="button"
          onClick={handleQuickAction}
          className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-200 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-lg transition-colors"
        >
          <ShieldCheck className={`w-3.5 h-3.5 ${currentRoleObj.ring}`} />
          Review Queue
        </button>
      );
    }
    return null;
  };

  return (
    <header className="sticky top-0 z-30 border-b border-slate-800 bg-[#070b14]/95 backdrop-blur-md">
      <div className="flex flex-wrap items-center gap-3 px-4 py-3 lg:px-7 lg:py-3.5">
        {/* Mobile sidebar toggle */}
        <button
          type="button"
          onClick={onOpenSidebar}
          aria-label="Open navigation menu"
          className="lg:hidden p-2 -ml-2 text-slate-300 hover:text-white rounded-lg hover:bg-slate-800"
        >
          <Menu className="h-5 w-5" />
        </button>

        {/* Active Persona Pill */}
        <div
          className={`flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-semibold ${currentRoleObj.tone}`}
          aria-label={`Active role: ${currentRoleObj.label}`}
        >
          <CurrentRoleIcon className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">{currentRoleObj.label}</span>
          <span className="sm:hidden">{currentRoleObj.label.split(' ')[0]}</span>
          <span className="hidden xl:inline text-slate-400/80 font-normal">
            · {currentRoleObj.persona}
          </span>
        </div>

        {/* Right cluster */}
        <div className="ml-auto flex items-center gap-2.5">
          {/* Global Search (hidden on small screens) */}
          <div className="relative hidden md:block w-56 lg:w-64">
            <Search
              className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500"
              aria-hidden="true"
            />
            <input
              type="text"
              aria-label="Search offers and domains"
              placeholder="Search reference, domain..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-xs rounded-lg bg-[#101a2d] border border-slate-800 text-slate-200 placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/40 transition-colors"
            />
          </div>

          {/* Role-specific quick action */}
          {renderQuickAction()}

          {/* Report Fraud */}
          <button
            type="button"
            onClick={onOpenReportFraud}
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-200 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-lg transition-colors"
          >
            <ShieldAlert className="w-3.5 h-3.5 text-rose-400 shrink-0" />
            <span className="hidden sm:inline">Report Fraud</span>
            <span className="sm:hidden">Report</span>
          </button>

          {/* Primary Verify Offer action — kept on the right */}
          <button
            type="button"
            onClick={onOpenQuickVerify}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-lg transition-colors shadow-[0_0_20px_rgba(59,130,246,0.18)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-300"
          >
            <PlusCircle className="w-3.5 h-3.5 shrink-0" />
            <span>Verify Offer</span>
          </button>
        </div>
      </div>

      {/* Role switcher row */}
      <div className="flex items-center gap-1 px-4 lg:px-7 pb-2.5 overflow-x-auto">
        <span className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold shrink-0 pr-2">
          Switch role
        </span>
        {ROLES.map((r) => {
          const Icon = r.icon;
          const isSelected = currentRole === r.id;
          return (
            <button
              key={r.id}
              type="button"
              onClick={() => onSelectRole(r.id)}
              aria-pressed={isSelected}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors border ${
                isSelected
                  ? `${r.tone} text-white`
                  : 'bg-slate-900 text-slate-400 hover:text-slate-200 border-slate-800 hover:bg-slate-800/70'
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" />
              <span>{r.label}</span>
            </button>
          );
        })}
      </div>
    </header>
  );
};
