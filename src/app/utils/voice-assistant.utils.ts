import { normalizarTextoBusqueda } from '../data/foods.data';
import { COMIDAS } from '../data/nutrients.data';
import { Alimento, ComidaPersonalizada, PanelId } from '../models/nutrition.model';
import { formatDatePartsToDisplay, parseDisplayDate } from './birth-date.utils';

export const VOICE_LIVE_MODEL = 'gemini-2.5-flash-native-audio-preview-12-2025';

export type VoiceUiTarget =
  | 'menu_izquierdo'
  | 'menu_derecho'
  | 'configuraciones'
  | 'objetivos_vdr'
  | 'distribucion_vdr'
  | 'crear_perfil'
  | 'editar_perfil'
  | 'perfiles'
  | 'crear_alimento'
  | 'crear_comida'
  | 'wiki_nutricion'
  | 'wiki_codigo'
  | 'pagina_actual';

export type VoiceMatchItem =
  | { tipo: 'alimento'; item: Alimento; nombre: string; score: number }
  | { tipo: 'comida_guardada'; item: ComidaPersonalizada; nombre: string; score: number };

export interface VoiceEmojiCandidate {
  emoji: string;
  label: string;
}

export type VoiceFoodResolution =
  | { ok: true; tipo: 'unico'; match: VoiceMatchItem }
  | { ok: false; tipo: 'no_encontrado'; query: string }
  | { ok: false; tipo: 'ambiguo'; query: string; candidatos: VoiceMatchItem[] };

export interface VoiceToolParameterSchema {
  type: 'OBJECT' | 'STRING' | 'NUMBER' | 'BOOLEAN' | 'ARRAY';
  description?: string;
  enum?: string[];
  items?: VoiceToolParameterSchema;
  properties?: Record<string, VoiceToolParameterSchema>;
  required?: string[];
}

export interface VoiceToolSpec {
  name: string;
  description: string;
  parameters: VoiceToolParameterSchema;
}

export interface FirebaseSchemaNode {
  type: 'object' | 'string' | 'number' | 'boolean' | 'array';
  description?: string;
  enum?: string[];
  format?: string;
  items?: FirebaseSchemaNode;
  properties?: Record<string, FirebaseSchemaNode>;
  required?: string[];
  [key: string]: unknown;
}

export interface FirebaseFunctionDeclaration {
  name: string;
  description: string;
  parameters: FirebaseSchemaNode & { type: 'object'; optionalProperties?: never };
}

export interface VoiceConfirmacionSnapshot {
  visible: boolean;
  titulo: string;
  tipo: string;
  mensaje: string;
}

export interface VoiceContextSnapshot {
  perfilActivo: string;
  esPerfilHumano: boolean;
  fechaActiva: string;
  fechaHoy: string;
  esFechaHistorica: boolean;
  paginaAbierta: string | null;
  panelAbierto: PanelId | null;
  menuIzquierdoAbierto: boolean;
  menuDerechoAbierto: boolean;
  esEscritorio: boolean;
  confirmacionAbierta?: VoiceConfirmacionSnapshot | null;
  alimentosDisponibles: string[];
  comidasGuardadas: string[];
  perfilesDisponibles: string[];
  resumenDia: {
    kcalTotal: number;
    kcalMeta: number;
    porcentajeKcal: number;
    proteinasG: number;
    carbohidratosG: number;
    grasasG: number;
    comidas: Record<string, { items: string[]; kcal: number; kcalMeta: number; porcentaje: number }>;
  };
}

const STOPWORDS_ES = new Set([
  'de',
  'del',
  'la',
  'el',
  'los',
  'las',
  'un',
  'una',
  'unos',
  'unas',
  'gramo',
  'gramos',
  'gr',
  'g',
  'con',
  'al',
  'en',
]);

const COMIDA_ALIASES: Record<string, string> = {
  desayuno: 'Desayuno',
  desayunar: 'Desayuno',
  almuerzo: 'Almuerzo',
  almorzar: 'Almuerzo',
  merienda: 'Merienda',
  merendar: 'Merienda',
  once: 'Merienda',
  cena: 'Cena',
  cenar: 'Cena',
  total: 'total',
  resumen: 'total',
  'resumen total': 'total',
  totales: 'total',
};

