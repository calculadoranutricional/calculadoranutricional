# Workflow (`@calculadoranutricional/workflow`)

CLI híbrida ultraliviana (cero dependencias externas, cero API keys) que unifica en un solo lugar:

1. **Antes y durante (`openspec/`):** flujo completo de Spec-Driven Development (`proposal.md`, `design.md`, `tasks.md`, delta specs `ADDED`/`MODIFIED`/`REMOVED`/`RENAMED` y archivado) con frontmatter **OKF v0.2**.
2. **Calidad, TDD, E2E y QA (`lidr-specboot` + ingeniería):** todas las skills de testing, Playwright QA, mutation testing, revisión adversarial, seguridad standalone (`security-sentinel`), performance (`performance-bolt`) y guía web moderna (`modern-web-guidance`).
3. **Después y memoria verificada (`openwiki/`):** skills destiladas de los system prompts de OpenWiki (`openwiki-plan`, `openwiki-write`, `openwiki-claims`, `openwiki-query`, `openwiki-okf`, `mermaid-diagrams`, `write-connector`), hashes criptográficos `repo-lines-v1` con auto-reubicación de líneas, generación determinista de `index.md` y visualizador web responsive.

## Instalación y publicación en NPM

```bash
# Publicar este paquete scoped en NPM
cd wiki-cli
npm login
npm publish --access public

# Instalar globalmente en cualquier máquina
npm install -g @calculadoranutricional/workflow
```

## Uso rápido

```bash
# Inicializar un proyecto nuevo o existente (español o inglés)
workflow init --lang es --with-docs --symlinks

# Ver estado de OpenSpec + OpenWiki + drift
workflow status

# Crear, validar y archivar un cambio
workflow change new agregar-login
workflow validate agregar-login --strict
workflow archive agregar-login

# Sincronizar y verificar OKF + Claims + links + Mermaid
workflow sync --write
workflow sync --check --strict

# Visualizar grafo y documentos en escritorio/tablet/móvil
workflow visualize --port 4173
```

Consulta `setup.md` para ver el protocolo completo de adaptación automática con tu agente de código.
