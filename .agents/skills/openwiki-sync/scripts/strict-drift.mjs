function isPlainRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

/**
 * Computes file-level drift between current repository files and the manifest baseline.
 */
export function analyzeSourceDrift({
  files,
  fileHashes,
  fileSizes,
  prevSourceFiles,
  manifestFingerprint,
  currentFingerprint,
  citedFilesToPages,
}) {
  const hasPrevMap = isPlainRecord(prevSourceFiles);
  const addedSourceFiles = [];
  const modifiedSourceFiles = [];
  const removedSourceFiles = [];

  if (hasPrevMap) {
    for (const rel of files) {
      const prevHash = Object.hasOwn(prevSourceFiles, rel) ? prevSourceFiles[rel] : undefined;
      const curHash = fileHashes.get(rel);
      if (prevHash === undefined) {
        addedSourceFiles.push(rel);
      } else if (prevHash !== curHash) {
        const impactedPages = [...(citedFilesToPages.get(rel) ?? [])].sort((a, b) =>
          a.localeCompare(b),
        );
        modifiedSourceFiles.push({ path: rel, impactedPages });
      }
    }
    for (const prevPath of Object.keys(prevSourceFiles)) {
      if (!fileHashes.has(prevPath)) {
        const impactedPages = [...(citedFilesToPages.get(prevPath) ?? [])].sort((a, b) =>
          a.localeCompare(b),
        );
        removedSourceFiles.push({ path: prevPath, impactedPages });
      }
    }
    removedSourceFiles.sort((a, b) => a.path.localeCompare(b.path));
  }

  const uncoveredCodeAndTestFiles = [];
  for (const rel of files) {
    if (!rel.startsWith("src/") && !rel.startsWith("tests/")) continue;
    if (citedFilesToPages.has(rel)) continue;
    const size = fileSizes.get(rel) ?? 0;
    if (size === 0) continue;
    uncoveredCodeAndTestFiles.push(rel);
  }

  const sourceFingerprintChanged =
    typeof manifestFingerprint === "string" && manifestFingerprint.length > 0
      ? manifestFingerprint !== currentFingerprint
      : true;

  return {
    manifestHasFileHashes: hasPrevMap,
    sourceFingerprintChanged,
    addedSourceFiles,
    modifiedSourceFiles,
    removedSourceFiles,
    uncoveredCodeAndTestFiles,
  };
}

/**
 * Evaluates strict verification errors used by `sync-and-verify-openwiki.mjs --check --strict`
 * (wired into `npm run lint` / `lint_applet`).
 */
export function evaluateStrictDriftErrors(drift) {
  const errors = [];

  if (!drift.manifestHasFileHashes) {
    errors.push(
      "documentation/codewiki/.page-manifest.json no contiene el mapa sourceFiles por archivo. Ejecuta `node .agents/skills/openwiki-sync/scripts/sync-and-verify-openwiki.mjs --write`.",
    );
  }

  if (drift.uncoveredCodeAndTestFiles.length > 0) {
    errors.push(
      `Archivos bajo src/ o tests/ sin cobertura en documentation/codewiki/.claims/: ${drift.uncoveredCodeAndTestFiles.join(", ")}. Documéntalos en documentation/codewiki/ y añade sus evidencias repo:// en documentation/codewiki/.claims/ antes de ejecutar --write.`,
    );
  }

  const hasFileChanges =
    drift.addedSourceFiles.length > 0 ||
    drift.modifiedSourceFiles.length > 0 ||
    drift.removedSourceFiles.length > 0 ||
    drift.sourceFingerprintChanged;

  if (hasFileChanges) {
    const details = [];
    if (drift.addedSourceFiles.length > 0) {
      details.push(`creados: ${drift.addedSourceFiles.join(", ")}`);
    }
    if (drift.modifiedSourceFiles.length > 0) {
      const formatted = drift.modifiedSourceFiles.map((item) =>
        item.impactedPages.length > 0
          ? `${item.path} -> [${item.impactedPages.join(", ")}]`
          : item.path,
      );
      details.push(`modificados: ${formatted.join("; ")}`);
    }
    if (drift.removedSourceFiles.length > 0) {
      const formatted = drift.removedSourceFiles.map((item) =>
        item.impactedPages.length > 0
          ? `${item.path} -> [${item.impactedPages.join(", ")}]`
          : item.path,
      );
      details.push(`eliminados: ${formatted.join("; ")}`);
    }

    const changedPaths = [
      ...drift.addedSourceFiles,
      ...drift.modifiedSourceFiles.map((item) => item.path),
      ...drift.removedSourceFiles.map((item) => item.path),
    ];

    const reviewTargets = ["documentation/codewiki/"];
    if (
      changedPaths.some(
        (p) =>
          p === "src/styles.css" ||
          p.endsWith(".html") ||
          p.startsWith("src/app/components/"),
      )
    ) {
      reviewTargets.push("DESIGN.md (si cambiaron tokens, layout o patrones UI)");
    }
    if (
      changedPaths.some(
        (p) =>
          p.startsWith("src/") ||
          p.startsWith("tests/") ||
          p === "package.json" ||
          p === "angular.json" ||
          p === ".openwikiignore" ||
          p.startsWith(".agents/skills/"),
      )
    ) {
      reviewTargets.push("AGENTS.md (§1–§5) y skills aplicables (si aplica)");
    }

    const summary =
      details.length > 0
        ? details.join(" | ")
        : "sourceFingerprint desactualizado respecto a documentation/codewiki/.page-manifest.json";

    errors.push(
      `Deriva en Wiki de código detectada (${summary}). Revisa ${reviewTargets.join(", ")} según AGENTS.md §5–§6, ejecuta \`node .agents/skills/openwiki-sync/scripts/sync-and-verify-openwiki.mjs --diff\` y \`--write\`, y vuelve a validar (ejecuta restart_dev_server si cambió openwiki-graph.json).`,
    );
  }

  return errors;
}
