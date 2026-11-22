import {all, edit, renew} from './db.js';

const page = chrome.runtime.getURL('index.html');
const notice = 'revisao';
async function dashboard(windowId, review = false) {
  const tabs = await chrome.tabs.query(windowId == null ? {} : {windowId});
  const existing = tabs.find(t => t.url?.split('#')[0] === page);
  if (existing) {
    await chrome.windows.update(existing.windowId, {focused: true});
    await chrome.tabs.update(existing.id, {active: true, ...(review ? {url: page + '#triagem'} : {})});
  } else {
    await chrome.tabs.create({...(windowId == null ? {} : {windowId}), url: page + (review ? '#triagem' : '')});
  }
}
chrome.action.onClicked.addListener(tab => dashboard(tab.windowId));
chrome.notifications.onClicked.addListener(id => {
  if (id === notice) { dashboard(null, true); chrome.notifications.clear(id); }
});

function visit(tab) {
  if (!tab?.incognito && /^https?:\/\//.test(tab?.url || '')) {
    return edit(tab.url, old => old && renew(old));
  }
}
chrome.tabs.onUpdated.addListener((id, change, tab) => {
  if (change.url || change.status === 'complete') visit(tab)?.catch(console.error);
});
chrome.tabs.onActivated.addListener(({tabId}) => {
  chrome.tabs.get(tabId).then(visit).catch(() => {}); // A aba pode ter fechado.
});

async function remind() {
  const now = Date.now();
  const due = (await all()).filter(x => x.due <= now && !x.notified);
  if (!due.length) return;
  await chrome.notifications.create(notice, {
    type: 'basic', iconUrl: 'assets/icon128.png',
    title: 'TabMinder • ' + due.length + (due.length === 1 ? ' link em revisão' : ' links em revisão'),
    message: 'Você ainda precisa disso ou podemos deletar? Clique para iniciar a triagem.'
  });
  for (const x of due) await edit(x.url, old => old?.due === x.due ? {...old, notified: true} : undefined);
}
async function schedule() {
  if (!await chrome.alarms.get(notice)) await chrome.alarms.create(notice, {periodInMinutes: 30});
  await remind();
}
chrome.runtime.onInstalled.addListener(() => schedule().catch(console.error));
chrome.runtime.onStartup.addListener(() => schedule().catch(console.error));
chrome.alarms.onAlarm.addListener(a => { if (a.name === notice) remind().catch(console.error); });
