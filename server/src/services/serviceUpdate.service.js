import Booking from "../models/Booking.js";

import ServiceUpdate from "../models/ServiceUpdate.js";

import ApiError from "../utils/ApiError.js";

import { getIO } from "../config/socket.js";

export const updateBookingStatusService =
  async (
    bookingId,
    userId,
    status,
    note,
    files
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

    const imageUrls =
      files?.map((file) => file.path) ||
      [];

    booking.status = status;

    booking.timeline.push({
      status,

      note,

      updatedBy: userId,
    });

    if (imageUrls.length > 0) {
      booking.afterImages.push(
        ...imageUrls
      );
    }

    await booking.save();

    await ServiceUpdate.create({
      bookingId,

      updatedBy: userId,

      note,

      images: imageUrls,
    });

    const io = getIO();

    io.emit("bookingUpdated", {
      bookingId,

      status,

      note,
    });

    return booking;
  };