# Asistente de Voz Gemini Live en Calculadora Nutricional (Firebase Spark CSR)

Integración de un asistente de voz bidireccional en tiempo real con **Firebase AI Logic (`firebase/ai`)** y **Firebase App Check (reCAPTCHA v3 opcional)** sobre una aplicación **Angular 21 100 % Client-Side Rendering (CSR)** lista para desplegarse gratis en **Firebase Hosting Spark**, con coreografía visual animada sobre los controles reales de la interfaz y unificación total de perfiles en el menú lateral izquierdo.

---

## Decisiones Confirmadas y Puntos Críticos de Revisión

> [!IMPORTANT]
> Al aprobar este plan, el primer paso de ejecución iniciará el flujo interactivo oficial de **configuración de Firebase en AI Studio** para provisionar el proyecto web. Si aún no cargas una clave de sitio de reCAPTCHA v3 o no habilitas Firebase AI Logic en la consola de Firebase, la calculadora seguirá funcionando al 100 % y el asistente degradará con un aviso claro al intentar conectarse.

- **Arquitectura Spark 100 % Estática (Sin Backend Propio):** Se usa `firebase/ai` (`GoogleAIBackend`) directo desde el navegador sin servidores Node/Express/WebSocket, Cloud Functions ni App Hosting, evitando costos de plan Blaze y eliminando las dependencias de servidor no utilizadas.
- **Configuración Firebase + App Check:** Se provisiona Firebase en este entorno con **reCAPTCHA v3 opcional** (activo automáticamente si existe clave pública de sitio configurada, sin bloquear pruebas locales si aún no está definida).
- **Gestión Única de Perfiles:** Se eliminan por completo las pantallas duplicadas del modal de perfiles y su editor independiente; toda creación, edición, selección, reordenamiento y borrado de perfiles vive exclusivamente en el menú lateral izquierdo.
- **Activación y Modalidad:** Toque simple en el botón flotante de voz para iniciar y detener la conversación bidireccional **solo por voz** (sin cámara ni video).
- **Confirmación y Ambigüedad:** Las acciones delicadas (guardar o eliminar perfil, limpiar comidas) muestran el diálogo de confirmación visual en pantalla y esperan confirmación o cancelación por voz o toque; los alimentos ambiguos (como `"huevo"` o `"papa"`) consultan por voz entre las variantes principales antes de agregarse.

---

## 1. Visión General y Concepto Central

- **Qué hace:** Permite conversar en tiempo real en español rioplatense con un asistente nutricional por voz capaz de navegar por toda la calculadora, abrir menús laterales, abrir o cerrar páginas de comidas (`Desayuno`, `Almuerzo`, `Merienda`, `Cena`, `Resumen total`), buscar y agregar/modificar alimentos, consultar totales nutricionales y guiar paso a paso la creación/edición de perfiles con animaciones visibles.
- **Usuario objetivo:** Personas que registran comidas diarias o planifican perfiles nutricionales desde móvil o escritorio y prefieren dictar alimentos, pesos y datos personales con las manos libres mientras observan cada acción reflejada en pantalla.
- **Valor principal:** Combina precisión clínica sobre los 51 nutrientes (sin saltarse topes numéricos ni validaciones) con una experiencia visual transparente donde el asistente opera la app igual que una persona, evitando cambios opacos en segundo plano.

---

## 2. Experiencia de Usuario y Diseño Visual

### Flujos Principales de Usuario

1. **Inicio y Controles de Voz (`VoiceFab`):**
   - Un botón flotante discreto abajo a la derecha (elevado automáticamente cuando hay barras flotantes inferiores como la del editor manual) inicia la sesión con un toque simple, cargando de forma diferida el motor de audio y la conexión con Firebase AI Logic.
   - Al activarse, despliega una cápsula compacta de estado en vivo con botón para silenciar micrófono, indicador visual de actividad (escuchando / hablando), acceso a transcripciones en vivo (popover desplegable) y botón para detener.
2. **Carga de Alimentos y Desambiguación:**
   - Al decir *"ayudame a preparar el desayuno"*, el asistente cierra overlays previos si hiciera falta y abre la vista de `Desayuno` con su transición normal.
   - Al decir *"agregá 100 gramos de huevo"*, detecta múltiples variantes en el catálogo (p. ej. crudo, cocido, clara, yema) y pregunta primero por voz antes de agregar. Una vez aclarado (o cuando el nombre es unívoco), rellena visualmente el buscador/peso y registra el alimento en la tabla con su toast de confirmación.
