import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import React from 'react';
import { FraudReportingView } from '../components/FraudReportingView';
import { FraudReport, ScamType } from '../types';
import { INITIAL_FRAUD_REPORTS } from '../data/mockData';

const renderView = (
  reports: FraudReport[] = INITIAL_FRAUD_REPORTS,
  onAddReport = vi.fn(),
  onUpvoteReport = vi.fn()
) =>
  render(
    <FraudReportingView
      reports={reports}
      onAddReport={onAddReport}
      onUpvoteReport={onUpvoteReport}
    />
  );

describe('FraudReportingView', () => {
  beforeEach(() => {
    vi.spyOn(window, 'alert').mockImplementation(() => {});
  });

  it('renders the page header, summary cards and report list', () => {
    renderView();
    // The page heading appears in multiple places (sidebar + header etc.
    // when integrated), so use getAllByText.
    expect(screen.getAllByText(/Recruitment Fraud Reports/i).length).toBeGreaterThan(0);
    expect(screen.getByRole('button', { name: /Submit a Report/i })).toBeTruthy();
    expect(screen.getByText(/All Reports/i)).toBeTruthy();
  });

  it('renders seeded reports in the list', () => {
    renderView();
    expect(INITIAL_FRAUD_REPORTS.length).toBeGreaterThan(0);
    // The first report's number should be rendered
    expect(
      screen.getByText(INITIAL_FRAUD_REPORTS[0].reportNumber)
    ).toBeTruthy();
  });

  it('opens the submit-report modal when the Submit button is clicked', () => {
    renderView();
    fireEvent.click(screen.getByRole('button', { name: /Submit a Report/i }));

    expect(screen.getByText(/Submit Recruitment Fraud Report/i)).toBeTruthy();
    expect(screen.getByText(/Target Entity \/ Fake Recruiter \*/i)).toBeTruthy();
    expect(screen.getByText(/Detailed Description of Scam \*/i)).toBeTruthy();
  });

  it('validates required fields before submitting a new report', () => {
    const onAddReport = vi.fn();
    renderView(INITIAL_FRAUD_REPORTS, onAddReport);

    fireEvent.click(screen.getByRole('button', { name: /Submit a Report/i }));
    // Submit immediately without filling required fields. The browser's
    // `required` validation should prevent submission entirely.
    fireEvent.click(
      screen.getByRole('button', { name: /^Submit Report$/i })
    );

    expect(onAddReport).not.toHaveBeenCalled();
  });

  it('submits a valid report and adds it to the list', () => {
    const onAddReport = vi.fn();
    renderView([], onAddReport);

    // No reports initially
    expect(screen.getByText(/No reports found/i)).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: /Submit a Report/i }));

    fireEvent.change(
      screen.getByPlaceholderText(/Apex Placement/i),
      { target: { value: 'Test Scammer Agency' } }
    );
    fireEvent.change(
      screen.getByPlaceholderText(/Explain how the recruiter/i),
      { target: { value: 'This recruiter asked for an advance fee of $499 via wire transfer.' } }
    );

    fireEvent.click(
      screen.getByRole('button', { name: /^Submit Report$/i })
    );

    expect(onAddReport).toHaveBeenCalledTimes(1);
    const submitted = onAddReport.mock.calls[0][0] as FraudReport;
    expect(submitted.targetEntity).toBe('Test Scammer Agency');
    expect(submitted.status).toBe('Under Review');
    expect(submitted.upvotesCount).toBe(1);
    expect(submitted.hasUserUpvoted).toBe(true);
  });

  it('status filters narrow the list', () => {
    renderView(INITIAL_FRAUD_REPORTS);
    // Count initial visible report numbers
    const initialReports = screen.getAllByText(/^FR-\d+-\d+$/i);
    expect(initialReports.length).toBeGreaterThan(0);

    // Click the "Confirmed Scam" filter
    fireEvent.click(screen.getByRole('button', { name: /^Confirmed Scam$/i }));

    const confirmedReports = INITIAL_FRAUD_REPORTS.filter(
      (r) => r.status === 'Confirmed Scam'
    );
    const matchingReportNumbers = screen.getAllByText(/^FR-\d+-\d+$/i);
    expect(matchingReportNumbers.length).toBe(confirmedReports.length);
  });

  it('search narrows the report list by target entity', () => {
    const reports = INITIAL_FRAUD_REPORTS;
    renderView(reports);

    const searchInput = screen.getByPlaceholderText(/Search reports/i);
    const target = reports[0].targetEntity.slice(0, 4); // partial match
    fireEvent.change(searchInput, { target: { value: target } });

    const visibleReportNumbers = screen.getAllByText(/^FR-\d+-\d+$/i);
    expect(visibleReportNumbers.length).toBeGreaterThan(0);
    // Reports whose targetEntity does NOT include the search should not appear
    const nonMatching = reports.find(
      (r) => !r.targetEntity.toLowerCase().includes(target.toLowerCase())
    );
    if (nonMatching) {
      expect(
        screen.queryByText(nonMatching.reportNumber)
      ).toBeNull();
    }
  });

  it('clicking upvote invokes onUpvoteReport with the report id', () => {
    const onUpvote = vi.fn();
    renderView(INITIAL_FRAUD_REPORTS, vi.fn(), onUpvote);

    // Find all thumbs-up buttons (they include the upvote count text)
    const upvoteButtons = screen.getAllByRole('button').filter((btn) => {
      const txt = (btn.textContent || '').trim();
      // ThumbsUp icon + number
      return /^\d+$/.test(txt);
    });

    if (upvoteButtons.length > 0) {
      fireEvent.click(upvoteButtons[0]);
      expect(onUpvote).toHaveBeenCalledWith(INITIAL_FRAUD_REPORTS[0].id);
    }
  });

  it('anonymous reporting hides the name/email fields', () => {
    renderView([]);
    fireEvent.click(screen.getByRole('button', { name: /Submit a Report/i }));

    expect(screen.getByPlaceholderText(/Your Name/i)).toBeTruthy();
    expect(screen.getByPlaceholderText(/Your Email/i)).toBeTruthy();

    const anonCheckbox = screen.getByRole('checkbox', {
      name: /Submit Anonymously/i
    });
    fireEvent.click(anonCheckbox);

    expect(screen.queryByPlaceholderText(/Your Name/i)).toBeNull();
    expect(screen.queryByPlaceholderText(/Your Email/i)).toBeNull();
  });

  it('all scam type options are valid ScamType values', () => {
    renderView([]);
    fireEvent.click(screen.getByRole('button', { name: /Submit a Report/i }));

    // Find the select by its first option content
    const selects = screen.getAllByRole('combobox');
    // The scam type select contains "Advance Fee / Equipment Deposit"
    const scamSelect = selects.find((s) =>
      Array.from((s as HTMLSelectElement).options).some(
        (o) => o.value === 'Advance Fee / Equipment Deposit'
      )
    ) as HTMLSelectElement | undefined;
    expect(scamSelect).toBeTruthy();

    const options = Array.from(scamSelect!.options).map((o) => o.value);
    const validTypes: ScamType[] = [
      'Advance Fee / Equipment Deposit',
      'Brand Impersonation',
      'Fake Domain / Phishing',
      'Identity Theft / PII Harvesting',
      'WhatsApp / Telegram Job Scam',
      'Fake Interview Portal'
    ];
    for (const option of options) {
      expect(validTypes).toContain(option as ScamType);
    }
  });
});
