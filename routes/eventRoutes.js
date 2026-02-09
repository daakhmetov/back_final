const router = require("express").Router();
const eventController = require("../controllers/eventController");
const { protect } = require("../middleware/authMiddleware");
const { restrictTo } = require("../middleware/roleMiddleware");

router.get("/", eventController.getEvents);
router.get("/:id", eventController.getEventById);

router.post("/", protect, restrictTo("admin"), eventController.createEvent);
router.put("/:id", protect, restrictTo("admin"), eventController.updateEvent);
router.delete("/:id", protect, restrictTo("admin"), eventController.deleteEvent);

module.exports = router;
