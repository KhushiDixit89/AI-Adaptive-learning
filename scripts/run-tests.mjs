import { build } from 'esbuild';
import { mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { basename, join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';

const DEFAULT_TESTS = [
  'tests/preAssessmentPipeline.test.mjs',
  'tests/assessmentScoringService.test.mjs',
  'tests/quizEngine.test.mjs',
  'tests/reminderService.test.mjs',
  'tests/curriculumService.test.mjs',
  'tests/aiTutorHandler.test.mjs',
  'tests/aiSyllabusParser.test.mjs',
  'tests/pdfExtractor.test.mjs'
];

const requested = process.argv.slice(2);
const testFiles = requested.length > 0 ? requested : DEFAULT_TESTS;
const cacheRoot = resolve(process.cwd(), 'node_modules', '.cache');
mkdirSync(cacheRoot, { recursive: true });
const tempDir = mkdtempSync(join(cacheRoot, 'gurumitra-tests-'));

try {
  const bundledFiles = [];

  for (const file of testFiles) {
    const absInput = resolve(process.cwd(), file);
    const outFile = join(tempDir, `${basename(file, '.mjs')}.mjs`);

    await build({
      entryPoints: [absInput],
      outfile: outFile,
      bundle: true,
      platform: 'node',
      format: 'esm',
      target: 'node20',
      packages: 'external',
      logLevel: 'silent'
    });

    bundledFiles.push(outFile);
  }

  const result = spawnSync(process.execPath, ['--test', ...bundledFiles], {
    stdio: 'inherit'
  });

  process.exitCode = result.status ?? 1;
} finally {
  rmSync(tempDir, { recursive: true, force: true });
}
