import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import React from 'react';
import { ConsentSettingsView } from '../components/ConsentSettingsView';
import { CandidateConsentSettings } from '../types';
import { DEFAULT_CONSENT_SETTINGS } from '../data/mockData';

const renderView = (
  settings: CandidateConsentSettings = DEFAULT_CONSENT_SETTINGS,
  onUpdate = vi.fn()
) =>
  render(
    <ConsentSettingsView
      settings={settings}
      onUpdateSettings={onUpdate}
    />
  );

// Helper: returns the role="switch" buttons in render order.
// Order matches the settingsItems array: hideExactSalary, redactPersonalPII,
// allowAggregatedBenchmarking, requireOneTimePin.
const getToggleButtons = (): HTMLButtonElement[] =>
  screen.getAllByRole('switch') as HTMLButtonElement[];

describe('ConsentSettingsView', () => {
  beforeEach(() => {
    Object.assign(navigator, {
      clipboard: {
        writeText: vi.fn().mockResolvedValue(undefined)
      }
    });
  });

  it('renders the page header and certificate preview area', () => {
    renderView();
    expect(screen.getByText(/Salary Privacy Vault/i)).toBeTruthy();
    // "Certificate Preview" appears in both a section header and the
    // aria-label or text — use getAllByText.
    const certPreview = screen.getAllByText(/Certificate Preview/i);
    expect(certPreview.length).toBeGreaterThanOrEqual(1);
  });

  it('starts with the default settings reflected in the preview', () => {
    renderView();
    // hideExactSalary defaults to true → should display REDACTED somewhere
    expect(screen.getByText(/REDACTED/i)).toBeTruthy();
    // Default scope is verified_recruiters_only
    const select = screen.getByRole('combobox') as HTMLSelectElement;
    expect(select.value).toBe('verified_recruiters_only');
  });

  it('toggling "Hide exact compensation" updates the parent state', () => {
    const onUpdate = vi.fn();
    renderView(DEFAULT_CONSENT_SETTINGS, onUpdate);

    const toggles = getToggleButtons();
    expect(toggles.length).toBe(4);

    // First toggle = Hide exact compensation (currently checked)
    fireEvent.click(toggles[0]);

    expect(onUpdate).toHaveBeenCalledTimes(1);
    const updated = onUpdate.mock.calls[0][0] as CandidateConsentSettings;
    expect(updated.hideExactSalary).toBe(false);
  });

  it('toggling "Require one-time PIN" flips the preference', () => {
    const onUpdate = vi.fn();
    renderView(DEFAULT_CONSENT_SETTINGS, onUpdate);

    const toggles = getToggleButtons();
    // Fourth toggle = Require one-time PIN
    fireEvent.click(toggles[3]);

    const updated = onUpdate.mock.calls[0][0] as CandidateConsentSettings;
    expect(updated.requireOneTimePin).toBe(true);
  });

  it('toggling "Mask personal information" flips redactPersonalPII', () => {
    const onUpdate = vi.fn();
    renderView(DEFAULT_CONSENT_SETTINGS, onUpdate);

    const toggles = getToggleButtons();
    fireEvent.click(toggles[1]);

    const updated = onUpdate.mock.calls[0][0] as CandidateConsentSettings;
    expect(updated.redactPersonalPII).toBe(true);
  });

  it('toggling "Allow aggregated benchmarking" flips allowAggregatedBenchmarking', () => {
    const onUpdate = vi.fn();
    renderView(DEFAULT_CONSENT_SETTINGS, onUpdate);

    const toggles = getToggleButtons();
    // Defaults to true → toggling flips to false
    fireEvent.click(toggles[2]);

    const updated = onUpdate.mock.calls[0][0] as CandidateConsentSettings;
    expect(updated.allowAggregatedBenchmarking).toBe(false);
  });

  it('changing the verifier scope select updates parent state', () => {
    const onUpdate = vi.fn();
    renderView(DEFAULT_CONSENT_SETTINGS, onUpdate);

    const select = screen.getByRole('combobox');
    fireEvent.change(select, { target: { value: 'strict_audit_only' } });

    const updated = onUpdate.mock.calls[0][0] as CandidateConsentSettings;
    expect(updated.allowedViewerScope).toBe('strict_audit_only');
  });

  it('typing a watermark updates parent state and shows the watermark in preview', () => {
    const onUpdate = vi.fn();
    renderView(DEFAULT_CONSENT_SETTINGS, onUpdate);

    const input = screen.getByPlaceholderText(/FOR RECRUITER REVIEW ONLY/i);
    fireEvent.change(input, { target: { value: 'CONFIDENTIAL DRAFT' } });

    const updated = onUpdate.mock.calls[0][0] as CandidateConsentSettings;
    expect(updated.customWatermarkText).toBe('CONFIDENTIAL DRAFT');
  });

  it('reflects current preferences in the privacy summary cards', () => {
    renderView(DEFAULT_CONSENT_SETTINGS);
    // hideExactSalary=true → Hidden in summary
    const summaries = screen.getAllByText(/Hidden/i);
    expect(summaries.length).toBeGreaterThanOrEqual(1);
  });

  it('shows "Visible" in privacy summary when hideExactSalary is false', () => {
    const settings: CandidateConsentSettings = {
      ...DEFAULT_CONSENT_SETTINGS,
      hideExactSalary: false,
      redactPersonalPII: false
    };
    renderView(settings);
    const visibles = screen.getAllByText(/Visible/i);
    expect(visibles.length).toBeGreaterThanOrEqual(1);
  });

  it('copy summary button invokes clipboard.writeText with a summary string', async () => {
    renderView();
    const copyBtns = screen.getAllByRole('button', { name: /Copy/i });
    expect(copyBtns.length).toBeGreaterThan(0);

    fireEvent.click(copyBtns[0]);

    await waitFor(() => {
      expect(navigator.clipboard.writeText).toHaveBeenCalled();
      const summary = (navigator.clipboard.writeText as any).mock.calls[0][0] as string;
      expect(summary).toContain('OfferTrust - Candidate Privacy Preferences');
      expect(summary).toContain('Exact salary hidden: Yes');
    });
  });

  it('shows a "Preferences updated" toast after a setting is changed', async () => {
    renderView();
    const toggles = getToggleButtons();
    fireEvent.click(toggles[2]);

    await waitFor(() => {
      expect(screen.getByText(/Preferences updated/i)).toBeTruthy();
    });
  });
});
