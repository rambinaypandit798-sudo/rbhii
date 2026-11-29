# RB Agent — Settings

**Vinay ke liye | 29 November 2026**
**Status:** Settings screen ka design hai — screen bani hui **nahi** hai, Lovable mein apply **nahi** hua hai, APK bana hua **nahi** hai.

RB Agent ki saari connections, automation aur security — sab ek jagah, Settings screen mein. Agent khud se koi account connect nahi karega; har connection Vinay khud Settings se jodega ya hatayega.

## 1. Connections — kaun sa account juda hai

Har connection ke saamne on/off switch hoga, aur neeche uski haalat likhi hogi (Connected / Not connected / Off).

| Connection | On karne par kya hoga | Off karne par |
|---|---|---|
| **YouTube** | Video upload, title, description, thumbnail, schedule — Vinay ki permission se | Kuch upload/schedule nahi hoga |
| **Telegram** | Message aane par Vinay ko batayega, reply ka sujhav dega | Koi message nahi padhega, koi reply nahi |
| **WhatsApp** | Message aane par Vinay ko batayega, reply ka sujhav dega | Koi message nahi padhega, koi reply nahi |
| **Facebook** | Message / notification aane par Vinay ko batayega | Kuch nahi padhega, kuch post nahi karega |

- Connection jodne ke liye Vinay ko us app/account mein khud login karna hoga — password RB Agent kabhi nahi mangega, kabhi save nahi karega.
- Koi bhi connection hatane par uska data bhi phone se delete ho jayega (encrypted storage se).

## 2. Automation — sab kuch handle kare

- **Automation on/off:** Ek master switch — off ho to RB Agent sirf jawab dega, koi message batayega nahi, koi reply ka sujhav nahi dega.
- **Har connection ka alag switch:** Telegram on, WhatsApp off — aise alag-alag set kar sakte hain.
- **Message aane par:** RB Agent batayega — kis ka message hai, kya likha hai, jawab ka sujhav kya hai. Vinay khud batayega kya reply karna hai.
- **Reply bhejne ka rule (pakka):** Koi reply Vinay ki permission ke bina kabhi nahi jayega. Vinay "Haan, bhej do" kahe to hi jayega. Ye rule Settings se bhi band nahi hoga.

## 3. Security — data kaise surakshit rahega

- **Encrypted storage:** On hai — chats aur yaadein phone ke andar encrypted save hongi. Ise off nahi kiya ja sakta.
- **API keys:** Device par save nahi hoti — keys sirf server par env / Secrets mein rahengi. Settings mein keys dikhengi nahi, likhi nahi jayengi.
- **AI server token:** `RB_AGENT_TOKEN` sirf server par hai; Settings mein sirf "Set hai / Set nahi hai" dikhega, value kabhi nahi dikhegi.
- **Wake-word key:** Porcupine key Vinay ko alag se deni hogi — bina uske "Hey RB" kaam nahi karega.

## 4. Approvals — har kaam se pehle poochna

- **Hindi confirmation:** On hai — har sensitive kaam se pehle Hindi mein poochha jayega ("Papa ko call karun?"). Ise off nahi kiya ja sakta.
- **Approval Panel:** Ek hi jagah se dekho — agent kya karna chahta hai, "Haan" ya "Na" karo.
- **No sign-in:** RB Agent mein sign-in nahi hoga — ye Settings mein bhi option nahi hoga.

## 5. Status — ek nazar mein

Settings ke upar ek chhota status hoga:
- RB Agent: on
- Kaun se connections on hain (jaise: Telegram on, WhatsApp off)
- Encrypted storage: on
- Approval: on

## Kya Settings mein nahi hoga

- Password / token likhne ki jagah nahi hogi.
- "100% hack-proof" ka koi vaada nahi hoga — koi system 100% hack-proof nahi hota.
- Koi aisa switch nahi hoga jisse bina permission ke reply bheja ja sake.
