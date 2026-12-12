// SAHIL MODS WhatsApp Auto-Reply Bot
// Official route only: WhatsApp Business Platform / Cloud API.
// Personal WhatsApp account par nahi chalta, WhatsApp call answer nahi karta.
const http = require('http');

const PORT = process.env.PORT || 3000;
const VERIFY_TOKEN = process.env.VERIFY_TOKEN || '';
const WHATSAPP_TOKEN = process.env.WHATSAPP_TOKEN || '';
const PHONE_NUMBER_ID = process.env.PHONE_NUMBER_ID || '';
const OWNER_NAME = process.env.OWNER_NAME || 'SAHIL MODS';
const DOWNLOAD_LINK = process.env.DOWNLOAD_LINK || 'https://muse.ai/s/sahil-mods-sky-blue-bxz6xv5zuxuxy2h/7ka4Gasm83wrUBrmapsQ9lzLRb-sktHmQxnSpBBUpto';
const BIO_LINK = process.env.BIO_LINK || 'https://muse.ai/s/sahil-mods-bio-link-xyh6xvnbxxxlb6xc/8DIAR88dijh-qLnO7ghw2P5rFwJzBy34UEI8bqFXNAI';
const GRAPH_BASE = process.env.GRAPH_API_BASE || 'https://graph.facebook.com/v21.0';

const seen = new Set();
const MAX_SEEN = 5000;

function menu() {
  return `Menu:\n1️⃣ Download link\n2️⃣ Help / Install\n3️⃣ Sahil se baat\n\nBas number bhej do, ya apna sawal likh do.`;
}

function replyFor(rawText) {
  const t = String(rawText || '').trim().toLowerCase();
  if (!t) return `Namaste! Main ${OWNER_NAME} ka auto-reply bot hoon. Sahil abhi offline hai, lekin main yahin hoon. 😊\n\n${menu()}`;
  if (t === '1' || /\b(download|link|apk download|app chahiye|file)\b/.test(t) || t.includes('डाउनलोड')) {
    return `📥 ${OWNER_NAME} download yahan se karo:\n${DOWNLOAD_LINK}\n\nPage kholo, apne app tab par Download dabao, APK download ho jayega.\n\n${menu()}`;
  }
  if (t === '2' || /\b(help|install|kaise|problem|error|nahi chal|nhi chal|open nahi)\b/.test(t)) {
    return `🛠️ Install help:\n1. Upar wale link se APK download karo\n2. Purana version hai to pehle uninstall karo\n3. APK kholo, "Allow" / Install dabao\n4. App khul jaye to login karo\n\nPhir bhi problem ho to screenshot bhej do, Sahil online aakar dekh lega.\n\n${menu()}`;
  }
  if (t === '3' || /\b(sahil se baat|owner|admin|baat karni|contact)\b/.test(t)) {
    return `👑 Sahil abhi offline hai. Tumhara message mil gaya hai, wo online aate hi khud reply karega.\nTab tak main help kar deta hoon.\n\n${menu()}`;
  }
  if (/\b(call|phone karo|voice call|video call)\b/.test(t) || t.includes('कॉल')) {
    return `📞 Sorry bhai, call par baat nahi ho sakti — main ek auto-reply bot hoon, call utha nahi sakta.\nYahin message par baat karo, main har message ka jawab dunga. Sahil online aayega to wo bhi dekh lega.\n\n${menu()}`;
  }
  if (/\b(price|rate|kitne|paisa|charge|cost|free)\b/.test(t) || t.includes('कीमत')) {
    return `💰 Price / offer ki sahi jaankari Sahil khud dega, main galat rate nahi batana chahta.\nTum apna sawal yahin likh do, Sahil online aakar jawab de dega.\nDownload ke liye 1 bhej do.\n\n${menu()}`;
  }
  if (/\b(apk|app|mod|mods)\b/.test(t)) {
    return `📱 ${OWNER_NAME} app ke liye download link ye raha:\n${DOWNLOAD_LINK}\n\nInstall me dikkat ho to 2 bhej do.\n\n${menu()}`;
  }
  if (/\b(license|licence|key|login|password|otp)\b/.test(t)) {
    return `🔑 License / key / login ki baat Sahil khud handle karta hai, main key nahi de sakta.\nApna sawal yahin likh do (password/OTP kisi ko mat bhejo), Sahil online aakar reply karega.\n\n${menu()}`;
  }
  if (/^(hi+|hello+|hey+|namaste|namaskar|salam|assalam|hii+|hlo+)\b/.test(t) || t.includes('नमस्ते')) {
    return `Namaste! 👋 Main ${OWNER_NAME} ka bot hoon. Sahil abhi offline hai, lekin main tumhare har message ka jawab dunga.\n\n${menu()}`;
  }
  if (/\b(thank|thanks|shukriya|dhanyavad|ok|okay|thik|theek)\b/.test(t)) {
    return `😊 Welcome bhai! Aur kuch chahiye ho to bas message kar do.\n\n${menu()}`;
  }
  if (/\b(bye|alvida|good night|gn)\b/.test(t)) {
    return `👋 Bye bhai! Dhyan rakho. Kuch chahiye ho to kabhi bhi message kar dena, main yahin milunga.`;
  }
  if (/\b(bio|profile|instagram|insta|youtube)\b/.test(t)) {
    return `🔗 ${OWNER_NAME} profile / saare links yahan hain:\n${BIO_LINK}\n\n${menu()}`;
  }
  return `Samajh gaya bhai 👍 Tumhara message mil gaya hai.\nSahil abhi offline hai, wo online aate hi khud bhi reply karega. Tab tak main yahin hoon — download, install ya help, jo chahiye likh do.\n\n${menu()}`;
}

