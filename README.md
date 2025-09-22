# 📞 Agentforce Voice Bot

Turn your Salesforce Agentforce chatbot into a phone-call-based **voice assistant** using Twilio.

---

## 🚀 Setup

### 1. Prerequisites
- Salesforce Developer Org or Sandbox
- Twilio account with a voice-enabled number
- Node.js 18+
- ngrok (for local testing)

---

### 2. Salesforce Setup
1. In Salesforce → Setup → App Manager → New Connected App.
2. Enable OAuth:
   - Callback: https://login.salesforce.com/services/oauth2/callback
   - Scopes: full, api
3. Save → copy Consumer Key + Secret.
4. Deploy `salesforce/AgentforceVoiceAPI.cls` (Apex class).
   - Endpoint: `/services/apexrest/agentforce`

---

### 3. Local Setup
```bash
git clone https://github.com/your-username/agentforce-voice-bot.git
cd agentforce-voice-bot
npm install
cp .env.example .env
```

Edit `.env` with Salesforce + Twilio credentials.

---

### 4. Run
```bash
node index.js
```

Expose with ngrok:
```bash
ngrok http 3000
```

Copy the HTTPS URL.

---

### 5. Twilio Setup
- In Twilio Console → Phone Numbers → Manage Numbers → Voice & Fax.
- Set **A Call Comes In** → Webhook → `<your-ngrok-url>/voice`.

---

### 6. Test
- Call your Twilio number.
- Speak → Agentforce responds → voice plays back.

---

## 🔮 Next Steps
- Replace demo logic in Apex with real Agentforce bot call.
- Deploy Node.js app to Heroku/Render for production.
- Use Amazon Polly / Google TTS for natural voices.
