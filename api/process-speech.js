import twilio from "twilio";
import axios from "axios";
import qs from "qs";

let salesforceToken = null;
let instanceUrl = "https://gr1753767932884.my.salesforce.com"; // your org URL

async function loginToSalesforce() {
  if (salesforceToken) return salesforceToken; // reuse if already valid

  const url = `${instanceUrl}/services/oauth2/token`;
  console.log(" WOW url " + url);

  const params = {
    grant_type: "client_credentials",
    client_id:
      "3MVG9LjfaBmM3Lgv9LM6NQhQ2CMUwy6EK.2SYs4zNkIQASzxFINNCRRZuWZC3NLIKeEYMzLPRwoKtkRmROYXv",
    client_secret:
      "CF9396EAB349309095C2F3A7DC51699A6BD804E904620A7BF3D211D67E2193B6",
  };

  const response = await axios.post(url, qs.stringify(params), {
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
  });

  salesforceToken = response.data.access_token;
  console.log(" WOW salesforceToken " + salesforceToken);

  return salesforceToken;
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).send("Method Not Allowed");
  }

  const userText = req.body.SpeechResult;
  console.log(" WOW " + userText);

  const token = await loginToSalesforce();

  let agentReply = "Sorry, I could not understand.";
  try {
    const responseSF = await axios.post(
      `${instanceUrl}/services/apexrest/agentforce`,
      { query: userText },
      { headers: { Authorization: `Bearer ${token}` } }
    );

    agentReply = responseSF.data.reply || agentReply;
  } catch (err) {
    console.error("Salesforce call failed:", err.message);
  }

  // Build TwiML
  const twiml = new twilio.twiml.VoiceResponse();

  // Speak Salesforce Agent reply with natural American voice
  twiml.say(
    {
      voice: "Polly.Joanna", // natural US female (you can change to Polly.Matthew for male)
      language: "en-US",
    },
    agentReply
  );

  // Prompt for more input again (no extra "You can continue...")
  twiml.gather(
    {
      input: "speech",
      action: "/api/process-speech",
      speechTimeout: "auto",
    },
    gatherNode => {
      gatherNode.say(
        {
          voice: "Polly.Joanna",
          language: "en-US",
        },
        "Please go ahead."
      );
    }
  );

  // Send XML back to Twilio
  res.setHeader("Content-Type", "text/xml");
  res.status(200).send(twiml.toString());
}
