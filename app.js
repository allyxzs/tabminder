import {all, edit, renew} from './db.js';

const byId = id => document.getElementById(id);
const list = byId('list'), tools = byId('tools'), status = byId('status');
const sections = {
  abertas: ['Abas desta janela', 'Selecione as abas que deseja guardar e fechar. As fixadas e as que reproduzem áudio ficam de fora.'],
  arquivo: ['Cemitério', 'Busque pelo título ou endereço. Ressuscitar abre o link e o retira do arquivo.'],
  triagem: ['Plantão da meia-noite', 'Uma carta por vez. Dê mais sete dias ao link, volte à leitura ou encerre a história.']
};
let section, queue = [], total = 0, finished = 0, generation = 0, busy = false;
let query = '';

function el(tag, text, cls) {
  const n = document.createElement(tag);
  if (text !== undefined) n.textContent = text;
  if (cls) n.className = cls;
  return n;
}
function button(label, action, cls) {
  const b = el('button', label, cls);
  b.onclick = () => run(action);
  return b;
}
async function run(action) {
  if (busy) return;
  busy = true;
  try { await action(); }
  catch (err) { status.textContent = 'Não foi possível concluir: ' + err.message; }
  finally { busy = false; }
}
function eligible(t) {
  return !t.pinned && !t.audible && !t.incognito && !t.pendingUrl && /^https?:\/\//.test(t.url || '');
}
async function archiveTabs(selected) {
  let saved = 0, closed = 0;
  for (const snapshot of selected) {
    try {
      const t = await chrome.tabs.get(snapshot.id);
      if (!eligible(t) || t.url !== snapshot.url || t.windowId !== snapshot.windowId) continue;
      await edit(t.url, old => renew({url:t.url, title:t.title || t.url, saved:old?.saved || Date.now()}));
      saved++;
      const latest = await chrome.tabs.get(t.id);
      if (eligible(latest) && latest.url === t.url && latest.windowId === t.windowId) {
        await chrome.tabs.remove(t.id);
        closed++;
      }
    } catch { /* Continue com as demais; relate o resultado do lote. */ }
  }
  await render();
  status.textContent = 'Selecionadas: ' + selected.length + ' · Salvas: ' + saved + ' · Fechadas: ' + closed + '.';
}
function openTabs(tabs) {
  const choices = new Map();
  const inputs = [];
  const save = button('Guardar e fechar (0)', () => archiveTabs([...choices.values()]), 'primary');
  function update() {
    save.textContent = 'Guardar e fechar (' + choices.size + ')';
    save.disabled = !choices.size;
  }
  for (const t of tabs.filter(eligible)) {
    const row = el('label', undefined, 'row');
    const cb = el('input'); cb.type = 'checkbox';
    cb.onchange = () => { if (cb.checked) choices.set(t.id,t); else choices.delete(t.id); update(); };
    inputs.push(cb);
    const info = el('span', undefined, 'entry');
    info.append(el('strong', t.title || t.url), el('small', t.url));
    row.append(cb, info); list.append(row);
  }
  if (!inputs.length) { list.append(el('p','Nenhuma aba disponível nesta janela.')); return; }
  const toggle = button('Inverter seleção', () => { for (const cb of inputs) { cb.checked = !cb.checked; cb.onchange(); } });
  tools.append(save, toggle); update();
}
async function decide(x, mode) {
  if (mode === 'delete' && !confirm('Apagar este link do cemitério?\n' + x.title)) return false;
  if (mode === 'open') await chrome.tabs.create({url:x.url});
  await edit(x.url, old => mode === 'later' ? (old && renew(old)) : null);
  return true;
}
function archive(rows) {
  const search = el('input'); search.type = 'search'; search.placeholder = 'Buscar título ou endereço';
  search.setAttribute('aria-label', search.placeholder); search.value = query; tools.append(search);
  function draw() {
    list.replaceChildren();
    const matches = rows.filter(x => (x.title + ' ' + x.url).toLocaleLowerCase().includes(query.toLocaleLowerCase()));
    for (const x of matches) {
      const row = el('div', undefined, 'row'), info = el('div', undefined, 'entry');
      info.append(el('strong',x.title), el('small',x.url), el('small', x.due <= Date.now() ? 'Aguardando triagem' : 'Revisão em ' + new Date(x.due).toLocaleDateString('pt-BR')));
      const actions = el('div', undefined, 'actions');
      for (const [label,mode] of [['Ressuscitar','open'],['Apagar','delete']]) {
        actions.append(button(label, async () => { if (await decide(x,mode)) await render(); }, mode === 'delete' ? 'danger' : ''));
      }
      row.append(info,actions); list.append(row);
    }
    if (!matches.length) list.append(el('p',rows.length ? 'Nenhum link corresponde à busca.' : 'O cemitério está vazio. Guarde sua primeira aba para encontrá-la aqui.'));
  }
  search.oninput = () => { query = search.value; draw(); }; draw();
}
function round(rows) {
  function start(items) {
    queue = items.slice(0,10); total = queue.length; finished = 0; card();
  }
  function card() {
    list.replaceChildren(); tools.replaceChildren();
    if (!queue.length) {
      list.append(el('p',total ? 'Plantão encerrado. Você decidiu o destino de ' + finished + (finished === 1 ? ' link.' : ' links.') : 'Nenhum link completou sete dias sem visita.'));
      if (total) tools.append(button('Ver próxima rodada', render));
      else if (rows.length) tools.append(button('Revisar antes do prazo', () => start(rows)));
      return;
    }
    const x = queue[0], box = el('article',undefined,'card');
    box.append(el('span','CARTA ' + (finished + 1) + ' DE ' + total,'eyebrow'), el('h3',x.title), el('p',x.url));
    const actions = el('div',undefined,'actions');
    for (const [label,mode,cls] of [['Ressuscitar','open','primary'],['Guardar +7 dias','later',''],['Apagar','delete','danger']]) {
      actions.append(button(label, async () => {
        if (await decide(x,mode)) { queue.shift(); finished++; card(); }
      },cls));
    }
    box.append(actions); list.append(box);
  }
  start(rows.filter(x => x.due <= Date.now()));
}
async function render() {
  const token = ++generation;
  const name = location.hash.slice(1);
  section = Object.hasOwn(sections,name) ? name : 'abertas';
  document.querySelectorAll('[data-tab]').forEach(b => {
    if (b.dataset.tab === section) b.setAttribute('aria-current','page'); else b.removeAttribute('aria-current');
  });
  [byId('heading').textContent, byId('hint').textContent] = sections[section];
  tools.replaceChildren(); list.replaceChildren(); status.textContent = '';
  const rows = section === 'abertas' ? await chrome.tabs.query({currentWindow:true}) : (await all()).sort((a,b) => a.due-b.due);
  if (token !== generation) return;
  ({abertas:openTabs, arquivo:archive, triagem:round})[section](rows);
}
document.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { if (!busy) location.hash = b.dataset.tab; });
byId('reload').onclick = () => run(render);
window.addEventListener('hashchange', () => render().catch(err => status.textContent = err.message));
run(render);
