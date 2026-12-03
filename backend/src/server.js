
const express = require("express");
const http = require("http");
const cors = require("cors");

const env = require("./config/env");
const webhookRoutes = require("./routes/webhook.routes");
const { initializeSocket } = require("./socket/socket");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Health check endpoint
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Unque Lead Integration API is running"
  });
});

// Webhook routes
app.use("/webhook", webhookRoutes);

// Create HTTP server
const server = http.createServer(app);

// Initialize Socket.IO
initializeSocket(server);

// Start backend server
server.listen(env.port, "0.0.0.0", () => {
  console.log(`Backend running on port ${env.port}`);
  console.log(`Webhook URL: /webhook`);
});
