import { describe, it, expect } from 'vitest';
import { escapeHtml, safeUrl } from '../js/utils/html.js';

describe('escapeHtml', () => {
  it('neutralises an img onerror payload', () => {
    const out = escapeHtml('<img src=x onerror=alert(1)>');
    expect(out).toBe('&lt;img src=x onerror=alert(1)&gt;');
    expect(out).not.toContain('<');
  });

  it('escapes quotes so attribute values cannot be broken out of', () => {
    expect(escapeHtml('" onmouseover="alert(1)')).toBe('&quot; onmouseover=&quot;alert(1)');
    expect(escapeHtml("'")).toBe('&#39;');
  });

  it('escapes ampersands and tolerates null, undefined and numbers', () => {
    expect(escapeHtml('a & b')).toBe('a &amp; b');
    expect(escapeHtml(null)).toBe('');
    expect(escapeHtml(undefined)).toBe('');
    expect(escapeHtml(42)).toBe('42');
  });
});

describe('safeUrl', () => {
  it('rejects javascript:, data: and vbscript: URLs', () => {
    expect(safeUrl('javascript:alert(1)')).toBe('');
    expect(safeUrl('  JaVaScRiPt:alert(1)')).toBe('');
    expect(safeUrl('java\tscript:alert(1)')).toBe('');
    expect(safeUrl('data:text/html,<script>alert(1)</script>')).toBe('');
    expect(safeUrl('vbscript:msgbox(1)')).toBe('');
  });

  it('keeps http, https and relative URLs', () => {
    expect(safeUrl('https://github.com/fabriziosalmi/navigator')).toBe('https://github.com/fabriziosalmi/navigator');
    expect(safeUrl('http://example.com/a?b=1')).toBe('http://example.com/a?b=1');
    expect(safeUrl('/docs/intro')).toBe('/docs/intro');
    expect(safeUrl('page.html#x')).toBe('page.html#x');
  });

  it('returns an empty string for empty input', () => {
    expect(safeUrl('')).toBe('');
    expect(safeUrl(undefined)).toBe('');
  });
});
