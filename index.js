const express = require("express");
const bodyParser = require("body-parser");
const twilio = require("twilio");
const axios = require("axios");
require("dotenv").config();

const app = express();
app.use(bodyParser.urlencoded({ extended: false }));

let salesforceToken = null;

// 1. Login to Salesforce
async function loginToSalesforce() {
  const url = "https://login.salesforce.com/services/oauth2/token";
  const params = new URLSearchParams();
  params.append("grant_type", "password");
  params.append("client_id", process.env.SF_CLIENT_ID);
  params.append("client_secret", process.env.SF_CLIENT_SECRET);
  params.append("username", process.env.SF_USERNAME);
  params.append("password", process.env.SF_PASSWORD + process.env.SF_TOKEN);

  const response = await axios.post(url, params);
  salesforceToken = response.data.access_token;
  return response.data.instance_url;
}

// 2. Incoming call
app.post("/voice", async (req, res) => {
  const twiml = new twilio.twiml.VoiceResponse();
  twiml.gather({
    input: "speech",
    action: "/process-speech",
    speechTimeout: "auto"
  }).say("Hello, you are connected to Salesforce Agent. Please say something.");
  res.type("text/xml");
  res.send(twiml.toString());
});

// 3. Process speech
app.post("/process-speech", async (req, res) => {
  const userText = req.body.SpeechResult;

  const instanceUrl = await loginToSalesforce();

  const response = await axios.post(
    `${instanceUrl}/services/apexrest/agentforce`,
    { query: userText },
    { headers: { Authorization: `Bearer ${salesforceToken}` } }
  );

  const agentReply = response.data.reply || "Sorry, I could not understand.";

  const twiml = new twilio.twiml.VoiceResponse();
  twiml.say(agentReply);
  twiml.redirect("/voice");

  res.type("text/xml");
  res.send(twiml.toString());
});

app.listen(3000, () => console.log("🚀 Server running on http://localhost:3000"));
