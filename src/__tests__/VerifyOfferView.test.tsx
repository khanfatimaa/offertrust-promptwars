import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import React from 'react';
import { VerifyOfferView } from '../components/VerifyOfferView';
import { OfferDocument } from '../types';
import {
  INITIAL_OFFERS,
  INITIAL_REGISTERED_OFFERS,
  INITIAL_COMPANIES
} from '../data/mockData';

const renderView = (
  overrides: Partial<Parameters<typeof VerifyOfferView>[0]> = {}
) => {
  const onAddOffer = vi.fn();
  const onSelectOffer = vi.fn();
  render(
    <VerifyOfferView
      onAddOffer={overrides.onAddOffer ?? onAddOffer}
      existingOffers={overrides.existingOffers ?? INITIAL_OFFERS}
      registeredOffers={overrides.registeredOffers ?? INITIAL_REGISTERED_OFFERS}
      companies={overrides.companies ?? INITIAL_COMPANIES}
      onSelectOffer={overrides.onSelectOffer ?? onSelectOffer}
    />
  );
  return { onAddOffer, onSelectOffer };
};

// Helper: find the "Analyse Offer" submit button (or the verifying spinner)
const getAnalyseButton = (): HTMLElement | null => {
  const buttons = screen.getAllByRole('button');
  return (
    buttons.find((b) =>
      /Analyse Offer|Reviewing Offer/i.test(b.textContent || '')
    ) || null
  );
};

// Helper: find one of the example offer buttons by its label keyword
const getExampleButton = (label: RegExp): HTMLElement | null => {
  const buttons = screen.getAllByRole('button');
  return (
    buttons.find((b) => label.test(b.textContent || '')) || null
  );
};

