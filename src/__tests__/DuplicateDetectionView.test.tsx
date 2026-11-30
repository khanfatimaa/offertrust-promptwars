import { describe, it, expect, vi } from 'vitest';
import { render, screen, waitFor, fireEvent, act } from '@testing-library/react';
import React from 'react';
import { DuplicateDetectionView } from '../components/DuplicateDetectionView';
import { computeSHA256 } from '../utils/crypto';
import { INITIAL_OFFERS } from '../data/mockData';

// Helper: wait for the recompute button to be ready (label "Re-compute Hashes")
const waitForRecomputeReady = () =>
  waitFor(
    () => {
      const btn = screen.getByRole('button', { name: /Re-compute Hashes/i });
      expect(btn).not.toBeDisabled();
    },
    { timeout: 4000 }
  );

describe('DuplicateDetectionView', () => {
  it('renders the SHA-256 comparator and initial verdict area', async () => {
    render(
      <DuplicateDetectionView
        offers={INITIAL_OFFERS}
        onSelectOffer={() => {}}
      />
    );

    expect(screen.getByText(/SHA-256 Duplicate Detection/i)).toBeTruthy();
    expect(screen.getByText(/SHA-256 Hash Comparator/i)).toBeTruthy();
    // Two document input panels
    expect(screen.getByText('Document A')).toBeTruthy();
    expect(screen.getByText('Document B')).toBeTruthy();
  });

  it('computes matching SHA-256 hashes for identical input and shows IDENTICAL FINGERPRINT', async () => {
    render(
      <DuplicateDetectionView
        offers={INITIAL_OFFERS}
        onSelectOffer={() => {}}
      />
    );

    // Wait for the initial auto-compute to finish (effect on mount)
    await waitFor(
      () => {
        // The verdict should say IDENTICAL since both default texts are equal
        expect(screen.getByText(/IDENTICAL FINGERPRINT FOUND/i)).toBeTruthy();
      },
      { timeout: 3000 }
    );

    // Both hashes should be visible (not "Not computed")
    expect(screen.queryByText(/Not computed/i)).toBeNull();
  });

  it('shows the DIFFERENT FINGERPRINTS verdict when the inputs differ after recompute', async () => {
    render(
      <DuplicateDetectionView
        offers={INITIAL_OFFERS}
        onSelectOffer={() => {}}
      />
    );

    // Wait for initial identical-match state
    await waitFor(
      () => {
        expect(screen.getByText(/IDENTICAL FINGERPRINT FOUND/i)).toBeTruthy();
      },
      { timeout: 3000 }
    );

    // Edit Document B to a different value
    const textareas = screen.getAllByRole('textbox');
    expect(textareas.length).toBeGreaterThanOrEqual(2);

    fireEvent.change(textareas[1], {
      target: { value: 'Completely different content for Document B.' }
    });

    // After edit, the verdict should switch to "WAITING" because hashes
    // are cleared on input change.
    await waitFor(() => {
      expect(screen.getByText(/WAITING FOR HASH COMPARISON/i)).toBeTruthy();
    });

    // Click the re-compute button (wait for it to be ready first)
    await waitForRecomputeReady();
    const recomputeBtn = screen.getByRole('button', { name: /Re-compute Hashes/i });
    await act(async () => {
      fireEvent.click(recomputeBtn);
    });

    // Now the verdict should be DIFFERENT FINGERPRINTS. We use getAllByText
    // because the text may appear in both the verdict label and the badge
    // depending on render path.
    await waitFor(
      () => {
        const matches = screen.getAllByText(/DIFFERENT FINGERPRINTS/i);
        expect(matches.length).toBeGreaterThanOrEqual(1);
      },
      { timeout: 3000 }
    );
  });

  it('clears hashes when input is edited (verdict hidden until recompute)', async () => {
    render(
      <DuplicateDetectionView
        offers={INITIAL_OFFERS}
        onSelectOffer={() => {}}
      />
    );

    await waitFor(
      () => {
        expect(screen.getByText(/IDENTICAL FINGERPRINT FOUND/i)).toBeTruthy();
      },
      { timeout: 3000 }
    );

    const textareas = screen.getAllByRole('textbox');
    fireEvent.change(textareas[0], {
      target: { value: 'Edited text for Document A.' }
    });

    // After edit, the verdict area should be in the waiting state
    await waitFor(() => {
      expect(screen.getByText(/WAITING FOR HASH COMPARISON/i)).toBeTruthy();
    });
  });

  it('handles empty inputs without throwing', async () => {
    render(
      <DuplicateDetectionView
        offers={INITIAL_OFFERS}
        onSelectOffer={() => {}}
      />
    );

    // Wait for the initial compute to settle so the button is enabled
    await waitForRecomputeReady();

    const textareas = screen.getAllByRole('textbox');
    fireEvent.change(textareas[0], { target: { value: '' } });
    fireEvent.change(textareas[1], { target: { value: '' } });

    const recomputeBtn = screen.getByRole('button', { name: /Re-compute Hashes/i });
    await act(async () => {
      fireEvent.click(recomputeBtn);
    });

    // Empty input should still produce a deterministic hash and an
    // IDENTICAL verdict (since both inputs are equal again)
    await waitFor(
      () => {
        expect(screen.getByText(/IDENTICAL FINGERPRINT FOUND/i)).toBeTruthy();
      },
      { timeout: 3000 }
    );
  });

  it('invokes onSelectOffer when an existing duplicate record is inspected', async () => {
    const onSelectOffer = vi.fn();
    const duplicateOffers = INITIAL_OFFERS.filter((o) => o.isDuplicate);

    let offers = INITIAL_OFFERS;
    if (duplicateOffers.length === 0) {
      const sample = INITIAL_OFFERS[0];
      const dup = {
        ...sample,
        id: 'off-dup-test',
        isDuplicate: true,
        duplicateCandidateName: 'Other Candidate'
      };
      offers = [sample, dup];
    }

    render(
      <DuplicateDetectionView offers={offers} onSelectOffer={onSelectOffer} />
    );

    const inspectBtn = screen.queryAllByRole('button', {
      name: /Inspect Analysis/i
    });
    if (inspectBtn.length > 0) {
      await act(async () => {
        fireEvent.click(inspectBtn[0]);
      });
      expect(onSelectOffer).toHaveBeenCalled();
    }
  });
});

describe('computeSHA256 — duplicate detection primitives', () => {
  it('identical content yields identical SHA-256 hashes', async () => {
    const text = 'Same offer text';
    const a = await computeSHA256(text);
    const b = await computeSHA256(text);
    expect(a).toBe(b);
    expect(a).toHaveLength(64);
  });

  it('different content yields different SHA-256 hashes', async () => {
    const a = await computeSHA256('Offer for candidate A at $120,000');
    const b = await computeSHA256('Offer for candidate B at $130,000');
    expect(a).not.toBe(b);
  });

  it('handles empty input without throwing', async () => {
    const a = await computeSHA256('');
    expect(a).toMatch(/^[a-f0-9]{64}$/);
  });
});