function replyForNonText(type) {
  const names = { image: 'photo', video: 'video', audio: 'voice/audio', document: 'file/document', sticker: 'sticker', location: 'location' };
  const what = names[type] || type || 'message';
  return `Mil gaya bhai, tumhara ${what} receive ho gaya hai. 📩\nMain bot hoon, isko dekh/sun nahi sakta — Sahil online aakar dekh lega.\nTab tak kuch likh kar bhej do, main jawab dunga.\n\n${menu()}`;
}

async function graphPost(body) {
  if (!WHATSAPP_TOKEN || !PHONE_NUMBER_ID) {
    console.log('[bot] Token/Phone ID set nahi hai, message bheja nahi gaya:', JSON.stringify(body).slice(0, 200));
    return { skipped: true };
  }
  const res = await fetch(`${GRAPH_BASE}/${PHONE_NUMBER_ID}/messages`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${WHATSAPP_TOKEN}` },
    body: JSON.stringify(body),
  });
  const text = await res.text();
  if (!res.ok) console.error('[bot] Graph API error', res.status, text.slice(0, 300));
  return { status: res.status, body: text };
}

async function sendText(to, body) {
  return graphPost({ messaging_product: 'whatsapp', recipient_type: 'individual', to, type: 'text', text: { body } });
}
async function markRead(messageId) {
  try { await graphPost({ messaging_product: 'whatsapp', status: 'read', message_id: messageId }); } catch (e) { /* ignore */ }
}

async function handlePayload(payload) {
  const entries = payload && Array.isArray(payload.entry) ? payload.entry : [];
  for (const entry of entries) {
    for (const change of entry.changes || []) {
      const value = change.value || {};
      // statuses (delivered/read receipts) ignore karo
      const messages = value.messages || [];
      const ownNumber = value.metadata && value.metadata.display_phone_number;
      for (const msg of messages) {
        if (!msg || !msg.id || !msg.from) continue;
        if (ownNumber && String(msg.from) === String(ownNumber).replace(/\D/g, '')) continue; // apna message
        if (seen.has(msg.id)) continue; // duplicate webhook
        seen.add(msg.id);
        if (seen.size > MAX_SEEN) seen.delete(seen.values().next().value);
        await markRead(msg.id);
        let reply;
        if (msg.type === 'text' && msg.text) reply = replyFor(msg.text.body);
        else if (msg.type === 'button' && msg.button) reply = replyFor(msg.button.text);
        else if (msg.type === 'interactive') {
          const i = msg.interactive || {};
          const title = (i.button_reply && i.button_reply.title) || (i.list_reply && i.list_reply.title) || '';
          reply = replyFor(title);
        } else reply = replyForNonText(msg.type);
        await sendText(msg.from, reply);
      }
    }
  }
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://localhost');
  if (url.pathname === '/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify({ ok: true, bot: OWNER_NAME, version: 'whatsapp-bot-v1-2026-12-12', configured: Boolean(WHATSAPP_TOKEN && PHONE_NUMBER_ID && VERIFY_TOKEN) }));
  }
  if (url.pathname === '/webhook' && req.method === 'GET') {
    const mode = url.searchParams.get('hub.mode');
    const token = url.searchParams.get('hub.verify_token');
    const challenge = url.searchParams.get('hub.challenge');
    if (mode === 'subscribe' && VERIFY_TOKEN && token === VERIFY_TOKEN) {
      res.writeHead(200, { 'Content-Type': 'text/plain' });
      return res.end(challenge || '');
    }
    res.writeHead(403); return res.end('Forbidden');
  }
  if (url.pathname === '/webhook' && req.method === 'POST') {
    let data = '';
    req.on('data', (c) => { data += c; if (data.length > 1e6) req.destroy(); });
    req.on('end', async () => {
      // Meta ko turant 200 do, reply peeche bhejo
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ ok: true }));
      try { await handlePayload(JSON.parse(data || '{}')); }
      catch (e) { console.error('[bot] payload error', e.message); }
    });
    return;
  }
  if (url.pathname === '/') {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    return res.end(`<!doctype html><html lang="hi"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${OWNER_NAME} WhatsApp Bot</title><body style="font-family:system-ui;background:#0b141a;color:#e9edef;display:grid;place-items:center;min-height:100vh;margin:0;text-align:center;padding:20px"><div><h1>🤖 ${OWNER_NAME} WhatsApp Bot</h1><p>Bot chal raha hai. WhatsApp par message karo, auto reply milega — Sahil offline ho tab bhi.</p><p style="opacity:.7">Call par baat nahi hoti, sirf message reply hota hai.</p></div></body></html>`);
  }
  res.writeHead(404); res.end('Not found');
});

if (require.main === module) {
  server.listen(PORT, () => console.log(`[bot] ${OWNER_NAME} WhatsApp bot port ${PORT} par chal raha hai`));
}
module.exports = { server, replyFor, replyForNonText, handlePayload };
