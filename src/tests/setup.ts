import '@testing-library/jest-dom/vitest';
import { afterEach, beforeAll } from 'vitest';
import { cleanup } from '@testing-library/react';
// Clean up DOM between tests
afterEach(() => {
  cleanup();
  localStorage.clear();
});

// jsdom doesn't implement Web Crypto subtle.digest by default.
// Provide a deterministic fallback so SHA-256 logic can be tested.
beforeAll(() => {
  if (!globalThis.crypto) {
    // @ts-expect-error – attach a minimal polyfill for tests
    globalThis.crypto = {};
  }

  if (!globalThis.crypto.subtle) {
    // Lightweight synchronous SHA-256 implementation sufficient for tests.
    // Based on the public-domain snippet widely used in JS environments.
    const sha256 = (input: string): string => {
      function rrot(n: number, x: number) {
        return (x >>> n) | (x << (32 - n));
      }

      const H = [
        0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a,
        0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19
      ];

      const K = [
        0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
        0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
        0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
        0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
        0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
        0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
        0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
        0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
      ];

      const utf8 = new TextEncoder().encode(input);
      const len = utf8.length;
      const bitLen = len * 8;

      const withOne = new Uint8Array(len + 1 + ((56 - (len + 1) % 64 + 64) % 64) + 8);
      withOne.set(utf8);
      withOne[len] = 0x80;

      const view = new DataView(withOne.buffer);
      view.setUint32(withOne.length - 4, bitLen >>> 0, false);
      view.setUint32(withOne.length - 8, Math.floor(bitLen / 0x100000000), false);

      for (let i = 0; i < withOne.length; i += 64) {
        const W = new Array(64);
        for (let t = 0; t < 16; t++) {
          W[t] = view.getUint32(i + t * 4, false);
        }
        for (let t = 16; t < 64; t++) {
          const s0 = rrot(7, W[t - 15]) ^ rrot(18, W[t - 15]) ^ (W[t - 15] >>> 3);
          const s1 = rrot(17, W[t - 2]) ^ rrot(19, W[t - 2]) ^ (W[t - 2] >>> 10);
          W[t] = (W[t - 16] + s0 + W[t - 7] + s1) >>> 0;
        }

        let [a, b, c, d, e, f, g, h] = H;
        for (let t = 0; t < 64; t++) {
          const S1 = rrot(6, e) ^ rrot(11, e) ^ rrot(25, e);
          const ch = (e & f) ^ (~e & g);
          const temp1 = (h + S1 + ch + K[t] + W[t]) >>> 0;
          const S0 = rrot(2, a) ^ rrot(13, a) ^ rrot(22, a);
          const maj = (a & b) ^ (a & c) ^ (b & c);
          const temp2 = (S0 + maj) >>> 0;

          h = g;
          g = f;
          f = e;
          e = (d + temp1) >>> 0;
          d = c;
          c = b;
          b = a;
          a = (temp1 + temp2) >>> 0;
        }

        H[0] = (H[0] + a) >>> 0;
        H[1] = (H[1] + b) >>> 0;
        H[2] = (H[2] + c) >>> 0;
        H[3] = (H[3] + d) >>> 0;
        H[4] = (H[4] + e) >>> 0;
        H[5] = (H[5] + f) >>> 0;
        H[6] = (H[6] + g) >>> 0;
        H[7] = (H[7] + h) >>> 0;
      }

      return H.map(n => n.toString(16).padStart(8, '0')).join('');
    };

    // @ts-expect-error – attach minimal subtle API
    globalThis.crypto.subtle = {
      digest: async (_alg: string, data: ArrayBuffer | ArrayBufferView) => {
        let str: string;
        if (ArrayBuffer.isView(data)) {
          str = new TextDecoder().decode(data as Uint8Array);
        } else {
          str = new TextDecoder().decode(data);
        }
        const hex = sha256(str);
        const bytes = new Uint8Array(hex.length / 2);
        for (let i = 0; i < bytes.length; i++) {
          bytes[i] = parseInt(hex.substr(i * 2, 2), 16);
        }
        return bytes.buffer;
      }
    };
  }

  // Polyfill matchMedia which jsdom lacks but some components may use
  if (!window.matchMedia) {
    window.matchMedia = (query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false
    }) as unknown as MediaQueryList;
  }

  // Silence window.confirm / window.alert / window.prompt in tests by default
  if (!window.confirm) window.confirm = () => true;
  if (!window.alert) window.alert = () => {};
  if (!window.prompt) window.prompt = () => null;

  // jsdom logs "Not implemented: window.scrollTo" when window.scrollTo is
  // called. Always replace it with a no-op so tests stay clean.
  window.scrollTo = (() => {}) as unknown as typeof window.scrollTo;
  if (window.HTMLElement) {
    window.HTMLElement.prototype.scrollTo = (() => {}) as any;
  }
});
