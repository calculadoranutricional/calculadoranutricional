import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { buildAndVerifyNutriwiki } from '../scripts/build-and-verify-nutriwiki.mjs';
import { NUTRIENTES_PLANOS } from '../src/app/data/nutrients.data';
import {
  isOfficialNutritionUrl,
  matchesNutriwikiLevelFilter,
  obtenerVecinosSecuenciales,
  ordenarNodosCurriculo,
  resolverFichaNutriente,
} from '../src/app/utils/nutriwiki.utils';

test('isOfficialNutritionUrl enforces https and exact official allowlisted hostnames', () => {
  assert.equal(isOfficialNutritionUrl('https://www.who.int/publications/item/9789240075634'), true);
  assert.equal(isOfficialNutritionUrl('https://ods.od.nih.gov/factsheets/VitaminD-HealthProfessional/'), true);
  assert.equal(isOfficialNutritionUrl('https://nap.nationalacademies.org/catalog/26818'), true);
  assert.equal(isOfficialNutritionUrl('https://kdigo.org/guidelines/ckd-evaluation-and-management/'), true);

  assert.equal(isOfficialNutritionUrl('http://www.who.int/publications'), false);
  assert.equal(isOfficialNutritionUrl('javascript:alert(1)'), false);
  assert.equal(isOfficialNutritionUrl('https://user:pass@www.who.int/test'), false);
  assert.equal(isOfficialNutritionUrl('https://www.who.int.evil.com/phishing'), false);
  assert.equal(isOfficialNutritionUrl('https://evil-who.int/'), false);
  assert.equal(isOfficialNutritionUrl(''), false);
});

test('matchesNutriwikiLevelFilter and sequential curriculum helpers work deterministically', () => {
  assert.equal(matchesNutriwikiLevelFilter(['Estudiante', 'Básico'], 'estudiante-basico'), true);
  assert.equal(matchesNutriwikiLevelFilter(['Clínico'], 'estudiante-basico'), false);
  assert.equal(matchesNutriwikiLevelFilter(['Profesional', 'Clínico'], 'clinico'), true);
  assert.equal(matchesNutriwikiLevelFilter(undefined, 'intermedio'), false);
  assert.equal(matchesNutriwikiLevelFilter(undefined, 'all'), true);

  const sample = [
    { id: 'c', title: 'C', order: 3 },
    { id: 'a', title: 'A', order: 1 },
    { id: 'b', title: 'B', order: 2 },
  ];
  assert.deepEqual(
    ordenarNodosCurriculo(sample).map((n) => n.id),
    ['a', 'b', 'c'],
  );

  const mid = obtenerVecinosSecuenciales(sample, 'b');
  assert.equal(mid.prev?.id, 'a');
  assert.equal(mid.next?.id, 'c');
  assert.equal(mid.position, 2);
  assert.equal(mid.total, 3);

  const missing = obtenerVecinosSecuenciales(sample, 'unknown');
  assert.equal(missing.prev, null);
  assert.equal(missing.next, null);
  assert.equal(missing.position, 0);
});

test('NutriWiki compiler check passes with >=36 pages, 7 domains, clinical pathologies, and all 51 nutrient anchors', async () => {
  const graph = await buildAndVerifyNutriwiki({ checkOnly: true });

  assert.ok(graph.stats.pages >= 36, `Expected >= 36 pages, got ${graph.stats.pages}`);
  assert.equal(graph.domains.length, 7);
  assert.ok((graph.stats.sources ?? 0) >= 20);

  const byId = new Map(graph.nodes.map((n) => [n.id, n]));
  const requiredNodes = [
    'fundamentos/guia-curricular-maestra',
    'fundamentos/colesterol-dietetico',
    'patologias/guia-ajuste-manual-en-calculadora',
    'patologias/prediabetes',
    'patologias/diabetes-tipo-1',
    'patologias/diabetes-tipo-2',
    'patologias/hipotiroidismo',
    'patologias/hipertiroidismo',
    'patologias/vih-sida',
    'patologias/hipertension-y-dislipidemias',
    'patologias/enfermedad-renal-cronica',
    'patologias/interacciones-farmaco-nutriente',
  ];
  for (const id of requiredNodes) {
    assert.ok(byId.has(id), `Missing required node: ${id}`);
  }

  // Every official source referenced by nodes must satisfy isOfficialNutritionUrl
  const sourcesJson = JSON.parse(
    await readFile(path.join(process.cwd(), 'documentation', 'nutriwiki', 'sources-registry.json'), 'utf8'),
  ) as { allowedDomains: string[]; sources: { url: string }[] };
  for (const src of sourcesJson.sources) {
    assert.equal(
      isOfficialNutritionUrl(src.url, sourcesJson.allowedDomains),
      true,
      `Invalid source URL in registry: ${src.url}`,
    );
  }

  // All 51 nutrients (50 editable + Sólidos totales) resolve to valid nodes and heading anchors
  assert.equal(NUTRIENTES_PLANOS.length, 51);
  for (const nut of NUTRIENTES_PLANOS) {
    const target = resolverFichaNutriente(nut.nombre);
    assert.ok(target, `No NutriWiki mapping for nutrient "${nut.nombre}"`);
    const targetNode = byId.get(target.nodeId);
    assert.ok(targetNode, `Mapped node "${target.nodeId}" does not exist for "${nut.nombre}"`);
    if (target.anchor) {
      const headingIds = new Set(targetNode.headings.map((h) => h.id));
      assert.ok(
        headingIds.has(target.anchor),
        `Anchor "#${target.anchor}" missing in "${target.nodeId}" for "${nut.nombre}"`,
      );
    }
  }
});
