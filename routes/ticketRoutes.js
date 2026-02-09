const router = require("express").Router();
const ticketController = require("../controllers/ticketController");
const { protect } = require("../middleware/authMiddleware");
const { restrictTo } = require("../middleware/roleMiddleware");

// Admin can see all tickets
router.get("/", protect, restrictTo("admin"), ticketController.getTickets);

// Any logged-in user can see their own tickets
router.get("/me", protect, ticketController.getMyTickets);

// Any logged-in user can create a ticket for themselves (admin can also create)
router.post("/", protect, ticketController.createTicket);

// Ticket access: owner or admin
router.get("/:id", protect, ticketController.getTicketById);
router.put("/:id", protect, ticketController.updateTicket);
router.delete("/:id", protect, ticketController.deleteTicket);

module.exports = router;
