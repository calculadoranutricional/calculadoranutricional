import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseFoodsJson } from '../src/app/data/foods.data';
import { ComidaPersonalizada } from '../src/app/models/nutrition.model';
import {
  computeRmsLevel,
  construirDeclaracionesHerramientasFirebase,
  construirResumenContextoVivo,
  construirSystemInstructionVoz,
  crearInlineAudioWorkletCode,
  downsampleFloat32,
  float32ToPcm16Base64,
  MAX_VOICE_PROMPT_CATALOG_ITEMS,
  normalizeFirebaseLiveErrorMessage,
  pcm16Base64ToFloat32,
  resolverAlimentoPorVoz,
  resolverComidaPorVoz,
  resolverEmojiPorVoz,
  resolverFechaNacimientoVoz,
  resolverPanelObjetivoPorVoz,
  VOICE_LIVE_MODEL,
  VOICE_LIVE_TOOL_SPECS,
} from '../src/app/utils/voice-assistant.utils';

const foodsRaw: unknown = JSON.parse(
  readFileSync(join(process.cwd(), 'public/assets/data/foods.json'), 'utf8'),
);
const CATALOGO = parseFoodsJson(foodsRaw);

test('resolverComidaPorVoz maps meal aliases and total cleanly', () => {
  assert.equal(resolverComidaPorVoz('Abrí la tarjeta de desayuno'), 'Desayuno');
  assert.equal(resolverComidaPorVoz('quiero que preparemos el Almuerzo'), 'Almuerzo');
  assert.equal(resolverComidaPorVoz('merienda'), 'Merienda');
  assert.equal(resolverComidaPorVoz('para cenar'), 'Cena');
  assert.equal(resolverComidaPorVoz('resumen total'), 'total');
  assert.equal(resolverComidaPorVoz('algo sin sentido'), null);
});

test('resolverPanelObjetivoPorVoz maps UI targets from natural Spanish phrases', () => {
  assert.equal(resolverPanelObjetivoPorVoz('Abrí el menú izquierdo'), 'menu_izquierdo');
  assert.equal(resolverPanelObjetivoPorVoz('Abrí el calendario'), 'menu_derecho');
  assert.equal(resolverPanelObjetivoPorVoz('Andá a configuraciones'), 'configuraciones');
  assert.equal(resolverPanelObjetivoPorVoz('Abrir ajustes'), 'configuraciones');
  assert.equal(resolverPanelObjetivoPorVoz('Personalizar VDR'), 'objetivos_vdr');
  assert.equal(resolverPanelObjetivoPorVoz('Distribución VDR'), 'distribucion_vdr');
  assert.equal(resolverPanelObjetivoPorVoz('Abrí crear perfil'), 'crear_perfil');
  assert.equal(resolverPanelObjetivoPorVoz('Editar perfil'), 'editar_perfil');
  assert.equal(resolverPanelObjetivoPorVoz('Cambiar perfil'), 'perfiles');
  assert.equal(resolverPanelObjetivoPorVoz('Wiki nutricional'), 'wiki_nutricion');
  assert.equal(resolverPanelObjetivoPorVoz('Wiki de código'), 'wiki_codigo');
});

test('resolverAlimentoPorVoz resolves explicit and single-match catalog queries', () => {
  const resHuevoCrudo = resolverAlimentoPorVoz('huevo entero crudo', CATALOGO);
  assert.equal(resHuevoCrudo.ok, true);
  if (resHuevoCrudo.ok) {
    assert.equal(resHuevoCrudo.match.nombre, 'Huevo entero crudo');
  }

  const resPapa = resolverAlimentoPorVoz('papa', CATALOGO);
  assert.equal(resPapa.ok, true);
  if (resPapa.ok) {
    assert.equal(resPapa.match.nombre, 'Papa hervida');
  }

  const resPollo = resolverAlimentoPorVoz('pollo', CATALOGO);
  assert.equal(resPollo.ok, true);
  if (resPollo.ok) {
    assert.equal(resPollo.match.nombre, 'Pollo cocido');
  }

  const resManzanas = resolverAlimentoPorVoz('gramos de manzanas', CATALOGO);
  assert.equal(resManzanas.ok, true);
  if (resManzanas.ok) {
    assert.equal(resManzanas.match.nombre, 'Manzana cruda');
  }
});

