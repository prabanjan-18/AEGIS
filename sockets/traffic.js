const { WebSocket } = require("ws");
const si = require("systeminformation");

function round(value) {
  return Math.round(value * 100) / 100;
}

async function buildTrafficSnapshot() {
  const [cpu, networkStats] = await Promise.all([
    si.currentLoad(),
    si.networkStats(),
  ]);

  return {
    type: "traffic:update",
    timestamp: new Date().toISOString(),
    cpuUsagePercent: round(cpu.currentLoad),
    connections: networkStats.map((stat) => ({
      interface: stat.iface,
      rxBytes: stat.rx_bytes,
      txBytes: stat.tx_bytes,
      rxPackets: stat.rx_packets,
      txPackets: stat.tx_packets,
    })),
  };
}

function startTrafficBroadcast(wss) {
  let intervalId = null;

  async function sendSnapshot(socket) {
    const payload = JSON.stringify(await buildTrafficSnapshot());
    socket.send(payload);
  }

  async function broadcastSnapshot() {
    if (wss.clients.size === 0) {
      return;
    }

    const payload = JSON.stringify(await buildTrafficSnapshot());

    for (const client of wss.clients) {
      if (client.readyState === WebSocket.OPEN) {
        client.send(payload);
      }
    }
  }

  function startBroadcasting() {
    if (intervalId) {
      return;
    }

    intervalId = setInterval(() => {
      void broadcastSnapshot().catch((error) => {
        console.error("AEGIS traffic broadcast failed", error);
      });
    }, 2000);
  }

  function stopBroadcastingIfIdle() {
    if (wss.clients.size === 0 && intervalId) {
      clearInterval(intervalId);
      intervalId = null;
    }
  }

  wss.on("connection", (socket) => {
    startBroadcasting();

    void sendSnapshot(socket).catch((error) => {
      console.error("AEGIS traffic snapshot failed", error);
    });

    socket.on("close", () => {
      stopBroadcastingIfIdle();
    });
  });

  wss.on("close", () => {
    if (intervalId) {
      clearInterval(intervalId);
      intervalId = null;
    }
  });
}

module.exports = startTrafficBroadcast;