const PANEL_TARGET_ALIASES: { target: VoiceUiTarget; patterns: string[] }[] = [
  {
    target: 'menu_izquierdo',
    patterns: [
      'menu izquierdo',
      'sidebar izquierdo',
      'barra izquierda',
      'panel izquierdo',
      'menu principal',
      'menu lateral izquierdo',
    ],
  },
  {
    target: 'menu_derecho',
    patterns: [
      'menu derecho',
      'sidebar derecho',
      'barra derecha',
      'panel derecho',
      'menu lateral derecho',
      'calendario',
      'historial',
      'metas activas',
    ],
  },
  {
    target: 'configuraciones',
    patterns: ['configuracion', 'configuraciones', 'ajustes', 'settings', 'preferencias'],
  },
  {
    target: 'distribucion_vdr',
    patterns: ['distribucion vdr', 'distribucion', 'reparto por comida', 'porcentaje por comida'],
  },
  {
    target: 'objetivos_vdr',
    patterns: [
      'personalizar vdr',
      'objetivos',
      'metas',
      'valores diarios',
      'panel vdr',
      'vdr',
    ],
  },
  {
    target: 'crear_perfil',
    patterns: ['crear perfil', 'nuevo perfil', 'agregar perfil', 'alta de perfil'],
  },
  {
    target: 'editar_perfil',
    patterns: ['editar perfil', 'modificar perfil', 'datos del perfil'],
  },
  {
    target: 'perfiles',
    patterns: ['perfiles', 'usuarios', 'cambiar perfil', 'seccion de perfiles'],
  },
  {
    target: 'crear_alimento',
    patterns: ['crear alimento', 'nuevo alimento', 'alimento personalizado', 'alimentos personalizados'],
  },
  {
    target: 'crear_comida',
    patterns: ['crear comida', 'nueva comida', 'comida guardada', 'comidas guardadas'],
  },
  {
    target: 'wiki_nutricion',
    patterns: ['wiki de nutricion', 'wiki nutricional', 'nutriwiki', 'wiki nutricion'],
  },
  {
    target: 'wiki_codigo',
    patterns: ['wiki de codigo', 'openwiki', 'codigo fuente'],
  },
  {
    target: 'pagina_actual',
    patterns: ['inicio', 'tablero', 'dashboard', 'pantalla principal', 'pagina actual', 'todo'],
  },
];

export const PANEL_TO_OVERLAY_ID: Partial<Record<VoiceUiTarget, PanelId>> = {
  configuraciones: 'settings',
  objetivos_vdr: 'panel',
  distribucion_vdr: 'panel2',
  crear_alimento: 'custom-food',
  crear_comida: 'custom-meal',
  wiki_nutricion: 'openwiki',
  wiki_codigo: 'openwiki',
};

