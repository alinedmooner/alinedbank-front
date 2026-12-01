/**
 * Fails when a translation file of customer-web is incomplete, stale or breaks placeholders.
 *
 * Extracts the messages with `ng extract-i18n` and compares them with every locale configured
 * in `angular.json`. Run with `pnpm i18n:check` (also part of CI).
 */
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { Messages } from './compare-translations.mts';
import { compareTranslations } from './compare-translations.mts';

/** Angular JSON translation file. */
interface TranslationFile {
  /** Locale of the file. */
  readonly locale: string;
  /** Messages by id. */
  readonly translations: Messages;
}

/** The part of `angular.json` this script reads. */
interface WorkspaceI18n {
  /** Projects of the workspace. */
  readonly projects: Record<
    string,
    { readonly i18n?: { readonly locales: Record<string, { readonly translation: string }> } }
  >;
}

const project = 'customer-web';
const output = mkdtempSync(join(tmpdir(), 'ab-i18n-'));
try {
  execFileSync(
    'pnpm',
    ['exec', 'ng', 'extract-i18n', project, '--format', 'json', '--output-path', output],
    { stdio: 'ignore' },
  );
  const source = (
    JSON.parse(readFileSync(join(output, 'messages.json'), 'utf8')) as TranslationFile
  ).translations;
  const workspace = JSON.parse(readFileSync('angular.json', 'utf8')) as WorkspaceI18n;
  const locales = workspace.projects[project]?.i18n?.locales ?? {};
  let failed = false;
  for (const [locale, { translation }] of Object.entries(locales)) {
    const target = (JSON.parse(readFileSync(translation, 'utf8')) as TranslationFile).translations;
    const report = compareTranslations(source, target);
    const problems = [
      ...report.missing.map((id) => `missing: ${id}`),
      ...report.stale.map((id) => `stale: ${id}`),
      ...report.placeholderMismatches.map((id) => `placeholders differ: ${id}`),
    ];
    if (problems.length > 0) {
      failed = true;
      console.error(`${locale} (${translation}):\n  ${problems.join('\n  ')}`);
    } else {
      console.log(`${locale}: ${Object.keys(source).length} messages translated.`);
    }
  }
  process.exitCode = failed ? 1 : 0;
} finally {
  rmSync(output, { recursive: true, force: true });
}
