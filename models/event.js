const mongoose = require("mongoose");

const eventSchema = new mongoose.Schema(
  {
    title: {
        type: String,
        required: true,
        trim: true,
    },         
    description:{
        type: String,
        required: true,
        trim: true,
    },    
    date: {
        type: Date,
        required: true,
    },            
    location: {
        type: String,
        required: true,
    },      
    // Fixed price per event (used for ticket purchase)
    price: {
      type: Number,
      required: true,
      min: 0,
      default: 50,
    },

    // Optional image for event cards. If not provided, UI will use a placeholder.
    imageUrl: {
      type: String,
      trim: true,
      default: "",
    },
    isActive: {
        type: Boolean,
        default: true
    }, 
  },
  { timestamps: true }
);

const Event = mongoose.model("Event", eventSchema)
module.exports = Event