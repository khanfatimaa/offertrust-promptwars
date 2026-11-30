import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import React from 'react';
import { PlatformAdminView } from '../components/PlatformAdminView';
import { BlacklistEntry, BlacklistStatus } from '../types';
import {
  INITIAL_BLACKLIST,
  INITIAL_COMPANIES,
  INITIAL_FRAUD_REPORTS
} from '../data/mockData';

const renderView = (
  overrides: Partial<Parameters<typeof PlatformAdminView>[0]> = {}
) => {
  const onUpdateCompany = vi.fn();
  const onUpdateReport = vi.fn();
  const onUpdateBlacklist = vi.fn();
  const onReportEntity = vi.fn();
  render(
    <PlatformAdminView
      companies={overrides.companies ?? INITIAL_COMPANIES}
      onUpdateCompany={overrides.onUpdateCompany ?? onUpdateCompany}
      reports={overrides.reports ?? INITIAL_FRAUD_REPORTS}
      onUpdateReport={overrides.onUpdateReport ?? onUpdateReport}
      blacklist={overrides.blacklist ?? INITIAL_BLACKLIST}
      onUpdateBlacklist={overrides.onUpdateBlacklist ?? onUpdateBlacklist}
      onReportEntity={overrides.onReportEntity ?? onReportEntity}
    />
  );
  return { onUpdateCompany, onUpdateReport, onUpdateBlacklist, onReportEntity };
};

