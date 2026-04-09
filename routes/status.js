const express = require("express");
const si = require("systeminformation");

const router = express.Router();

function round(value) {
  return Math.round(value * 100) / 100;
}

router.get("/", async (req, res, next) => {
  try {
    const [cpu, memory, networkStats, time] = await Promise.all([
      si.currentLoad(),
      si.mem(),
      si.networkStats(),
      si.time(),
    ]);

    res.json({
      service: "AEGIS backend",
      status: "ok",
      timestamp: new Date().toISOString(),
      uptimeSeconds: time.uptime,
      cpu: {
        usagePercent: round(cpu.currentLoad),
        cores: cpu.cpus.length,
      },
      memory: {
        total: memory.total,
        used: memory.used,
        usedPercent: round((memory.used / memory.total) * 100),
      },
      network: networkStats.map((stat) => ({
        interface: stat.iface,
        rxBytes: stat.rx_bytes,
        txBytes: stat.tx_bytes,
        rxPackets: stat.rx_packets,
        txPackets: stat.tx_packets,
      })),
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
