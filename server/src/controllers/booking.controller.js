import Booking from "../models/Booking.js";

import {
  createBookingService,
  getBookingsByCustomer,
  assignMechanicService,
} from "../services/booking.service.js";

import { successResponse } from "../utils/response.js";
import { getIO } from "../config/socket.js";
import { uploadBuffersToCloudinary } from "../middlewares/upload.middleware.js";

export const createBooking = async (
  req,
  res,
  next
) => {
  try {
    const booking =
      await createBookingService(
        req.user._id,
        req.body,
        req.files
      );

    // Emit real-time notification to all mechanics
    getIO().to("mechanics").emit("newBookingRequest", booking);

    successResponse(
      res,
      "Booking created successfully",
      booking,
      201
    );
  } catch (error) {
    next(error);
  }
};

export const getCustomerBookings =
  async (req, res, next) => {
    try {
      const bookings =
        await getBookingsByCustomer(
          req.user._id
        );

      successResponse(
        res,
        "Bookings fetched successfully",
        bookings
      );
    } catch (error) {
      next(error);
    }
  };

export const getAssignedBookings = async (req, res, next) => {
    try {
      const bookings = await Booking.find({
        assignedMechanic: req.user._id,
        status: { $nin: ["Completed", "Cancelled"] },
      })
        .populate("customer", "name email phone")
        .sort({ createdAt: -1 });

      successResponse(res, "Assigned bookings fetched", bookings);
    } catch (error) {
      next(error);
    }
  };

export const getMechanicHistory = async (req, res, next) => {
  try {
    const bookings = await Booking.find({
      assignedMechanic: req.user._id,
      status: { $in: ["Completed", "Cancelled"] },
    })
      .populate("customer", "name email phone")
      .sort({ updatedAt: -1 });

    successResponse(res, "Mechanic history fetched", bookings);
  } catch (error) {
    next(error);
  }
};

export const getPendingBookings = async (req, res, next) => {
  try {
    const bookings = await Booking.find({ status: "Pending" })
      .populate("customer", "name email phone")
      .sort({ createdAt: -1 });

    successResponse(res, "Pending bookings fetched", bookings);
  } catch (error) {
    next(error);
  }
};

export const assignMechanic =
  async (req, res, next) => {
    try {
      const booking =
        await assignMechanicService(
          req.params.id,
          req.body.mechanicId
        );

      successResponse(
        res,
        "Mechanic assigned successfully",
        booking
      );
    } catch (error) {
      next(error);
    }
  };

export const cancelBooking = async (
  req,
  res,
  next
) => {
  try {
    const booking =
      await Booking.findById(
        req.params.id
      );

    if (!booking) {
      return res.status(404).json({
        success: false,

        message:
          "Booking not found",
      });
    }

    booking.status = "Cancelled";

    booking.timeline.push({
      status: "Cancelled",

      note:
        "Booking cancelled by customer",

      updatedBy: req.user._id,
    });

    await booking.save();

    successResponse(
      res,
      "Booking cancelled successfully",
      booking
    );
  } catch (error) {
    next(error);
  }
};

export const acceptBooking = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({ success: false, message: "Booking not found" });
    }

    if (booking.status !== "Pending") {
      return res.status(400).json({ success: false, message: "Booking is no longer available" });
    }

    booking.assignedMechanic = req.user._id;
    booking.status = "Accepted";
    booking.timeline.push({
      status: "Accepted",
      note: "Booking accepted by mechanic",
      updatedBy: req.user._id,
    });

    await booking.save();

    // Broadcast to the specific booking room so customer gets notified
    getIO().to(`booking_${booking._id}`).emit("bookingAccepted", booking);
    // Also notify other mechanics to remove this from their request list
    getIO().to("mechanics").emit("bookingCancelled", booking._id);

    // The frontend will receive this response. Socket events will be handled via the frontend triggering a socket emit, or we can emit directly from backend if we import the socket instance.
    successResponse(res, "Booking accepted successfully", booking);
  } catch (error) {
    next(error);
  }
};

