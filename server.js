const http = require("node:http");

const cors = require("cors");
const dotenv = require("dotenv");
const express = require("express");
const { WebSocketServer } = require("ws");

const incidentsRouter = require("./routes/incidents");
const statusRouter = require("./routes/status");
const startTrafficBroadcast = require("./sockets/traffic");

dotenv.config();

const DEFAULT_PORT = 5000;
const PORT = Number.parseInt(process.env.PORT || `${DEFAULT_PORT}`, 10);
const FRONTEND_ORIGIN = process.env.FRONTEND_ORIGIN || "http://localhost:3000";

const app = express();

app.use(
  cors({
    origin: FRONTEND_ORIGIN,
  }),
);
app.use(express.json());

app.use("/api/status", statusRouter);
app.use("/api/incidents", incidentsRouter);

const server = http.createServer(app);
const wss = new WebSocketServer({ server });

startTrafficBroadcast(wss);

function startServer(port = PORT) {
  return server.listen(port, () => {
    console.log(`AEGIS backend running on port ${port}`);
  });
}

function shutdown() {
  wss.close();
  server.close();
}

if (require.main === module) {
  startServer();

  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}

module.exports = {
  app,
  server,
  wss,
  startServer,
};
