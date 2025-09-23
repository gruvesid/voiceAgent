import twilio from "twilio";
import axios from "axios";
import qs from "qs";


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

  const twiml = new twilio.twiml.VoiceResponse();

  twiml.gather(
    {
      input: "speech",
      action: "/api/process-speech",
      speechTimeout: "auto"
    },
    gatherNode => {
      gatherNode.say(
        {
          voice: "Polly.Joanna",  // 👈 Natural American Female voice
          language: "en-US"
        },
        "Hello, you are connected to the Warranty Claim Agent. How can I help you today?"
      );
    }
  );

  res.setHeader("Content-Type", "text/xml");
  res.status(200).send(twiml.toString());
}