export const updateBookingStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    // Works for both JSON body and multipart FormData
    const status = req.body.status;
    const note = req.body.note || `Status updated to ${status}`;

    if (!status) {
      return res.status(400).json({ success: false, message: "Status is required" });
    }

    // Fetch fresh from DB
    const booking = await Booking.findById(id);
    if (!booking) {
      return res.status(404).json({ success: false, message: "Booking not found" });
    }

    // Only the assigned mechanic can update
    if (!booking.assignedMechanic || booking.assignedMechanic.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: "Not authorized" });
    }

    // Upload images to Cloudinary if any were sent (memory buffers)
    let imageUrls = [];
    if (req.files && req.files.length > 0) {
      try {
        imageUrls = await uploadBuffersToCloudinary(req.files);
      } catch (uploadErr) {
        console.error("Image upload failed:", uploadErr.message);
        // Don't block status update if image upload fails
      }
    }

    // Apply status change
    booking.status = status;
    booking.timeline.push({ status, note, updatedBy: req.user._id });

    // Store images under the right field
    if (imageUrls.length > 0) {
      if (status === "In Progress") {
        booking.beforeImages.push(...imageUrls);
      } else {
        booking.afterImages.push(...imageUrls);
      }
    }

    await booking.save();

    // Re-fetch with populated fields for the response
    const populated = await Booking.findById(id)
      .populate("customer", "name email phone")
      .populate("assignedMechanic", "name email");

    // Emit real-time update to the customer's tracking page
    getIO().to(`booking_${id}`).emit("statusUpdate", { status, note, booking: populated });

    successResponse(res, "Status updated successfully", populated);
  } catch (error) {
    console.error("updateBookingStatus error:", error);
    next(error);
  }
};

export const generateInvoice = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { partsCost, laborCost, partsDetails } = req.body;
    const booking = await Booking.findById(id);

    if (!booking) {
      return res.status(404).json({ success: false, message: "Booking not found" });
    }

    if (!booking.assignedMechanic || booking.assignedMechanic.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: "Not authorized" });
    }

    booking.invoice = {
      partsCost: Number(partsCost) || 0,
      laborCost: Number(laborCost) || 0,
      totalAmount: (Number(partsCost) || 0) + (Number(laborCost) || 0),
      partsDetails: partsDetails || ""
    };
    booking.status = "Completed";
    booking.timeline.push({
      status: "Completed",
      note: `Invoice: ₹${booking.invoice.totalAmount} - ${partsDetails || "Service charge"}`,
      updatedBy: req.user._id,
    });

    await booking.save();

    const populated = await Booking.findById(id)
      .populate("customer", "name email phone")
      .populate("assignedMechanic", "name email");

    getIO().to(`booking_${id}`).emit("invoiceGenerated", populated);
    
    successResponse(res, "Invoice generated and job completed", populated);
  } catch (error) {
    console.error("generateInvoice error:", error);
    next(error);
  }
};

export const submitReview = async (req, res, next) => {
  try {
    const { rating, text } = req.body;
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({ success: false, message: "Booking not found" });
    }

    if (booking.customer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: "Not authorized to review this booking" });
    }

    if (booking.status !== "Completed") {
      return res.status(400).json({ success: false, message: "Can only review completed bookings" });
    }

    // Give 5-star reviews visibility on landing page
    const shownOnLandingPage = Number(rating) === 5;

    booking.review = {
      rating: Number(rating),
      text,
      shownOnLandingPage
    };

    await booking.save();
    successResponse(res, "Review submitted successfully", booking);
  } catch (error) {
    next(error);
  }
};

export const getPublicReviews = async (req, res, next) => {
  try {
    const bookings = await Booking.find({ "review.shownOnLandingPage": true })
      .populate("customer", "name")
      .select("review customer serviceType updatedAt")
      .sort({ "review.rating": -1, updatedAt: -1 })
      .limit(6);
      
    successResponse(res, "Public reviews fetched successfully", bookings);
  } catch (error) {
    next(error);
  }
};