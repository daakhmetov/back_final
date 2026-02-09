const mongoose = require("mongoose");

const ticketSchema = new mongoose.Schema({
    userId : {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },
    eventId : {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Event",
        required: true,
    },
    price: {
        type: Number,
        required: true
    },
}, {
    timestamps: true,
})

const Ticket = mongoose.model("Ticket", ticketSchema)
module.exports = Ticket