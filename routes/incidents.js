const express = require("express");

const {
  createIncident,
  getIncidentById,
  getIncidents,
} = require("../data/incidents");

const router = express.Router();

router.get("/", (req, res) => {
  res.json({
    count: getIncidents().length,
    incidents: getIncidents(),
  });
});

router.get("/:id", (req, res) => {
  const incident = getIncidentById(req.params.id);

  if (!incident) {
    return res.status(404).json({
      message: "Incident not found",
    });
  }

  return res.json(incident);
});

router.post("/", async (req, res, next) => {
  try {
    const incident = await createIncident(req.body);

    res.status(201).json(incident);
  } catch (error) {
    next(error);
  }
});

module.exports = router;
