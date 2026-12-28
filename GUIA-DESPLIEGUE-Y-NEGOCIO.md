# Guía Rápida: Forks, Firebase, Gemini Live, Precios y Escalado

Resumen práctico para consultar en el futuro sobre cómo operar, desplegar, proteger, cobrar y escalar **Calculadora Nutricional**.

---

## 1. Estrategia de Forks (10 Cuentas Gratis en Google AI Studio)

1. **Estructura:** 1 repositorio oficial central + 9 forks en GitHub (uno por cada cuenta de Google AI Studio para multiplicar la cuota gratuita sin pagar suscripción).
2. **Flujo de trabajo:**
   - Importás un fork en Google AI Studio y hacés mejoras de diseño, cálculos, NutriWiki o tests.
   - Subís los cambios al fork y creás una **Pull Request** hacia el repositorio oficial.
   - Hacés el merge en el oficial.
3. **Regla de oro (`firebase-applet-config.json`):**
   - Cada fork tiene su propio proyecto gratuito de Firebase Spark y su propio dominio `.web.app` (por ejemplo, `able-stock-488502-v6` en este fork).
   - **Al hacer merge de una PR al oficial, NO sobreescribas el `firebase-applet-config.json` del repositorio oficial** con las claves de un fork.

---

## 2. Firebase Hosting y Dominio Propio (`.web.app` o `.com`)

- **No requiere tarjeta de crédito:** el Plan **Spark** de Firebase Hosting es gratuito (10 GB de almacenamiento + 10 GB/mes de tráfico) a diferencia de publicar desde Google AI Studio (que usa Cloud Run y pide cuenta de facturación).
- **No hace falta subir a Hosting para probar en Google AI Studio:** la vista previa ya se conecta directo a tu proyecto mediante `firebase-applet-config.json`.
- **Cómo subir la web a Firebase Hosting desde terminal:**
  ```bash
  npm run build
  npx firebase login
  npx firebase deploy --only hosting --project ID_DEL_PROYECTO
  ```
- **Conectar tu dominio `.com`:**
  1. Firebase Console ➔ **Hosting ➔ Agregar dominio personalizado**.
  2. Cargás los registros DNS (`TXT` y `A`) en tu registrador de dominio.
  3. Firebase emite el certificado HTTPS automáticamente gratis.

---

## 3. Cómo Proteger tu API Key en Producción

La `apiKey` de `firebase-applet-config.json` es pública por diseño (identifica al proyecto en el navegador), pero al tener **Firebase AI Logic** habilitado debés restringirla para que nadie la copie en otro sitio web:

1. Entrá a **Google Cloud Console ➔ APIs y servicios ➔ Credenciales**.
2. Abrí **`Browser key (auto created by Firebase)`**.
3. **Restricciones de aplicaciones ➔ Sitios web (referentes HTTP):** agregá solo tus dominios:
   - `https://tudominio.com/*`
   - `https://*.tudominio.com/*`
   - `https://ID_PROYECTO.web.app/*`
   - `https://ID_PROYECTO.firebaseapp.com/*`
   - *(Opcional para seguir probando en AI Studio: `https://*.run.app/*`)*
4. **Restricciones de API ➔ Restringir clave:** dejá habilitadas únicamente las APIs usadas por la app (Firebase AI Logic / Generative Language, Cloud Firestore, Identity Toolkit, Firebase Installations).

---

## 4. Gemini Live (Voz) y Firebase App Check

- **Estado actual necesario:** en Firebase Console ➔ **App Check ➔ APIs ➔ Firebase AI Logic**, debe quedar en **"No aplicado (solo supervisión)"**.
- **Por qué:** el SDK web oficial (`firebase` `13.4.0` / `@firebase/ai` `3.1.0`) tiene una limitación abierta en navegadores (`firebase/firebase-js-sdk#10018`): la conexión WebSocket de `getLiveGenerativeModel().connect()` no adjunta el token de App Check en el handshake. Si App Check está en modo *Aplicado*, rechaza la conexión con error `Server connection handshake failed`.
- **Cuándo activar App Check con reCAPTCHA v3:** recién cuando Google resuelva ese soporte WebSocket en `@firebase/ai` o cuando en producción uses un backend que emita **Tokens Efímeros** de Gemini Live.

---

