
require("dotenv").config();

const env = {
  port: process.env.PORT || 5000,
  verifyToken: process.env.VERIFY_TOKEN,
  metaAppId: process.env.META_APP_ID,
  metaAppSecret: process.env.META_APP_SECRET,
  metaPageId: process.env.META_PAGE_ID,
  metaPageName: process.env.META_PAGE_NAME,
  metaPageAccessToken: process.env.META_PAGE_ACCESS_TOKEN,
  metaGraphApiVersion: process.env.META_GRAPH_API_VERSION,
};

module.exports = env;
