import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import React from 'react';
import { BlacklistView } from '../components/BlacklistView';
import { BlacklistEntry, ScamType } from '../types';
import { INITIAL_BLACKLIST } from '../data/mockData';

const renderView = (
  blacklist: BlacklistEntry[] = INITIAL_BLACKLIST,
  onAdd = vi.fn(),
  signal = 0
) =>
  render(
    <BlacklistView
      blacklist={blacklist}
      onAddBlacklistEntry={onAdd}
      openAddModalSignal={signal}
    />
  );

describe('BlacklistView', () => {
  beforeEach(() => {
    vi.spyOn(window, 'alert').mockImplementation(() => {});
  });

  it('renders the page header and blacklist directory', () => {
    renderView();
    expect(screen.getAllByText(/Fraud Reports & Blacklist/i).length).toBeGreaterThan(0);
    expect(screen.getByText(/Blacklist Directory/i)).toBeTruthy();
    expect(
      screen.getByRole('button', { name: /Report Suspicious Entity/i })
    ).toBeTruthy();
  });

  it('renders the seeded blacklist entries', () => {
    renderView();
    expect(INITIAL_BLACKLIST.length).toBeGreaterThan(0);
    // First entry's name should appear
    expect(
      screen.getByText(INITIAL_BLACKLIST[0].entityName)
    ).toBeTruthy();
  });

  it('the domain checker reports an active blacklist match for a known active entry', () => {
    const activeEntry = INITIAL_BLACKLIST.find(
      (e) => e.status === 'Active Blacklist'
    );
    expect(activeEntry).toBeTruthy();
    const domain = activeEntry!.flaggedDomains[0];

    renderView();

    fireEvent.change(
      screen.getByPlaceholderText(/Enter recruiter email or domain/i),
      { target: { value: domain } }
    );
    fireEvent.click(screen.getByRole('button', { name: /^Check$/i }));

    expect(screen.getByText(/Active Blacklist Match/i)).toBeTruthy();
  });

  it('the domain checker reports "No Active Blacklist Match Found" for an unknown domain', () => {
    renderView();
    fireEvent.change(
      screen.getByPlaceholderText(/Enter recruiter email or domain/i),
      { target: { value: 'definitely-not-listed-domain-xyz.com' } }
    );
    fireEvent.click(screen.getByRole('button', { name: /^Check$/i }));

    expect(
      screen.getByText(/No Active Blacklist Match Found/i)
    ).toBeTruthy();
  });

  it('the domain checker warns for an entry that is still Under Review', () => {
    const underReviewEntry = INITIAL_BLACKLIST.find(
      (e) => e.status === 'Under Review'
    );
    if (!underReviewEntry) return;
    const domain = underReviewEntry.flaggedDomains[0];

    renderView();

    fireEvent.change(
      screen.getByPlaceholderText(/Enter recruiter email or domain/i),
      { target: { value: domain } }
    );
    fireEvent.click(screen.getByRole('button', { name: /^Check$/i }));

    expect(screen.getByText(/Matching Report Under Review/i)).toBeTruthy();
  });

  it('opens the report entity modal when the "Report Suspicious Entity" button is clicked', () => {
    renderView();
    fireEvent.click(
      screen.getByRole('button', { name: /Report Suspicious Entity/i })
    );

    expect(screen.getByText(/New submissions are saved as Under Review/i)).toBeTruthy();
    expect(screen.getByPlaceholderText(/Apex Global Placements/i)).toBeTruthy();
  });

  it('validates required fields (entity name + evidence summary) before submission', () => {
    const onAdd = vi.fn();
    renderView([], onAdd);

    fireEvent.click(
      screen.getByRole('button', { name: /Report Suspicious Entity/i })
    );

    // Try to submit empty form — required fields should prevent it
    fireEvent.click(
      screen.getByRole('button', { name: /Submit for Review/i })
    );
    expect(onAdd).not.toHaveBeenCalled();
  });

  it('submits a valid new entry as Under Review (never active or verified)', () => {
    const onAdd = vi.fn();
    renderView([], onAdd);

    fireEvent.click(
      screen.getByRole('button', { name: /Report Suspicious Entity/i })
    );

    fireEvent.change(
      screen.getByPlaceholderText(/Apex Global Placements/i),
      { target: { value: 'Test Suspicious Agency' } }
    );
    fireEvent.change(
      screen.getByPlaceholderText(/Describe what happened/i),
      { target: { value: 'Test evidence summary describing the suspicious entity.' } }
    );

    fireEvent.click(
      screen.getByRole('button', { name: /Submit for Review/i })
    );

    expect(onAdd).toHaveBeenCalledTimes(1);
    const entry = onAdd.mock.calls[0][0] as BlacklistEntry;
    expect(entry.entityName).toBe('Test Suspicious Agency');
    expect(entry.status).toBe('Under Review'); // NOT Active Blacklist
    expect(entry.verifiedVictimsCount).toBe(0);
    expect(entry.associatedHashes).toEqual([]);
  });

  it('all threat category options are valid ScamType values (regression test)', () => {
    renderView();
    fireEvent.click(
      screen.getByRole('button', { name: /Report Suspicious Entity/i })
    );

    // Find the threat-category select by its first known option
    const selects = screen.getAllByRole('combobox');
    const threatSelect = selects.find((s) =>
      Array.from((s as HTMLSelectElement).options).some(
        (o) => o.value === 'Advance Fee / Equipment Deposit'
      )
    ) as HTMLSelectElement | undefined;
    expect(threatSelect).toBeTruthy();

    const options = Array.from(threatSelect!.options).map((o) => o.value);
    const validTypes: ScamType[] = [
      'Advance Fee / Equipment Deposit',
      'Brand Impersonation',
      'Fake Domain / Phishing',
      'Identity Theft / PII Harvesting',
      'WhatsApp / Telegram Job Scam',
      'Fake Interview Portal'
    ];
    for (const option of options) {
      // Regression: previously the select contained invalid values
      // like 'Identity Theft', 'Fake Offer Letter', 'Recruitment Impersonation', 'Other'
      expect(validTypes).toContain(option as ScamType);
    }
  });

  it('opens the report modal automatically when openAddModalSignal is incremented', async () => {
    const onAdd = vi.fn();
    const { rerender } = renderView(INITIAL_BLACKLIST, onAdd, 0);

    // Initially the modal should be closed
    expect(screen.queryByText(/New submissions are saved as Under Review/i)).toBeNull();

    // Re-render with a non-zero signal
    rerender(
      <BlacklistView
        blacklist={INITIAL_BLACKLIST}
        onAddBlacklistEntry={onAdd}
        openAddModalSignal={1}
      />
    );

    await waitFor(() => {
      expect(screen.getByText(/New submissions are saved as Under Review/i)).toBeTruthy();
    });
  });

  it('search filters blacklist entries by entity name', () => {
    renderView(INITIAL_BLACKLIST);
    const entry = INITIAL_BLACKLIST[0];
    const searchInput = screen.getByPlaceholderText(/Search records/i);

    fireEvent.change(searchInput, {
      target: { value: entry.entityName.slice(0, 4) }
    });

    expect(screen.getByText(entry.entityName)).toBeTruthy();

    // A non-matching entry should be hidden
    const nonMatching = INITIAL_BLACKLIST.find(
      (e) => !e.entityName.toLowerCase().includes(entry.entityName.slice(0, 4).toLowerCase())
    );
    if (nonMatching) {
      expect(screen.queryByText(nonMatching.entityName)).toBeNull();
    }
  });
});
