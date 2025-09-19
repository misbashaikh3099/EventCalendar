const express = require("express");
const router = express.Router();
const Event = require("../models/Event");

// POST - Create Event
router.post("/", async (req, res) => {
  try {
    const { title, description, date, time, location, image, capacity } = req.body;

    // Validation: Only one event per location per day
    const existingEvent = await Event.findOne({ date, location });
    if (existingEvent) {
      return res.status(400).json({
        message: "Event already exists for this location on this date.",
        existingEvent //  send back details of the conflicting event too
      });
    }

    const newEvent = new Event({
      title,
      description,
      date,
      time,
      location,
      image,
      capacity,
      remainingCapacity: capacity,
    });

    await newEvent.save();
    res.status(201).json(newEvent);
  } catch (error) {
    res.status(500).json({
      message: "Error creating event",
      error: error.message // send error details
    });
  }
});

// GET - Fetch Events (Optionally filter by date)
router.get("/", async (req, res) => {
  try {
    const { date } = req.query;
    let events;
    if (date) {
      events = await Event.find({ date });
    } else {
      events = await Event.find();
    }
    res.json(events);
  } catch (error) {
    res.status(500).json({
      message: "Error fetching events",
      error: error.message //  send error details
    });
  }
});

module.exports = router;
