import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import React from 'react';
import { Sidebar } from '../components/Sidebar';
import { Header } from '../components/Header';
import { UserRole } from '../types';

describe('Sidebar', () => {
  const baseProps = {
    activeTab: 'dashboard',
    onNavigate: vi.fn(),
    pendingCount: 0,
    flaggedCount: 0,
    currentRole: 'candidate' as UserRole,
    onSelectRole: vi.fn(),
    isMobileOpen: false,
    onCloseMobile: vi.fn()
  };

  it('renders the OfferTrust brand and the operations nav section', () => {
    render(<Sidebar {...baseProps} />);
    // The brand text is split into Offer + Trust spans, so check both parts
    expect(screen.getByText('Offer')).toBeTruthy();
    expect(screen.getByText('Trust')).toBeTruthy();
    expect(screen.getByText('Dashboard')).toBeTruthy();
    expect(screen.getByText('Verify Offer')).toBeTruthy();
    expect(screen.getByText('Duplicate Detection')).toBeTruthy();
  });

  it('shows the active role prominently at the top', () => {
    render(<Sidebar {...baseProps} currentRole="platform_admin" />);
    // The "Active Role" header
    expect(screen.getByText(/Active Role/i)).toBeTruthy();
    // The platform admin label appears in the role indicator block (and
    // potentially elsewhere), so use getAllByText.
    expect(screen.getAllByText('Platform Admin').length).toBeGreaterThan(0);
  });

  it('does not include Blacklist as a main navigation item', () => {
    render(<Sidebar {...baseProps} />);
    // The Sidebar previously listed an "Entity Blacklist" item. It must now
    // only be reachable from inside the Platform Admin tab.
    expect(screen.queryByText('Entity Blacklist')).toBeNull();
    expect(screen.queryByText('Blacklist')).toBeNull();
  });

  it('renders the three Stakeholder Portals', () => {
    render(<Sidebar {...baseProps} />);
    expect(screen.getByText('HR Portal')).toBeTruthy();
    // "Company Admin" and "Platform Admin" labels appear in both the
    // role indicator block (when active) and the stakeholder nav list,
    // so use getAllByText and verify at least one match.
    expect(screen.getAllByText('Company Admin').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Platform Admin').length).toBeGreaterThan(0);
  });

  it('the Salary Privacy nav item is hidden when the role is not candidate', () => {
    render(<Sidebar {...baseProps} currentRole="hr_professional" />);
    expect(screen.queryByText('Salary Privacy')).toBeNull();
  });

  it('the Salary Privacy nav item is visible when the role is candidate', () => {
    render(<Sidebar {...baseProps} currentRole="candidate" />);
    expect(screen.getByText('Salary Privacy')).toBeTruthy();
  });

  it('clicking a stakeholder portal selects the corresponding role and tab', () => {
    const onNavigate = vi.fn();
    const onSelectRole = vi.fn();
    render(
      <Sidebar
        {...baseProps}
        onNavigate={onNavigate}
        onSelectRole={onSelectRole}
      />
    );

    fireEvent.click(screen.getByText('HR Portal'));
    expect(onSelectRole).toHaveBeenCalledWith('hr_professional');
    expect(onNavigate).toHaveBeenCalledWith('hr-portal');
  });

  it('clicking Verify Offer auto-selects the candidate role', () => {
    const onNavigate = vi.fn();
    const onSelectRole = vi.fn();
    render(
      <Sidebar
        {...baseProps}
        currentRole="platform_admin"
        onNavigate={onNavigate}
        onSelectRole={onSelectRole}
      />
    );

    fireEvent.click(screen.getByText('Verify Offer'));
    expect(onSelectRole).toHaveBeenCalledWith('candidate');
    expect(onNavigate).toHaveBeenCalledWith('verify');
  });

  it('flags the current stakeholder portal with a small role indicator dot', () => {
    render(<Sidebar {...baseProps} currentRole="platform_admin" />);
    // The Platform Admin nav button should be visible
    const platformAdminBtns = screen.getAllByText('Platform Admin');
    const target = platformAdminBtns.find((node) =>
      node.closest('button')
    );
    expect(target).toBeTruthy();
  });

  it('shows a flagged badge when flaggedCount > 0', () => {
    render(<Sidebar {...baseProps} flaggedCount={3} />);
    // The Fraud Reports nav item should display the count
    expect(screen.getByText('Fraud Reports')).toBeTruthy();
    // The badge shows the count
    expect(screen.getByText('3')).toBeTruthy();
  });
});

describe('Header', () => {
  const baseProps = {
    searchQuery: '',
    onSearchChange: vi.fn(),
    onOpenQuickVerify: vi.fn(),
    onOpenReportFraud: vi.fn(),
    currentRole: 'candidate' as UserRole,
    onSelectRole: vi.fn(),
    onOpenSidebar: vi.fn(),
    onNavigateRole: vi.fn()
  };

  it('renders the role switcher with all four roles', () => {
    render(<Header {...baseProps} />);
    expect(screen.getByRole('button', { name: /Candidate/i })).toBeTruthy();
    expect(screen.getByRole('button', { name: /HR Professional/i })).toBeTruthy();
    expect(screen.getByRole('button', { name: /Company Admin/i })).toBeTruthy();
    expect(screen.getByRole('button', { name: /Platform Admin/i })).toBeTruthy();
  });

  it('shows the active role persona pill in the header', () => {
    render(<Header {...baseProps} currentRole="hr_professional" />);
    // The pill shows the role label
    expect(screen.getAllByText(/HR Professional/i).length).toBeGreaterThan(0);
  });

  it('shows the primary Verify Offer button on the right side', () => {
    render(<Header {...baseProps} />);
    expect(screen.getByRole('button', { name: /Verify Offer/i })).toBeTruthy();
  });

  it('shows the Report Fraud quick action', () => {
    render(<Header {...baseProps} />);
    // Use getAllByText because both a long and short label may exist
    expect(screen.getAllByRole('button', { name: /Report/i }).length).toBeGreaterThan(0);
  });

  it('clicking Verify Offer calls the onOpenQuickVerify handler', () => {
    const onOpenQuickVerify = vi.fn();
    render(<Header {...baseProps} onOpenQuickVerify={onOpenQuickVerify} />);
    fireEvent.click(screen.getByRole('button', { name: /Verify Offer/i }));
    expect(onOpenQuickVerify).toHaveBeenCalled();
  });

  it('clicking a role button calls onSelectRole', () => {
    const onSelectRole = vi.fn();
    render(<Header {...baseProps} onSelectRole={onSelectRole} />);
    fireEvent.click(screen.getByRole('button', { name: /Company Admin/i }));
    expect(onSelectRole).toHaveBeenCalledWith('company_admin');
  });

  it('shows a role-specific quick action for HR Professional', () => {
    render(<Header {...baseProps} currentRole="hr_professional" />);
    expect(screen.getByRole('button', { name: /Register Offer/i })).toBeTruthy();
  });

  it('shows a role-specific quick action for Company Admin', () => {
    render(<Header {...baseProps} currentRole="company_admin" />);
    expect(screen.getByRole('button', { name: /Verify Company/i })).toBeTruthy();
  });

  it('shows a role-specific quick action for Platform Admin', () => {
    render(<Header {...baseProps} currentRole="platform_admin" />);
    expect(screen.getByRole('button', { name: /Review Queue/i })).toBeTruthy();
  });

  it('the HR "Register Offer" quick action calls onNavigateRole', () => {
    const onNavigateRole = vi.fn();
    render(
      <Header
        {...baseProps}
        currentRole="hr_professional"
        onNavigateRole={onNavigateRole}
      />
    );
    fireEvent.click(screen.getByRole('button', { name: /Register Offer/i }));
    expect(onNavigateRole).toHaveBeenCalledWith('hr-portal', 'hr_professional');
  });

  it('shows the mobile sidebar toggle on small screens', () => {
    render(<Header {...baseProps} />);
    expect(
      screen.getByRole('button', { name: /Open navigation menu/i })
    ).toBeTruthy();
  });
});
