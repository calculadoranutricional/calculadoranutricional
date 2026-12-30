# Índice de Skills (`.agents/skills/index.md`)

Archivo generado automáticamente para descubrimiento rápido (*Progressive Disclosure*). Lee primero la fase aplicable y abre únicamente el `./<skill>/SKILL.md` que necesites.

## 0. Alineamiento Inicial del Entorno

- **[`factory-align`](./factory-align/SKILL.md):** First skill to run when starting a new project, importing a repository, or switching host environments (especially Google AI Studio Build). Audits available host tools, built-in system skills, runtime/sandbox constraints, and Factory local skills to align AGENTS.md, docs/wiki-spec/config.yaml, docs/wiki-code/quickstart.md, and DESIGN.md from minute zero before building.

## 1. Memoria del código (`docs/wiki-code/`) y Exploración

- **[`openspec-explore`](./openspec-explore/SKILL.md):** Use when exploring ideas, investigating codebase behavior, comparing architectural options, or checking active specs before proposing a change (openspec explore / opsx explore).
- **[`openwiki-query`](./openwiki-query/SKILL.md):** Answer architecture, behavior, and operational questions wiki-first using docs/wiki-code/ and docs/wiki-spec/specs/ before scanning raw source code. Distilled from OpenWiki's code and personal chat prompts.
- **[`wiki-sync`](./wiki-sync/SKILL.md):** Plan, write, and synchronize verified code memory (docs/wiki-code/, .claims/*.json, OKF v0.2, Mermaid diagrams) and living specs (docs/wiki-spec/specs/) via factory sync. Use on initial wiki setup, after coding or archiving a change, or whenever factory status / factory sync --diff reports drift or stale claims.

## 2. Especificación y Planificación (`docs/wiki-spec/`)

- **[`openspec-archive-change`](./openspec-archive-change/SKILL.md):** Use when finalizing and archiving a verified docs/wiki-spec/changes/<slug>/ change into docs/wiki-spec/specs/ and synchronizing docs/wiki-code/ memory (openspec archive / opsx archive).
- **[`openspec-propose`](./openspec-propose/SKILL.md):** Use when proposing a new change or generating proposal, design, delta specs, and tasks under docs/wiki-spec/changes/ (openspec propose / opsx propose).

## 3. Implementación, Seguridad, Performance y QA

- **[`factory`](./factory/SKILL.md):** Use when running an end-to-end autonomous YOLO build, feature delivery, bugfix, or refactor through the Factory SDD pipeline (docs/wiki-spec + DESIGN.md + TDD + verification + docs/wiki-code), including invocations mentioning factory, yolo, no-loop, or no bucle.
- **[`modern-web-guidance`](./modern-web-guidance/SKILL.md):** Enforce modern, accessible, resilient web platform standards (semantic HTML, native dialog/popover/inert, CSS light-dark(), focus management, responsive touch targets, and reduced-motion respect).
- **[`openspec-apply-change`](./openspec-apply-change/SKILL.md):** Use when implementing tasks from an active docs/wiki-spec/changes/<slug>/ change (openspec apply / opsx apply / openspec implement).
- **[`openspec-verify-change`](./openspec-verify-change/SKILL.md):** Use when verifying an implemented change against docs/wiki-spec artifacts, tests, security/mutation resilience, and live browser behavior before archiving (openspec verify / opsx verify).
- **[`performance-bolt`](./performance-bolt/SKILL.md):** Profile and optimize hot runtime paths (rendering loops, large lists, search/indexing, canvas/animations, network/IO caching) without premature micro-optimizations on cold paths.
- **[`security-sentinel`](./security-sentinel/SKILL.md):** Conservative client & runtime security hardening skill focused on mandatory RED->GREEN regression TDD, localStorage and JSON prototype-pollution defense, client state sanitization and input bounds, and adversarial QA. Works across any framework or project.

## 4. Creación de Skills

- **[`writing-skills`](./writing-skills/SKILL.md):** Use when creating a new custom skill or refactoring an existing skill under .agents/skills/ for Factory CLI and Google AI Studio Build.
