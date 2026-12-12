import fs from 'node:fs';
import path from 'node:path';
import { initProject, detectProject, PACKAGE_ROOT } from './init/initializer.mjs';
import {
  archiveChange,
  createChange,
  listChanges,
  syncChangeSpecs,
  validateChange,
  validateMainSpecs,
} from './openspec/lifecycle.mjs';
import { runSync } from './sync/engine.mjs';
import { startVisualizerServer } from './visualize/server.mjs';
import { exportDesignTokens, scaffoldDesignMd, validateDesignMd } from './design/design-md.mjs';
import { assertWithinRoot, jsonParseSafe, writeTextAtomic } from './utils/fs-safe.mjs';

function parseArgs(argv) {
  const positionals = [];
  const flags = {};
  for (let i = 0; i < argv.length; i++) {
    const token = argv[i];
    if (token.startsWith('--')) {
      const key = token.slice(2);
      const eq = key.indexOf('=');
      if (eq !== -1) {
        flags[key.slice(0, eq)] = key.slice(eq + 1);
      } else {
        const next = argv[i + 1];
        if (next && !next.startsWith('--')) {
          flags[key] = next;
          i++;
        } else {
          flags[key] = true;
        }
      }
    } else {
      positionals.push(token);
    }
  }
  return { positionals, flags };
}

function printHelp() {
  console.log(`
workflow — Hybrid Spec-Driven Development & Verified Memory CLI (@calculadoranutricional/factory)
Unites DESIGN.md (google-labs-code) + wiki-spec (before/during) + LIDR-Specboot (TDD/QA/E2E) + wiki-code (OKF v0.2 + Claims)

Usage:
  workflow init [--lang es|en] [--symlinks] [--target <dir>]
  workflow status [--json] [--target <dir>]
  workflow design init [--lang es|en] [--target <dir>]
  workflow design check [--strict] [--json] [--target <dir>]
  workflow design export [--format css|tailwind|json] [--out <file>] [--target <dir>]
  workflow change new <slug> [--skip-specs] [--lang es|en]
  workflow change list
  workflow validate [<slug>] [--specs] [--strict]
  workflow sync-specs <slug>
  workflow archive <slug> [--skip-specs]
  workflow sync [--diff | --write | --check] [--strict] [--lang es|en]
  workflow visualize [--port <n>] [--target <dir>]
  workflow skills list
  workflow --help | --version
`.trim());
}

function readPackageVersion() {
  const pkg = jsonParseSafe(fs.readFileSync(path.join(PACKAGE_ROOT, 'package.json'), 'utf8'));
  return pkg.version ?? '0.1.0';
}

