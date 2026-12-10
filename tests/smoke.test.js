import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { loadApp } from './helpers/loadApp.js';

describe('Smoke Test - Mount of Mercy Core', () => {
  it('loads script.js and exports core functions', () => {
    const app = loadApp();
    expect(app).toBeDefined();
    expect(typeof app.toGeez).toBe('function');
    expect(typeof app.convertLxxToMt).toBe('function');
    expect(typeof app.getMtFromLxx).toBe('function');
  });

  it('keeps the desktop PWA and Android document title clean as "The Mount of Mercy | ደብረ ምሕረት"', () => {
    const webHtml = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf8');
    const androidHtml = fs.readFileSync(
      path.resolve(process.cwd(), 'app/src/main/assets/index.html'),
      'utf8'
    );
    expect(webHtml).toContain('<title>The Mount of Mercy | ደብረ ምሕረት</title>');
    expect(androidHtml).toContain('<title>The Mount of Mercy | ደብረ ምሕረት</title>');
  });
});
