---
type: "Workflow"
title: "Configuración VDR, referencias poblacionales, distribución y documentación legal"
description: "Flujo de carga de referencias poblacionales DRI/NASEM 2023/OMS/EFSA, edición de metas y límites diarios en VdrPanel (#panel), porcentajes por comida en DistributionPanel (#panel2) y acceso a Términos, Privacidad y Fuentes en SettingsModal (#settings) y LegalModal (#legal-modal)."
language: "es"
tags: ["vdr-panel", "distribution-panel", "dri-references", "editable-input"]
updated: "2026-12-08"
related: ["../concepts/nutrients-and-composition-model.md", "../concepts/conversions-and-vdr-evaluation.md", "mobile-drawers-and-overlays.md"]
sources:
  - id: "openwiki-source-28ba1387d966c8c95e9d54ec"
    resource: "repo://src/app/components/distribution-panel/distribution-panel.ts"
  - id: "openwiki-source-66b41ae38d56bcd5731c9989"
    resource: "repo://src/app/components/legal-modal/legal-modal.ts"
  - id: "openwiki-source-1354179b1de7fe21cb29b042"
    resource: "repo://src/app/components/settings-modal/settings-modal.ts"
  - id: "openwiki-source-b07f1988732212185bc9ad4b"
    resource: "repo://src/app/components/vdr-panel/vdr-panel.ts"
  - id: "openwiki-source-065efd9b6a5b3ae048f4640e"
    resource: "repo://src/app/data/legal-documents.data.ts"
  - id: "openwiki-source-dba99afcb1a2b85e58f3d19b"
    resource: "repo://src/app/directives/editable-input.ts"
generated:
  by: "openwiki/ai-studio-sync"
  at: "2026-12-30T20:51:14.168Z"
verified:
  - by: "openwiki/ai-studio-sync"
    at: "2026-12-30T20:51:14.168Z"
---

# Configuración VDR, referencias poblacionales, distribución y documentación legal

Las metas diarias individuales (`vdr`) y el reparto porcentual entre las cuatro comidas (`distribucionVDR`) pertenecen a cada perfil activo y se configuran desde dos paneles persistentes en el DOM ([`VdrPanel`](../../../src/app/components/vdr-panel/vdr-panel.ts) y [`DistributionPanel`](../../../src/app/components/distribution-panel/distribution-panel.ts)) accesibles desde `LeftSidebar`, `RightSidebar` y `SettingsModal`.

## Panel VDR, referencias poblacionales y límites (`VdrPanel` / `#panel`)

```mermaid
sequenceDiagram
  actor Usuario
  participant Panel as VdrPanel
  participant Ref as vdr-referencias.utils
  participant Alert as AlertModal
  participant Store as NutritionStore
  Usuario->>Panel: Elige grupo etario, sexo, PAL y peso/talla
  Panel->>Ref: generarRecomendacionVdrOficial() + detectarExcesosUl()
  Usuario->>Panel: Pulsa Cargar referencia poblacional o edita metas VDR
  Panel->>Panel: Rellena borrador local y resalta alertas UL si aplica
  Usuario->>Panel: Pulsa Guardar (.btn-guardar-icono)
  Panel->>Alert: Solicita confirmacion de guardado
  Alert-->>Store: Confirma -> actualizarVDR(borrador)
  Store-->>Panel: Persiste perfil activo en localStorage y dispara Toast
```