## 5. Capacidad del Plan Gratuito Spark (Usuarios Simultáneos)

| Servicio | Límite simultáneo en Plan Spark | Tope gratuito real |
| :--- | :--- | :--- |
| **Firebase Hosting** | Ilimitado | **10 GB/mes** de transferencia de datos (alcanza para miles de visitas). |
| **Cloud Firestore** | Sin tope fijo de conexiones *(a diferencia de Realtime DB que corta en 100)* | **50.000 lecturas**, **20.000 escrituras** y **20.000 borrados por día** + 1 GB. |
| **Firebase Auth** | Sin tope simultáneo | Hasta **50.000 usuarios activos/mes**. |
| **Gemini Live (capa gratis)** | **~2 a 3 sesiones de audio a la vez** | Límite estricto de **Tokens por Minuto (TPM)** y peticiones diarias de Google AI Studio. |

---

## 6. Costos Reales y Reglas para Comercializar con Suscripciones

### Costos de infraestructura (Plan Pago Blaze)
- **Firestore:** < **$0.05 USD/mes** por usuario activo guardando comidas diarias.
- **Gemini Live (`gemini-2.5-flash-native-audio`):**
  - Audio que escucha (entrada): **$3.00 / 1M tokens** (~$0.0045 USD/min a 25 tokens/seg).
  - Audio que habla (salida): **$12.00 / 1M tokens** (~$0.018 USD/min a 25 tokens/seg).
  - Texto interno (reglas/catálogo/herramientas): **$0.50 entrada / $2.00 salida / 1M tokens**.
  - *Nota:* en una sesión abierta continua el contexto acumulado se reenvía en cada turno; sesiones cortas son mucho más baratas.
  - **Costo real estimado por usuario:** ~$0.012 a $0.025 USD/minuto activo (**~$0.60 a $1.30 USD/mes** para alguien que lo usa 30–60 min/mes; **$2.00 a $3.50 USD/mes** uso intenso).

### Referencia de planes, duraciones y precios sugeridos
- **Estructura en Firestore (`usuarios/{uid}`):** un único plan activo por usuario (`plan: 'basico' | 'medio' | 'pro'` + `venceEl`), nunca suscripciones separadas por función (cada nivel incluye todo lo del anterior).
  - **Plan Básico (solo historial en Firestore):** **$1.50 – $2.00 USD/mes**.
  - **Plan Medio (Firestore + Chatbot texto):** valor intermedio según tope mensual de mensajes.
  - **Plan Pro (Firestore + Chatbot + Gemini Live Voz):** **$5.00 – $7.00 USD/mes** (con tope mensual de **60–90 minutos de voz** para garantizar rentabilidad después de comisiones e impuestos).
- **Duración recomendada (`1 mes`, `6 meses`, `1 año`):**
  - **Para arrancar: priorizá el plan Mensual (`1 mes`).** Es más fácil de vender, y como Gemini se factura en dólares, podés ajustar precios en pesos sin quedar atado un año ante inflación o suba del dólar.
  - **Planes de `6 meses` o `1 año`:** cobralos como **pago único por Checkout Pro** (acreditando 180 o 365 días en Firestore) y **siempre con tope mensual de IA incluido** (minutos de voz / mensajes). No uses la API recurrente `preapproval` de Mercado Pago para planes anuales: en 12 meses vencen tarjetas, cambian precios y `billing_day_proportional` solo aplica al ingreso inicial de planes mensuales, no a upgrades de nivel a mitad de año.

### Cómo hacer Upgrades sin cobrar 2 o 3 veces (Prorrateo)
Si un usuario pagó por adelantado (ej. 1 año de **Básico**) y a mitad de camino quiere pasar a **Medio (Chatbot)** o **Pro (Voz)**, tenés dos fórmulas limpias (calculadas siempre en Cloud Functions leyendo Firestore, nunca en el navegador):

1. **Opción A — Cobrar solo la diferencia por los días restantes (la más estándar):**
   - `diferencia = (diasRestantes / diasTotalesPlan) * (precioPlanNuevo - precioPlanActual)`
   - Se cobra ese monto exacto con un link único de Checkout Pro (`metadata`: `uid`, `nuevoPlan`, `accion: 'upgrade'`) y la fecha `venceEl` **se mantiene igual**.
