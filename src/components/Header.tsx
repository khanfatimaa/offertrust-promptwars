import React from 'react';
import { 
  Search, 
  ShieldAlert, 
  PlusCircle, 
  UserCheck, 
  Briefcase, 
  Building2, 
  ShieldCheck
} from 'lucide-react';
import { UserRole } from '../types';

interface HeaderProps {
  activeTab: string;
  onNavigate: (tab: string) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onOpenQuickVerify: () => void;
  onOpenReportFraud: () => void;
  currentRole: UserRole;
  onSelectRole: (role: UserRole) => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  onNavigate,
  searchQuery,
  onSearchChange,
  onOpenQuickVerify,
  onOpenReportFraud,
  currentRole,
  onSelectRole
}) => {
  const roles: {
    id: UserRole;
    label: string;
    persona: string;
    icon: React.ElementType;
  }[] = [
    { id: 'candidate', label: 'Candidate', persona: 'Alex Mercer (Candidate)', icon: UserCheck },
    { id: 'hr_professional', label: 'HR Talent', persona: 'Sarah Jenkins (Google HR)', icon: Briefcase },
    { id: 'company_admin', label: 'Company Admin', persona: 'Google LLC Administrator', icon: Building2 },
    { id: 'platform_admin', label: 'Platform Admin', persona: 'OfferTrust Security Officer', icon: ShieldCheck }
  ];

  const currentRoleObj = roles.find(r => r.id === currentRole) || roles[0];

  return (
    <header className="sticky top-0 z-30 border-b border-slate-800 bg-[#070b14]/95 backdrop-blur-md">
      {/* Top Bar: Persona Switcher + Quick Actions */}
      <div className="px-6 py-2.5 flex flex-wrap items-center justify-between gap-3">
        {/* Left: Clean Segmented Role Switcher */}
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex items-center bg-slate-900/90 p-1 rounded-lg border border-slate-800">
            {roles.map((r) => {
              const Icon = r.icon;
              const isSelected = currentRole === r.id;
              return (
                <button
                  key={r.id}
                  onClick={() => onSelectRole(r.id)}
                  className={`flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-medium transition-all ${
                    isSelected
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                  }`}
                  title={`Switch active persona to ${r.persona}`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{r.label}</span>
                </button>
              );
            })}
          </div>

          <div className="hidden xl:flex items-center gap-1.5 text-xs text-slate-400 border-l border-slate-800 pl-3">
            <span className="text-[11px] text-slate-500">Active User:</span>
            <span className="font-medium text-slate-200">{currentRoleObj.persona}</span>
          </div>
        </div>

        {/* Right: Search + Action Toolbar */}
        <div className="flex items-center gap-2.5 shrink-0 ml-auto">
          {/* Global Search */}
          <div className="relative w-48 sm:w-64">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500" />
            <input
              type="text"
              placeholder="Search reference, domain..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full pl-8 pr-3 py-1 text-xs rounded-lg bg-slate-900 border border-slate-800 text-slate-200 placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
            />
            {searchQuery && (
              <button
                onClick={() => onSearchChange('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] text-slate-400 hover:text-white"
              >
                Clear
              </button>
            )}
          </div>

          {/* Simulated Mode Pill */}
          <div className="hidden lg:flex items-center gap-1 px-2.5 py-1 rounded-md bg-slate-900 border border-slate-800 text-[11px] text-amber-400/90">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
            <span>Simulated Engine</span>
          </div>

          {/* Quick Action: Report Fraud */}
          <button
            onClick={onOpenReportFraud}
            className="flex items-center gap-1.5 px-3 py-1 text-xs font-medium text-slate-300 hover:text-white bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-lg transition-colors"
          >
            <ShieldAlert className="w-3.5 h-3.5 text-rose-400" />
            <span className="hidden sm:inline">Report Fraud</span>
          </button>

          {/* Quick Action: Verify Offer */}
          <button
            onClick={onOpenQuickVerify}
            className="flex items-center gap-1.5 px-3 py-1 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-lg transition-colors shadow-sm"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            <span>Verify Offer</span>
          </button>
        </div>
      </div>
    </header>
  );
};
