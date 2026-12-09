import { describe, it, expect, beforeAll, beforeEach, afterEach, vi } from 'vitest';
import fs from 'fs';
import path from 'path';
import { loadApp } from './helpers/loadApp.js';

describe('iOS Safari & Mobile WebKit UX Polish', () => {
  let app;

  beforeAll(() => {
    app = loadApp();
  });

  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('includes viewport-fit=cover, apple-touch-icon, and standalone iOS PWA meta tags in both Web and Android HTML', () => {
    const rootHtml = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf8');
    const androidHtml = fs.readFileSync(path.resolve(process.cwd(), 'app/src/main/assets/index.html'), 'utf8');

    for (const html of [rootHtml, androidHtml]) {
      expect(html).toContain('viewport-fit=cover');
      expect(html).toContain('rel="apple-touch-icon"');
      expect(html).toContain('name="apple-mobile-web-app-capable" content="yes"');
      expect(html).toContain('name="apple-mobile-web-app-status-bar-style" content="black-translucent"');
      expect(html).toContain('name="apple-mobile-web-app-title" content="Mount of Mercy"');
    }
  });

  it('uses 100dvh, safe-area-inset padding, 16px anti-zoom mobile inputs, and -webkit-backdrop-filter in synced CSS', () => {
    const androidCss = fs.readFileSync(path.resolve(process.cwd(), 'app/src/main/assets/css/style.css'), 'utf8');
    const publicCss = fs.readFileSync(path.resolve(process.cwd(), 'public/css/style.css'), 'utf8');
    expect(publicCss).toBe(androidCss);

    // Prevent landscape font inflation on iOS Safari
    expect(androidCss).toContain('-webkit-text-size-adjust: 100%');
    // Slides Mode dynamic viewport & safe-area
    expect(androidCss).toMatch(/body\.presentation-mode-slides\s+\.main-content\s*\{[\s\S]*?height:\s*100dvh;/);
    expect(androidCss).toMatch(/body\.presentation-mode-slides\s+\.prayer-card\s*\{[\s\S]*?padding-bottom:\s*env\(safe-area-inset-bottom/);
    // Bottom nav & toast/nudge safe-area clearance above iPhone Home Indicator
    expect(androidCss).toMatch(/\.bottom-nav-bar\s*\{[\s\S]*?height:\s*calc\(60px\s*\+\s*env\(safe-area-inset-bottom/);
    expect(androidCss).toMatch(/\.preset-toast-popup\s*\{[\s\S]*?bottom:\s*calc\(72px\s*\+\s*env\(safe-area-inset-bottom/);
    expect(androidCss).toMatch(/\.worshipper-nudge-banner\s*\{[\s\S]*?bottom:\s*calc\(72px\s*\+\s*env\(safe-area-inset-bottom/);
    // Prevent iOS Safari 16px auto-zoom on search & form fields
    expect(androidCss).toContain('#search-input,\n    .settings-panel input[type="text"],');
    expect(androidCss).toContain('font-size: 16px;');
    // WebKit backdrop-filter paired with standard backdrop-filter
    expect(androidCss).toContain('-webkit-backdrop-filter: blur(8px);');
    expect(androidCss).toContain('-webkit-backdrop-filter: blur(4px);');
  });

  it('reveals #app-container immediately and guarantees #splash-screen removal even if iOS skips transitionend', () => {
    const splash = document.createElement('div');
    splash.id = 'test-splash';
    const appContainer = document.createElement('div');
    appContainer.classList.add('hidden');
    document.body.appendChild(splash);
    document.body.appendChild(appContainer);

    try {
      app.dismissSplashScreenSafely(splash, appContainer, false);

      // App container is immediately visible behind the splash and splash never blocks taps
      expect(appContainer.classList.contains('hidden')).toBe(false);
      expect(splash.style.pointerEvents).toBe('none');

      // Even if transitionend never fires (e.g. iOS Safari pre-paint/background tab), fallback timer hides splash
      vi.advanceTimersByTime(800);
      expect(splash.classList.contains('hidden')).toBe(true);
    } finally {
      splash.remove();
      appContainer.remove();
    }
  });

  it('copies async share text via Safari ClipboardItem(Promise) without losing user gesture, and falls back to Web Share API', async () => {
    const origClipboard = window.navigator.clipboard;
    const origClipboardItem = window.ClipboardItem;
    const origShare = window.navigator.share;
    const origSecure = window.isSecureContext;

    try {
      Object.defineProperty(window, 'isSecureContext', { value: true, configurable: true });

      // 1. Safari ClipboardItem(Promise<Blob>) path
      const writeSpy = vi.fn().mockResolvedValue(undefined);
      class MockClipboardItem {
        constructor(items) {
          this.items = items;
        }
      }
      window.ClipboardItem = MockClipboardItem;
      Object.defineProperty(window.navigator, 'clipboard', {
        value: { write: writeSpy, writeText: vi.fn() },
        configurable: true,
      });

      const res1 = await app.copyAsyncTextToClipboard(Promise.resolve('https://mountofmercy.app/#id=test123'), {
        isUrlOnly: true,
      });
      expect(res1).toEqual({ copied: true, method: 'clipboard_item' });
      expect(writeSpy).toHaveBeenCalledTimes(1);
      const passedItem = writeSpy.mock.calls[0][0][0];
      expect(passedItem).toBeInstanceOf(MockClipboardItem);
      const resolvedBlob = await passedItem.items['text/plain'];
      expect(await resolvedBlob.text()).toBe('https://mountofmercy.app/#id=test123');

      // 2. Native iOS Web Share fallback when Clipboard API rejects (e.g. NotAllowedError) and execCommand fails
      const shareSpy = vi.fn().mockResolvedValue(undefined);
      Object.defineProperty(window.navigator, 'clipboard', {
        value: {
          write: vi.fn().mockRejectedValue(new Error('NotAllowedError')),
          writeText: vi.fn().mockRejectedValue(new Error('NotAllowedError')),
        },
        configurable: true,
      });
      Object.defineProperty(window.navigator, 'share', {
        value: shareSpy,
        configurable: true,
      });
      const origExec = document.execCommand;
      document.execCommand = vi.fn().mockReturnValue(false);

      try {
        const res2 = await app.copyAsyncTextToClipboard(Promise.resolve('https://mountofmercy.app/#id=abc'), {
          shareTitle: 'The Mount of Mercy',
          isUrlOnly: true,
        });
        expect(res2).toEqual({ copied: true, method: 'web_share' });
        expect(shareSpy).toHaveBeenCalledWith({
          title: 'The Mount of Mercy',
          url: 'https://mountofmercy.app/#id=abc',
        });
      } finally {
        document.execCommand = origExec;
      }
    } finally {
      window.ClipboardItem = origClipboardItem;
      Object.defineProperty(window, 'isSecureContext', { value: origSecure, configurable: true });
      Object.defineProperty(window.navigator, 'clipboard', { value: origClipboard, configurable: true });
      Object.defineProperty(window.navigator, 'share', { value: origShare, configurable: true });
    }
  });
});