export async function runCli(argv) {
  const { positionals, flags } = parseArgs(argv);
  if (flags.version || flags.v) {
    console.log(readPackageVersion());
    return 0;
  }
  if (flags.help || flags.h || positionals.length === 0) {
    printHelp();
    return 0;
  }

  const target = path.resolve(String(flags.target || process.cwd()));
  const lang = typeof flags.lang === 'string' ? flags.lang : 'es';
  const cmd = positionals[0];

  if (cmd === 'init') {
    const res = initProject(target, {
      lang,
      symlinks: Boolean(flags.symlinks),
    });
    console.log(
      `Factory initialized (${res.detection.mode}${res.detection.stack.length ? ' · ' + res.detection.stack.join(', ') : ''})`,
    );
    console.log(
      `Skills: ${res.skillsReport.installed} installed, ${res.skillsReport.preserved} custom preserved (${res.skillsIndex.count} indexed in .agents/skills/index.md) | AGENTS.md: ${res.agentsMdStatus} | DESIGN.md: ${res.designMd.status}`,
    );
    console.log(
      `wiki-code: ${res.syncResult.wikiPages} pages · wiki-spec specs: ${res.syncResult.specs}`,
    );
    return 0;
  }

  if (cmd === 'skills') {
    const skillsDir = path.join(
      fs.existsSync(path.join(target, '.agents', 'skills')) ? target : PACKAGE_ROOT,
      '.agents',
      'skills',
    );
    const list = fs
      .readdirSync(skillsDir, { withFileTypes: true })
      .filter((e) => e.isDirectory())
      .map((e) => e.name)
      .sort();
    if (flags.json) {
      console.log(JSON.stringify(list, null, 2));
    } else {
      console.log(`Skills (${list.length}) in ${skillsDir}:`);
      for (const s of list) console.log(`  - ${s}`);
    }
    return 0;
  }

  if (cmd === 'status') {
    const detection = detectProject(target);
    const changes = listChanges(target);
    const syncRes = runSync(target, { write: false, lang });
    const summary = {
      mode: detection.mode,
      stack: detection.stack,
      designMd: syncRes.designMd,
      wikiSpec: { specs: syncRes.specs, activeChanges: changes },
      wikiCode: {
        pages: syncRes.wikiPages,
        totalClaims: syncRes.claims.totalClaims,
        staleClaims: syncRes.claims.staleClaims.length,
        drift: {
          added: syncRes.drift.added.length,
          modified: syncRes.drift.modified.length,
          deleted: syncRes.drift.deleted.length,
        },
      },
    };
    if (flags.json) {
      console.log(JSON.stringify(summary, null, 2));
      return 0;
    }
    console.log(
      `DESIGN.md: ${summary.designMd.present ? (summary.designMd.valid ? `valid (${summary.designMd.stats.colors} colors, ${summary.designMd.stats.components} components)` : `invalid (${summary.designMd.errors.length} errors)`) : 'missing'}`,
    );
    console.log(`wiki-spec: ${summary.wikiSpec.specs} specs, ${changes.length} active changes`);
    for (const c of changes) {
      console.log(`  - ${c.slug} (${c.tasksDone}/${c.tasksTotal} tasks)`);
    }
    console.log(
      `wiki-code: ${summary.wikiCode.pages} pages (${summary.wikiCode.totalClaims} claims) · Drift: +${summary.wikiCode.drift.added} ~${summary.wikiCode.drift.modified} -${summary.wikiCode.drift.deleted} · Stale claims: ${summary.wikiCode.staleClaims}`,
    );
    return 0;
  }

  if (cmd === 'design') {
    const sub = positionals[1] || 'check';
    if (sub === 'init') {
      const detection = detectProject(target);
      const res = scaffoldDesignMd(target, {
        lang,
        projectName: detection.projectName,
        stack: detection.stack,
      });
      console.log(`DESIGN.md ${res.status} at ${path.join(target, 'DESIGN.md')}`);
      return 0;
    }
    if (sub === 'check') {
      const res = validateDesignMd(target);
      const strict = Boolean(flags.strict);
      const ok = res.present && res.valid && (!strict || res.warnings.length === 0);
      if (flags.json) {
        console.log(JSON.stringify({ ...res, ok, strict }, null, 2));
        return ok ? 0 : 1;
      }
      if (!ok) {
        console.error(`DESIGN.md check failed:\n- ${[...res.errors, ...(strict ? res.warnings : [])].join('\n- ')}`);
        return 1;
      }
      if (res.warnings.length > 0) {
        console.warn(`DESIGN.md warnings:\n- ${res.warnings.join('\n- ')}`);
      }
      console.log(
        `DESIGN.md valid OK (${res.stats.colors} colors, ${res.stats.typography} typography, ${res.stats.components} components)`,
      );
      return 0;
    }
    if (sub === 'export') {
      const format = typeof flags.format === 'string' ? flags.format : 'css';
      const output = exportDesignTokens(target, { format });
      if (typeof flags.out === 'string') {
        const outPath = assertWithinRoot(target, path.resolve(target, flags.out));
        writeTextAtomic(outPath, output);
        console.log(`Exported DESIGN.md tokens (${format}) -> ${path.relative(target, outPath)}`);
      } else {
        process.stdout.write(output);
      }
      return 0;
    }
    throw new Error('Usage: workflow design <init|check|export> ...');
  }

  if (cmd === 'change') {
    const sub = positionals[1];
    if (sub === 'new') {
      const slug = positionals[2];
      if (!slug) throw new Error('Usage: workflow change new <slug>');
      const res = createChange(target, slug, { lang, skipSpecs: Boolean(flags['skip-specs']) });
      console.log(`Created wiki-spec change at ${res.path}`);
      return 0;
    }
    if (sub === 'list') {
      const items = listChanges(target);
      if (flags.json) {
        console.log(JSON.stringify(items, null, 2));
      } else if (items.length === 0) {
        console.log('No active changes.');
      } else {
        for (const c of items) {
          console.log(`- ${c.slug} (${c.tasksDone}/${c.tasksTotal} tasks${c.hasSpecs ? ', delta specs' : ''})`);
        }
      }
      return 0;
    }
    throw new Error('Usage: workflow change <new|list> ...');
  }

  if (cmd === 'validate') {
    if (flags.specs || !positionals[1]) {
      const res = validateMainSpecs(target);
      if (!res.valid) {
        console.error(`Spec validation failed:\n- ${res.issues.join('\n- ')}`);
        return 1;
      }
      console.log(`Specs valid OK (${res.count} spec files).`);
      if (!positionals[1]) return 0;
    }
    const res = validateChange(target, positionals[1], { strict: Boolean(flags.strict) });
    if (!res.valid) {
      console.error(`Validation failed for "${res.slug}":\n- ${res.issues.join('\n- ')}`);
      return 1;
    }
    console.log(`Change "${res.slug}" valid OK (${res.deltaCount} delta specs).`);
    return 0;
  }

  if (cmd === 'sync-specs') {
    const slug = positionals[1];
    if (!slug) throw new Error('Usage: workflow sync-specs <slug>');
    const synced = syncChangeSpecs(target, slug, { lang });
    console.log(`Synced ${synced.length} capability spec(s) from "${slug}".`);
    return 0;
  }

  if (cmd === 'archive') {
    const slug = positionals[1];
    if (!slug) throw new Error('Usage: workflow archive <slug>');
    const res = archiveChange(target, slug, { skipSpecs: Boolean(flags['skip-specs']), lang });
    console.log(`Archived "${res.slug}" -> ${res.archivedTo} (${res.syncedSpecs.length} specs merged).`);
    const d = res.syncReport.drift;
    if (d.added.length + d.modified.length + d.deleted.length > 0 || res.syncReport.claims.staleClaims.length > 0) {
      console.log(
        `Memory drift alert: +${d.added.length} ~${d.modified.length} -${d.deleted.length} files, ${res.syncReport.claims.staleClaims.length} stale claims. Review wiki-code/ if behavior changed.`,
      );
    }
    return 0;
  }

  if (cmd === 'sync') {
    const isWrite = Boolean(flags.write);
    const isCheck = Boolean(flags.check);
    const strict = Boolean(flags.strict);
    const res = runSync(target, { write: isWrite, check: isCheck, strict, lang });

    if (flags.diff) {
      console.log(
        `Drift: +${res.drift.added.length} added, ~${res.drift.modified.length} modified, -${res.drift.deleted.length} deleted`,
      );
      for (const p of res.drift.added) console.log(`  + ${p}`);
      for (const p of res.drift.modified) console.log(`  ~ ${p}`);
      for (const p of res.drift.deleted) console.log(`  - ${p}`);
      console.log(`Stale claims: ${res.claims.staleClaims.length}`);
      return 0;
    }

    if (!res.ok) {
      console.error(`Workflow check failed:\n- ${res.errors.join('\n- ')}`);
      return 1;
    }
    if (res.warnings.length > 0) {
      console.warn(`Warnings:\n- ${res.warnings.join('\n- ')}`);
    }
    console.log(
      `Workflow ${isWrite ? 'synced' : 'verified'} OK (${res.wikiPages} wiki-code pages, ${res.specs} wiki-spec specs, ${res.claims.totalClaims} claims${res.claims.relocated ? `, ${res.claims.relocated} relocated` : ''})`,
    );
    return 0;
  }

  if (cmd === 'visualize') {
    const port = flags.port ? Number(flags.port) : 4173;
    const srv = await startVisualizerServer(target, { port });
    console.log(`Workflow visualizer listening at ${srv.url}`);
    return new Promise(() => {
      // Keep running until SIGINT / SIGTERM
      const shutdown = () => srv.server.close(() => process.exit(0));
      process.on('SIGINT', shutdown);
      process.on('SIGTERM', shutdown);
    });
  }

  throw new Error(`Unknown command: "${cmd}". Run "workflow --help".`);
}
