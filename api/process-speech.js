import twilio from "twilio";
import axios from "axios";

let salesforceToken = null;

async function loginToSalesforce() {
  const url = "https://login.salesforce.com/services/oauth2/token";
  const params = new URLSearchParams();
  params.append("grant_type", "password");
  params.append("client_id", process.env.SF_CLIENT_ID);
  params.append("client_secret", process.env.SF_CLIENT_SECRET);
  params.append("username","siddhrajsinh.atodaria@gruve.ai.automotive.demo");
  params.append("password","Kpit@448940co9AJ2kKr8nB5JQJl9K2Cm");

  const response = await axios.post(url, params);
  salesforceToken = response.data.access_token;
  return response.data.instance_url;
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).send("Method Not Allowed");
  }

  const userText = req.body.SpeechResult;

  const instanceUrl = await loginToSalesforce();

  const responseSF = await axios.post(
    `${instanceUrl}/services/apexrest/agentforce`,
    { query: userText },
    { headers: { Authorization: `Bearer ${salesforceToken}` } }
  );

  //const agentReply = responseSF.data.reply || "Sorry, I could not understand.";

  const twiml = new twilio.twiml.VoiceResponse();
  twiml.say(userText);
  twiml.redirect("/api/voice");

  res.setHeader("Content-Type", "text/xml");
  res.status(200).send(twiml.toString());
}