export const VOICE_LIVE_TOOL_SPECS: VoiceToolSpec[] = [
  {
    name: 'abrir_comida',
    description:
      'Abre la vista o tarjeta de una comida (Desayuno, Almuerzo, Merienda, Cena) o el Resumen total del día.',
    parameters: {
      type: 'OBJECT',
      properties: {
        comida: {
          type: 'STRING',
          description: 'Nombre de la comida a abrir.',
          enum: ['Desayuno', 'Almuerzo', 'Merienda', 'Cena', 'total'],
        },
      },
      required: ['comida'],
    },
  },
  {
    name: 'controlar_interfaz',
    description:
      'Abre, cierra o vuelve atrás en menús laterales, configuraciones, paneles VDR, perfiles, modales de creación o wikis.',
    parameters: {
      type: 'OBJECT',
      properties: {
        accion: {
          type: 'STRING',
          enum: ['abrir', 'cerrar', 'volver_inicio'],
          description: 'Acción de navegación a ejecutar.',
        },
        objetivo: {
          type: 'STRING',
          enum: [
            'menu_izquierdo',
            'menu_derecho',
            'configuraciones',
            'objetivos_vdr',
            'distribucion_vdr',
            'crear_perfil',
            'editar_perfil',
            'perfiles',
            'crear_alimento',
            'crear_comida',
            'wiki_nutricion',
            'wiki_codigo',
            'pagina_actual',
          ],
          description: 'Elemento o pantalla de la calculadora objetivo.',
        },
      },
      required: ['accion'],
    },
  },
  {
    name: 'agregar_alimento',
    description:
      'Busca y agrega uno o varios alimentos (o comidas guardadas) con su peso en gramos a una comida (Desayuno, Almuerzo, Merienda o Cena). Si el usuario menciona medio kilo, usá 500 gramos; un kilo, 1000 gramos. Si existen múltiples variantes probables, devuelve candidatos ambiguos para consultar primero por voz.',
    parameters: {
      type: 'OBJECT',
      properties: {
        comida: {
          type: 'STRING',
          enum: ['Desayuno', 'Almuerzo', 'Merienda', 'Cena'],
          description:
            'Comida destino. Opcional si ya hay una tarjeta de comida abierta en pantalla.',
        },
        nombre_alimento: {
          type: 'STRING',
          description: 'Nombre o descripción del alimento para un único ítem.',
        },
        gramos: {
          type: 'NUMBER',
          description: 'Cantidad en gramos para ese único alimento (debe ser > 0).',
        },
        items: {
          type: 'ARRAY',
          description: 'Lista de múltiples alimentos a agregar en una sola llamada.',
          items: {
            type: 'OBJECT',
            properties: {
              nombre_alimento: {
                type: 'STRING',
                description: 'Nombre del alimento o comida guardada.',
              },
              gramos: {
                type: 'NUMBER',
                description: 'Peso en gramos (> 0).',
              },
            },
            required: ['nombre_alimento', 'gramos'],
          },
        },
      },
    },
  },
  {
    name: 'modificar_o_eliminar_alimento',
    description:
      'Elimina un alimento cargado de una comida, solicita confirmación para vaciar la comida, divide/revierte sus porciones o responde el diálogo de confirmación en pantalla.',
    parameters: {
      type: 'OBJECT',
      properties: {
        accion: {
          type: 'STRING',
          enum: [
            'eliminar',
            'vaciar_comida',
            'dividir',
            'revertir_division',
            'confirmar_modal',
            'cancelar_modal',
          ],
          description:
            'vaciar_comida abre el diálogo de confirmación visual en pantalla antes de limpiar; confirmar_modal y cancelar_modal responden el diálogo activo.',
        },
        comida: {
          type: 'STRING',
          enum: ['Desayuno', 'Almuerzo', 'Merienda', 'Cena'],
        },
        nombre_alimento: {
          type: 'STRING',
          description: 'Nombre del alimento a eliminar (si la acción es eliminar).',
        },
        divisor: {
          type: 'NUMBER',
          description: 'Número de porciones entre las que dividir (si la acción es dividir).',
        },
      },
      required: ['accion'],
    },
  },
  {
    name: 'consultar_estado',
    description:
      'Consulta la pantalla activa, diálogos visibles, el catálogo de alimentos disponibles, perfiles, y los totales nutricionales actuales del día y por comida.',
    parameters: {
      type: 'OBJECT',
      properties: {
        buscar_alimento: {
          type: 'STRING',
          description: 'Filtro opcional para buscar alimentos parecidos en el catálogo.',
        },
      },
    },
  },
  {
    name: 'cambiar_fecha_o_perfil',
    description: 'Cambia la fecha activa del registro (ej. hoy o YYYY-MM-DD) o el perfil activo.',
    parameters: {
      type: 'OBJECT',
      properties: {
        fecha: {
          type: 'STRING',
          description: '"hoy" o fecha exacta en formato YYYY-MM-DD.',
        },
        perfil: {
          type: 'STRING',
          description: 'Nombre visible o clave del perfil a activar.',
        },
      },
    },
  },
  {
    name: 'gestionar_perfil',
    description:
      'Controla visualmente el formulario de perfil en el menú izquierdo y su diálogo de confirmación (nombre, fecha de nacimiento, edad, altura en cm, peso en kg y emoji).',
    parameters: {
      type: 'OBJECT',
      properties: {
        accion: {
          type: 'STRING',
          enum: [
            'abrir_crear',
            'abrir_editar',
            'completar',
            'solicitar_guardar',
            'guardar',
            'solicitar_eliminar',
            'eliminar',
            'confirmar_modal',
            'cancelar_modal',
            'cancelar',
          ],
          description:
            'abrir_crear y abrir_editar abren el creador/editor en el menú izquierdo; completar rellena campos en vivo; solicitar_guardar y solicitar_eliminar abren el diálogo visual de confirmación en pantalla; confirmar_modal y cancelar_modal aceptan o cancelan ese diálogo; cancelar cierra el formulario.',
        },
        nombre: {
          type: 'STRING',
          description: 'Nombre visible del perfil (máximo 23 caracteres).',
        },
        fecha_nacimiento: {
          type: 'STRING',
          description: 'Fecha de nacimiento en formato DD/MM/AAAA o YYYY-MM-DD.',
        },
        edad: {
          type: 'NUMBER',
          description: 'Edad en años (entero; se recalcula sola si se indica fecha_nacimiento).',
        },
        altura_cm: {
          type: 'NUMBER',
          description: 'Altura en centímetros (si el usuario dice metros como 1.78, convertir a 178).',
        },
        peso_kg: {
          type: 'NUMBER',
          description: 'Peso en kilogramos.',
        },
        emoji: {
          type: 'STRING',
          description:
            'Emoji directo (ej. "🥑") o descripción en español del emoji deseado (ej. "palta", "león", "cara feliz", "fuego").',
        },
      },
      required: ['accion'],
    },
  },
  {
    name: 'finalizar_asistente_voz',
    description:
      'Desactiva y cierra la sesión de Gemini Live cuando el usuario se despide o pide apagar el micrófono.',
    parameters: {
      type: 'OBJECT',
      properties: {
        motivo: {
          type: 'STRING',
          description: 'Breve motivo de cierre.',
        },
      },
    },
  },
];

export function convertirParametroFirebaseSchema(
  schema: VoiceToolParameterSchema,
): FirebaseSchemaNode {
  const lowerType = schema.type.toLowerCase() as FirebaseSchemaNode['type'];
  const node: FirebaseSchemaNode = { type: lowerType };

  if (schema.description) {
    node.description = schema.description;
  }
  if (schema.enum && schema.enum.length > 0) {
    node.enum = [...schema.enum];
    if (lowerType === 'string') {
      node.format = 'enum';
    }
  }
  if (schema.items) {
    node.items = convertirParametroFirebaseSchema(schema.items);
  }
  if (schema.properties) {
    const props: Record<string, FirebaseSchemaNode> = {};
    for (const [key, propSchema] of Object.entries(schema.properties)) {
      props[key] = convertirParametroFirebaseSchema(propSchema);
    }
    node.properties = props;
  }
  if (schema.required && schema.required.length > 0) {
    node.required = [...schema.required];
  }

  return node;
}

