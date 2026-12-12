# SAHIL MODS WhatsApp Auto-Reply Bot — Hindi Guide

Ye bot WhatsApp par aane wale **har message ka auto reply** deta hai, tum offline ho tab bhi.
Koi "hi" likhe, download mange, price puche, install help mange — bot Hindi/Hinglish me jawab dega,
aur menu bhi dega: **1 Download, 2 Help, 3 Sahil se baat**.

## ⚠️ Pehle ye 3 baatein samajh lo (bahut zaroori)

1. **Ye tumhare personal WhatsApp number/account par NAHI chalega.**
   Official tareeka hai **WhatsApp Business Platform (Cloud API)** — iske liye ek **alag business number**
   chahiye jo pehle se personal WhatsApp par registered na ho. Agar wahi number use karna hai to pehle
   us number ka personal WhatsApp account delete/migrate karna padega, phir wo number sirf bot/business ke
   liye rahega, phone wale WhatsApp app me nahi chalega.
2. **Call handle NAHI hoga.** Bot WhatsApp call utha kar baat nahi kar sakta. Koi call ki baat kare to bot
   message me bol dega: "call par baat nahi ho sakti, yahin message karo."
3. **Paise lag sakte hain.** Meta ke test number par shuruaat free test hoti hai. Asli number par
   Meta conversation ke hisaab se charge leta hai (kuch free conversations mil sakti hain, uske baad
   per-conversation paisa). Aur ek rule hai: **24-hour customer service window** — user ke message ke
   24 ghante ke andar hi free-form reply bhej sakte ho; uske baad sirf approved template message jata hai.
   Bot user ke message ka turant reply karta hai, isliye aam taur par window ke andar rehta hai.

> Unofficial tareeke (whatsapp-web.js / Baileys type) personal account par chal to jate hain lekin
> WhatsApp unpar **number ban** kar deta hai. Isliye ye bot sirf official Cloud API par banaya hai.

## Bot kya-kya jawab deta hai

- Hi / Hello / Namaste → swagat + menu
- Download / APK / link / `1` → download link
- Help / install / problem / `2` → install steps
- Sahil se baat / `3` → "Sahil offline hai, message mil gaya, online aakar reply karega"
- Price / rate / kitne → sahi rate Sahil dega, bot galat rate nahi batata
- License / key / login → Sahil handle karega, password/OTP na bhejne ki salah
- Call karo → "call par baat nahi ho sakti, yahin message karo"
- Photo / video / voice / file → "mil gaya, Sahil online aakar dekhega"
- Kuch aur → friendly jawab: message mil gaya, Sahil offline hai, jald reply karega + menu
- Duplicate message par do baar reply nahi jata, message "read" mark hota hai.

## Setup — step by step

### Step 1: Code hosting par dalo (Render, free)
1. Is zip ko extract karo, andar ki files GitHub repository me dalo (zip khud mat dalo).
2. Render.com par **New → Web Service**, wahi repository connect karo, plan **Free**.
3. Build Command: `npm install` — Start Command: `npm start`
4. Deploy karo, tumhe ek link milega, jaise `https://sahil-mods-whatsapp-bot.onrender.com`
   - Note: free Render so jata hai, pehla message aane par jaghne me ~1 minute lag sakta hai.

### Step 2: Meta par app banao (free test number milega)
1. developers.facebook.com par jao, apne Facebook account se login karo.
2. **My Apps → Create App** → type **Business** chuno, naam `SAHIL MODS Bot` rakho.
3. App ke andar **WhatsApp → Set up** dabao.
4. Wahan ek **test number** free milta hai — pehle usi par test karo. Wahi page par
   **Phone number ID** aur **temporary access token** dikhega.
   - Apna asli number baad me "Add phone number" se jod sakte ho (alag number, upar wali warning yaad rakho).
   - Temporary token 24 ghante chalta hai. Hamesha ke liye **System User** bana kar permanent token banao
     (Business Settings → System Users → token generate, whatsapp_business_messaging permission do).

### Step 3: Render me secret values dalo (khud dalna, kisi ko mat bhejna)
Render → tumhari service → **Environment** me ye dalo:
- `WHATSAPP_TOKEN` = Meta wala access token
- `PHONE_NUMBER_ID` = Meta page par dikhne wali Phone number ID
- `VERIFY_TOKEN` = apni marzi ka koi secret shabd, jaise `sahilmods2026secret` (yehi Step 4 me dalna hai)
- `OWNER_NAME` = `SAHIL MODS`
- `DOWNLOAD_LINK` = tumhara download page link
- `BIO_LINK` = tumhara bio-link profile link

**Token mujhe ya kisi ko chat me mat bhejna.** Sirf Render ke Environment me dalna hai.

### Step 4: Webhook jodo
1. Meta app → **WhatsApp → Configuration → Webhook → Edit**
2. Callback URL: `https://TUMHARA-RENDER-LINK/webhook`
3. Verify token: wahi jo Render me `VERIFY_TOKEN` dala tha → **Verify and save**
4. **Webhook fields** me `messages` ko **Subscribe** karo.

### Step 5: Test karo
1. Test number wale page par apna personal number "To" me add karke test message bhejo,
   ya test number par apne phone se WhatsApp message karo: `hi`
2. Bot ka auto reply aana chahiye, menu ke saath. Phir `1`, `download`, `price`, `call karo` bhej kar dekho.
3. Browser me `https://TUMHARA-RENDER-LINK/health` kholo — `configured: true` dikhe to sab set hai.

## Aam dikkat
- **Reply nahi aaya:** Render link khol kar jagao (free plan sota hai), phir message karo.
  Check karo webhook me `messages` subscribe hai aur token expire to nahi ho gaya (temporary token 24 ghante).
- **Verify fail:** Render wala `VERIFY_TOKEN` aur Meta me dala token bilkul ek jaisa hona chahiye.
- **24 ghante baad message nahi gaya:** ye Meta ka 24-hour window rule hai, template message lagega.

## Files
- `server.js` — poora bot (koi extra package nahi chahiye, sirf Node.js 18+)
- `package.json`, `render.yaml` — hosting setup
- `README-Hindi.md` — ye guide
