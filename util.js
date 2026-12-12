// Funções puras do TabMinder, compartilhadas entre a página, o worker e os testes.
export const WEEK = 7 * 86400000;

export function renew(record, now = Date.now()) {
  return {...record, due: now + WEEK, notified: false};
}

// Busca sem acento nem caixa: "revisao" encontra "Revisão".
export function normalizeText(text) {
  return String(text ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('pt-BR');
}

export function matchesQuery(record, query) {
  const q = normalizeText(query).trim();
  if (!q) return true;
  return normalizeText(record.title + ' ' + record.url).includes(q);
}

// Backup: {app: 'tabminder', version: 1, exportedAt, links: [{url, title, saved, due, notified}]}
export function makeBackup(records, now = Date.now()) {
  return {app: 'tabminder', version: 1, exportedAt: new Date(now).toISOString(), links: records};
}

export function validateBackup(data) {
  if (!data || typeof data !== 'object' || data.app !== 'tabminder' || !Array.isArray(data.links)) {
    throw new Error('Arquivo não é um backup do TabMinder.');
  }
  const records = [];
  for (const item of data.links) {
    if (!item || typeof item.url !== 'string' || !/^https?:\/\//.test(item.url)) continue;
    const saved = Number(item.saved), due = Number(item.due);
    records.push({
      url: item.url,
      title: typeof item.title === 'string' && item.title ? item.title : item.url,
      saved: Number.isFinite(saved) ? saved : Date.now(),
      due: Number.isFinite(due) ? due : Date.now() + WEEK,
      notified: item.notified === true
    });
  }
  if (!records.length) throw new Error('Backup sem nenhum link válido.');
  return records;
}

// Ao importar um endereço que já existe, mantém o arquivamento mais antigo
// e o prazo de revisão mais distante; o aviso só continua marcado se o
// prazo vencedor já tiver vencido nos dois registros.
export function mergeRecord(old, incoming) {
  if (!old) return incoming;
  const due = Math.max(old.due, incoming.due);
  return {
    url: old.url,
    title: incoming.title || old.title,
    saved: Math.min(old.saved, incoming.saved),
    due,
    notified: due <= Date.now() ? Boolean(old.notified && incoming.notified) : false
  };
}