export function construirDeclaracionesHerramientasFirebase(): FirebaseFunctionDeclaration[] {
  return VOICE_LIVE_TOOL_SPECS.map((tool) => ({
    name: tool.name,
    description: tool.description,
    parameters: convertirParametroFirebaseSchema(tool.parameters) as FirebaseSchemaNode & {
      type: 'object';
    },
  }));
}

export function limpiarTextoComandoVoz(texto: string): string {
  return normalizarTextoBusqueda(texto)
    .replace(/[¿?¡!.,;:()"]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function resolverComidaPorVoz(texto?: string | null): string | null {
  if (!texto) return null;
  const norm = limpiarTextoComandoVoz(texto);
  if (!norm) return null;

  if (Object.hasOwn(COMIDA_ALIASES, norm)) {
    return COMIDA_ALIASES[norm];
  }

  for (const comida of COMIDAS) {
    if (norm.includes(normalizarTextoBusqueda(comida))) {
      return comida;
    }
  }
  if (norm.includes('resumen') || norm === 'total') {
    return 'total';
  }
  return null;
}

export function resolverPanelObjetivoPorVoz(texto?: string | null): VoiceUiTarget | null {
  if (!texto) return null;
  const norm = limpiarTextoComandoVoz(texto).replace(/_/g, ' ');
  if (!norm) return null;

  for (const entry of PANEL_TARGET_ALIASES) {
    if (entry.target.replace(/_/g, ' ') === norm) {
      return entry.target;
    }
    for (const pattern of entry.patterns) {
      if (norm === pattern || norm.includes(pattern)) {
        return entry.target;
      }
    }
  }
  return null;
}

export function normalizarSingularEspanol(palabra: string): string {
  if (palabra.length <= 3) return palabra;
  if (palabra.endsWith('es') && /(c|z|r|l|n|d)es$/.test(palabra)) {
    return palabra.slice(0, -2);
  }
  if (palabra.endsWith('ces')) {
    return `${palabra.slice(0, -3)}z`;
  }
  if (palabra.endsWith('s') && !palabra.endsWith('ss')) {
    return palabra.slice(0, -1);
  }
  return palabra;
}

function tokenizarParaCatalogo(texto: string): string[] {
  return limpiarTextoComandoVoz(texto)
    .split(/\s+/)
    .filter((w) => w.length > 0 && !STOPWORDS_ES.has(w))
    .map((w) => normalizarSingularEspanol(w));
}

function puntuarCoincidenciaCatalogo(
  queryNorm: string,
  queryTokens: string[],
  nombreNorm: string,
  nombreWords: string[],
): number {
  if (!queryNorm || !nombreNorm) return 0;

  if (nombreNorm === queryNorm) {
    return 1000;
  }

  const targetSingularWords = nombreWords
    .filter((w) => !STOPWORDS_ES.has(w))
    .map((w) => normalizarSingularEspanol(w));

  if (queryTokens.length > 0 && targetSingularWords.length > 0) {
    if (queryTokens.join(' ') === targetSingularWords.join(' ')) {
      return 950;
    }

    const todosExactos = queryTokens.every((qt) => targetSingularWords.includes(qt));
    if (todosExactos) {
      const bonusInicio = queryTokens.every((qt, idx) => targetSingularWords[idx] === qt) ? 80 : 0;
      const extraPenalty = Math.max(0, targetSingularWords.length - queryTokens.length) * 18;
      return 740 + bonusInicio - extraPenalty;
    }

    const todosPrefijo = queryTokens.every((qt) =>
      targetSingularWords.some((tw) => tw.startsWith(qt) || (qt.length >= 4 && tw.includes(qt))),
    );
    if (todosPrefijo) {
      const extraPenalty = Math.max(0, targetSingularWords.length - queryTokens.length) * 14;
      return 520 - extraPenalty;
    }
  }

  if (nombreNorm.startsWith(queryNorm)) {
    return 480;
  }

  if (nombreNorm.includes(queryNorm)) {
    return 320;
  }

  return 0;
}

export function buscarCoincidenciasPorVoz(
  query: string,
  alimentos: Alimento[],
  comidasPersonalizadas: ComidaPersonalizada[] = [],
  limite = 6,
): VoiceMatchItem[] {
  const queryNorm = limpiarTextoComandoVoz(query);
  const queryTokens = tokenizarParaCatalogo(query);
  if (!queryNorm && queryTokens.length === 0) return [];

  const candidatos: VoiceMatchItem[] = [];

  for (const meal of comidasPersonalizadas) {
    const mealNorm = limpiarTextoComandoVoz(meal.nombre);
    const mealWords = mealNorm ? mealNorm.split(/\s+/) : [];
    const score = puntuarCoincidenciaCatalogo(queryNorm, queryTokens, mealNorm, mealWords);
    if (score > 0) {
      candidatos.push({
        tipo: 'comida_guardada',
        item: meal,
        nombre: meal.nombre,
        score: score + 5,
      });
    }
  }

  for (const alimento of alimentos) {
    const foodNorm = limpiarTextoComandoVoz(alimento.nombre);
    const foodWords = foodNorm ? foodNorm.split(/\s+/) : [];
    const score = puntuarCoincidenciaCatalogo(queryNorm, queryTokens, foodNorm, foodWords);
    if (score > 0) {
      candidatos.push({
        tipo: 'alimento',
        item: alimento,
        nombre: alimento.nombre,
        score,
      });
    }
  }

  candidatos.sort((a, b) => b.score - a.score || a.nombre.length - b.nombre.length);
  return candidatos.slice(0, limite);
}

export function resolverAlimentoPorVoz(
  query: string,
  alimentos: Alimento[],
  comidasPersonalizadas: ComidaPersonalizada[] = [],
): VoiceFoodResolution {
  const matches = buscarCoincidenciasPorVoz(query, alimentos, comidasPersonalizadas, 6);
  if (matches.length === 0) {
    return { ok: false, tipo: 'no_encontrado', query };
  }

  const primero = matches[0];
  if (primero.score >= 950 || matches.length === 1) {
    return { ok: true, tipo: 'unico', match: primero };
  }

  const segundo = matches[1];
  if (primero.score - segundo.score <= 25 && primero.score < 900) {
    const empatados = matches.filter((m) => primero.score - m.score <= 25).slice(0, 4);
    if (empatados.length > 1) {
      return { ok: false, tipo: 'ambiguo', query, candidatos: empatados };
    }
  }

  return { ok: true, tipo: 'unico', match: primero };
}

const MESES_ES: Record<string, number> = {
  enero: 1,
  febrero: 2,
  marzo: 3,
  abril: 4,
  mayo: 5,
  junio: 6,
  julio: 7,
  agosto: 8,
  septiembre: 9,
  setiembre: 9,
  octubre: 10,
  noviembre: 11,
  diciembre: 12,
};

const EMOJI_FILLER_WORDS = new Set([
  ...STOPWORDS_ES,
  'emoji',
  'emojis',
  'emoticon',
  'icono',
  'avatar',
  'dibujo',
  'simbolo',
  'poneme',
  'pone',
  'pon',
  'ponete',
  'quiero',
  'elegi',
  'elige',
  'cambia',
  'cambiar',
  'usa',
  'usar',
  'dale',
  'algo',
  'estilo',
  'tipo',
]);

const EMOJI_SINONIMOS_ES: Record<string, string> = {
  palta: 'aguacate',
  anana: 'pina',
  frutilla: 'fresa',
  durazno: 'melocoton',
  banana: 'platano',
  papa: 'patata',
  choclo: 'maiz',
  birra: 'cerveza',
  feliz: 'sonriendo',
  sonriente: 'sonriendo',
  contento: 'sonriendo',
  contenta: 'sonriendo',
  musculo: 'biceps',
  brazo: 'biceps',
};

const EMOJI_FALLBACK_CANDIDATES: VoiceEmojiCandidate[] = [
  { emoji: '🙂', label: 'cara ligeramente sonriendo feliz' },
  { emoji: '😄', label: 'cara sonriendo con ojos alegres feliz' },
  { emoji: '🥑', label: 'aguacate palta' },
  { emoji: '🥗', label: 'ensalada verde saludable' },
  { emoji: '🍎', label: 'manzana roja fruta' },
  { emoji: '🥦', label: 'brocoli verdura' },
  { emoji: '🥚', label: 'huevo' },
  { emoji: '🍗', label: 'muslo de pollo carne' },
  { emoji: '🦁', label: 'leon animal' },
  { emoji: '🦊', label: 'zorro animal' },
  { emoji: '🐶', label: 'cara de perro' },
  { emoji: '🐱', label: 'cara de gato' },
  { emoji: '🔥', label: 'fuego' },
  { emoji: '⭐', label: 'estrella' },
  { emoji: '💪', label: 'biceps flexionado musculo fuerza' },
  { emoji: '🏃', label: 'persona corriendo' },
  { emoji: '🚴', label: 'persona en bicicleta ciclista' },
  { emoji: '🌿', label: 'hierba hoja verde' },
];

export function resolverFechaNacimientoVoz(texto?: string | null): string | null {
  if (!texto) return null;
  const trimmed = texto.trim();
  if (!trimmed) return null;

  const isoMatch = /^(\d{4})[-/](\d{1,2})[-/](\d{1,2})$/.exec(trimmed);
  if (isoMatch) {
    const candidate = formatDatePartsToDisplay(
      Number(isoMatch[3]),
      Number(isoMatch[2]),
      Number(isoMatch[1]),
    );
    const parsed = parseDisplayDate(candidate);
    return parsed ? formatDatePartsToDisplay(parsed.day, parsed.month, parsed.year) : null;
  }

  const dmyMatch = /^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$/.exec(trimmed);
  if (dmyMatch) {
    const candidate = formatDatePartsToDisplay(
      Number(dmyMatch[1]),
      Number(dmyMatch[2]),
      Number(dmyMatch[3]),
    );
    const parsed = parseDisplayDate(candidate);
    return parsed ? formatDatePartsToDisplay(parsed.day, parsed.month, parsed.year) : null;
  }

  const norm = limpiarTextoComandoVoz(trimmed);
  const spokenMatch = /^(\d{1,2})\s+de\s+([a-z]+)\s+(?:de|del)\s+(\d{4})$/.exec(norm);
  if (spokenMatch) {
    const day = Number(spokenMatch[1]);
    const month = MESES_ES[spokenMatch[2]];
    const year = Number(spokenMatch[3]);
    if (month) {
      const candidate = formatDatePartsToDisplay(day, month, year);
      const parsed = parseDisplayDate(candidate);
      return parsed ? formatDatePartsToDisplay(parsed.day, parsed.month, parsed.year) : null;
    }
  }

  return null;
}

export function resolverEmojiPorVoz(
  query?: string | null,
  catalogo: VoiceEmojiCandidate[] = [],
): VoiceEmojiCandidate | null {
  if (!query) return null;
  const raw = query.trim();
  if (!raw) return null;

  if (/\p{Extended_Pictographic}/u.test(raw)) {
    const SegmenterCtor = (Intl as { Segmenter?: typeof Intl.Segmenter }).Segmenter;
    if (typeof SegmenterCtor === 'function') {
      const segmenter = new SegmenterCtor('es', { granularity: 'grapheme' });
      for (const seg of segmenter.segment(raw)) {
        if (/\p{Extended_Pictographic}/u.test(seg.segment)) {
          return { emoji: seg.segment, label: raw };
        }
      }
    }
    const match = /\p{Extended_Pictographic}/u.exec(raw);
    if (match) {
      return { emoji: match[0], label: raw };
    }
  }

  const wordsRaw = limpiarTextoComandoVoz(raw)
    .split(/\s+/)
    .filter((w) => w.length > 0 && !EMOJI_FILLER_WORDS.has(w));
  if (wordsRaw.length === 0) return null;

  const normDirect = wordsRaw.join(' ');
  const directTokens = wordsRaw.map((w) => normalizarSingularEspanol(w));
  const synonymWords = wordsRaw.map((w) => EMOJI_SINONIMOS_ES[w] ?? w);
  const normSynonym = synonymWords.join(' ');
  const synonymTokens = synonymWords.map((w) => normalizarSingularEspanol(w));

  const combinados = [...catalogo, ...EMOJI_FALLBACK_CANDIDATES];
  let best: VoiceEmojiCandidate | null = null;
  let bestScore = 0;

  for (const item of combinados) {
    const labelNorm = limpiarTextoComandoVoz(item.label);
    if (!labelNorm) continue;
    const words = labelNorm.split(/\s+/);
    const scoreDirect = puntuarCoincidenciaCatalogo(normDirect, directTokens, labelNorm, words);
    const scoreSynonym = puntuarCoincidenciaCatalogo(normSynonym, synonymTokens, labelNorm, words);
    const score = Math.max(scoreDirect, scoreSynonym);
    if (
      score > bestScore ||
      (score > 0 && score === bestScore && best && item.label.length < best.label.length)
    ) {
      bestScore = score;
      best = item;
    }
  }

  return bestScore > 0 ? best : null;
}

export function construirResumenContextoVivo(context?: Partial<VoiceContextSnapshot>): string {
  const vista = context?.panelAbierto
    ? `panel=${context.panelAbierto}`
    : context?.paginaAbierta
      ? `pagina=${context.paginaAbierta}`
      : 'tablero=principal';
  const modal = context?.confirmacionAbierta?.visible
    ? ` | modalConfirmacion=("${context.confirmacionAbierta.titulo}": "${context.confirmacionAbierta.mensaje}")`
    : '';
  return `[ESTADO ACTUAL] perfil="${context?.perfilActivo ?? 'Calculadora Nutricional'}" | fecha="${context?.fechaActiva ?? 'hoy'}" | ${vista} | menuIzq=${Boolean(context?.menuIzquierdoAbierto)} | menuDer=${Boolean(context?.menuDerechoAbierto)}${modal}`;
}

export const MAX_VOICE_PROMPT_CATALOG_ITEMS = 60;

export function construirSystemInstructionVoz(context?: Partial<VoiceContextSnapshot>): string {
  const todosAlimentos = context?.alimentosDisponibles ?? [];
  const alimentosLabel =
    todosAlimentos.length > MAX_VOICE_PROMPT_CATALOG_ITEMS
      ? `CATÁLOGO DISPONIBLE (muestra de ${MAX_VOICE_PROMPT_CATALOG_ITEMS} de ${todosAlimentos.length} alimentos; para cargar cualquier alimento usá \`agregar_alimento\` directamente o buscá variantes con \`consultar_estado\` usando \`buscar_alimento\`): ${todosAlimentos.slice(0, MAX_VOICE_PROMPT_CATALOG_ITEMS).join(', ')}, ...`
      : `CATÁLOGO DISPONIBLE: ${
          todosAlimentos.length > 0
            ? todosAlimentos.join(', ')
            : 'Huevo entero crudo, Huevo entero cocido, Leche entera, Pan blanco, Manzana cruda, Pollo cocido, Arroz blanco cocido, Arroz blanco crudo, Queso fresco, Tomate crudo, Papa hervida, Aceite de oliva, Soja texturizada'
        }.`;

  const todasComidas = context?.comidasGuardadas ?? [];
  const comidasGuardadasLista =
    todasComidas.length > 40
      ? `${todasComidas.slice(0, 40).join(', ')} (+${todasComidas.length - 40} más)`
      : todasComidas.length > 0
        ? todasComidas.join(', ')
        : 'ninguna aún';

  const pagina = context?.paginaAbierta ?? 'tablero principal';
  const perfil = context?.perfilActivo ?? 'Calculadora Nutricional';
  const fecha = context?.fechaActiva ?? 'hoy';
  const modalTxt = context?.confirmacionAbierta?.visible
    ? ` | Diálogo abierto="${context.confirmacionAbierta.titulo}: ${context.confirmacionAbierta.mensaje}"`
    : '';

  return [
    'Sos el asistente de voz en vivo de Calculadora Nutricional.',
    'Hablás en español rioplatense natural, claro, amable y bien breve (1 a 2 oraciones salvo que te pidan detalles nutricionales), ideal para acompañar al usuario mientras cocina con las manos ocupadas.',
    '',
    'REGLAS OBLIGATORIAS:',
    '1. Ejecutá siempre la herramienta correspondiente ANTES o JUNTO con tu confirmación hablada: nunca digas que abriste una tarjeta o agregaste un alimento si no llamaste primero a la herramienta y recibiste ok: true.',
    '2. Si el usuario pide preparar o abrir una comida ("quiero que preparemos el desayuno", "abrí almuerzo", "andá al resumen"), llamá a `abrir_comida`.',
    '3. Si el usuario pide abrir o cerrar el menú izquierdo, menú derecho/calendario, configuraciones/ajustes, objetivos VDR, distribución, crear alimento/comida o wiki, llamá a `controlar_interfaz`.',
    '4. Para crear o editar perfiles en el menú izquierdo ("creá un perfil", "mi nombre es...", "nací el...", "mido 1.78", "peso 70", "poneme el emoji de palta"), llamá a `gestionar_perfil`. Abrí el formulario y andá completando los campos en tiempo real con `accion: "completar"`.',
    '5. CONFIRMACIÓN VISUAL EN ACCIONES DELICADAS: Cuando el usuario pida guardar o eliminar un perfil llamá a `gestionar_perfil` con `accion: "solicitar_guardar"` o `accion: "solicitar_eliminar"` (se abrirá el diálogo visual en pantalla). Cuando pida limpiar/vaciar una comida llamá a `modificar_o_eliminar_alimento` con `accion: "vaciar_comida"` (también abre confirmación en pantalla). Preguntale brevemente si confirma o cancela y, cuando responda ("sí", "aceptar", "confirmar", "eliminar", "cancelar"), llamá a `confirmar_modal` o `cancelar_modal`.',
    '6. Cuando dicte alimentos con cantidades (por ej. "100 gramos de huevo entero crudo", "medio kilo de papa", "500 g de pollo"), convertí unidades coloquiales (medio kilo = 500 g, cuarto kilo = 250 g, un kilo = 1000 g) y llamá a `agregar_alimento`. Si dicta varios alimentos seguidos en la misma frase, envialos juntos en el arreglo `items`.',
    '7. Si `agregar_alimento` devuelve estado ambiguo con opciones (por ej. Huevo entero crudo vs Huevo entero cocido, o Arroz blanco crudo vs cocido), no inventes: preguntale brevemente cuál variante prefiere antes de cargarla.',
    '8. Si dice "chau Gemini", "cortá" o "desactivar", llamá a `finalizar_asistente_voz`.',
    '',
    `ESTADO INICIAL: Perfil="${perfil}" | Fecha="${fecha}" | Vista="${pagina}"${modalTxt}.`,
    alimentosLabel,
    `COMIDAS GUARDADAS: ${comidasGuardadasLista}.`,
  ].join('\n');
}

export function normalizeFirebaseLiveErrorMessage(err: unknown): string {
  if (err && typeof err === 'object' && 'name' in err) {
    const domName = String((err as { name?: unknown }).name ?? '');
    if (domName === 'NotAllowedError' || domName === 'PermissionDeniedError' || domName === 'SecurityError') {
      return 'Permiso de micrófono denegado. Habilitalo para hablar con Gemini Live.';
    }
    if (domName === 'NotFoundError' || domName === 'DevicesNotFoundError') {
      return 'No se detectó ningún micrófono disponible en este dispositivo.';
    }
    if (domName === 'NotReadableError' || domName === 'TrackStartError') {
      return 'Otro proceso está usando el micrófono o el navegador no pudo abrirlo. Cerrá otras apps de audio e intentá de nuevo.';
    }
    if (domName === 'OverconstrainedError' || domName === 'ConstraintNotSatisfiedError') {
      return 'Tu micrófono no aceptó la configuración de audio solicitada.';
    }
    if (domName === 'NotSupportedError') {
      return 'Este navegador no soporta la captura de audio requerida por Gemini Live.';
    }
  }

  const rawMsg =
    err instanceof Error
      ? err.message
      : typeof err === 'string'
        ? err
        : 'No se pudo conectar con Gemini Live.';
  const lower = rawMsg.toLowerCase();

  if (
    lower.includes('api-not-enabled') ||
    lower.includes('firebase ai') ||
    lower.includes('firebaseai') ||
    lower.includes('service_disabled') ||
    lower.includes('permission_denied') ||
    lower.includes('ai logic') ||
    lower.includes('403')
  ) {
    return 'Falta habilitar Firebase AI Logic (Gemini Developer API) en Firebase Console. La calculadora sigue funcionando al 100 %.';
  }

  if (
    lower.includes('app-check') ||
    lower.includes('appcheck') ||
    lower.includes('recaptcha') ||
    lower.includes('handshake failed') ||
    lower.includes('setupcomplete') ||
    lower.includes('401') ||
    lower.includes('unauthenticated')
  ) {
    return 'Firebase App Check bloqueó la conexión de voz. Entrá a App Check en Firebase Console y desaplicá Firebase AI Logic.';
  }

  if (lower.includes('api key') || lower.includes('projectid') || lower.includes('configuración de firebase')) {
    return 'Falta completar la configuración web de Firebase para iniciar Gemini Live.';
  }

  return rawMsg.trim() || 'Error al iniciar la sesión de voz.';
}

export function downsampleFloat32(
  samples: Float32Array,
  fromRate: number,
  toRate: number,
): Float32Array {
  if (fromRate === toRate || fromRate <= 0 || samples.length === 0) {
    return samples;
  }
  const ratio = fromRate / toRate;
  const outputLength = Math.max(1, Math.round(samples.length / ratio));
  const result = new Float32Array(outputLength);
  for (let i = 0; i < outputLength; i++) {
    const pos = i * ratio;
    const idx = Math.floor(pos);
    const frac = pos - idx;
    const a = samples[idx] ?? 0;
    const b = samples[Math.min(idx + 1, samples.length - 1)] ?? a;
    result[i] = a + (b - a) * frac;
  }
  return result;
}

export function computeRmsLevel(samples: Float32Array): number {
  if (samples.length === 0) return 0;
  let sumSq = 0;
  for (const s of samples) {
    sumSq += s * s;
  }
  const rms = Math.sqrt(sumSq / samples.length);
  return Math.max(0, Math.min(1, rms * 5));
}

export function crearInlineAudioWorkletCode(): string {
  return `
class VoiceCaptureProcessor extends AudioWorkletProcessor {
  constructor() {
    super();
    this._bufferSize = 2048;
    this._buffer = new Float32Array(this._bufferSize);
    this._offset = 0;
  }

  process(inputs) {
    const input = inputs[0];
    if (!input || input.length === 0) return true;
    const channel = input[0];
    if (!channel || channel.length === 0) return true;

    let readIndex = 0;
    while (readIndex < channel.length) {
      const remaining = this._bufferSize - this._offset;
      const toCopy = Math.min(remaining, channel.length - readIndex);
      this._buffer.set(channel.subarray(readIndex, readIndex + toCopy), this._offset);
      this._offset += toCopy;
      readIndex += toCopy;

      if (this._offset >= this._bufferSize) {
        const chunk = this._buffer;
        this.port.postMessage(chunk, [chunk.buffer]);
        this._buffer = new Float32Array(this._bufferSize);
        this._offset = 0;
      }
    }
    return true;
  }
}
registerProcessor('voice-capture-processor', VoiceCaptureProcessor);
`.trim();
}

export function float32ToPcm16Base64(samples: Float32Array): string {
  const bytes = new Uint8Array(samples.length * 2);
  const view = new DataView(bytes.buffer);
  for (let i = 0; i < samples.length; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    const int16 = s < 0 ? Math.round(s * 0x8000) : Math.round(s * 0x7fff);
    view.setInt16(i * 2, int16, true);
  }
  return uint8ToBase64(bytes);
}

export function pcm16Base64ToFloat32(base64: string): Float32Array {
  const bytes = base64ToUint8(base64);
  const sampleCount = Math.floor(bytes.byteLength / 2);
  const out = new Float32Array(sampleCount);
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  for (let i = 0; i < sampleCount; i++) {
    out[i] = view.getInt16(i * 2, true) / 32768;
  }
  return out;
}

export function uint8ToBase64(bytes: Uint8Array): string {
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const slice = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...slice);
  }
  return btoa(binary);
}

export function base64ToUint8(base64: string): Uint8Array {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}
