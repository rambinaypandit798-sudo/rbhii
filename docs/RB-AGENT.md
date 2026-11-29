# RB Agent — Vinay ka Secure Powerful Agent

**Naam:** RB Agent
**Date:** 29 November 2026
**Status:** Pehla secure version — sirf workspace mein hai. Lovable mein apply **nahi** hua hai, APK bana hua **nahi** hai.

## RB Agent kya-kya karega

1. **Hindi mein baat karega** — Vinay Hindi mein bole, RB Agent Hindi mein jawab dega.
2. **AI se jawab dega** — Gemini, Grok ya OpenRouter se, model Vinay chunega (ModelSelector wala design).
3. **Chat screen** — ChatArea / ChatInput / MessageBubble wala saaf design, jawab tukde-tukde (streaming) aayega.
4. **"Hey RB" wake-word** — RB-Ai mobile se liya gaya tareeka, on-device sunega. Porcupine key Vinay ko alag se deni hogi.
5. **Phone control** — RB Assistant ka DeviceControlPlugin pehle se laga hai: "WhatsApp kholo" par app kholega, "Call Papa" par Hindi confirmation ke baad direct call lagayega (ACTION_CALL, dialer nahi).
6. **Yaad rakhega** — projects, kaam aur pasand, lekin sirf phone ke andar encrypted storage mein.
7. **Automation (Vinay ne 29 Nov ko manga)** — YouTube, Telegram, WhatsApp aur Facebook: jab connected account par message aaye, RB Agent Vinay ko batayega ki message aaya hai aur kya jawab dena chahiye, ya Vinay khud batayega kya jawab dena hai. **Koi reply Vinay ki permission ke bina nahi bheja jayega.**

## Automation ka daira — kya karega, kya nahi

- **Batayega:** "Telegram par message aaya hai" + message kiska hai aur kya likha hai + jawab ka sujhav.
- **Bhejega sirf tab:** jab Vinay "Haan, bhej do" kahe ya khud jawab likhkar de. Bina permission ke koi message, comment ya reply nahi jayega.
- **YouTube:** upload / title / description / thumbnail / schedule — yeh alag kaam hai, is version mein nahi hai; design mein jagah rakhi hai, kaam baad mein jodega.
- **WhatsApp / Facebook:** phone par app kholkar dikhana aur message padhkar sunana — reply sirf Vinay ki haan ke baad.
- **Ye saare connections RB Agent ki Settings mein judenge** — YouTube, Telegram, WhatsApp, Facebook — har connection Vinay khud Settings se jodega ya hatayega, agent khud se koi account connect nahi karega.

## Settings — ek jagah se control

Poori detail `SETTINGS.md` mein hai. Settings screen mein ye sab hoga:
- **Connections:** YouTube, Telegram, WhatsApp, Facebook — har ek ka on/off switch, ek jagah se.
- **Automation:** Master on/off + har connection ka alag switch. Off ho to sirf jawab dega, koi message nahi batayega.
- **Security:** Encrypted storage on (off nahi ho sakta), API keys device par save nahi hoti.
- **Approvals:** Hindi confirmation on (off nahi ho sakta), Approval Panel se "Haan" ya "Na".
- **Status:** Ek nazar mein — kaun sa connection on hai, storage aur approval on hain ya nahi.

## Kahan se kya liya gaya (7 projects padhkar)

| Source | Liya gaya | Kyun |
|---|---|---|
| RB-Ai `routes/ai.ts` | AI route ka dhancha (Gemini / Grok / OpenRouter) | Baaki 6 projects mein AI route hai hi nahi |
| RB-Ai `wakeWord.ts`, `aiRouter.ts`, `RBContext.tsx` | Wake-word, model chunna, app state | RB Agent ki pehchan |
| Maxx-AI-Interface `lib/llm.ts` | Streaming AI jawab (Anthropic / Google / Groq) | Jawab tukde-tukde aaye |
| Maxx-AI-Interface `routes/chats.ts`, `routes/models.ts` | Chat history aur model list ka dhancha | Sirf dhancha — server DB aur sign-in nahi |
| Chat-Interface-Pro components | ChatArea, ChatInput, MessageBubble, ModelSelector | Chat screen ka design |
| Chat-Interface-Pro `lib/voice.ts`, `lib/markdown.ts` | Bolkar sunana, markdown dikhana | Voice wala hissa |
| Python-Project consolidator | Kuch nahi (abhi) | Yeh JS bundle banane ka tool hai, agent ka kaam nahi |

