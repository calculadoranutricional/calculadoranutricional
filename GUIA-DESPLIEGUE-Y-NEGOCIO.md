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
