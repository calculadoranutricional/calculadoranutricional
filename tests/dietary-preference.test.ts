import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, it } from 'node:test';
import {
  esAlimentoCompatibleConDieta,
  esCategoriaCompatibleConDieta,
  esComidaCompatibleConDieta,
  esSubcategoriaCompatibleConDieta,
  filtrarAlimentosPorDieta,
  labelPreferenciaDietetica,
  sanitizarPreferenciaDietetica,
} from '../src/app/utils/dietary-preference.utils';

interface RawFood {
  id?: string;
  nombre: string;
  categoria?: string;
  subcategoria?: string;
}

const rawFoods = JSON.parse(
  readFileSync(resolve(process.cwd(), 'public/assets/data/foods.json'), 'utf8'),
) as RawFood[];

describe('dietary-preference.utils', () => {
  it('sanitiza valores válidos, legacy e inválidos a la allowlist exacta', () => {
    assert.equal(sanitizarPreferenciaDietetica('ninguno'), 'ninguno');
    assert.equal(sanitizarPreferenciaDietetica('vegetariano'), 'vegetariano');
    assert.equal(sanitizarPreferenciaDietetica('vegano'), 'vegano');
    assert.equal(sanitizarPreferenciaDietetica(undefined), 'ninguno');
    assert.equal(sanitizarPreferenciaDietetica(null), 'ninguno');
    assert.equal(sanitizarPreferenciaDietetica('VEGANO'), 'ninguno');
    assert.equal(sanitizarPreferenciaDietetica('__proto__'), 'ninguno');
    assert.equal(sanitizarPreferenciaDietetica('paleo'), 'ninguno');
  });

  it('devuelve etiquetas legibles en español', () => {
    assert.equal(labelPreferenciaDietetica('ninguno'), 'Ninguno');
    assert.equal(labelPreferenciaDietetica('vegetariano'), 'Vegetariano');
    assert.equal(labelPreferenciaDietetica('vegano'), 'Vegano');
  });

  it('clasifica correctamente los 53 alimentos del catálogo oficial', () => {
    assert.equal(rawFoods.length, 53);

    const todos = filtrarAlimentosPorDieta(rawFoods, 'ninguno');
    const vegetarianos = filtrarAlimentosPorDieta(rawFoods, 'vegetariano');
    const veganos = filtrarAlimentosPorDieta(rawFoods, 'vegano');

    assert.equal(todos.length, 53);
    assert.equal(vegetarianos.length, 50);
    assert.equal(veganos.length, 43);

    const vegIds = new Set(vegetarianos.map((f) => f.id));
    const veganIds = new Set(veganos.map((f) => f.id));

    // Carnes, pescados y aceites de pescado excluidos de vegetariano y vegano
    assert.equal(vegIds.has('pollo_cocido'), false);
    assert.equal(vegIds.has('caballa_fresca'), false);
    assert.equal(vegIds.has('aceite_de_higado_de_bacalao_oilnat'), false);
    assert.equal(veganIds.has('pollo_cocido'), false);
    assert.equal(veganIds.has('caballa_fresca'), false);
    assert.equal(veganIds.has('aceite_de_higado_de_bacalao_oilnat'), false);

    // Huevos, lácteos y fórmula láctea infantil: vegetarianos sí, veganos no
    for (const id of [
      'huevo_entero_crudo',
      'huevo_entero_cocido',
      'leche_entera',
      'queso_fresco',
      'leche_en_polvo_la_lechera',
      'leche_en_polvo_franz',
      'formula_lactea_infantil_polvo_etapa_1',
    ]) {
      assert.equal(vegIds.has(id), true, `${id} debe ser vegetariano`);
      assert.equal(veganIds.has(id), false, `${id} no debe ser vegano`);
    }

    // Fórmulas vegetales / alimentos vegetales incluidos en ambos
    for (const id of [
      'cereal_infantil_arroz_fortificado_seco',
      'pure_infantil_manzana_sin_azucar',
      'soja_texturizada',
      'poroto_lupin_cocido',
      'avena_arrollada',
      'alga_wakame_cruda',
      'manzana_cruda',
    ]) {
      assert.equal(vegIds.has(id), true, `${id} debe ser vegetariano`);
      assert.equal(veganIds.has(id), true, `${id} debe ser vegano`);
    }
  });

  it('filtra categorías y subcategorías incompatibles', () => {
    assert.equal(esCategoriaCompatibleConDieta('Carnes', 'ninguno'), true);
    assert.equal(esCategoriaCompatibleConDieta('Carnes', 'vegetariano'), false);
    assert.equal(esCategoriaCompatibleConDieta('Pescados y mariscos', 'vegetariano'), false);
    assert.equal(esCategoriaCompatibleConDieta('Huevos', 'vegetariano'), true);
    assert.equal(esCategoriaCompatibleConDieta('Huevos', 'vegano'), false);
    assert.equal(esCategoriaCompatibleConDieta('Lácteos', 'vegano'), false);
    assert.equal(esCategoriaCompatibleConDieta('Legumbres', 'vegano'), true);

    assert.equal(
      esSubcategoriaCompatibleConDieta(
        'Alimentos infantiles y fórmulas',
        'Fórmulas lácteas infantiles',
        'vegetariano',
      ),
      true,
    );
    assert.equal(
      esSubcategoriaCompatibleConDieta(
        'Alimentos infantiles y fórmulas',
        'Fórmulas lácteas infantiles',
        'vegano',
      ),
      false,
    );
    assert.equal(
      esSubcategoriaCompatibleConDieta(
        'Alimentos infantiles y fórmulas',
        'Papillas y purés infantiles',
        'vegano',
      ),
      true,
    );
  });

  it('respeta ítems manuales y alimentos personalizados con o sin categoría animal', () => {
    assert.equal(
      esAlimentoCompatibleConDieta({ esManual: true, categoria: 'Carnes' }, 'vegano'),
      true,
    );
    assert.equal(
      esAlimentoCompatibleConDieta({ id: 'custom_1', categoria: 'Carnes' }, 'vegetariano'),
      false,
    );
    assert.equal(
      esAlimentoCompatibleConDieta({ id: 'custom_2', categoria: 'Lácteos' }, 'vegano'),
      false,
    );
    assert.equal(
      esAlimentoCompatibleConDieta({ id: 'custom_2', categoria: 'Lácteos' }, 'vegetariano'),
      true,
    );
    assert.equal(
      esAlimentoCompatibleConDieta({ id: 'custom_3', categoria: 'Legumbres' }, 'vegano'),
      true,
    );
    assert.equal(
      esAlimentoCompatibleConDieta({ id: 'custom_4' }, 'vegano'),
      true,
    );
  });

  it('evalúa comidas guardadas según todos sus ingredientes', () => {
    const comidaPollo = [
      { alimento: { id: 'arroz_blanco_cocido', categoria: 'Cereales' } },
      { alimento: { id: 'pollo_cocido', categoria: 'Carnes' } },
    ];
    const comidaHuevo = [
      { alimento: { id: 'pan_blanco', categoria: 'Cereales' } },
      { alimento: { id: 'huevo_entero_cocido', categoria: 'Huevos' } },
    ];
    const comidaVegana = [
      { alimento: { id: 'avena_arrollada', categoria: 'Cereales' } },
      { alimento: { id: 'manzana_cruda', categoria: 'Frutas' } },
    ];

    assert.equal(esComidaCompatibleConDieta(comidaPollo, 'ninguno'), true);
    assert.equal(esComidaCompatibleConDieta(comidaPollo, 'vegetariano'), false);
    assert.equal(esComidaCompatibleConDieta(comidaPollo, 'vegano'), false);

    assert.equal(esComidaCompatibleConDieta(comidaHuevo, 'vegetariano'), true);
    assert.equal(esComidaCompatibleConDieta(comidaHuevo, 'vegano'), false);

    assert.equal(esComidaCompatibleConDieta(comidaVegana, 'vegano'), true);
  });
});
