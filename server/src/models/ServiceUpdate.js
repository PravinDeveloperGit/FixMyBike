import mongoose from "mongoose";

const serviceUpdateSchema =
  new mongoose.Schema(
    {
      bookingId: {
        type:
          mongoose.Schema.Types.ObjectId,

        ref: "Booking",

        required: true,
      },

      updatedBy: {
        type:
          mongoose.Schema.Types.ObjectId,

        ref: "User",
      },

      note: String,

      images: [String],
    },
    {
      timestamps: true,
    }
  );

const ServiceUpdate = mongoose.model(
  "ServiceUpdate",
  serviceUpdateSchema
);

export default ServiceUpdate;