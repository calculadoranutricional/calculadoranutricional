import assert from 'node:assert/strict';
import test from 'node:test';
import {
  ALL_SOCIAL_LINKS,
  GEMINI_LIVE_DISABLED_TOAST,
  GEMINI_LIVE_ENABLED,
  getPendingSocialToastMessage,
  getSafeSocialUrl,
  SOCIAL_LINKS_LEFT,
  SOCIAL_LINKS_RIGHT,
} from '../src/app/data/social-links.data';

test('social links follow the exact requested left-to-right order around Gemini', () => {
  assert.deepEqual(
    SOCIAL_LINKS_LEFT.map((l) => l.id),
    ['youtube', 'tiktok'],
  );
  assert.deepEqual(
    SOCIAL_LINKS_RIGHT.map((l) => l.id),
    ['facebook', 'instagram'],
  );
  assert.equal(ALL_SOCIAL_LINKS.length, 4);
  for (const item of ALL_SOCIAL_LINKS) {
    assert.equal(item.url, null);
    assert.ok(item.nombre.length > 0);
    assert.ok(item.ariaLabel.length > 0);
  }
});

test('getSafeSocialUrl allows only valid https URLs', () => {
  assert.equal(getSafeSocialUrl(null), null);
  assert.equal(getSafeSocialUrl(undefined), null);
  assert.equal(getSafeSocialUrl(''), null);
  assert.equal(getSafeSocialUrl('   '), null);
  assert.equal(getSafeSocialUrl('http://youtube.com/@demo'), null);
  assert.equal(getSafeSocialUrl('javascript:alert(1)'), null);
  assert.equal(getSafeSocialUrl('data:text/html,<h1>hi</h1>'), null);
  assert.equal(getSafeSocialUrl('not a url'), null);
  assert.equal(
    getSafeSocialUrl(' https://www.youtube.com/@calculadoranutricional '),
    'https://www.youtube.com/@calculadoranutricional',
  );
  assert.equal(
    getSafeSocialUrl('https://www.instagram.com/calculadoranutricional/'),
    'https://www.instagram.com/calculadoranutricional/',
  );
});

test('getPendingSocialToastMessage formats Spanish notice clearly', () => {
  assert.equal(
    getPendingSocialToastMessage(SOCIAL_LINKS_LEFT[0]),
    'Próximamente: enlace de YouTube',
  );
  assert.equal(
    getPendingSocialToastMessage(SOCIAL_LINKS_RIGHT[1]),
    'Próximamente: enlace de Instagram',
  );
});

test('GEMINI_LIVE_ENABLED is temporarily disabled with clear Spanish notice', () => {
  assert.equal(GEMINI_LIVE_ENABLED, false);
  assert.equal(GEMINI_LIVE_DISABLED_TOAST, 'Gemini Live está momentáneamente desactivado');
});

