const Ticket = require("../models/ticket");
const Event = require("../models/event");

function isAdmin(req) {
  return req.user && req.user.role === "admin";
}

function isOwner(req, ticket) {
  return ticket.userId && ticket.userId.toString() === req.user.id;
}

exports.createTicket = async (req, res, next) => {
  try {
    const { eventId, price, userId } = req.body;

    // Users can only create tickets for themselves. Admins may optionally specify userId.
    const ownerId = isAdmin(req) && userId ? userId : req.user.id;

    if (!eventId) {
      return res.status(400).json({ status: "error", message: "eventId is required" });
    }

    // Ensure the event exists
    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({ status: "error", message: "Event not found" });
    }

    if (price === undefined || price === null || Number.isNaN(Number(price))) {
      return res.status(400).json({ status: "error", message: "price is required and must be a number" });
    }

    const ticket = await Ticket.create({
      userId: ownerId,
      eventId,
      price: Number(price),
    });

    const populated = await Ticket.findById(ticket._id)
      .populate("userId", "email role")
      .populate("eventId", "title date location");

    res.status(201).json({ status: "success", data: { ticket: populated } });
  } catch (err) {
    next(err);
  }
};

exports.getTickets = async (req, res, next) => {
  try {
    const tickets = await Ticket.find()
      .populate("userId", "email role")
      .populate("eventId", "title date location");

    res.status(200).json({ status: "success", results: tickets.length, data: { tickets } });
  } catch (err) {
    next(err);
  }
};

exports.getMyTickets = async (req, res, next) => {
  try {
    const tickets = await Ticket.find({ userId: req.user.id })
      .populate("eventId", "title date location")
      .sort({ createdAt: -1 });

    res.status(200).json({ status: "success", results: tickets.length, data: { tickets } });
  } catch (err) {
    next(err);
  }
};

exports.getTicketById = async (req, res, next) => {
  try {
    const ticket = await Ticket.findById(req.params.id)
      .populate("userId", "email role")
      .populate("eventId", "title date location");

    if (!ticket) return res.status(404).json({ message: "Ticket not found" });

    if (!isAdmin(req) && !isOwner(req, ticket)) {
      return res.status(403).json({ message: "Forbidden" });
    }

    res.status(200).json({ status: "success", data: { ticket } });
  } catch (err) {
    next(err);
  }
};

exports.updateTicket = async (req, res, next) => {
  try {
    const existing = await Ticket.findById(req.params.id);
    if (!existing) return res.status(404).json({ message: "Ticket not found" });

    if (!isAdmin(req) && !isOwner(req, existing)) {
      return res.status(403).json({ message: "Forbidden" });
    }

    // Regular users should not be able to change ownership.
    const update = { ...req.body };
    if (!isAdmin(req)) {
      delete update.userId;
    }

    const ticket = await Ticket.findByIdAndUpdate(req.params.id, update, {
      new: true,
      runValidators: true,
    })
      .populate("userId", "email role")
      .populate("eventId", "title date location");

    res.status(200).json({ status: "success", data: { ticket } });
  } catch (err) {
    next(err);
  }
};

exports.deleteTicket = async (req, res, next) => {
  try {
    const ticket = await Ticket.findById(req.params.id);
    if (!ticket) return res.status(404).json({ message: "Ticket not found" });

    if (!isAdmin(req) && !isOwner(req, ticket)) {
      return res.status(403).json({ message: "Forbidden" });
    }

    await Ticket.findByIdAndDelete(req.params.id);
    res.status(204).json({ status: "success", data: null });
  } catch (err) {
    next(err);
  }
};
