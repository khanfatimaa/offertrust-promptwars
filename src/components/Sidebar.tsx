import React from 'react';
import { 
  ShieldCheck, 
  LayoutDashboard, 
  FileCheck2, 
  CopyCheck, 
  AlertOctagon, 
  Lock, 
  History, 
  Ban, 
  Briefcase,
  Building2,
  ShieldAlert,
  ChevronRight
} from 'lucide-react';
import { UserRole } from '../types';

interface SidebarProps {
  activeTab: string;
  onNavigate: (tab: string) => void;
  pendingCount: number;
  flaggedCount: number;
  currentRole: UserRole;
  onSelectRole: (role: UserRole) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onNavigate,
  pendingCount,
  flaggedCount,
  currentRole,
  onSelectRole
}) => {
  const operationsNav = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: LayoutDashboard,
      badge: null
    },
    {
      id: 'verify',
      label: 'Verify Offer',
      icon: FileCheck2,
      badge: null
    },
    {
      id: 'duplicates',
      label: 'Duplicate Detection',
      icon: CopyCheck,
      badge: null
    },
    {
      id: 'reports',
      label: 'Fraud Reports',
      icon: AlertOctagon,
      badge: flaggedCount > 0 ? flaggedCount : null,
      badgeColor: 'bg-rose-950 text-rose-400 border border-rose-800'
    },
    {
      id: 'consent',
      label: 'Salary Privacy Vault',
      icon: Lock,
      badge: null
    },
    {
      id: 'history',
      label: 'Verification Ledger',
      icon: History,
      badge: null
    },
    {
      id: 'blacklist',
      label: 'Entity Blacklist',
      icon: Ban,
      badge: null
    }
  ];

  const stakeholderNav = [
    {
      id: 'hr-portal',
      role: 'hr_professional' as UserRole,
      label: 'HR Portal',
      icon: Briefcase,
      description: 'Offer Registration'
    },
    {
      id: 'company-admin',
      role: 'company_admin' as UserRole,
      label: 'Company Admin',
      icon: Building2,
      description: 'Profile & HRs'
    },
    {
      id: 'platform-admin',
      role: 'platform_admin' as UserRole,
      label: 'Platform Admin',
      icon: ShieldAlert,
      description: 'Approvals & Trust'
    }
  ];

  return (
    <aside className="w-60 shrink-0 flex flex-col justify-between border-r border-slate-800 bg-[#070b14] h-screen sticky top-0 overflow-y-auto text-slate-300 select-none">
      <div>
        {/* Clean Logo Header */}
        <div className="px-5 py-4 flex items-center gap-2.5 border-b border-slate-800">
          <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white font-bold shadow-sm">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <div className="font-bold text-sm tracking-tight text-white flex items-center gap-1.5">
              <span>OfferTrust</span>
              <span className="text-[10px] font-mono px-1 py-0.2 rounded bg-slate-800 text-slate-300 font-normal">SEC</span>
            </div>
            <p className="text-[11px] text-slate-400 leading-none mt-0.5">Fraud Prevention</p>
          </div>
        </div>

        {/* Navigation Sections */}
        <div className="p-3 space-y-5">
          {/* Section 1: Verification Operations */}
          <div className="space-y-1">
            <div className="px-2.5 pb-1 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
              Operations
            </div>
            {operationsNav.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    if (item.id === 'verify') onSelectRole('candidate');
                    onNavigate(item.id);
                  }}
                  className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    isActive
                      ? 'bg-blue-600/15 text-blue-400 font-semibold'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-blue-400' : 'text-slate-400'}`} />
                    <span>{item.label}</span>
                  </div>
                  {item.badge && (
                    <span className={`text-[10px] px-1.5 py-0.2 rounded font-mono font-semibold ${item.badgeColor}`}>
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Section 2: Stakeholder Portals */}
          <div className="space-y-1 pt-1 border-t border-slate-800/60">
            <div className="px-2.5 pb-1 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
              Stakeholder Portals
            </div>
            {stakeholderNav.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              const isCurrentRole = currentRole === item.role;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    onSelectRole(item.role);
                    onNavigate(item.id);
                  }}
                  className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    isActive
                      ? 'bg-indigo-600/15 text-indigo-300 font-semibold'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-indigo-400' : 'text-slate-400'}`} />
                    <span>{item.label}</span>
                  </div>
                  {isCurrentRole && (
                    <span className="w-1.5 h-1.5 rounded-full bg-blue-400" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Footer Info */}
      <div className="p-3 border-t border-slate-800 text-[11px] text-slate-400">
        <div className="flex items-center justify-between px-1">
          <span className="font-mono text-[10px] text-slate-400">SHA-256 Engine</span>
          <span className="text-emerald-400 font-medium text-[10px]">Active</span>
        </div>
      </div>
    </aside>
  );
};