test('resolverAlimentoPorVoz detects genuine ambiguity and prioritizes exact saved meals', () => {
  const resHuevoAmbiguo = resolverAlimentoPorVoz('huevo', CATALOGO);
  assert.equal(resHuevoAmbiguo.ok, false);
  if (!resHuevoAmbiguo.ok) {
    assert.equal(resHuevoAmbiguo.tipo, 'ambiguo');
    assert.deepEqual(
      resHuevoAmbiguo.candidatos.map((c) => c.nombre),
      ['Huevo entero crudo', 'Huevo entero cocido'],
    );
  }

  const savedMeal: ComidaPersonalizada = {
    id: 'meal_desayuno_proteico',
    nombre: 'Desayuno proteico',
    etiqueta: 'Desayuno',
    items: [],
  };
  const resMeal = resolverAlimentoPorVoz('Desayuno proteico', CATALOGO, [savedMeal]);
  assert.equal(resMeal.ok, true);
  if (resMeal.ok) {
    assert.equal(resMeal.match.tipo, 'comida_guardada');
    assert.equal(resMeal.match.nombre, 'Desayuno proteico');
  }
});

test('PCM16 encode/decode round-trip preserves polarity and downsampling helpers work', () => {
  const original = new Float32Array([0, 0.5, -0.5, 1, -1, 0.25]);
  const b64 = float32ToPcm16Base64(original);
  const decoded = pcm16Base64ToFloat32(b64);
  assert.equal(decoded.length, original.length);
  assert.ok(Math.abs(decoded[0] - 0) < 1e-4);
  assert.ok(Math.abs(decoded[1] - 0.5) < 1e-3);
  assert.ok(Math.abs(decoded[2] + 0.5) < 1e-3);
  assert.ok(decoded[3] > 0.99);
  assert.ok(decoded[4] === -1);

  assert.equal(downsampleFloat32(original, 16000, 16000), original);
  const samples48k = new Float32Array(480);
  samples48k.fill(0.5);
  const down16k = downsampleFloat32(samples48k, 48000, 16000);
  assert.equal(down16k.length, 160);
  assert.ok(Math.abs(down16k[10] - 0.5) < 1e-6);

  assert.equal(computeRmsLevel(new Float32Array([0, 0, 0])), 0);
  assert.equal(computeRmsLevel(new Float32Array([1, 1])), 1);
});

test('resolverFechaNacimientoVoz parses ISO, DMY, and spoken Spanish birthdates safely', () => {
  assert.equal(resolverFechaNacimientoVoz('1997-01-14'), '14/01/1997');
  assert.equal(resolverFechaNacimientoVoz('14/01/1997'), '14/01/1997');
  assert.equal(resolverFechaNacimientoVoz('14 de enero de 1997'), '14/01/1997');
  assert.equal(resolverFechaNacimientoVoz('3 de septiembre del 2001'), '03/09/2001');
  assert.equal(resolverFechaNacimientoVoz('31/02/2000'), null);
  assert.equal(resolverFechaNacimientoVoz('no es una fecha'), null);
});

test('resolverEmojiPorVoz resolves direct Unicode emojis, Rioplatense synonyms, and descriptions', () => {
  assert.equal(resolverEmojiPorVoz('🥑')?.emoji, '🥑');
  assert.equal(resolverEmojiPorVoz('poneme el emoji de palta')?.emoji, '🥑');
  assert.equal(resolverEmojiPorVoz('un león')?.emoji, '🦁');
  assert.ok(['🙂', '😄'].includes(resolverEmojiPorVoz('cara feliz')?.emoji ?? ''));

  const customCatalog = [
    { emoji: '🍓', label: 'fresa fruta roja' },
    { emoji: '🐯', label: 'cara de tigre felino' },
  ];
  assert.equal(resolverEmojiPorVoz('frutilla', customCatalog)?.emoji, '🍓');
  assert.equal(resolverEmojiPorVoz('tigre', customCatalog)?.emoji, '🐯');
});

