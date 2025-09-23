import twilio from "twilio";
import axios from "axios";
import qs from "qs";

let salesforceToken = null;
let instanceUrl = "https://gr1753767932884.my.salesforce.com"; // fixed instance from your Apex

async function loginToSalesforce() {
  const url = `${instanceUrl}/services/oauth2/token`;

  const params = {
    grant_type: "client_credentials",
    client_id: process.env.SF_CLIENT_ID, // same consumer key as Apex
    client_secret: process.env.SF_CLIENT_SECRET // same consumer secret as Apex
  };

  const data = qs.stringify(params, { encode: false });

  const response = await axios.post(url, data, {
    headers: {
      "Content-Type": "application/x-www-form-urlencoded"
    }
  });

  salesforceToken = response.data.access_token;
  return instanceUrl; // always return fixed instance
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).send("Method Not Allowed");
  }

  const userText = req.body.SpeechResult;

  if (!salesforceToken) {
    await loginToSalesforce();
  }

  try {
    const responseSF = await axios.post(
      `${instanceUrl}/services/apexrest/agentforce`,
      { query: userText },
      { headers: { Authorization: `Bearer ${salesforceToken}` } }
    );

    const agentReply =
      responseSF.data.reply || "Sorry, I could not understand.";

    const twiml = new twilio.twiml.VoiceResponse();
    twiml.say(agentReply);
    twiml.redirect("/api/voice");

    res.setHeader("Content-Type", "text/xml");
    res.status(200).send(twiml.toString());
  } catch (err) {
    console.error("Error calling Salesforce:", err?.response?.data || err);
    res.status(500).send("Error communicating with Salesforce");
  }
}
