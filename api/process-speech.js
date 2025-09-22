import twilio from "twilio";
import axios from "axios";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).send("Method Not Allowed");
  }

  const userText = req.body.SpeechResult;

  try {
    // Call the public Salesforce Site endpoint directly (no auth)
    const responseSF = await axios.post(
      "https://gr1753767932884.my.site.com/services/apexrest/agentforce",
      { query: userText },
      { headers: { "Content-Type": "application/json" } } // JSON body
    );

    const agentReply = responseSF.data.reply || "Sorry, I could not understand.";

    const twiml = new twilio.twiml.VoiceResponse();
    twiml.say(agentReply);
    twiml.redirect("/api/voice");

    res.setHeader("Content-Type", "text/xml");
    res.status(200).send(twiml.toString());
  } catch (error) {
    console.error("Error calling Salesforce:", error.message);
    res.status(500).send("Internal Server Error");
  }
}
