import mongoose from "mongoose";

const timelineSchema =
  new mongoose.Schema({
    status: String,

    note: String,

    updatedBy: {
      type:
        mongoose.Schema.Types.ObjectId,

      ref: "User",
    },

    timestamp: {
      type: Date,
      default: Date.now,
    },
  });

const bookingSchema = new mongoose.Schema(
  {
    customer: {
      type:
        mongoose.Schema.Types.ObjectId,

      ref: "User",

      required: true,
    },

    assignedMechanic: {
      type:
        mongoose.Schema.Types.ObjectId,

      ref: "User",
    },

    bikeModel: {
      type: String,
      required: true,
    },

    bikeDetails: {
      model: String,
      issueDescription: String,
    },

    description: { type: String },

    location: {
      address: { type: String },
      coordinates: { type: [Number], default: [0, 0] },
    },

    serviceType: {
      type: String,
      required: true,
    },

    bookingDate: {
      type: Date,
      required: true,
    },

    status: {
      type: String,
      enum: [
        "Pending",
        "Accepted",
        "Mechanic Assigned",
        "Arrived",
        "In Progress",
        "Completed",
        "Cancelled",
      ],
      default: "Pending",
    },

    beforeImages: [String],

    afterImages: [String],

    invoice: {
      partsCost: { type: Number, default: 0 },
      laborCost: { type: Number, default: 0 },
      totalAmount: { type: Number, default: 0 },
      partsDetails: { type: String, default: "" },
    },

    review: {
      rating: { type: Number, min: 1, max: 5 },
      text: { type: String, default: "" },
      shownOnLandingPage: { type: Boolean, default: false },
    },

    timeline: [timelineSchema],
  },
  {
    timestamps: true,
  }
);

const Booking = mongoose.model(
  "Booking",
  bookingSchema
);

export default Booking;