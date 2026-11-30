import React from 'react';
import {
  ShieldCheck,
  LayoutDashboard,
  FileCheck2,
  CopyCheck,
  AlertOctagon,
  Lock,
  History,
  Briefcase,
  Building2,
  ShieldAlert,
  UserCheck,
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
  isMobileOpen?: boolean;
  onCloseMobile?: () => void;
}

const ROLE_META: Record<
  UserRole,
  { label: string; icon: React.ElementType; tone: string }
> = {
  candidate: {
    label: 'Candidate',
    icon: UserCheck,
    tone: 'text-cyan-300 bg-cyan-500/10 border-cyan-500/30'
  },
  hr_professional: {
    label: 'HR Professional',
    icon: Briefcase,
    tone: 'text-blue-300 bg-blue-500/10 border-blue-500/30'
  },
  company_admin: {
    label: 'Company Admin',
    icon: Building2,
    tone: 'text-teal-300 bg-teal-500/10 border-teal-500/30'
  },
  platform_admin: {
    label: 'Platform Admin',
    icon: ShieldAlert,
    tone: 'text-sky-300 bg-sky-500/10 border-sky-500/30'
  }
};

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onNavigate,
  pendingCount,
  flaggedCount,
  currentRole,
  onSelectRole,
  isMobileOpen = false,
  onCloseMobile
}) => {
  const operationsNav = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, badge: null },
    { id: 'verify', label: 'Verify Offer', icon: FileCheck2, badge: null },
    { id: 'duplicates', label: 'Duplicate Detection', icon: CopyCheck, badge: null },
    {
      id: 'reports',
      label: 'Fraud Reports',
      icon: AlertOctagon,
      badge: flaggedCount > 0 ? flaggedCount : null,
      badgeColor: 'bg-rose-950 text-rose-400 border border-rose-800'
    },
    {
      id: 'consent',
      label: 'Salary Privacy',
      icon: Lock,
      badge: null
    },
    { id: 'history', label: 'Verification Ledger', icon: History, badge: null }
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

  const roleMeta = ROLE_META[currentRole];
  const RoleIcon = roleMeta.icon;

  return (
    <>
      {/* Mobile backdrop */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed lg:sticky top-0 z-50 lg:z-30 w-64 shrink-0 h-screen flex flex-col justify-between overflow-y-auto border-r border-slate-800 bg-[#070b14] text-slate-300 select-none transition-transform duration-200 ${
          isMobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
        aria-label="Primary navigation"
      >
        <div className="flex flex-col">
          {/* Brand Header */}
          <div className="px-5 py-5 flex items-center gap-3 border-b border-slate-800">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-blue-400/30 bg-blue-500/10 text-blue-400 shadow-[0_0_18px_rgba(59,130,246,0.15)]">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div className="min-w-0">
              <div className="text-lg font-bold tracking-tight text-white leading-none">
                Offer<span className="text-blue-400">Trust</span>
              </div>
              <p className="text-[11px] text-slate-400 leading-none mt-1">
                Fraud Prevention
              </p>
            </div>

            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close navigation"
              className="ml-auto text-slate-400 hover:text-white lg:hidden"
            >
              <ChevronRight className="h-5 w-5 rotate-180" />
            </button>
          </div>

          {/* Active Role Indicator */}
          <div className="px-4 py-3 border-b border-slate-800/60">
            <p className="px-1 pb-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
              Active Role
            </p>
            <div
              className={`flex items-center gap-2.5 rounded-lg border px-2.5 py-2 ${roleMeta.tone}`}
            >
              <RoleIcon className="h-4 w-4 shrink-0" />
              <span className="text-xs font-semibold leading-none">
                {roleMeta.label}
              </span>
              <span className="ml-auto h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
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
                const visible =
                  item.id !== 'consent' || currentRole === 'candidate';
                if (!visible) return null;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      if (item.id === 'verify') onSelectRole('candidate');
                      onNavigate(item.id);
                      onCloseMobile?.();
                    }}
                    className={`w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-xs font-medium transition-colors ${
                      isActive
                        ? 'bg-blue-600/15 text-blue-300 font-semibold'
                        : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Icon
                        className={`w-4 h-4 shrink-0 ${
                          isActive ? 'text-blue-300' : 'text-slate-400'
                        }`}
                      />
                      <span>{item.label}</span>
                    </div>
                    {item.badge && (
                      <span
                        className={`text-[10px] px-1.5 py-0.2 rounded font-mono font-semibold ${item.badgeColor}`}
                      >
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
                      onCloseMobile?.();
                    }}
                    className={`w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-xs font-medium transition-colors ${
                      isActive
                        ? 'bg-blue-600/15 text-blue-300 font-semibold'
                        : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Icon
                        className={`w-4 h-4 shrink-0 ${
                          isActive ? 'text-blue-300' : 'text-slate-400'
                        }`}
                      />
                      <div className="flex flex-col leading-tight">
                        <span>{item.label}</span>
                        <span className="text-[10px] text-slate-500">
                          {item.description}
                        </span>
                      </div>
                    </div>
                    {isCurrentRole && (
                      <span className="h-1.5 w-1.5 rounded-full bg-blue-400" />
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
            <span className="font-mono text-[10px] text-slate-400">
              SHA-256 Engine
            </span>
            <span className="text-emerald-400 font-medium text-[10px]">
              Active
            </span>
          </div>
          <p className="mt-1 px-1 text-[10px] text-slate-500 leading-snug">
            Simulated verification. Local records only.
          </p>
        </div>
      </aside>
    </>
  );
};
