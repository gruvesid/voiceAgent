import twilio from "twilio";
import axios from "axios";
import qs from "qs";

let salesforceToken = null;
let instanceUrl = "https://gr1753767932884.my.salesforce.com"; // your org URL

// store session between calls
let sessionId = null;

async function loginToSalesforce() {
  if (salesforceToken) return salesforceToken; // reuse if already valid

  const url = `${instanceUrl}/services/oauth2/token`;
  console.log("instanceUrl " + url);

  const params = {
    grant_type: "client_credentials",
    client_id: "3MVG9LjfaBmM3Lgv9LM6NQhQ2CMUwy6EK.2SYs4zNkIQASzxFINNCRRZuWZC3NLIKeEYMzLPRwoKtkRmROYXv",
    client_secret: "CF9396EAB349309095C2F3A7DC51699A6BD804E904620A7BF3D211D67E2193B6"
  };

  const response = await axios.post(url, qs.stringify(params), {
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
  });

  salesforceToken = response.data.access_token;
  console.log("salesforceToken " + salesforceToken);

  return salesforceToken;
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).send("Method Not Allowed");
  }

  const userText = req.body.SpeechResult;
  console.log(" userText " + userText);

  const token = await loginToSalesforce();

  // Build payload to send session along
  const payload = {
    query: userText,
    session: sessionId || ""
  };

  console.log("userText payload string:", JSON.stringify(payload));  // logs as a JSON string


  const responseSF = await axios.post(
  `${instanceUrl}/services/apexrest/agentforce`,
  JSON.stringify(payload),   // ensure raw JSON body
  {
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json"  // force JSON
    }
  }
);


  console.log("Agent Response :", responseSF.data.AgentResponse);  // logs as a JSON string
  console.log("Agent Session ID :", responseSF.data.Session);  // logs as a JSON string


  // Extract both Session and AgentResponse
  const agentReply = responseSF.data.AgentResponse || "Sorry, I could not understand.";
  sessionId = responseSF.data.Session || sessionId;

  console.log("Session: " + sessionId + " | Reply: " + agentReply);

  // Build TwiML
  const twiml = new twilio.twiml.VoiceResponse();
  twiml.say(agentReply);

  twiml.gather({
    input: "speech",
    action: "/api/process-speech",
    speechTimeout: "auto"
  }).say("Please go ahead.");

  // Send XML back to Twilio
  res.setHeader("Content-Type", "text/xml");
  res.status(200).send(twiml.toString());
}