2. **Opción B — Descontar el crédito no usado y reiniciar el año:**
   - `aPagarHoy = precioPlanNuevo - ((diasRestantes / diasTotalesPlan) * precioPlanActual)`
   - El usuario pasa al plan nuevo y su `venceEl` se reinicia a **365 días desde hoy**.

Cuando llega el **Webhook** de Mercado Pago con el pago `approved`, la Cloud Function actualiza `plan` en Firestore automáticamente.

### Cambios técnicos obligatorios antes de cobrar al público
1. **Pasar a Plan Blaze (Pago):** además de ampliar cuotas simultáneas, en el plan pago **Google NO usa los audios ni datos de tus clientes para entrenar modelos** (obligatorio para privacidad en apps de salud/nutrición).
   - *Cómo habilitar Blaze sin tarjeta de crédito ni recibo de sueldo:* Google Cloud suele rechazar tarjetas prepagas, pero acepta cuentas bancarias digitales gratuitas con **CBU** y **Visa Débito** (ej. **Brubank** o **Naranja X**, abiertas gratis solo con DNI).
2. **Login + Estado de suscripción:** `Firebase Auth` + documento en `Firestore` protegido con `firestore.rules` (solo el admin al inicio o el webhook de pagos en Cloud Functions puede activar/cambiar el plan).
3. **Tokens Efímeros (no exponer acceso libre a IA):** una Cloud Function verifica que el usuario pagó y tiene minutos disponibles antes de darle un token descartable de corta duración (1–2 min) para abrir la sesión de voz.
4. **Topes anti-pérdidas:** corte automático de micrófono tras 30–45 segundos de silencio + límite mensual de minutos/mensajes + alertas de presupuesto en Google Cloud.

### Pagos en Argentina, ARCA, Monotributo y APROSS (Guía Fiscal Práctica)
- **Despegue por etapas (sin gastar de más al principio):**
  - *Etapa 1 (primeros conocidos/prueba):* activación manual en Firestore tras transferencia a tu alias/CBU (los alias no permiten automatizar bien con webhooks porque no traen `uid` confiable).
  - *Etapa 2 (público general):* integrar **Mercado Pago Checkout Pro** + Webhook en Cloud Functions (`us-central1` tiene 2M de ejecuciones gratis/mes).
- **Comisiones reales de Mercado Pago Argentina** *(costo fijo mensual: $0)*:
  - **Checkout Pro / Link de Pago:** ~**6,29%–6,60% + IVA** (en el acto según provincia), ~**3,39%–3,56% + IVA** (18 días), ~**1,49%–1,56% + IVA** (35 días).
  - **Suscripciones (cobro recurrente):** **6,99% + IVA** (en el acto), **3,39% + IVA** (18 días), **1,49% + IVA** (35 días).
- **Qué es realmente el umbral de $50.000.000/mes de ARCA:**
  - **$50.000.000 mensuales** (personas humanas; $30M empresas) es el piso desde el cual las billeteras virtuales reportan automáticamente saldos/ingresos/egresos totales a ARCA (*$2.500.000 por operación individual* aplica de forma concurrente con ese esquema).
  - **No es barra libre por debajo de $50M:** recibir transferencias frecuentes de distintos clientes todos los meses configura **habitualidad comercial**. Sin inscripción en Monotributo ni Ingresos Brutos, los padrones **SIRCUPA** (transferencias entrantes) y **SIRTAC** (cobros con pasarela) aplican retenciones máximas automáticas no recuperables (~5% IIBB y hasta ~10,5% IVA / ~6% Ganancias en cobros comerciales), además de posibles pedidos de justificación de fondos.
- **Monotributo Categoría A y advertencia clave sobre APROSS (Córdoba):**
  - **Valores de referencia vigentes (Cat. A):** tope anual de facturación **$12.009.410,45** (~$1.000.784/mes) y cuota mensual total **$49.527,18** (impuesto + jubilación + obra social nacional).
  - **APROSS vs. Monotributo:** APROSS es provincial y no pertenece al Sistema Nacional (SSSalud), por lo que **no** recibe aportes del Monotributo ni exime de pagar esa parte de la cuota (salvo empleo en relación de dependencia/caja profesional).
  - **Riesgo de incompatibilidad en APROSS:** para permanecer como **hijo a cargo o adherente familiar** en APROSS se exige no poseer otra obra social nacional (Certificación Negativa de ANSES). Al darte de alta en el Monotributo se activa una obra social nacional, lo que puede hacerte perder APROSS. **Antes de inscribirte**, consultá con APROSS (`afiliaciones@apross.gov.ar` / Portal de Autogestión) y con un contador de Córdoba según tu categoría de afiliación actual.

