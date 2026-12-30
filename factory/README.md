# Factory (`@calculadoranutricional/factory`)

CLI híbrida ultraliviana (cero dependencias externas, cero API keys) que unifica en un solo lugar:

1. **Antes y durante (`docs/wiki-spec/`):** flujo completo de Spec-Driven Development (`proposal.md`, `design.md`, `tasks.md`, delta specs `ADDED`/`MODIFIED`/`REMOVED`/`RENAMED` y archivado) con frontmatter **OKF v0.2**, consumiendo contexto directamente desde `docs/wiki-code/`.
2. **Alineamiento inicial, ingeniería, seguridad, performance y skills (`Google AI Studio Build`):** alineamiento inicial del entorno (`factory-align`), hardening cliente (`security-sentinel`), profiling preventivo (`performance-bolt`), estándares web (`modern-web-guidance`), creación de skills (`writing-skills`), flujo autónomo YOLO (`factory`) y coordinación nativa con `ultra-mode` + `computer-use`.
3. **Sistema de diseño desde el minuto cero (`DESIGN.md`):** genera y valida la especificación [`google-labs-code/design.md`](https://github.com/google-labs-code/design.md) (`version: alpha`) en la raíz del proyecto con tokens YAML, verificación de contraste WCAG AA y exportación a CSS / Tailwind / W3C DTCG.
4. **Después y memoria verificada (`docs/wiki-code/`):** Wikipedia técnica del repositorio con hashes criptográficos `repo-lines-v1` y auto-reubicación de líneas, generación determinista de `index.md`, índice de skills `.agents/skills/index.md` y visualizador web responsive.

## Instalación y publicación en NPM

```bash
# Publicar este paquete scoped en NPM
cd factory
npm login
npm publish --access public

# Instalar en un proyecto o globalmente (con el scope @ obligatorio en NPM)
npm install @calculadoranutricional/factory
npm install -g @calculadoranutricional/factory
```

## Uso rápido

```bash
# Inicializar un proyecto nuevo o existente (crea docs/wiki-spec/, docs/wiki-code/, DESIGN.md, SETUP.md y .agents/skills/index.md)
factory init --lang es

# Validar o exportar tokens de DESIGN.md (CSS vars, Tailwind v4 @theme o JSON W3C DTCG)
factory design check --strict
factory design export --format tailwind

# Ver estado de DESIGN.md + docs/wiki-spec + docs/wiki-code + drift
factory status

# Crear, validar y archivar un cambio
factory change new agregar-login
factory validate agregar-login --strict
factory archive agregar-login

# Sincronizar y verificar OKF + Claims + links + Mermaid + .agents/skills/index.md
factory sync --write
factory sync --check --strict

# Visualizar grafo y documentos en escritorio/tablet/móvil (ejecutar fuera del loop bloqueante del agente)
factory visualize --port 4173
```

Consulta `SETUP.md` para ver el protocolo completo de adaptación automática con el agente de Google AI Studio Build y `.agents/skills/index.md` para explorar las 13 skills incluidas (arrancando por `factory-align`).