3. **Coreografía Animada de Creación y Edición de Perfiles:**
   - Si estás dentro de `Desayuno` y pedís crear un perfil, la app ejecuta una secuencia visible: cierra la página de comida hacia el panel principal, desliza el menú izquierdo, despliega el creador de perfiles y va completando en vivo los campos (`Nombre`, `Fecha de nacimiento` recalculando `Edad`, `Altura` convirtiendo metros como `1,78 m` a `178 cm`, `Peso` y emoji por sinónimo como `"palta"`).
   - Al solicitar guardar o eliminar un perfil, se abre el diálogo nativo de confirmación en pantalla para que decidas por voz (*"aceptar"*, *"eliminar"*, *"cancelar"*) o de forma táctil.

### Identidad Visual, Sistema de Diseño y Movimiento

- **Continuidad Estética:** Se respetan íntegramente los tokens de `DESIGN.md` en modo claro y oscuro (`--bg`, `--card-bg`, `--surface`, `--border`, `--title-color`, `--text-secondary`, y el espectro `--blue` / `--red` / `--yellow` / `--green`), tipografía `"Google Sans Flex"` con cifras tabulares y exclusivamente iconos `Material Symbols Outlined` (`mic`, `mic_off`, `graphic_eq`, `stop`, `chat`).
- **Jerarquía de Capas (`z-index`) y Superficies Planas:**
  - El botón flotante y dock de voz viven en capa `1760` (por encima de menús, páginas y calendarios Material `1750`, y por debajo del diálogo nativo de alertas `2000` y toasts `2050` para nunca tapar confirmaciones ni avisos).
  - Superficies con bordes `1px solid var(--border)` y sombra moderada `--dock-shadow` solo en capas flotantes, respetando `@media (prefers-reduced-motion: reduce)`.
- **Microinteracciones:** Pulso sutil de estado activo en el botón de voz, apertura suave del popover de transcripción y resaltado temporal suave sobre el control o campo que el asistente está completando durante la coreografía.

---

## 3. Decisiones Clave de Producto y Trade-Offs

- **Estrategia Híbrida (Estado Real + Coreografía Visual) vs. Manipulación DOM o Lógica Silenciosa:**
  - *Enfoque elegido:* Las herramientas de Gemini Live invocan los servicios reales de Angular (`NutritionStore`, `UiOverlay`, `DrawerController`, `FoodsCatalog`, `MealsCatalog`) orquestados por un coordinador visual con pausas breves y actualizaciones de foco/campos visibles.
  - *Por qué:* Evita desincronizar Signals/OnPush o saltarse topes bioquímicos/numéricos (como ocurriría manipulando el DOM a ciegas) y a la vez reproduce visualmente cada paso para que el usuario sienta que el asistente navega la web.
- **Firebase AI Logic Cliente + App Check vs. Micro-servidor WebSocket:**
  - *Enfoque elegido:* Conexión directa desde el navegador mediante `firebase/ai` (`GoogleAIBackend` + `getLiveGenerativeModel`) y `firebase/app-check` (`ReCaptchaV3Provider` opcional).
  - *Por qué:* Cumple con el despliegue 100 % estático gratuito en Firebase Hosting Spark sin tarjetas de crédito ni mantenimiento de servidores externos, y mantiene la aplicación libre de secretos privados en el código fuente.
- **Unificación Exclusiva de Perfiles en el Menú Izquierdo:**
  - *Enfoque elegido:* Eliminar el modal redundante de perfiles y su editor independiente para conservar un único flujo en el menú lateral izquierdo.
  - *Por qué:* Elimina pantallas duplicadas y ambigüedad tanto para el usuario como para el enrutamiento de herramientas por voz, simplificando mantenimiento y pruebas.
- **Captura de Audio con `AudioWorklet` + Carga Diferida (`import()`):**
  - *Enfoque elegido:* Cargar bajo demanda el módulo de Firebase AI y el pipeline de audio al primer toque en el botón de voz, procesando micrófono a 16 kHz PCM16 en hilo separado (`AudioWorklet` con fallback seguro) y reproduciendo salida a 24 kHz encadenada con `nextStartTime` y cancelación inmediata ante interrupciones.
  - *Por qué:* Preserva el presupuesto del bundle inicial CSR, evita bloqueos en el hilo principal durante las animaciones de drawers/formularios y garantiza limpieza determinista de recursos al cerrar la sesión.

---

## 4. Arquitectura Técnica y Estrategia de Datos *(Referencia Técnica)*

### Diagrama de Arquitectura y Flujo en Vivo