---

## 7. Escalado a Millones de Usuarios y Tip de Cloudflare

### No necesitás servidores de 16 GB de RAM ni CPU
- **Frontend Angular:** todos los cálculos nutricionales, gráficos, NutriWiki y búsqueda corren en el celular/PC de cada usuario (0 % costo de CPU para vos).
- **Miles de alimentos y Gemini Live:** el asistente de voz **no** envía miles de alimentos al iniciar la sesión ni al consultar estado (solo manda hasta **60 alimentos de muestra** y busca bajo demanda en memoria mediante `consultar_estado` / `agregar_alimento`). Así el costo de tokens y la velocidad se mantienen estables aunque cargues 5.000+ alimentos.
- **Hosting, Firestore y Cloud Functions:** son **Serverless**; Google escala de 1 a millones de usuarios automáticamente y solo pagás por consumo real.
- Para millones de sesiones de voz simultáneas, solo pedís aumento de cuota **TPM** en Google Cloud (sin configurar máquinas).

### Cómo ahorrar ancho de banda con Cloudflare Gratis delante de tu `.com`
Firebase Hosting cobra **$0.15 USD por GB** transferido después de los 10 GB gratis (4.000 GB de visitantes gratuitos = ~$600 USD/mes). Para evitar pagar eso si tenés tráfico masivo gratuito:

1. Delegás los DNS de tu dominio `.com` a una cuenta gratuita de **Cloudflare** (no aplica a `.web.app`).
2. **Orden clave de activación:**
   - Primero cargás los registros de Firebase Hosting en Cloudflare con la nube **gris (DNS only)** para que Firebase verifique el dominio y emita el SSL.
   - En Cloudflare ➔ **SSL/TLS** elegís modo **Full (strict)** (evita bucles de redirección).
   - Recién ahí activás la nube **naranja (Proxied)** y configurás reglas de caché para activos estáticos/JSON.
3. Cloudflare absorbe el tráfico repetido con **ancho de banda ilimitado gratis ($0)** y frena bots/ataques DDoS antes de que toquen Firebase.
4. Cada vez que hagas un nuevo `firebase deploy`, tocá **"Purge Cache"** en Cloudflare (o automatizalo) para que los usuarios reciban la versión nueva al instante.

---

## 8. Hoja de Ruta Maestra: Miles de Alimentos + Chatbot IA (Embudo de 3 Capas «Decision 2 Ready»)

Estrategia arquitectónica para escalar la calculadora a **5.000–10.000+ alimentos** e integrar un **Chatbot Nutricional** con velocidad instantánea, costo mínimo y casi cero alucinaciones, preparado para aprovechar **Gemini Decision 2** (`gemini-decision-2`) + **Gemini 3.5 Flash-Lite** (`gemini-3.5-flash-lite`) en cuanto **Firebase AI Logic** (`@firebase/ai`) incorpore la Decisions API.

> **Nota sobre los dos tipos de hash en la app:**
> - **Tablas Hash (`Map` / `Set`):** búsqueda en memoria en tiempo constante $O(1)$ (índice invertido para el buscador de alimentos y wikis).
> - **Hashes criptográficos SHA-256:** verificación de integridad y caché (`.claims/` y `repo-lines-v1` en Code Wiki + versionado de catálogo/NutriWiki en IndexedDB).

### Fase 1 — Capa 1: Base escalable para miles de alimentos y ambas wikis *(0 costo IA · <2 ms · 100% offline)*
1. **Motor local de índice invertido con tablas hash (`Map<token, Set<id>>`):**
   - Se precalcula una sola vez al cargar el catálogo para buscar entre miles de alimentos sin lag al escribir (sin llamar nunca a la IA en el buscador tradicional).
   - **Normalización sin tildes ni mayúsculas** (`"acido"` encuentra `"ácido"`).
   - **Diccionario de sinónimos regionales** (`palta` ↔ `aguacate`, `maní` ↔ `cacahuate`, `batata` ↔ `boniato`, `poroto` ↔ `frijol`, etc.) + búsqueda tolerante a errores tipográficos leves (prefijos/trigramas).