## Nahi liya gaya — aur kyun

- **Chat-Interface-Pro `lib/api.ts`** — browser se seedha provider ko API key bhejta hai. Key browser mein khul jati hai. RB Agent mein keys sirf server par, env se aayengi.
- **Chat-Interface-Pro `lib/storage.ts`** — chats aur API keys browser localStorage mein plain save karta hai. Iski jagah `secure-storage.ts` (encrypted) banaya hai.
- **MessageBubble ka `runHtml`** — chat mein aaya HTML code `window.open` karke chala deta hai. Yeh khatarnak hai — kabhi nahi milega.
- **Maxx-AI-Interface `routes/auth.ts` / sign-in** — RB Agent mein sign-in nahi hoga (Vinay ka rule).
- **RB-Ai `cloudMemory.ts`** — Firebase + Google sign-in, memory cloud par. RB Agent ki memory phone mein encrypted rahegi.
- **RB-Ai `automation.ts`** — khaali adapter hai, kuch karta nahi.
- **RBai-Flutter-Agent** — naam Flutter hai, par poori export mein ek bhi `.dart` file nahi mili (0 files). Ismein alag kuch hai hi nahi.
- **Maxx-AI-Agent, Replit-Design-Project** — duplicate template / sirf design.
- **Python-Project `webapp.py` ka `/api/tests`** — browser se server par `pytest` chalata hai. Yeh RB Agent mein kabhi nahi aayega.

## Security ke 5 points

1. **Data phone mein, encrypted** — chats, yaadein, settings phone ke andar encrypted storage mein. Server par chat history save nahi hogi.
2. **Har kaam se pehle permission** — agent kuch bhi khud se nahi karega. Sensitive kaam se pehle Hindi mein confirmation, Vinay ke "Haan" ke baad hi kaam hoga. Details `APPROVALS.md` mein hain.
3. **No sign-in** — RB Agent mein sign-in nahi hoga. Token/password kabhi code mein, kabhi chat mein, kabhi file mein khule mein nahi likhe jayenge.
4. **Keys sirf server par, env se** — API keys code mein nahi hain. AI route par secret token check hai (`secure-ai-server.ts`), CORS sirf Vinay ke app tak limited hai.
5. **Kam permission, kam khatra** — sirf wahi permission jo kaam ke liye zaroori hai (call ke liye `CALL_PHONE` + `READ_CONTACTS`). Bahar se aaya code bina padhe kabhi chalaya nahi jayega.

## Kya abhi nahi karega (saaf baat)

- APK abhi bana hua **nahi** hai — uske liye Vinay ko Lovable mein GitHub repo connect karna aur `GITHUB_TOKEN` secret daalna baki hai.
- Lovable mein kuch apply **nahi** hua hai — yeh sirf workspace mein pehla secure version hai.
- Koi bhi system 100% hack-proof **nahi** hota — yeh design hack karna bahut mushkil banata hai, impossible nahi.
- Wake-word ke liye Porcupine key abhi baki hai — Vinay ko alag se deni hogi.
- YouTube automation is version mein nahi hai — woh alag kaam hai, baad mein jodega.

## Agla kadam

1. Vinay `secure-ai-server.ts` aur `secure-storage.ts` ko check kare.
2. Lovable credits check karke RB Assistant mein pehle AI route (auth + CORS fix ke saath) manually file mein likhna.
3. Phir chat UI, phir streaming, phir wake-word.
4. Aakhir mein APK — GitHub + `GITHUB_TOKEN` ke baad, asli phone par "WhatsApp kholo" aur "Call Papa" wala test.
