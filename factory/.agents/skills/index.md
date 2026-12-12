# Índice de Skills (`.agents/skills/index.md`)

Archivo generado automáticamente para descubrimiento rápido (*Progressive Disclosure*). Lee primero la fase aplicable y abre únicamente el `./<skill>/SKILL.md` que necesites.

## 1. Memoria del código (`wiki-code/`) y Exploración

- **[`explain`](./explain/SKILL.md):** Teach underlying concepts with clear mental models to close skill gaps behind user questions.
- **[`mermaid-diagrams`](./mermaid-diagrams/SKILL.md):** Embed Mermaid diagrams in generated wiki pages. Use whenever documenting a runtime or request flow, a call sequence, a state machine or lifecycle, a data model or entity relationships, or non-trivial control flow, since these are clearer as a diagram than as prose. Also use when an update run touches a page that already contains a mermaid fence, or a page that contains a text fence a previous run degraded.
- **[`openspec-explore`](./openspec-explore/SKILL.md):** Enter OpenSpec explore mode - a thinking partner for exploring ideas, investigating problems, and clarifying requirements in a project that uses OpenSpec. Use when the user wants to think through something before or during an OpenSpec change. Also use when the user says "openspec explore" or "opsx explore".
- **[`openwiki-claims`](./openwiki-claims/SKILL.md):** Create, verify, and reconcile substantive repository Claims (.claims/*.json) backed by repo:// URIs and cryptographic line-range hashes (repo-lines-v1 / repo-file-v1). Distilled from OpenWiki's claims guidance and evidence resolver.
- **[`openwiki-okf`](./openwiki-okf/SKILL.md):** Validate, repair, and synchronize Google Knowledge Catalog OKF v0.2 frontmatter, deterministic directory indexes (index.md), and provenance fields across wiki-code/ and wiki-spec/. Distilled from OpenWiki's src/okf/ subsystem.
- **[`openwiki-plan`](./openwiki-plan/SKILL.md):** Plan a domain-driven Wiki Code knowledge architecture for any repository (init or incremental update). Distilled from OpenWiki's repository planner system prompts. Use before writing or restructuring pages under wiki-code/.
- **[`openwiki-query`](./openwiki-query/SKILL.md):** Answer architecture, behavior, and operational questions wiki-first using wiki-code/ and wiki-spec/specs/ before scanning raw source code. Distilled from OpenWiki's code and personal chat prompts.
- **[`openwiki-write`](./openwiki-write/SKILL.md):** Write or surgically update evidence-backed OpenWiki concept pages using OKF v0.2, relative links, Mermaid diagrams, and zero secret leaks. Distilled from OpenWiki's page-worker and code/personal system prompts.
- **[`wiki-sync`](./wiki-sync/SKILL.md):** Synchronize the full hybrid Wiki lifecycle: living specifications (wiki-spec/specs/), archived changes, verified code memory (wiki-code/ + .claims/), and AGENTS.md. Use after coding, archiving a change, or when factory status reports drift or stale claims.

## 2. Especificación y Planificación (`wiki-spec/`)

- **[`enrich-us`](./enrich-us/SKILL.md):** Analyze and enhance user stories with complete, implementation-ready technical detail from direct ticket input or Jira.
- **[`openspec-archive-change`](./openspec-archive-change/SKILL.md):** Archive a completed OpenSpec change in the experimental workflow. Use when the user wants to finalize and archive a change after implementation is complete. Also use when the user says "openspec archive" or "opsx archive".
- **[`openspec-propose`](./openspec-propose/SKILL.md):** Propose a new OpenSpec change with all artifacts generated in one step. Use when the user wants to quickly describe what they want to build and get a complete proposal with design, specs, and tasks ready for implementation. Also use when the user says "openspec propose" or "opsx propose".
- **[`quick-change`](./quick-change/SKILL.md):** Use when the user asks for a change (feature tweak, bug fix, harness/platform change, or any other kind of work) informally, without a Jira ticket and without explicitly invoking enrich-us, an opsx command or factory (formerly run-parallel-tasks). Creates the Jira ticket, branch and OpenSpec change first (or afterwards in retroactive mode).
- **[`show-spec-working`](./show-spec-working/SKILL.md):** Use when the user asks "show me X", "demo X", "walk me through X", "how X works" or requests a live feature demonstration from a spec, feature or ticket.

## 3. Implementación, TDD, Seguridad, Performance y QA

- **[`adversarial-review`](./adversarial-review/SKILL.md):** Use when the user requests an adversarial review, red-team review, devil's advocate check, or independent verification pass before archiving an OpenSpec change.
- **[`code-auditing`](./code-auditing/SKILL.md):** Task-focused project skill.
- **[`factory`](./factory/SKILL.md):** Use when the user asks to run factory (formerly run-parallel-tasks), parallel tasks, jira-tasks, jira tasks, ready-to-do tasks, tareas de jira, jira-bugs, jira bugs, ready-to-do bugs, no-loop, no loop, or no bucle, including when that phrase could be mistaken for a change name or the parallel-tasks.md queue.
- **[`modern-web-guidance`](./modern-web-guidance/SKILL.md):** Enforce modern, accessible, resilient web platform standards (semantic HTML, native dialog/popover/inert, CSS light-dark(), focus management, responsive touch targets, and reduced-motion respect).
- **[`mutation-testing`](./mutation-testing/SKILL.md):** Verify test effectiveness with mutation-style analysis (would a small code change still pass?). Use when reviewing a branch for weak or missing tests, when adversarial-review runs its test-effectiveness pass, or after TDD to strengthen assertions beyond line coverage.
- **[`openspec-apply-change`](./openspec-apply-change/SKILL.md):** Implement tasks from an OpenSpec change. Use when the user wants to start implementing, continue implementation, or work through tasks. Also use when the user says "openspec apply", "opsx apply", or "openspec implement".
- **[`openspec-verify-change`](./openspec-verify-change/SKILL.md):** Verify implementation matches OpenSpec change artifacts. Use when the user wants to validate that implementation is complete, correct, and coherent before archiving. Also use when the user says "openspec verify" or "opsx verify".
- **[`performance-bolt`](./performance-bolt/SKILL.md):** Profile and optimize hot runtime paths (rendering loops, large lists, search/indexing, canvas/animations, network/IO caching) without premature micro-optimizations on cold paths.
- **[`playwright-qa-scenarios`](./playwright-qa-scenarios/SKILL.md):** Design exhaustive, framework-agnostic E2E & QA scenario matrices from wiki-spec/ (proposals, delta specs, tasks, and acceptance criteria), delegating actual browser execution to the native computer-use skill or project test runners.
- **[`security-sentinel`](./security-sentinel/SKILL.md):** Conservative client & runtime security hardening skill focused on mandatory RED->GREEN regression TDD, localStorage and JSON prototype-pollution defense, client state sanitization and input bounds, and adversarial QA. Works across any framework or project.

## 4. Git y Meta-Skills

- **[`commit`](./commit/SKILL.md):** Create focused commits and pull requests following repository standards.
- **[`meta-prompt`](./meta-prompt/SKILL.md):** Rewrite prompts using prompt-engineering best practices for precise and complete results.
- **[`writing-skills`](./writing-skills/SKILL.md):** Use when creating new skills, editing existing skills, or verifying skills work before deployment