2. **Buscador mejorado en NutriWiki y Code Wiki:**
   - Aplica el mismo índice invertido y normalización sin tildes a las **44 fichas de NutriWiki** y las **16 de Code Wiki**, buscando también dentro del texto completo y no solo en títulos/etiquetas.
3. **Versionado SHA-256 + caché en IndexedDB:**
   - **Code Wiki (`documentation/codewiki/`):** conserva su sistema oficial SHA-256 (`.claims/`, `pageVersion`, `repo-lines-v1`, `sourceFingerprint`).
   - **Catálogo masivo (`foods.json`) y NutriWiki (`nutriwiki-graph.json`):** manifiesto con huella SHA-256 de versión para guardar datos e índice en **IndexedDB** y re-descargar solo cuando realmente cambien.
4. **Salida única compartida:** función pura `buscarCandidatos(consulta, topK = 25)` consumida tanto por la interfaz como por la Capa 2 de la IA.

### Fase 2 — Capa 2: `DecisionRouter` con contrato nativo de Gemini Decision 2 *(Enrutamiento + Guardrails + Desambiguación + RAG exacto)*
Un único servicio `DecisionRouter` diseñado desde el día 1 con los 3 primitivos exactos de la **Decisions API** (`noul` sí/no calibrado, `choice` de 2 a 255 opciones con `probabilities` + `confidence`, y `score` por rúbrica; 0 tokens de salida, ~120–170 ms, ~$0.10 / 1M tokens de entrada):

1. **Enrutamiento de intención (`choice`):** clasifica cada mensaje del usuario en una ruta cerrada:
   - `registrar_comida` · `analizar_dieta` · `consulta_nutriwiki` · `consulta_codewiki` · `fuera_de_alcance_medico`.
2. **Guardrails clínicos y de seguridad (`noul` en paralelo):**
   - ¿Describe síntomas graves o pide diagnóstico médico? ➔ activa aviso profesional obligatorio.
   - ¿Implica acción delicada/destructiva (vaciar comida, eliminar registro/perfil)? ➔ fuerza confirmación visual en `<dialog id="alerta-modal">`.
   - ¿Hay ambigüedad en el alimento o preparación (`confidence < 0.75`)? ➔ el chatbot pregunta antes de cargar nada.
3. **Desambiguación exacta de alimentos (`choice` sobre Top 15–25 de Capa 1):**
   - Recibe únicamente los candidatos reales que devolvió el índice hash local y selecciona el **ID exacto** de `foods.json` (distinguiendo crudo vs. cocido, deshidratado, marca, etc.) sin inventar nombres ni alucinar IDs.
4. **RAG exacto sin base vectorial (`choice` directo):**
   - Las **44 fichas de NutriWiki** y las **16 de Code Wiki** caben completas dentro del límite de 255 opciones de `choice`. El enrutador elige las **1–2 fichas exactas** que responden la duda sin necesitar base vectorial ni embeddings.

**Arquitectura de doble adaptador intercambiable:**
- **Adaptador A (activo hoy en Firebase AI Logic / Plan Spark):** usa una micro-llamada a `gemini-3.5-flash-lite` (`thinking: MINIMAL` + `responseSchema` cerrado con `enum`) devolviendo exactamente el mismo contrato tipado.
- **Adaptador B (`gemini-decision-2`):** en cuanto Firebase AI Logic incorpore `v1beta/decisions` en `firebase/ai` (seguimiento: `firebase/firebase-ios-sdk#17118` + feature request en `firebase/firebase-js-sdk`) —o al pasar a Plan Blaze con un micro-proxy en Cloud Functions / Cloud Run—, se activa cambiando **un solo archivo adaptador** sin tocar la Fase 1 ni la Fase 3.

### Fase 3 — Capa 3: Chatbot Nutricional y Agente conectado a la app *(`gemini-3.5-flash-lite` vía Firebase AI Logic)*
1. **Contexto ultracompacto y preciso:**
   - Reutiliza `GoogleAIBackend` (misma base que Gemini Live en `voice-firebase.client.ts`) recibiendo **únicamente**: el mensaje del usuario, los 1–3 alimentos exactos elegidos por Capa 2, las 1–2 fichas exactas de NutriWiki/Code Wiki y el resumen compacto del perfil e ingesta del día.