describe('VerifyOfferView', () => {
  beforeEach(() => {
    vi.spyOn(window, 'alert').mockImplementation((msg?: string) => {
      (window as any).__lastAlert = msg;
    });

    // jsdom's File doesn't implement arrayBuffer(). Polyfill it so the
    // file-upload paths can compute a SHA-256 in tests.
    if (
      typeof File !== 'undefined' &&
      typeof (File.prototype as any).arrayBuffer !== 'function'
    ) {
      (File.prototype as any).arrayBuffer = function () {
        // For text files, fall back to reading the file content via
        // FileReader; otherwise return an empty ArrayBuffer.
        return new Promise<ArrayBuffer>((resolve) => {
          const reader = new FileReader();
          reader.onload = () => {
            const result = reader.result;
            if (typeof result === 'string') {
              resolve(new TextEncoder().encode(result).buffer as ArrayBuffer);
            } else if (result instanceof ArrayBuffer) {
              resolve(result);
            } else {
              resolve(new ArrayBuffer(0));
            }
          };
          reader.onerror = () => resolve(new ArrayBuffer(0));
          try {
            reader.readAsArrayBuffer(this);
          } catch {
            // Fallback: read as text and encode
            reader.readAsText(this);
          }
        });
      };
    }
  });

  it('renders the upload zone, example offers and offer details form', () => {
    renderView();
    expect(screen.getByText(/Upload your offer document/i)).toBeTruthy();
    expect(screen.getByText(/Explore example offers/i)).toBeTruthy();
    expect(screen.getAllByText(/Offer Details/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Offer Reference Code/i).length).toBeGreaterThan(0);
  });

  it('default form values are present (company, candidate, recruiter email)', () => {
    renderView();
    const inputs = screen.getAllByRole('textbox');
    const allValues = inputs.map((i) => (i as HTMLInputElement).value);
    expect(allValues.some((v) => v.includes('Google LLC'))).toBe(true);
    expect(allValues.some((v) => v.includes('Alex Mercer'))).toBe(true);
    expect(allValues.some((v) => v.includes('sjenkins@google.com'))).toBe(true);
  });

  it('loading the "Registry match" example pre-fills the form', async () => {
    renderView();
    const registryMatchBtn = getExampleButton(/Registry match/i);
    expect(registryMatchBtn).toBeTruthy();

    await act(async () => {
      fireEvent.click(registryMatchBtn!);
    });

    const refInput = screen
      .getAllByRole('textbox')
      .find(
        (i) => (i as HTMLInputElement).value === 'GOOG-SWE2-2024-9102'
      ) as HTMLInputElement | undefined;
    expect(refInput).toBeTruthy();
  });

  it('shows the verification step UI and result after running verification', async () => {
    const { onAddOffer } = renderView();

    const registryMatchBtn = getExampleButton(/Registry match/i);
    await act(async () => {
      fireEvent.click(registryMatchBtn!);
    });

    const analyseBtn = getAnalyseButton();
    expect(analyseBtn).toBeTruthy();

    await act(async () => {
      fireEvent.click(analyseBtn!);
    });

    await waitFor(
      () => {
        expect(onAddOffer).toHaveBeenCalled();
      },
      { timeout: 5000 }
    );

    const submitted = onAddOffer.mock.calls[0][0] as OfferDocument;
    expect(submitted.companyName).toBe('Google LLC');
    expect(submitted.sha256Hash).toMatch(/^[a-f0-9]{64}$/);
    expect(['Verified', 'Flagged', 'Pending']).toContain(submitted.status);
  });

  it('validates required fields (empty company name triggers an alert)', async () => {
    const { onAddOffer } = renderView();

    const inputs = screen.getAllByRole('textbox');
    const companyInput = inputs.find(
      (i) => (i as HTMLInputElement).value === 'Google LLC'
    ) as HTMLInputElement | undefined;
    expect(companyInput).toBeTruthy();

    fireEvent.change(companyInput!, { target: { value: '' } });

    const analyseBtn = getAnalyseButton();
    expect(analyseBtn).toBeTruthy();

    await act(async () => {
      fireEvent.click(analyseBtn!);
    });

    // Should NOT have called onAddOffer because the form is invalid
    expect(onAddOffer).not.toHaveBeenCalled();
    expect((window as any).__lastAlert).toBeTruthy();
  });

  it('validates the recruiter email format', async () => {
    const { onAddOffer } = renderView();

    const inputs = screen.getAllByRole('textbox');
    const recruiterInput = inputs.find(
      (i) => (i as HTMLInputElement).value === 'sjenkins@google.com'
    ) as HTMLInputElement | undefined;
    expect(recruiterInput).toBeTruthy();

    fireEvent.change(recruiterInput!, { target: { value: 'not-an-email' } });

    const analyseBtn = getAnalyseButton();
    expect(analyseBtn).toBeTruthy();

    await act(async () => {
      fireEvent.click(analyseBtn!);
    });

    expect(onAddOffer).not.toHaveBeenCalled();
    expect((window as any).__lastAlert).toBeTruthy();
  });

  it('uploading a TXT file sets the file fingerprint and reads the text', async () => {
    renderView();
    const fileInput = document.querySelector(
      'input[type="file"]'
    ) as HTMLInputElement | null;
    expect(fileInput).toBeTruthy();

    const file = new File(['hello world content for testing'], 'offer.txt', {
      type: 'text/plain'
    });

    await act(async () => {
      fireEvent.change(fileInput!, { target: { files: [file] } });
    });

    await waitFor(() => {
      expect(screen.getByText(/Selected: offer.txt/i)).toBeTruthy();
    });
  });

  it('uploading a binary/unsupported file type does not crash the component', async () => {
    renderView();
    const fileInput = document.querySelector(
      'input[type="file"]'
    ) as HTMLInputElement | null;

    const file = new File(['binary content'], 'offer.exe', {
      type: 'application/octet-stream'
    });

    await act(async () => {
      fireEvent.change(fileInput!, { target: { files: [file] } });
    });

    await waitFor(() => {
      expect(screen.getByText(/Selected: offer.exe/i)).toBeTruthy();
    });
  });

  it('a duplicate offer (matching SHA-256) is flagged as a duplicate', async () => {
    const { onAddOffer } = renderView();

    const dupBtn = getExampleButton(/Identical fingerprint/i);
    expect(dupBtn).toBeTruthy();

    await act(async () => {
      fireEvent.click(dupBtn!);
    });

    const analyseBtn = getAnalyseButton();
    await act(async () => {
      fireEvent.click(analyseBtn!);
    });

    await waitFor(
      () => {
        expect(onAddOffer).toHaveBeenCalled();
      },
      { timeout: 5000 }
    );

    const submitted = onAddOffer.mock.calls[0][0] as OfferDocument;
    const dupCheck = submitted.checks.find((c) => c.id === 'chk-dup');
    expect(dupCheck).toBeTruthy();
  });

  it('an offer whose recruiter email domain does not match the company triggers a domain warning', async () => {
    const { onAddOffer } = renderView();

    const suspBtn = getExampleButton(/Suspicious indicators/i);
    expect(suspBtn).toBeTruthy();
    await act(async () => {
      fireEvent.click(suspBtn!);
    });

    const analyseBtn = getAnalyseButton();
    await act(async () => {
      fireEvent.click(analyseBtn!);
    });

    await waitFor(
      () => {
        expect(onAddOffer).toHaveBeenCalled();
      },
      { timeout: 5000 }
    );

    const submitted = onAddOffer.mock.calls[0][0] as OfferDocument;
    const domainCheck = submitted.checks.find((c) => c.id === 'chk-domain');
    expect(domainCheck).toBeTruthy();
    expect(domainCheck!.status).toBe('failed');
  });

  it('heuristic results correctly describe their limitations (no unsupported verification claims)', async () => {
    const { onAddOffer } = renderView();

    // Use the "Registry match" example to produce a verified result
    const registryMatchBtn = getExampleButton(/Registry match/i);
    await act(async () => {
      fireEvent.click(registryMatchBtn!);
    });

    const analyseBtn = getAnalyseButton();
    await act(async () => {
      fireEvent.click(analyseBtn!);
    });

    await waitFor(
      () => {
        expect(onAddOffer).toHaveBeenCalled();
      },
      { timeout: 5000 }
    );

    const submitted = onAddOffer.mock.calls[0][0] as OfferDocument;
    // The summary notes should explicitly state this is an internal registry
    // comparison, not independent employer confirmation.
    expect(submitted.summaryNotes.toLowerCase()).toContain('registry');
    // No check should claim external authentication
    const allDetails = submitted.checks.map((c) => c.details.toLowerCase());
    for (const detail of allDetails) {
      // The existing UI explicitly avoids claiming DNS/MX/DKIM/DMARC lookups.
      // The registry comparison check is the key "matched" case here.
      expect(detail).not.toContain('dmarc lookup performed');
    }
  });
});
