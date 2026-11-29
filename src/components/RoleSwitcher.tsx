import React from 'react';
import { 
  UserCheck, 
  Briefcase, 
  Building2, 
  ShieldAlert, 
  ChevronRight,
  Sparkles,
  Info
} from 'lucide-react';
import { UserRole } from '../types';

interface RoleSwitcherProps {
  currentRole: UserRole;
  onSelectRole: (role: UserRole) => void;
  selectedCompanyId?: string;
}

export const RoleSwitcher: React.FC<RoleSwitcherProps> = ({
  currentRole,
  onSelectRole
}) => {
  const roles: {
    id: UserRole;
    title: string;
    persona: string;
    description: string;
    icon: React.ElementType;
    badgeColor: string;
    activeBorder: string;
  }[] = [
    {
      id: 'candidate',
      title: 'Candidate',
      persona: 'Alex Mercer (Job Seeker)',
      description: 'Upload offer, verify reference against corporate registry & check discrepancies',
      icon: UserCheck,
      badgeColor: 'bg-cyan-950/70 text-cyan-300 border-cyan-800/60',
      activeBorder: 'border-cyan-500 bg-cyan-950/30'
    },
    {
      id: 'hr_professional',
      title: 'HR Professional',
      persona: 'Sarah Jenkins (Google Talent Partner)',
      description: 'Register company-issued offers, reference codes & candidate compensation',
      icon: Briefcase,
      badgeColor: 'bg-blue-950/70 text-blue-300 border-blue-800/60',
      activeBorder: 'border-blue-500 bg-blue-950/30'
    },
    {
      id: 'company_admin',
      title: 'Company Administrator',
      persona: 'Google LLC Systems Admin',
      description: 'Submit company verification, manage authorized recruiters & audit offers',
      icon: Building2,
      badgeColor: 'bg-indigo-950/70 text-indigo-300 border-indigo-800/60',
      activeBorder: 'border-indigo-500 bg-indigo-950/30'
    },
    {
      id: 'platform_admin',
      title: 'Platform Administrator',
      persona: 'OfferTrust Trust & Safety Admin',
      description: 'Approve/reject company verifications, review fraud evidence & update statuses',
      icon: ShieldAlert,
      badgeColor: 'bg-purple-950/70 text-purple-300 border-purple-800/60',
      activeBorder: 'border-purple-500 bg-purple-950/30'
    }
  ];

  const currentRoleData = roles.find(r => r.id === currentRole);

  return (
    <div className="bg-navy-900/90 border-b border-slate-800/80 px-6 py-2.5 backdrop-blur-md">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        {/* Role Select Buttons */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mr-2 shrink-0 flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
            <span>Active Stakeholder Persona:</span>
          </span>
          {roles.map((r) => {
            const Icon = r.icon;
            const isActive = currentRole === r.id;
            return (
              <button
                key={r.id}
                onClick={() => onSelectRole(r.id)}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all border ${
                  isActive
                    ? `${r.activeBorder} text-white shadow-sm`
                    : 'bg-slate-950/60 text-slate-400 hover:text-slate-200 border-slate-800/80 hover:bg-slate-900'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-cyan-400' : 'text-slate-500'}`} />
                <span>{r.title}</span>
                {isActive && (
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                )}
              </button>
            );
          })}
        </div>

        {/* Persona Details & Status Pill */}
        {currentRoleData && (
          <div className="flex items-center gap-2 text-xs">
            <span className="hidden sm:inline text-slate-400 font-medium">Logged in as:</span>
            <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${currentRoleData.badgeColor}`}>
              {currentRoleData.persona}
            </span>
            <span className="hidden xl:inline text-[11px] text-slate-400 truncate max-w-sm">
              • {currentRoleData.description}
            </span>
          </div>
        )}
      </div>
    </div>
  );
};
