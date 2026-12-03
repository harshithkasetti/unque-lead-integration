
const env = require("../config/env");

async function getLeadDetails(leadId) {
  const url = new URL(
    `https://graph.facebook.com/${env.metaGraphApiVersion}/${leadId}`
  );

  url.searchParams.set("fields", "id,created_time,field_data");
  url.searchParams.set("access_token", env.metaPageAccessToken);

  const response = await fetch(url);

  const result = await response.json();

  if (!response.ok) {
    throw new Error(
      result.error?.message || "Unable to retrieve lead details"
    );
  }

  return result;
}

module.exports = { getLeadDetails };