- **Borrador aislado, montaje condicional y precisión decimal:** Al abrirse `#panel`, `VdrPanel` monta su contenido dentro de `#tabla-vdr` mediante `@if (ui.activePanel() === 'panel')` (manteniendo `.barra` siempre montada) y copia `store.vdr()` a `vdrDraft` mediante `EditableInput` ([`editable-input.ts`](../../../src/app/directives/editable-input.ts)). Admiten hasta 3 decimales (`<= 9999.999`) las categorías `Micronutrientes`, `Nutrientes no esenciales`, `Componentes de grasas totales` y `Fibra total`, mientras `Peso Total` y `Principales` (`Energía`, `Proteínas`, `Carbohidratos`, `Grasas totales`) operan en enteros de hasta 4 dígitos; cada fila de nutriente con ficha curricular incorpora el botón discreto `.vdr-wiki-jump-btn` (`abrirFichaNutriente()`) para saltar directamente a `Wiki de Nutrición` en la pestaña móvil `Documento`.
- **Tarjeta de cabecera `Referencias poblacionales (DRI · OMS · EFSA)` (`.vdr-ref-card`):** Ubicada al inicio de `#tabla-vdr`, preselecciona automáticamente el grupo etario a partir de `usuarioActualObj().edad` (`mapearEdadAGrupoEtario`), incorpora el aviso destacado `.vdr-ref-disclaimer` (`role="note"`) aclarando que es una referencia exclusiva para población general sana sin afiliación ni respaldo oficial junto al acceso `#btn-vdr-ver-legal` hacia `LegalModal` (`terminos`), y permite ajustar de manera **temporal** (sin modificar `UsuarioPerfil`) grupo etario (`#vdr-ref-grupo`), sexo biológico (`#vdr-ref-sexo-m` / `#vdr-ref-sexo-f`), peso/talla (`#vdr-ref-peso` / `#vdr-ref-talla`) y nivel de actividad física `[data-pal]` (deshabilitado en `< 3 años`), calculando en vivo la meta energética NASEM 2023 y la banda de Sodio (`AI – CDRR`). Pulsar **Cargar referencia poblacional** (`#btn-cargar-vdr-oficial`) rellena los 50 nutrientes editables (omitiendo grasas saturadas/trans en `< 2 años`), muestra avisos en tiempo real cuando algún campo supera los límites superiores conservadores (`detectarExcesosUl`) e incluye enlaces externos seguros (`<a target="_blank" rel="noopener noreferrer">`) bajo `Fuentes científicas de referencia`.
- **Tarjeta `Nutrientes no esenciales` limpia y tolerancia cero (`Lím. 0`):** Renderiza únicamente las 3 subtablas limpias (`Lípidos con límite máximo`, `Azúcares con límite máximo`, `Alcohol y estimulantes`) sin botones ni lógica de presets clínicos. Fijar `0` en nutrientes límite (`Alcohol (etanol)`, `Grasas trans`, `Azúcares añadidos`) muestra el indicador explícito `Lím. 0` manteniendo activo el control estricto al evaluar comidas.
- **Ajustes y documentación legal (`SettingsModal` y `LegalModal`):** [`SettingsModal`](../../../src/app/components/settings-modal/settings-modal.ts) (`#settings`) agrupa accesos a VDR%/Distribución, acciones de restauración (`store.restaurarMetas()` y `store.vaciarComidas()` previa confirmación) y la tercera tarjeta **Legal, privacidad y fuentes** (`#btn-legal-terminos`, `#btn-legal-privacidad`, `#btn-legal-fuentes`). Al pulsar cualquiera de ellos (o `#btn-vdr-ver-legal` desde `VdrPanel`), se superpone [`LegalModal`](../../../src/app/components/legal-modal/legal-modal.ts) (`#legal-modal`, `z-index: 1630`) aplicando `[attr.inert]` al panel subyacente y sirviendo desde [`legal-documents.data.ts`](../../../src/app/data/legal-documents.data.ts) las tres pestañas accesibles (`role="tablist"` con navegación por teclado y `hidden="until-found"` en paneles inactivos): **Términos y Condiciones** (cláusulas no-SaMD, población sana, tramos pediátricos 0–18, uso auxiliar profesional, gratuidad actual y Ley 24.240, aclaración de no inclusión de OpenFoodFacts y jurisdicción en Córdoba, Argentina), **Política de Privacidad** (enfoque `local-first`, datos de salud bajo Ley 25.326/AAIP y RGPD art. 9 e inventario de las 5 claves `localStorage`) y **Fuentes y licencias** (atribuciones USDA/UK CoFID/NASEM/EFSA/OMS/software libre con validación estricta `isSafeLegalUrl`).

## Distribución por comidas (`DistributionPanel` / `#panel2`)

[`DistributionPanel`](../../../src/app/components/distribution-panel/distribution-panel.ts) monta `#tabla-distribucion-vdr` con `@if (ui.activePanel() === 'panel2')` y edita los pesos relativos de `Desayuno`, `Almuerzo`, `Merienda` y `Cena` (que parten en `DISTRIBUCION_VDR_BASE` con reparto equitativo de **25 %** cada uno):

- Propaga cambios en vivo al resumen lateral mediante `store.setDistribucionTemp(comida, num)` al escribir o pulsar **Restablecer 25% en cada comida** (`restablecerEquitativo()`), y descarta cualquier cambio sin guardar al cerrar (`cerrar()` → `store.descartarDistribucionTemp()`).
- Valida en tiempo real que las cuatro comidas sumen **100 %** antes de guardar (`guardar()`), mostrando `Total incompleto` si difiere.

## Enlaces relacionados

- Revisa el cálculo de EER 2023 y las 51 definiciones en [Modelo de 51 nutrientes](../concepts/nutrients-and-composition-model.md).
- Consulta por qué `#panel` y `#panel2` permanecen siempre en el DOM en [Visión general de la arquitectura](../architecture/overview.md).
