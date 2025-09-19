const express = require("express");
const Booking = require("../models/Booking");
const Event = require("../models/Event");
const router = express.Router();

// Get all bookings 
router.get("/", async (req, res) => {
  try {
    const bookings = await Booking.find().populate("eventId");
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Create new booking for event 
router.post("/", async (req, res) => {
  try {
    const { eventId, userName, tickets, note } = req.body;

    // Check if event exists
    const event = await Event.findById(eventId);
    if (!event) return res.status(404).json({ message: "Event not found" });

    // Check if enough capacity is available 
    if (event.remainingCapacity < tickets) {
      return res.status(400).json({ message: "Not enough seats available" });
    }

    // Reduce remaining capacity
    event.remainingCapacity -= tickets;
    await event.save();

    // Create booking
    const newBooking = new Booking({ eventId, userName, tickets, note });
    await newBooking.save();

    res.status(201).json({
      message: "Booking successful",
      booking: newBooking
    });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Delete booking
router.delete("/:id", async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ message: "Booking not found" });

    // Restore capacity back to event
    const event = await Event.findById(booking.eventId);
    if (event) {
      event.remainingCapacity += booking.tickets;
      await event.save();
    }

    await booking.deleteOne();
    res.json({ message: "Booking deleted and seats restored" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