test('Firebase AI Logic tool schemas, confirmation actions, worklet code, and errors are well-formed', () => {
  assert.equal(VOICE_LIVE_MODEL, 'gemini-2.5-flash-native-audio-preview-12-2025');

  const names = VOICE_LIVE_TOOL_SPECS.map((t) => t.name);
  assert.ok(names.includes('abrir_comida'));
  assert.ok(names.includes('controlar_interfaz'));
  assert.ok(names.includes('agregar_alimento'));
  assert.ok(names.includes('modificar_o_eliminar_alimento'));
  assert.ok(names.includes('consultar_estado'));
  assert.ok(names.includes('cambiar_fecha_o_perfil'));
  assert.ok(names.includes('gestionar_perfil'));
  assert.ok(names.includes('finalizar_asistente_voz'));

  const fbDecls = construirDeclaracionesHerramientasFirebase();
  assert.equal(fbDecls.length, VOICE_LIVE_TOOL_SPECS.length);
  const perfilDecl = fbDecls.find((d) => d.name === 'gestionar_perfil');
  assert.equal(perfilDecl?.parameters.type, 'object');
  assert.equal(perfilDecl?.parameters.properties?.['accion']?.type, 'string');
  assert.equal(perfilDecl?.parameters.properties?.['accion']?.format, 'enum');
  assert.ok(perfilDecl?.parameters.properties?.['accion']?.enum?.includes('solicitar_guardar'));
  assert.ok(perfilDecl?.parameters.properties?.['accion']?.enum?.includes('solicitar_eliminar'));
  assert.ok(perfilDecl?.parameters.properties?.['accion']?.enum?.includes('confirmar_modal'));
  assert.ok(perfilDecl?.parameters.properties?.['accion']?.enum?.includes('cancelar_modal'));

  const resumen = construirResumenContextoVivo({
    perfilActivo: 'Valentín',
    fechaActiva: '2026-12-08',
    paginaAbierta: 'Desayuno',
    confirmacionAbierta: {
      visible: true,
      titulo: 'Guardar perfil',
      tipo: 'guardar',
      mensaje: '¿Querés guardar este perfil?',
    },
  });
  assert.match(resumen, /Valentín/);
  assert.match(resumen, /pagina=Desayuno/);
  assert.match(resumen, /modalConfirmacion=\("Guardar perfil"/);

  const workletCode = crearInlineAudioWorkletCode();
  assert.match(workletCode, /class VoiceCaptureProcessor extends AudioWorkletProcessor/);
  assert.match(workletCode, /registerProcessor\('voice-capture-processor'/);

  assert.match(
    normalizeFirebaseLiveErrorMessage(new Error('PERMISSION_DENIED: Firebase AI API disabled (403)')),
    /Firebase AI Logic/,
  );
  assert.match(
    normalizeFirebaseLiveErrorMessage(new Error('AppCheck token rejected (401)')),
    /App Check/,
  );
  assert.match(
    normalizeFirebaseLiveErrorMessage(
      new Error(
        'AI: Server connection handshake failed. The server did not respond with a setupComplete message. (AI/response-error)',
      ),
    ),
    /Firebase App Check/,
  );
  assert.match(
    normalizeFirebaseLiveErrorMessage({ name: 'SecurityError' }),
    /Permiso de micrófono denegado/,
  );
  assert.match(
    normalizeFirebaseLiveErrorMessage({ name: 'NotReadableError' }),
    /Otro proceso está usando el micrófono/,
  );
  assert.match(
    normalizeFirebaseLiveErrorMessage({ name: 'OverconstrainedError' }),
    /configuración de audio/,
  );
  assert.match(
    normalizeFirebaseLiveErrorMessage({ name: 'NotSupportedError' }),
    /no soporta la captura de audio/,
  );

  const prompt = construirSystemInstructionVoz({
    perfilActivo: 'Valentín',
    fechaActiva: '2026-12-07',
    paginaAbierta: 'Desayuno',
    alimentosDisponibles: ['Huevo entero crudo', 'Papa hervida', 'Pollo cocido'],
  });
  assert.match(prompt, /Valentín/);
  assert.match(prompt, /Huevo entero crudo/);
  assert.match(prompt, /solicitar_guardar/);

  const catalogoGrande = Array.from({ length: 2500 }, (_, i) => `Alimento_${i + 1}`);
  const promptGrande = construirSystemInstructionVoz({
    alimentosDisponibles: catalogoGrande,
  });
  assert.match(promptGrande, new RegExp(`muestra de ${MAX_VOICE_PROMPT_CATALOG_ITEMS} de 2500 alimentos`));
  assert.ok(promptGrande.includes(`Alimento_${MAX_VOICE_PROMPT_CATALOG_ITEMS}`));
  assert.ok(!promptGrande.includes('Alimento_2500'));
});
