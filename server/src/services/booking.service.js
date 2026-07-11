import Booking from "../models/Booking.js";

import ApiError from "../utils/ApiError.js";

export const createBookingService = async (userId, bookingData, files) => {
    const imageUrls = files?.map((file) => file.path) || [];

    const booking = await Booking.create({
      customer: userId,
      bikeModel: bookingData.bikeModel || bookingData.bikeDetails?.model || "Unknown",
      serviceType: bookingData.serviceType,
      bookingDate: bookingData.bookingDate || new Date(),
      location: bookingData.location,
      bikeDetails: bookingData.bikeDetails,
      description: bookingData.description,
      beforeImages: imageUrls,
      timeline: [
        {
          status: "Pending",
          note: "Booking Created - Waiting for mechanic",
          updatedBy: userId,
        },
      ],
    });

    // Populate customer so mechanics see details in the notification
    await booking.populate("customer", "name email phone");

    return booking;
  };

export const getBookingsByCustomer =
  async (userId) => {
    return await Booking.find({
      customer: userId,
    })
      .populate(
        "assignedMechanic",
        "name email"
      )
      .sort({
        createdAt: -1,
      });
  };

export const assignMechanicService =
  async (
    bookingId,
    mechanicId
  ) => {
    const booking =
      await Booking.findById(
        bookingId
      );

    if (!booking) {
      throw new ApiError(
        "Booking not found",
        404
      );
    }

    booking.assignedMechanic =
      mechanicId;

    booking.status =
      "Mechanic Assigned";

    booking.timeline.push({
      status:
        "Mechanic Assigned",

      note:
        "Mechanic assigned successfully",

      updatedBy: mechanicId,
    });

    await booking.save();

    return booking;
  };