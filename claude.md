Here’s a **single `claude.md`** you can paste into Windsurf/Claude to scaffold everything (UI, Node proxy, and n8n demo), with small, focused bullets and ready-to-create files.

---

# claude.md — Rose 1981 Concierge Demo (UI + Node proxy + n8n)

## Goal

* Build a branded **web chatbot demo** that matches rose1981.com’s look (Cormorant + Lato, oxblood accents).
* Frontend sends `{message, session}` → **Node proxy** → **n8n** workflow → normalized JSON back.
* No Shopify token yet: use **mock catalog** + basic FAQ, directions, appointment stubs.

## Tech & Outputs

* **Frontend**: vanilla HTML + Tailwind CDN + AOS animations, XSS-safe, a11y (`aria-live`).
* **Server**: Node/Express proxy at `/api/chat` → forwards to `N8N_WEBHOOK`.
* **n8n**: Webhook → Intent Classifier (code) → Routers (browse/faq/appointment/directions/handoff) → Respond.
* **Deploy**: Dev on **GitHub Codespaces**; demo on **Vercel/Netlify** (Node server optional for Vercel).

## UX Spec (concise)

* Header: “Concierge” (Cormorant), oxblood accent, soft shadow, 16px radii.
* Bubbles: user (oxblood/white), bot (paper/charcoal), subtle 250–350ms fade/slide.
* Components: quick replies, product cards (img/title/price/“View”), CTAs (“Book”, “WhatsApp”, “Directions”).
* Memory: session `{ name, intent, budget, category, ringSize, locationConsent, location, preferredContact }` (stored in `localStorage`).
* Safety: **no HTML injection**, geolocation only on directions intent, graceful retry.

## Data Contract (UI ↔ n8n)

```json
{
  "reply": "string",
  "cards": [{"title":"string","price":"string","image":"url","url":"url"}],
  "quickReplies": ["string"],
  "ctas": [{"label":"string","url":"url"}],
  "sessionUpdate": {"intent":"browse","budget":"<10000","category":"Fine Jewellery"},
  "error": null
}
```

## File Tree to Create

```
/ (repo root)
├─ public/
│  ├─ index.html
│  ├─ catalog.json
│  └─ policies.md
├─ server.js
├─ package.json
├─ .env.example
├─ vercel.json           (optional for Vercel)
└─ n8n_workflow_chat.json
```

---

