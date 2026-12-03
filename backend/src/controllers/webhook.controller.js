
const env = require("../config/env");
const { getLeadDetails } = require("../services/metaLead.service");
const { broadcastNewLead } = require("../socket/socket");

// Verify Meta webhook subscription
function verifyWebhook(req, res) {
  console.log("Webhook POST received!");
console.log("Webhook body:", JSON.stringify(req.body, null, 2));
  const mode = req.query["hub.mode"];
  const token = req.query["hub.verify_token"];
  const challenge = req.query["hub.challenge"];

  if (mode === "subscribe" && token === env.verifyToken) {
    console.log("Meta webhook verified successfully");
    return res.status(200).send(challenge);
  }

  console.log("Webhook verification failed");
  return res.sendStatus(403);
}

// Receive lead notifications from Meta
function receiveWebhook(req, res) {
  console.log("WEBHOOK POST RECEIVED!");
console.log("Webhook body:", JSON.stringify(req.body, null, 2));
  const body = req.body;

  if (body.object !== "page") {
    return res.sendStatus(404);
  }

  // Acknowledge Meta immediately
  res.status(200).send("EVENT_RECEIVED");

  const entries = body.entry || [];

  entries.forEach((entry) => {
    const changes = entry.changes || [];

    changes.forEach(async (change) => {
      if (change.field !== "leadgen") return;

      const leadId = change.value?.leadgen_id;
      console.log("Lead ID received:", leadId);
      console.log("Fetching lead details from Meta...");

      if (!leadId) return;

      try {
        const lead = await getLeadDetails(leadId);

        console.log("New lead received:", lead.id);

        broadcastNewLead(lead);
      } catch (error) {
        console.error("Lead retrieval failed:", error.message);
      }
    });
  });
}

module.exports = {
  verifyWebhook,
  receiveWebhook
};