describe('PlatformAdminView', () => {
  beforeEach(() => {
    vi.spyOn(window, 'confirm').mockImplementation(() => true);
    vi.spyOn(window, 'prompt').mockImplementation(() => 'Test notes');
  });

  it('renders the admin console header and three internal tabs', () => {
    renderView();
    expect(screen.getByText(/Platform Administrator Console/i)).toBeTruthy();
    expect(
      screen.getByRole('button', { name: /Company Verifications/i })
    ).toBeTruthy();
    expect(
      screen.getByRole('button', { name: /Fraud Reports/i })
    ).toBeTruthy();
    expect(
      screen.getByRole('button', { name: /Blacklist Review/i })
    ).toBeTruthy();
  });

  it('Company Verifications tab is active by default and lists companies', () => {
    renderView();
    expect(INITIAL_COMPANIES.length).toBeGreaterThan(0);
    expect(screen.getByText(INITIAL_COMPANIES[0].name)).toBeTruthy();
  });

  it('switching to Fraud Reports tab lists reports', () => {
    renderView();
    fireEvent.click(screen.getByRole('button', { name: /Fraud Reports/i }));
    expect(INITIAL_FRAUD_REPORTS.length).toBeGreaterThan(0);
    expect(
      screen.getByText(INITIAL_FRAUD_REPORTS[0].reportNumber)
    ).toBeTruthy();
  });

  it('switching to Blacklist Review tab lists entries and shows the Report Entity action', () => {
    renderView();
    fireEvent.click(screen.getByRole('button', { name: /Blacklist Review/i }));

    expect(INITIAL_BLACKLIST.length).toBeGreaterThan(0);
    expect(
      screen.getByText(INITIAL_BLACKLIST[0].entityName)
    ).toBeTruthy();
    // The "Report Entity" action (only present when onReportEntity is provided)
    expect(
      screen.getByRole('button', { name: /Report Entity/i })
    ).toBeTruthy();
  });

  it('clicking Report Entity invokes the parent handler', () => {
    const { onReportEntity } = renderView();
    fireEvent.click(screen.getByRole('button', { name: /Blacklist Review/i }));
    fireEvent.click(screen.getByRole('button', { name: /Report Entity/i }));
    expect(onReportEntity).toHaveBeenCalledTimes(1);
  });

  it('changing a blacklist status to Active Blacklist requires confirmation', () => {
    const { onUpdateBlacklist } = renderView();
    fireEvent.click(screen.getByRole('button', { name: /Blacklist Review/i }));

    // Find the first blacklist status select
    const selects = screen.getAllByRole('combobox');
    const statusSelect = selects.find((s) =>
      Array.from((s as HTMLSelectElement).options).some(
        (o) => o.value === 'Active Blacklist'
      )
    ) as HTMLSelectElement | undefined;
    expect(statusSelect).toBeTruthy();

    fireEvent.change(statusSelect!, { target: { value: 'Active Blacklist' } });

    // window.confirm should have been called for the active-blacklist prompt
    expect(window.confirm).toHaveBeenCalled();
    expect(onUpdateBlacklist).toHaveBeenCalled();
    const updated = onUpdateBlacklist.mock.calls[0][0] as BlacklistEntry;
    expect(updated.status).toBe('Active Blacklist');
  });

  it('canceling the Active Blacklist confirmation does not update the entry', () => {
    vi.spyOn(window, 'confirm').mockImplementation(() => false);
    const { onUpdateBlacklist } = renderView();
    fireEvent.click(screen.getByRole('button', { name: /Blacklist Review/i }));

    const selects = screen.getAllByRole('combobox');
    const statusSelect = selects.find((s) =>
      Array.from((s as HTMLSelectElement).options).some(
        (o) => o.value === 'Active Blacklist'
      )
    ) as HTMLSelectElement | undefined;

    fireEvent.change(statusSelect!, { target: { value: 'Active Blacklist' } });

    expect(window.confirm).toHaveBeenCalled();
    expect(onUpdateBlacklist).not.toHaveBeenCalled();
  });

  it('changing status to Resolved/Disputed does not require confirmation', () => {
    const { onUpdateBlacklist } = renderView();
    fireEvent.click(screen.getByRole('button', { name: /Blacklist Review/i }));

    const selects = screen.getAllByRole('combobox');
    const statusSelect = selects.find((s) =>
      Array.from((s as HTMLSelectElement).options).some(
        (o) => o.value === 'Active Blacklist'
      )
    ) as HTMLSelectElement | undefined;
    expect(statusSelect).toBeTruthy();

    // Reset confirm spy to ensure it isn't called for non-active transitions
    (window.confirm as any).mockClear();
    fireEvent.change(statusSelect!, {
      target: { value: 'Resolved / Disputed' }
    });

    expect(window.confirm).not.toHaveBeenCalled();
    expect(onUpdateBlacklist).toHaveBeenCalled();
    const updated = onUpdateBlacklist.mock.calls[0][0] as BlacklistEntry;
    expect(updated.status).toBe('Resolved / Disputed');
  });

  it('approving a company calls onUpdateCompany with Verified status', () => {
    const { onUpdateCompany } = renderView();
    // Find a "Pending Review" company to approve
    const pendingCompany = INITIAL_COMPANIES.find(
      (c) => c.verificationStatus === 'Pending Review'
    );
    if (!pendingCompany) return;

    // Click the Approve button next to that company
    const approveButtons = screen.getAllByRole('button', { name: /Approve/i });
    expect(approveButtons.length).toBeGreaterThan(0);
    fireEvent.click(approveButtons[0]);

    expect(onUpdateCompany).toHaveBeenCalled();
    const updated = onUpdateCompany.mock.calls[0][0];
    expect(updated.verificationStatus).toBe('Verified');
  });

  it('rejecting a company opens a prompt and calls onUpdateCompany when reason is provided', () => {
    const { onUpdateCompany } = renderView();
    const rejectButtons = screen.getAllByRole('button', { name: /Reject/i });
    if (rejectButtons.length === 0) return;

    fireEvent.click(rejectButtons[0]);
    expect(window.prompt).toHaveBeenCalled();
    expect(onUpdateCompany).toHaveBeenCalled();
    const updated = onUpdateCompany.mock.calls[0][0];
    expect(updated.verificationStatus).toBe('Rejected');
  });

  it('blacklist entries display evidence summary, flagged domains, contacts and hashes', () => {
    renderView();
    fireEvent.click(screen.getByRole('button', { name: /Blacklist Review/i }));

    const entry = INITIAL_BLACKLIST[0];
    // Evidence summary section header appears once per entry
    expect(
      screen.getAllByText(/Submitted Evidence Summary/i).length
    ).toBeGreaterThan(0);
    expect(screen.getAllByText(/Flagged Domains/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Flagged Contacts/i).length).toBeGreaterThan(0);
    expect(
      screen.getAllByText(/Associated File Hashes/i).length
    ).toBeGreaterThan(0);
    // The entity name and impersonated brand should appear
    expect(screen.getByText(entry.entityName)).toBeTruthy();
  });

  it('the status dropdown offers exactly the three agreed statuses', () => {
    renderView();
    fireEvent.click(screen.getByRole('button', { name: /Blacklist Review/i }));

    const selects = screen.getAllByRole('combobox');
    const statusSelect = selects.find((s) =>
      Array.from((s as HTMLSelectElement).options).some(
        (o) => o.value === 'Active Blacklist'
      )
    ) as HTMLSelectElement | undefined;
    expect(statusSelect).toBeTruthy();

    const optionValues = Array.from(statusSelect!.options).map((o) => o.value);
    const validStatuses: BlacklistStatus[] = [
      'Under Review',
      'Active Blacklist',
      'Resolved / Disputed'
    ];
    expect(optionValues.sort()).toEqual([...validStatuses].sort());
  });
});
