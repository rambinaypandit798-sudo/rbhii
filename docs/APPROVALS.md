# RB Agent — Approvals (Permission ka Rule)

**Vinay ka sabse bada rule:** RB Agent kuch bhi khud se nahi karega. Har sensitive kaam se pehle Vinay ki permission hogi, Hindi mein.

## Har baar poochha jayega — bina "Haan" ke kaam nahi hoga

| Kaam | RB Agent kya poochhega | Vinay kya kahega |
|---|---|---|
| Kisi ko call karna | "Papa ko call karun?" | "Haan" kahe to hi call lagegi (direct ACTION_CALL) |
| Koi app kholna | "WhatsApp kholo?" | "Haan" kahe to hi app khulega |
| Koi message / reply bhejna | "Telegram par ye reply bhej dun?" + poora reply padhkar sunayega | "Haan, bhej do" kahe to hi jayega |
| Koi file badalna / delete karna | "Ye file badal dun?" | "Haan" ke baad hi badlega |
| Koi photo / video upload karna | "Ye upload kar dun?" | "Haan" ke baad hi upload hoga |
| YouTube par video upload / schedule | "Ye video upload kar dun?" | "Haan" ke baad hi hoga |
| Koi connection jodna (YouTube / Telegram / WhatsApp / Facebook) | Settings mein Vinay khud jodega | Agent khud se koi account connect nahi karega |

## Message aane par kya hoga (Automation)

1. Connected account (Telegram / WhatsApp / Facebook) par message aata hai.
2. RB Agent Vinay ko batata hai: kis ka message hai, kya likha hai, aur jawab ka sujhav kya hai.
3. Vinay khud batata hai kya reply karna hai, ya sujhav ko "Haan" kehta hai.
4. **Tabhi** reply jata hai. Vinay "Na" kahe ya kuch na kahe, to reply **nahi** jayega.

Koi reply, comment, post ya message Vinay ki permission ke bina kabhi nahi bheja jayega — yeh RB Agent ka pakka rule hai, Settings se bhi band nahi hoga.

## Bina poochhe kya kar sakta hai

- Hindi mein jawab dena, sawaal ka jawab dena.
- Chat dikhana, purani baat yaad karke batana (phone ke andar encrypted memory se).
- Settings dikhana, kaun sa connection on/off hai batana.

## Kya kabhi nahi karega

- Sign-in nahi mangega, password nahi mangega.
- Token/password code ya chat mein nahi likhega.
- Background mein chhupkar koi kaam nahi karega — jo karega, Approval Panel mein dikhega.
- Bina permission ke call, message, upload, delete — kuch nahi.

## Approval Panel

Ek hi jagah se control: RB Agent kya karna chahta hai, Vinay dekhe aur "Haan" ya "Na" kare. Jo kaam pending hai, woh panel mein dikhega; jo ho gaya, woh bhi dikhega.