```
┌─────────────────────────────────────────────────────────────────────────┐
│                    Navegador (Angular 21 CSR / Zoneless)                │
│                                                                         │
│  ┌────────────────┐    toque / voz    ┌──────────────────────────────┐  │
│  │    VoiceFab    │ ────────────────▶ │    VoiceAssistant (Lazy)     │  │
│  │  Dock + Popover│ ◀──────────────── │  AudioWorklet 16kHz + 24kHz  │  │
│  └────────────────┘   estado/transc.  └──────────────┬───────────────┘  │
│                                                      │ tool calls / ctx │
│  ┌───────────────────────────────────────────────────▼───────────────┐  │
│  │             VoiceChoreographer (Animación Paso a Paso)            │  │
│  └───┬─────────────────┬──────────────────┬──────────────────────┬───┘  │
│      ▼                 ▼                  ▼                      ▼      │
│  UiOverlay      DrawerController    LeftSidebar          NutritionStore │
│ (páginas/alert) (drawers GPU)    (perfil inline)      (comidas/catálogo)│
└──────────────────────────┬───────────────────────────────┬──────────────┘
                           │ HTTPS / WebSocket (WSS)       │
                           ▼                               ▼
           ┌───────────────────────────────┐   ┌───────────────────────┐
           │ Firebase App Check (opcional) │   │   Firebase AI Logic   │
           │     reCAPTCHA v3 Provider     │   │  GoogleAIBackend +    │
           └───────────────────────────────┘   │  getLiveGenerativeModel│
                                               └───────────────────────┘
```

### Modelo de Estado, Herramientas y Mapeo Interactivo

- **Ciclo de Vida de Sesión y Memoria (`VoiceAssistant`):**
  - Administra señales reactivas de estado (`idle`, `connecting`, `listening`, `speaking`, `muted`, `error`), transcripciones recientes y última acción ejecutada.
  - Mantiene sincronizado el contexto ligero hacia la sesión activa (pantalla/overlay abierto, comida actual, perfil activo, fecha seleccionada y diálogo de confirmación visible) para resolver órdenes contextuales sin adivinar.
  - Al desconectar o destruir el servicio (`DestroyRef`), cierra `LiveSession`, detiene pistas de `MediaStream`, desconecta nodos y cierra los `AudioContext` de entrada/salida evitando fugas de memoria.
- **Catálogo de Herramientas (`functionDeclarations` con `Schema` de `firebase/ai`):**
  - `abrir_comida`: abre `Desayuno`, `Almuerzo`, `Merienda`, `Cena` o `total` cerrando primero drawers si están abiertos.
  - `controlar_interfaz`: abre/cierra menú izquierdo, menú derecho/calendario, inicio, objetivos VDR, distribución VDR, ajustes, crear alimento, crear comida, crear/editar perfil en menú izquierdo, Wiki de Nutrición y Wiki de código.
  - `agregar_alimento`: busca en los catálogos normalizando plurales y acentos; ante múltiples variantes relevantes devuelve candidatos sin mutar el estado para que el asistente pregunte primero; ante coincidencia clara (o comida guardada) anima la carga respetando `MAX_PESO_ALIMENTO_G` y topes de 7 dígitos.
  - `modificar_o_eliminar_alimento`: actualiza peso o quita ítems en la comida correspondiente con actualización inmediata de tablas y resumen.
  - `consultar_estado`: devuelve perfil activo, fecha, vista actual, comidas cargadas y resumen de calorías/macronutrientes.
  - `cambiar_fecha_o_perfil`: cambia fecha (`YYYY-MM-DD` o `"hoy"`) o selecciona otro perfil humano animando la barra lateral si está visible.
  - `gestionar_perfil`: controla visualmente el formulario de perfil del menú izquierdo (`abrir_crear`, `abrir_editar`, `completar`, `solicitar_guardar`, `solicitar_eliminar`, `confirmar_modal`, `cancelar_modal`), aceptando nombre, fecha de nacimiento o edad, altura (convirtiendo metros a cm), peso y emoji por sinónimo, y disparando los diálogos reales de confirmación en pantalla antes de persistir o borrar.
  - `finalizar_asistente_voz`: cierra la sesión de voz de forma ordenada.
- **Limpieza CSR, Documentación y Verificación:**
  - Se remueven las dependencias no usadas de servidor/SSR en la configuración del proyecto manteniendo el build estático `browser` puro para Firebase Hosting Spark y agregando `"microphone"` en permisos de metadatos junto a la capacidad declarada.
  - Se actualizan los contratos y pruebas unitarias de perfiles en el menú izquierdo, se sincroniza la base de conocimiento del código (`openwiki-sync`) y se validan todas las suites de prueba (`node:test`, Vitest `jsdom`, NutriWiki, compilación CSR y lint estricto).
