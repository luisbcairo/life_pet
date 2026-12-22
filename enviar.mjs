import webpush from 'web-push';
import './regras.js';

const { VAPID_PUBLIC, VAPID_PRIVATE, SUBSCRIPTION, FIREBASE_URL, GITHUB_REPOSITORY, TESTE } = process.env;
if (!VAPID_PUBLIC || !VAPID_PRIVATE || !SUBSCRIPTION || !FIREBASE_URL) throw new Error('Faltam secrets no repositório');
const base = FIREBASE_URL.trim().replace(/\/+$/, '');
const ler = async caminho => {
  const r = await fetch(`${base}/${caminho}.json`);
  if (!r.ok) throw new Error(`Firebase respondeu ${r.status}`);
  return r.json();
};

async function avisar(body) {
  webpush.setVapidDetails(`https://github.com/${GITHUB_REPOSITORY}`, VAPID_PUBLIC.trim(), VAPID_PRIVATE.trim());
  await webpush.sendNotification(JSON.parse(SUBSCRIPTION), JSON.stringify({ title: 'Seu bichinho', body }), { TTL: 3600 });
  console.log('Enviado');
}

const p = await ler('estado');
if (TESTE === 'true') {
  await avisar(p ? `${p.nome}: teste de notificação 👋` : 'Teste: a nuvem ainda está vazia');
} else if (p && !p.ferias && !p.ovo && !p.morto) {
  globalThis.Regras.passar(p);
  const hora = new Date(Date.now() - (p.fuso ?? 180) * 60000).getUTCHours();
  const falta = p.morto ? null
    : p.saude < 40 ? 'não está se sentindo bem 💊'
    : p.fome < 35 ? 'está com fome 🍎'
    : p.cocos >= 2 ? 'fez cocô e precisa de limpeza 💩'
    : p.limpeza < 30 ? 'precisa de um banho 🛁'
    : p.energia < 30 && !p.dormindo ? 'está com sono 🌙'
    : p.humor < 30 ? 'quer brincar ⚽'
    : p.extra < 30 ? `precisa de ${globalThis.Regras.fase((Date.now() - p.nasceu) / 864e5).rotulo.toLowerCase()} 💛`
    : null;
  const ultimo = (await ler('aviso')) || 0;
  // silêncio das 22h às 7h e no máximo um aviso a cada 3 horas
  if (falta && hora >= 7 && hora < 22 && Date.now() - ultimo > 3 * 36e5) {
    await avisar(`${p.nome} ${falta}`);
    await fetch(`${base}/aviso.json`, { method: 'PUT', body: String(Date.now()) });
  } else console.log('Nada a avisar agora');
} else console.log('Sem aviso: nuvem vazia, férias ou bichinho falecido');
