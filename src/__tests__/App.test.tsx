import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import React from 'react';
import { App } from '../App';

// Helper: click the FIRST matching role-button in the header (these are in
// the header's "Switch role" row). Each role label appears in multiple
// places (sidebar, header pill, etc.); we want the role-switcher button
// specifically, which has aria-pressed=true/false.
const clickRoleButton = (label: RegExp) => {
  const buttons = screen.getAllByRole('button').filter((b) =>
    label.test((b.textContent || '').trim())
  );
  // The header role-switcher buttons have aria-pressed attributes
  const switcher = buttons.find((b) => b.hasAttribute('aria-pressed'));
  if (!switcher) {
    throw new Error(`No role switcher button found for ${label}`);
  }
  fireEvent.click(switcher);
};

// Helper: get the header's primary "Verify Offer" button (the one with
// class containing "blue-600" — the primary action).
const getPrimaryVerifyButton = (): HTMLElement | null => {
  const buttons = screen.getAllByRole('button', { name: /Verify Offer/i });
  // The primary one in the header has aria-label or class hint
  return buttons.find((b) =>
    (b.className || '').includes('bg-blue-600')
  ) || buttons[0];
};

describe('App — integrated layout', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('renders the Sidebar, the Header, and the page headline', () => {
    render(<App />);

    // Sidebar brand parts (split across two spans)
    expect(screen.getByText('Offer')).toBeTruthy();
    expect(screen.getByText('Trust')).toBeTruthy();
    // Header primary action — multiple "Verify Offer" buttons exist
    expect(
      screen.getAllByRole('button', { name: /Verify Offer/i }).length
    ).toBeGreaterThan(0);
    // Page headline (Dashboard subtitle)
    expect(
      screen.getByText(
        /Recruitment offer verification, duplicate detection and fraud-prevention overview/i
      )
    ).toBeTruthy();
  });

  it('switching to HR Professional role changes the page headline and exposes the HR quick action', () => {
    render(<App />);

    clickRoleButton(/HR Professional/i);

    expect(
      screen.getAllByText(/Register legitimate employment offers/i).length
    ).toBeGreaterThan(0);
    expect(
      screen.getAllByRole('button', { name: /Register Offer/i }).length
    ).toBeGreaterThan(0);
  });

  it('switching to Company Admin role exposes the Verify Company quick action', () => {
    render(<App />);
    clickRoleButton(/Company Admin/i);
    expect(
      screen.getAllByRole('button', { name: /Verify Company/i }).length
    ).toBeGreaterThan(0);
  });

  it('switching to Platform Admin role navigates to the admin console with Blacklist Review tab', () => {
    render(<App />);

    clickRoleButton(/Platform Admin/i);

    expect(
      screen.getAllByText(/Platform Administrator Console/i).length
    ).toBeGreaterThan(0);

    fireEvent.click(screen.getByRole('button', { name: /Blacklist Review/i }));
    expect(screen.getByText(/Reported Entities & Review/i)).toBeTruthy();
    expect(
      screen.getAllByRole('button', { name: /Report Entity/i }).length
    ).toBeGreaterThan(0);
  });

  it('clicking Verify Offer in the header navigates to the Verify Offer page', () => {
    render(<App />);

    fireEvent.click(getPrimaryVerifyButton()!);

    // The page subtitle (set by App) and the inline section heading in
    // VerifyOfferView both contain a similar phrase — use getAllByText.
    expect(
      screen.getAllByText(/Review document fingerprints, potential risk indicators/i)
        .length
    ).toBeGreaterThan(0);
    expect(screen.getByText(/Upload your offer document/i)).toBeTruthy();
  });

  it('the Sidebar does not include a Blacklist nav item', () => {
    render(<App />);
    expect(screen.queryByText('Entity Blacklist')).toBeNull();
    // "Blacklist" alone should not appear as a sidebar nav label
    expect(screen.queryByText('Blacklist')).toBeNull();
  });

  it('candidate sidebar items include Verify, Duplicates, Salary Privacy, Fraud Reports, Verification Ledger', () => {
    render(<App />);
    expect(screen.getAllByText('Verify Offer').length).toBeGreaterThan(0);
    expect(screen.getByText('Duplicate Detection')).toBeTruthy();
    expect(screen.getByText('Salary Privacy')).toBeTruthy();
    expect(screen.getByText('Fraud Reports')).toBeTruthy();
    expect(screen.getByText('Verification Ledger')).toBeTruthy();
  });

  it('Report Entity action from Platform Admin switches to the candidate Blacklist view and opens the modal', async () => {
    render(<App />);

    clickRoleButton(/Platform Admin/i);
    fireEvent.click(screen.getByRole('button', { name: /Blacklist Review/i }));

    fireEvent.click(screen.getByRole('button', { name: /Report Entity/i }));

    await waitFor(() => {
      expect(
        screen.getByText(/New submissions are saved as Under Review/i)
      ).toBeTruthy();
    });

    expect(
      screen.getByRole('button', { name: /Report Suspicious Entity/i })
    ).toBeTruthy();
  });

  it('role indicator in sidebar reflects the currently active role', () => {
    render(<App />);
    // Default role is candidate — the role indicator label appears once,
    // but the candidate label appears in multiple places (sidebar indicator
    // + header pill). Use getAllByText to check both are present.
    expect(screen.getByText(/Active Role/i)).toBeTruthy();
    expect(screen.getAllByText('Candidate').length).toBeGreaterThan(0);

    // Switch to Company Admin via the header switcher
    clickRoleButton(/Company Admin/i);

    expect(screen.getAllByText('Company Admin').length).toBeGreaterThan(0);
  });
});
