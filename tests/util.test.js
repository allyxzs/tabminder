import {test} from 'node:test';
import assert from 'node:assert/strict';
import {WEEK, makeBackup, matchesQuery, mergeRecord, normalizeText, renew, validateBackup} from '../util.js';

const rec = (over = {}) => ({url: 'https://example.org/a', title: 'Revisão de textos', saved: 1000, due: 2000, notified: false, ...over});

test('renew reinicia os sete dias e limpa o aviso', () => {
  const r = renew(rec({notified: true}), 5000);
  assert.equal(r.due, 5000 + WEEK);
  assert.equal(r.notified, false);
  assert.equal(r.saved, 1000);
});

test('busca ignora acento e caixa', () => {
  assert.equal(normalizeText('Revisão ÇÃ'), 'revisao ca');
  assert.ok(matchesQuery(rec(), 'revisao'));
  assert.ok(matchesQuery(rec(), 'REVISÃO'));
  assert.ok(matchesQuery(rec(), 'example.org/a'));
  assert.ok(matchesQuery(rec(), ''));
  assert.ok(!matchesQuery(rec(), 'bolo'));
});

test('backup válido passa e saneia registros', () => {
  const out = validateBackup(makeBackup([rec(), rec({url: 'https://example.org/b', title: ''})]));
  assert.equal(out.length, 2);
  assert.equal(out[1].title, 'https://example.org/b');
});

test('backup de outro app ou sem links é recusado', () => {
  assert.throws(() => validateBackup({app: 'outro', links: [rec()]}), /não é um backup/);
  assert.throws(() => validateBackup(null), /não é um backup/);
  assert.throws(() => validateBackup({app: 'tabminder', links: [{url: 'ftp://x'}]}), /nenhum link válido/);
});

test('merge mantém arquivamento antigo e prazo distante', () => {
  const old = rec({saved: 100, due: 9000, notified: true});
  const inc = rec({saved: 500, due: 3000, title: 'Novo título'});
  const m = mergeRecord(old, inc);
  assert.equal(m.saved, 100);
  assert.equal(m.due, 9000);
  assert.equal(m.title, 'Novo título');
  assert.equal(m.notified, false); // vencido, mas o importado ainda não tinha sido avisado
  const both = mergeRecord(rec({due: 9000, notified: true}), rec({due: 8000, notified: true}));
  assert.equal(both.notified, true); // os dois já avisados: não avisa de novo
});

test('merge sem registro anterior devolve o importado', () => {
  assert.deepEqual(mergeRecord(undefined, rec()), rec());
});