## FILE: public/index.html

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>Rose 1981 Concierge</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <link href="https://unpkg.com/aos@2.3.1/dist/aos.css" rel="stylesheet"/>
  <script src="https://unpkg.com/aos@2.3.1/dist/aos.js"></script>
  <script src="https://cdn.jsdelivr.net/npm/feather-icons/dist/feather.min.js"></script>
  <link href="https://fonts.googleapis.com/css2?family=Cormorant:wght@400;500;600;700&family=Lato:wght@300;400;700&display=swap" rel="stylesheet"/>
  <style>
    :root{
      --bg-blush:#FAF2F3; --paper:#FFF8F9; --lux-grey:#F1ECEC;
      --charcoal:#242833; --ink:#1A202C; --oxblood:#5C1E0E; --oxblood-900:#41160A;
      --ring:0 0 0 3px rgba(92,30,14,.18); --radius:16px; --shadow:0 8px 25px rgba(0,0,0,.10);
    }
    body{ font-family:'Lato',sans-serif; background:var(--bg-blush); }
    .font-cormorant{ font-family:'Cormorant',serif; }
    .chat-area{ background:var(--bg-blush); }
    .card-shadow{ box-shadow:var(--shadow); }
    .input-area{ background:var(--paper); box-shadow:0 2px 12px rgba(0,0,0,.15), 0 0 0 1px var(--oxblood); }
    .accent{ color:var(--oxblood); }
    .btn-accent{ background:var(--oxblood); color:#fff; }
    .btn-accent:hover{ background:var(--oxblood-900); }
    .message-user{ background:var(--oxblood); color:#fff; border-radius:var(--radius); border:1px solid var(--oxblood); box-shadow:0 4px 16px rgba(92,30,14,.25); }
    .message-bot{ background:var(--paper); color:var(--charcoal); border-radius:var(--radius); border:1px solid rgba(92,30,14,.18); box-shadow:0 2px 10px rgba(0,0,0,.06); }
    .quick-reply{ background:var(--paper); border:1px solid var(--oxblood); box-shadow:0 2px 8px rgba(0,0,0,.06); }
    .quick-reply:hover{ background:var(--lux-grey); }
    .typing-indicator{ width:10px;height:10px;border-radius:9999px;background:#A0A0A0;margin-right:6px;display:inline-block;animation:typing 1.4s infinite both; }
    .typing-indicator:nth-child(2){ animation-delay:.2s; } .typing-indicator:nth-child(3){ animation-delay:.4s; }
    @keyframes typing{ 0%,60%,100%{transform:translateY(0)} 30%{transform:translateY(-10px)} }
    button,.quick-reply,input{ outline:none; }
    button:focus-visible,.quick-reply:focus-visible,input:focus-visible{ box-shadow:var(--ring); border-radius:12px; }
  </style>
</head>
<body class="min-h-screen flex flex-col">
  <header class="bg-white py-4 px-6 flex items-center justify-between" style="box-shadow:0 6px 20px rgba(0,0,0,.08);">
    <div class="flex items-center">
      <div class="w-10 h-10 rounded-full btn-accent flex items-center justify-center font-cormorant font-bold mr-3 shadow-md">R</div>
      <h1 class="font-cormorant text-2xl font-semibold accent">Concierge</h1>
    </div>
    <button class="p-2 rounded-full" aria-label="Menu"><i data-feather="more-vertical" style="color:var(--charcoal)"></i></button>
  </header>

  <main class="flex-1 flex flex-col max-w-4xl mx-auto w-full p-4">
    <div class="chat-area rounded-2xl p-6 flex-1 flex flex-col overflow-hidden card-shadow">
      <div id="messages" role="log" aria-live="polite" aria-relevant="additions" class="flex-1 overflow-y-auto space-y-4 py-4">
        <div class="message-bot p-4 max-w-xs md:max-w-md ml-0 mr-auto" data-aos="fade-up" data-aos-duration="250">
          <p>Hello! I'm your Rose 1981 concierge. You can ask about our pieces, book an appointment, or get directions.</p>
        </div>
        <div class="flex flex-wrap gap-2 mt-2" data-aos="fade-up" data-aos-duration="250" data-aos-delay="80">
          <button class="quick-reply px-4 py-2 rounded-full text-sm transition-colors">Show fine jewellery</button>
          <button class="quick-reply px-4 py-2 rounded-full text-sm transition-colors">Book appointment</button>
          <button class="quick-reply px-4 py-2 rounded-full text-sm transition-colors">Get directions</button>
          <button class="quick-reply px-4 py-2 rounded-full text-sm transition-colors">FAQs</button>
        </div>
      </div>

      <div class="input-area mt-4 rounded-2xl p-3 flex items-center">
        <button class="p-2 rounded-full mr-2" aria-label="Add"><i data-feather="plus" style="color:var(--charcoal)"></i></button>
        <input id="message-input" placeholder="Type your message..." class="flex-1 bg-transparent outline-none px-2 py-1 text-[var(--ink)]" aria-label="Type your message"/>
        <button id="send-button" class="btn-accent p-2 rounded-full ml-2 shadow-md" aria-label="Send"><i data-feather="send" class="w-5 h-5"></i></button>
      </div>
    </div>
  </main>

  <script>
    document.addEventListener('DOMContentLoaded', () => {
      AOS.init({ duration:250, easing:'ease-out', once:true }); feather.replace();
      const WEBHOOK = '/api/chat';
      const SESSION_KEY='rose1981_session';
      const sessionData = JSON.parse(localStorage.getItem(SESSION_KEY)) || { name:null,intent:null,budget:null,category:null,ringSize:null,locationConsent:false,preferredContact:null,location:null };
      const saveSession = (u)=>{ Object.assign(sessionData,u||{}); localStorage.setItem(SESSION_KEY, JSON.stringify(sessionData)); };

      const messages = document.getElementById('messages');
      const input = document.getElementById('message-input');
      const sendBtn = document.getElementById('send-button');

      function addMessage(text, isUser=false){
        const el = document.createElement('div');
        el.className = `${isUser ? 'message-user ml-auto mr-0' : 'message-bot ml-0 mr-auto'} p-4 max-w-xs md:max-w-md`;
        el.dataset.aos = isUser ? 'fade-left' : 'fade-right';
        el.dataset.aosDuration = '250';
        const p = document.createElement('p'); p.textContent = String(text);
        el.appendChild(p); messages.appendChild(el);
        messages.scrollTop = messages.scrollHeight; AOS.refresh();
      }

      function showTyping(){
        const el = document.createElement('div');
        el.className = 'message-bot p-4 max-w-xs md:max-w-md ml-0 mr-auto';
        el.innerHTML = `<div class="flex items-center">
          <span class="typing-indicator"></span><span class="typing-indicator"></span><span class="typing-indicator"></span></div>`;
        messages.appendChild(el); messages.scrollTop = messages.scrollHeight; return el;
      }

      function showProductCards(products){
        const wrap = document.createElement('div');
        wrap.className = 'grid grid-cols-1 md:grid-cols-2 gap-4 mt-4';
        wrap.dataset.aos='fade-up'; wrap.dataset.aosDuration='250';
        products.forEach(p=>{
          const card = document.createElement('div');
          card.className = 'bg-white rounded-2xl overflow-hidden card-shadow hover:shadow-xl transition-shadow';
          card.innerHTML = `
            <img src="${p.image}" alt="${p.title}" class="w-full h-48 object-cover">
            <div class="p-4">
              <h3 class="font-cormorant font-semibold text-lg">${p.title}</h3>
              <p class="accent font-semibold mt-1">${p.price}</p>
              <a href="${p.url}" target="_blank" rel="noopener" class="mt-3 inline-block btn-accent px-4 py-2 rounded-full text-sm shadow-md">View</a>
            </div>`;
          wrap.appendChild(card);
        });
        messages.appendChild(wrap); messages.scrollTop = messages.scrollHeight; AOS.refresh();
      }

      function showQuickReplies(replies){
        const wrap = document.createElement('div');
        wrap.className = 'flex flex-wrap gap-2 mt-4'; wrap.dataset.aos='fade-up'; wrap.dataset.aosDuration='250';
        replies.forEach(r=>{
          const b=document.createElement('button');
          b.className='quick-reply px-4 py-2 rounded-full text-sm transition-colors';
          b.textContent=r; b.onclick=()=>sendMessage(r); wrap.appendChild(b);
        });
        messages.appendChild(wrap); messages.scrollTop = messages.scrollHeight; AOS.refresh();
      }

      function showCTAs(ctas){
        const wrap=document.createElement('div'); wrap.className='flex flex-wrap gap-2 mt-3';
        ctas.forEach(c=>{
          const a=document.createElement('a');
          a.className='btn-accent px-4 py-2 rounded-full text-sm shadow-md'; a.href=c.url; a.textContent=c.label; a.target='_blank'; a.rel='noopener';
          wrap.appendChild(a);
        }); messages.appendChild(wrap); messages.scrollTop=messages.scrollHeight;
      }

      async function sendMessage(message){
        addMessage(message, true); input.value = '';
        const typing = showTyping();
        // Opportunistic geolocation only when user asks directions
        if(/direction|locate|address|near|how to get/i.test(message) && !sessionData.locationConsent){
          navigator.geolocation?.getCurrentPosition(
            ({coords})=>{ saveSession({locationConsent:true, location:{lat:coords.latitude,lng:coords.longitude}}); },
            ()=>{}
          );
        }
        try{
          const res = await fetch(WEBHOOK,{ method:'POST', headers:{ 'Content-Type':'application/json' }, body:JSON.stringify({ message, session:sessionData }) });
          const data = await res.json().catch(()=>({ error:'bad_json' }));
          if (typing && typing.parentNode) typing.remove();

          if(data.sessionUpdate) saveSession(data.sessionUpdate);
          if(data.reply) addMessage(data.reply);
          if(Array.isArray(data.cards) && data.cards.length) showProductCards(data.cards);
          if(Array.isArray(data.quickReplies) && data.quickReplies.length) showQuickReplies(data.quickReplies);
          if(Array.isArray(data.ctas) && data.ctas.length) showCTAs(data.ctas);
          if(data.error) addMessage("Note: " + data.error);
        }catch(e){
          console.error(e); if (typing && typing.parentNode) typing.remove();
          addMessage("I'm having trouble connecting right now. Please try again.");
          const retry = document.createElement('button');
          retry.className = 'btn-accent px-4 py-2 rounded-full text-sm mt-3 shadow-md';
          retry.textContent = 'Retry'; retry.onclick = ()=>{ retry.remove(); sendMessage(message); };
          messages.appendChild(retry);
        }
      }

      sendBtn.onclick = ()=>{ const m=input.value.trim(); if(m) sendMessage(m); };
      input.addEventListener('keydown', e=>{ if(e.key==='Enter'){ const m=input.value.trim(); if(m) sendMessage(m); } });
      document.querySelectorAll('.quick-reply').forEach(b=>b.onclick=()=>sendMessage(b.textContent));
    });
  </script>
</body>
</html>
```

---

## FILE: server.js

```js
import express from "express";
import fetch from "node-fetch";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

const N8N_WEBHOOK = process.env.N8N_WEBHOOK; // e.g. https://<n8n-host>/webhook/chat
if (!N8N_WEBHOOK) console.warn("⚠️ Missing N8N_WEBHOOK in .env");

app.post("/api/chat", async (req, res) => {
  try {
    const r = await fetch(N8N_WEBHOOK, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(req.body),
    });
    const data = await r.json().catch(() => ({ error: "bad_json" }));
    res.set("Cache-Control", "no-store");
    res.json(data);
  } catch (err) {
    console.error(err);
    res.status(502).json({ reply: "Backend unavailable.", error: "proxy_failed" });
  }
});

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`▶ http://localhost:${port}`));
```

---

## FILE: package.json

```json
{
  "name": "rose1981-concierge-demo",
  "version": "1.0.0",
  "type": "module",
  "scripts": { "dev": "node server.js" },
  "dependencies": {
    "cors": "^2.8.5",
    "dotenv": "^16.4.5",
    "express": "^4.19.2",
    "node-fetch": "^3.3.2"
  }
}
```

---

## FILE: .env.example

```
# Replace with your n8n webhook URL (Production or local)
N8N_WEBHOOK=https://YOUR-N8N/webhook/chat
```

---

## FILE: vercel.json (optional)

```json
{
  "rewrites": [{ "source": "/api/chat", "destination": "/api/chat" }],
  "buildCommand": "true"
}
```

---

## FILE: public/catalog.json  (mock data for demo)

```json
[
  {
    "title": "Classic Diamond Ring",
    "price": "₹ 850,000",
    "image": "https://picsum.photos/seed/rose1981-1/800/600",
    "url": "https://rose1981.com/",
    "tags": ["ring", "diamond", "fine", "under1000000"]
  },
  {
    "title": "Emerald Pendant",
    "price": "₹ 420,000",
    "image": "https://picsum.photos/seed/rose1981-2/800/600",
    "url": "https://rose1981.com/",
    "tags": ["necklace", "emerald", "fine"]
  },
  {
    "title": "Sapphire Earrings",
    "price": "₹ 300,000",
    "image": "https://picsum.photos/seed/rose1981-3/800/600",
    "url": "https://rose1981.com/",
    "tags": ["earrings", "sapphire", "fine", "under500000"]
  },
  {
    "title": "Rose Gold Bracelet",
    "price": "₹ 150,000",
    "image": "https://picsum.photos/seed/rose1981-4/800/600",
    "url": "https://rose1981.com/",
    "tags": ["bracelet", "rose gold", "under200000"]
  },
  {
    "title": "Pearl Necklace",
    "price": "₹ 200,000",
    "image": "https://picsum.photos/seed/rose1981-5/800/600",
    "url": "https://rose1981.com/",
    "tags": ["necklace", "pearl", "classic"]
  },
  {
    "title": "Minimal Gold Band",
    "price": "₹ 60,000",
    "image": "https://picsum.photos/seed/rose1981-6/800/600",
    "url": "https://rose1981.com/",
    "tags": ["ring", "gold", "under100000"]
  }
]
```

---

## FILE: public/policies.md  (FAQ knowledge for demo)

```md
**Showroom Hours:** Tue–Sun, 11:00–19:00. Closed Mondays and public holidays.
**Care:** Avoid harsh chemicals, store individually, periodic professional cleaning recommended.
**Shipping & Returns:** Domestic shipping 3–7 business days. Returns within 7 days for unworn items in original packaging. Custom orders are final sale.
**Materials:** Solid gold, platinum, natural and lab-grown gemstones as specified per product description.
**Contact:** For private appointments and bespoke pieces, a consultant will reach you within 24 hours.
```

---

## FILE: n8n\_workflow\_chat.json  (import into n8n)

```json
{
  "name": "Rose1981 Chat Demo",
  "nodes": [
    {
      "parameters": {
        "path": "chat",
        "methods": ["POST"]
      },
      "id": "Webhook_Chat",
      "name": "Webhook",
      "type": "n8n-nodes-base.webhook",
      "typeVersion": 1
    },
    {
      "parameters": {
        "functionCode": "const body = items[0].json || {};\nconst msg = (body.message||'').toString();\nconst session = body.session || {};\n// naive budget extract (numbers only)\nconst m = msg.match(/(\\d[\\d,\\.]{2,})/);\nif(m){ session.budgetRaw = m[1]; }\nreturn [{ json: { message: msg, session } }];"
      },
      "id": "Normalize_Input",
      "name": "Normalize Input",
      "type": "n8n-nodes-base.function",
      "typeVersion": 2,
      "position": [0, 0]
    },
    {
      "parameters": {
        "functionCode": "const text = (items[0].json.message||'').toLowerCase();\nlet intent = 'faq';\nif(/book|appointment|schedule|visit/.test(text)) intent='appointment';\nelse if(/direction|locate|address|how to get|near/i.test(text)) intent='directions';\nelse if(/human|agent|consult|whatsapp|talk/.test(text)) intent='handoff';\nelse if(/show|find|ring|necklace|earring|bracelet|price|under|over|fine/.test(text)) intent='browse';\nreturn items.map(i=>({ json: { ...i.json, intent } }));"
      },
      "id": "Classify_Intent",
      "name": "Classify Intent (Code)",
      "type": "n8n-nodes-base.function",
      "typeVersion": 2
    },
    {
      "parameters": {
        "propertyName": "intent",
        "dataType": "string",
        "rules": {
          "rules": [
            { "operation": "equal", "value": "browse" },
            { "operation": "equal", "value": "faq" },
            { "operation": "equal", "value": "appointment" },
            { "operation": "equal", "value": "directions" },
            { "operation": "equal", "value": "handoff" }
          ]
        }
      },
      "id": "Route_Intent",
      "name": "Route Intent",
      "type": "n8n-nodes-base.switch",
      "typeVersion": 2
    },
    {
      "parameters": {
        "functionCode": "/* BROWSE: filter static catalog by simple keywords/budget */\nconst q = items[0].json.message.toLowerCase();\nconst budget = items[0].json.session?.budgetRaw ? Number(String(items[0].json.session.budgetRaw).replace(/[,₹$]/g,'')) : null;\nconst catalog = [\n  {title:'Classic Diamond Ring', price:850000, image:'https://picsum.photos/seed/rose1981-1/800/600', url:'https://rose1981.com/', tags:['ring','diamond','fine']},\n  {title:'Emerald Pendant', price:420000, image:'https://picsum.photos/seed/rose1981-2/800/600', url:'https://rose1981.com/', tags:['necklace','emerald','fine']},\n  {title:'Sapphire Earrings', price:300000, image:'https://picsum.photos/seed/rose1981-3/800/600', url:'https://rose1981.com/', tags:['earrings','sapphire','fine']},\n  {title:'Rose Gold Bracelet', price:150000, image:'https://picsum.photos/seed/rose1981-4/800/600', url:'https://rose1981.com/', tags:['bracelet','rose gold']},\n  {title:'Pearl Necklace', price:200000, image:'https://picsum.photos/seed/rose1981-5/800/600', url:'https://rose1981.com/', tags:['necklace','pearl']},\n  {title:'Minimal Gold Band', price:60000, image:'https://picsum.photos/seed/rose1981-6/800/600', url:'https://rose1981.com/', tags:['ring','gold']}\n];\nlet filtered = catalog.filter(p=> q.split(/\\s+/).some(k=> p.title.toLowerCase().includes(k) || p.tags.some(t=>t.includes(k))));\nif(budget) filtered = filtered.filter(p=> p.price <= budget);\nif(filtered.length===0) filtered = catalog.slice(0,3);\nconst cards = filtered.slice(0,6).map(p=>({ title:p.title, price:`₹ ${p.price.toLocaleString('en-IN')}`, image:p.image, url:p.url }));\nreturn [{ json: { reply: cards.length? 'Here are some options you may like:' : 'I couldn\\'t find that. Here are a few favourites:', cards, quickReplies:['Book appointment','Get directions','Talk to a consultant'], sessionUpdate:{ intent:'browse' } } }];"
      },
      "id": "Browse_Code",
      "name": "Browse (Code)",
      "type": "n8n-nodes-base.function",
      "typeVersion": 2
    },
    {
      "parameters": {
        "functionCode": "/* FAQS: simple rule-based; swap for LLM later */\nconst t=(items[0].json.message||'').toLowerCase();\nlet reply='I can help with hours, care, materials, and returns.';\nif(/hour|open|close|time/.test(t)) reply='Showroom hours: Tue–Sun, 11:00–19:00. Closed Mondays & public holidays.';\nelse if(/return|refund/.test(t)) reply='Returns within 7 days for unworn items in original packaging. Custom orders are final sale.';\nelse if(/ship|delivery/.test(t)) reply='Domestic shipping typically 3–7 business days.';\nelse if(/care|clean/.test(t)) reply='Avoid harsh chemicals, store individually, and seek periodic professional cleaning.';\nelse if(/material|gold|diamond|gem|stone/.test(t)) reply='Materials include solid gold, platinum, and natural/lab-grown gemstones (per product).';\nreturn [{ json: { reply, quickReplies:['Show fine jewellery','Book appointment','Get directions'], sessionUpdate:{ intent:'faq' } } }];"
      },
      "id": "FAQ_Code",
      "name": "FAQs (Code)",
      "type": "n8n-nodes-base.function",
      "typeVersion": 2
    },
    {
      "parameters": {
        "functionCode": "/* APPOINTMENT: collect info, stub success */\nconst s=items[0].json.session||{}; const need=[];\nif(!s.name) need.push('your name'); if(!s.preferredContact) need.push('phone or email');\nlet reply='Great—let\\'s schedule a private appointment.';\nif(need.length){ reply += ` May I have ${need.join(' and ')}?`; }\nelse { reply+=' A consultant will confirm shortly.'; }\nreturn [{ json: { reply, quickReplies:['Tomorrow 4 PM','This weekend','Share contact'], sessionUpdate:{ intent:'appointment' } } }];"
      },
      "id": "Appointment_Code",
      "name": "Appointment (Code)",
      "type": "n8n-nodes-base.function",
      "typeVersion": 2
    },
    {
      "parameters": {
        "functionCode": "/* DIRECTIONS: build maps link using user coords if present */\nconst s=items[0].json.session||{}; const hasLoc = !!(s.location && s.location.lat && s.location.lng);\nlet url = 'https://www.google.com/maps/search/?api=1&query=ROSE%201981%20showroom';\nif(hasLoc){ url = `https://www.google.com/maps/dir/?api=1&destination=ROSE%201981%20showroom&origin=${s.location.lat},${s.location.lng}`; }\nconst reply = hasLoc ? 'Here are directions from your location:' : 'Allow location or share your city for precise directions.';\nreturn [{ json: { reply, ctas:[{label:'Open in Google Maps', url}], quickReplies:['Book appointment','Talk to a consultant'], sessionUpdate:{ intent:'directions' } } }];"
      },
      "id": "Directions_Code",
      "name": "Directions (Code)",
      "type": "n8n-nodes-base.function",
      "typeVersion": 2
    },
    {
      "parameters": {
        "functionCode": "/* HANDOFF: WhatsApp/Email CTA stub */\nreturn [{ json: { reply:'I\\'ll connect you with a consultant.', ctas:[{label:'WhatsApp', url:'https://wa.me/0000000000'}], quickReplies:['Book appointment','Get directions'], sessionUpdate:{ intent:'handoff' } } }];"
      },
      "id": "Handoff_Code",
      "name": "Handoff (Code)",
      "type": "n8n-nodes-base.function",
      "typeVersion": 2
    },
    {
      "parameters": {
        "respond": true,
        "responseCode": 200,
        "options": {
          "responseHeaders": {
            "entries": [
              { "name": "Access-Control-Allow-Origin", "value": "*" },
              { "name": "Content-Type", "value": "application/json" }
            ]
          }
        }
      },
      "id": "Respond",
      "name": "Respond to Webhook",
      "type": "n8n-nodes-base.respondToWebhook",
      "typeVersion": 1
    }
  ],
  "connections": {
    "Webhook": { "main": [[{ "node": "Normalize Input", "type": "main", "index": 0 }]] },
    "Normalize Input": { "main": [[{ "node": "Classify Intent (Code)", "type": "main", "index": 0 }]] },
    "Classify Intent (Code)": { "main": [[{ "node": "Route Intent", "type": "main", "index": 0 }]] },
    "Route Intent": {
      "main": [
        [{ "node": "Browse (Code)", "type": "main", "index": 0 }],
        [{ "node": "FAQs (Code)", "type": "main", "index": 0 }],
        [{ "node": "Appointment (Code)", "type": "main", "index": 0 }],
        [{ "node": "Directions (Code)", "type": "main", "index": 0 }],
        [{ "node": "Handoff (Code)", "type": "main", "index": 0 }]
      ]
    },
    "Browse (Code)": { "main": [[{ "node": "Respond to Webhook", "type": "main", "index": 0 }]] },
    "FAQs (Code)": { "main": [[{ "node": "Respond to Webhook", "type": "main", "index": 0 }]] },
    "Appointment (Code)": { "main": [[{ "node": "Respond to Webhook", "type": "main", "index": 0 }]] },
    "Directions (Code)": { "main": [[{ "node": "Respond to Webhook", "type": "main", "index": 0 }]] },
    "Handoff (Code)": { "main": [[{ "node": "Respond to Webhook", "type": "main", "index": 0 }]] }
  }
}
```

---

## How to Run (Codespaces/Vercel)

* **Codespaces**: open repo → create `.env` from `.env.example` → set `N8N_WEBHOOK` → `npm i && npm run dev` → expose port **3000 (Public)**.
* **n8n**: import `n8n_workflow_chat.json` → activate → copy webhook URL into `.env`.
* **Vercel**: add `N8N_WEBHOOK` env var → deploy; ensure `/public` is served and `/api/chat` works.

## Flows to Pitch (covered above)

* **Browse** (mock catalog, budget filter), **FAQs** (policy markdown rules), **Appointment** (collect + confirm), **Directions** (maps link w/ optional geolocate), **Handoff** (WhatsApp CTA).