2. **Acciones reales sobre las comidas del usuario:**
   - Extrae gramajes/porciones en JSON estructurado y agrega o edita alimentos en Desayuno, Almuerzo, Merienda o Cena.
   - Evalúa balance diario, déficits y relaciones clave (macros, fibra, EPA/DHA, Na:K, micronutrientes) proponiendo ajustes con alimentos reales del catálogo.
   - Cita y abre directamente la ficha oficial de **NutriWiki** que respalda cada explicación.
   - Mantiene la regla estricta de confirmación visual (`<dialog id="alerta-modal">`) para acciones delicadas o destructivas.

---

## 9. Internacionalización (i18n): Detección Automática e Idiomas

Estrategia para lanzar inicialmente en **Español e Inglés** con detección automática según la región del usuario, dejando la arquitectura preparada para sumar después **Ruso (`ru`), Chino mandarín (`zh`), Francés (`fr`), Italiano (`it`)** u otros idiomas sin duplicar la app ni romper historiales guardados.

### Etapa 1 — Español + Inglés con detección automática (0 ms · 100 % privada · offline)
Sin pedir permiso de GPS ni llamar a APIs externas de geolocalización por IP (evita latencia, límites de cuota y errores con viajeros/VPN), se resuelve el idioma inicial en este orden de prioridad:

1. **Elección manual guardada (`localStorage`):** si la persona eligió un idioma desde **Ajustes**, esa preferencia manda siempre y nunca se sobrescribe.
2. **Idioma y región del navegador (`navigator.languages` / `navigator.language`):** lee la configuración real del dispositivo (`es-AR`, `es-ES`, `es-MX`, `en-US`, `en-GB`, etc.). Si empieza por `es`, activa **Español**; para inglés o cualquier otro idioma (mientras solo existan `es` y `en`), usa **Inglés** como idioma internacional por defecto.
3. **Respaldo por zona horaria (`Intl.DateTimeFormat().resolvedOptions().timeZone`):** si el navegador no expone idioma claro, consulta zonas horarias hispanohablantes (`America/Argentina/*`, `Europe/Madrid`, `America/Mexico_City`, etc.) frente al resto del mundo.

### Etapa 2 — Arquitectura escalable para múltiples idiomas (`es`, `en`, `ru`, `zh`, `fr`, `it`, ...)
1. **Servicio central con `signal` + diccionarios bajo demanda (*lazy loading*):**
   - En lugar de compilar una app distinta por idioma (`@angular/localize`), usar un servicio reactivo (`lang = signal('es')`) que cargue `/assets/i18n/<lang>.json` solo cuando el usuario elige ese idioma. Cambio instantáneo sin recargar página ni inflar el bundle inicial.
2. **IDs internos invariables en almacenamiento:**
   - Las claves persistidas en `localStorage`/Firestore (`vitamina_a`, `sodio`, `huevo_entero_crudo`, IDs de comidas) nunca se traducen; solo cambia una capa paralela de nombres, categorías y descripciones (`nutrients.i18n.<lang>.json`, `foods.i18n.<lang>.json`), preservando todas las comidas históricas si el usuario cambia de idioma.
3. **Piezas que ya vienen listas o casi gratis:**
   - **Buscador de emojis:** `emojibase-data` (ya instalado) incluye diccionarios nativos para `en`, `ru`, `zh`, `fr`, `it`, etc.
   - **Calendario, decimales y orden alfabético:** usar `Intl.DateTimeFormat`, `Intl.NumberFormat`, `Intl.Collator` y el locale dinámico de Angular Material (`MAT_DATE_LOCALE`) en lugar de literales fijos en español.
   - **Voz (Gemini Live) y futuro Chatbot:** ambos son multilingües de forma nativa; basta pasarles el idioma activo en sus instrucciones de sistema.
4. **Compilación automatizada de `NutriWiki` y `FoodWiki` por idioma:**
   - Aprovechar el pipeline actual de compilación Markdown ➔ JSON para generar `/assets/data/<lang>/nutriwiki-graph.json` y `foodwiki-graph.json` con verificación automática de que cifras, unidades (`mg`, `µg`, `kcal`), anclas y enlaces oficiales HTTPS permanezcan intactos.


