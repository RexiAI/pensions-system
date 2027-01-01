import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { SiteFooter } from '../../web/components/public/SiteFooter';
import { CONTACT_EMAIL } from '../../web/content/site';
import { LOCALES } from '../../web/content/types';
import { content, renderComponent } from '../fixtures/figures';
import { textOf } from '../helpers/story';

function listSourceFiles(dir: string): string[] {
  if (!existsSync(dir)) return [];
  const entries: string[] = [];
  for (const name of readdirSync(dir)) {
    const fullPath = join(dir, name);
    if (statSync(fullPath).isDirectory()) {
      entries.push(...listSourceFiles(fullPath));
    } else if (/\.(ts|tsx|js|jsx)$/.test(name)) {
      entries.push(fullPath);
    }
  }
  return entries;
}

describe('SiteFooter dynamic copyright notice', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('renders current year 2027 copyright notice for default es locale', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2027-01-01T12:00:00Z'));

    const html = renderComponent(SiteFooter, { content: content('es') });
    expect(html).toContain('class="site-footer"');
    expect(textOf(html)).toContain('© 2027 RexiAI.');
  });

  it('rolls over to 2028 without rebuilding', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2028-01-01T00:01:00Z'));

    const html = renderComponent(SiteFooter, { content: content('es') });
    const text = textOf(html);
    expect(text).toContain('© 2028 RexiAI.');
    expect(text).not.toContain('© 2026');
    expect(text).not.toContain('© 2027');
  });

  it('renders copyright across all 5 locales while preserving existing footer blocks and no hardcoded years', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2027-01-01T12:00:00Z'));

    for (const locale of LOCALES) {
      const local = content(locale);
      const html = renderComponent(SiteFooter, { content: local });
      const text = textOf(html);
      expect(text, locale).toContain('© 2027 RexiAI.');
      expect(text, locale).toContain(local.t('footer.licence'));
      expect(html, locale).toContain(`mailto:${CONTACT_EMAIL}`);
      expect(html, locale).toContain('class="footer__locales"');
      for (const targetLocale of LOCALES) {
        expect(html, `${locale}->${targetLocale}`).toContain(`hrefLang="${targetLocale}"`);
      }
    }

    const dirs = [join(process.cwd(), 'web'), join(process.cwd(), 'app')];
    for (const dir of dirs) {
      for (const file of listSourceFiles(dir)) {
        expect(readFileSync(file, 'utf8'), file).not.toMatch(/©\s*202[4-7]/);
      }
    }
  });
});
