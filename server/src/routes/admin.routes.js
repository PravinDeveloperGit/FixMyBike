import express from "express";
import protect from "../middlewares/auth.middleware.js";
import authorizeRoles from "../middlewares/role.middleware.js";
import User from "../models/User.js";
import Booking from "../models/Booking.js";
import { successResponse } from "../utils/response.js";
import { getIO } from "../config/socket.js";

const router = express.Router();

// All admin routes are protected
router.use(protect, authorizeRoles("admin"));

// ── Stats Overview ──────────────────────────────────────────────────────────
router.get("/stats", async (req, res, next) => {
  try {
    const [totalUsers, totalMechanics, totalBookings, completedBookings] =
      await Promise.all([
        User.countDocuments({ role: "customer" }),
        User.countDocuments({ role: "mechanic" }),
        Booking.countDocuments(),
        Booking.find({ status: "Completed" }).select("invoice"),
      ]);

    const totalRevenue = completedBookings.reduce(
      (sum, b) => sum + (b.invoice?.totalAmount || 0),
      0
    );

    successResponse(res, "Stats fetched", {
      totalUsers,
      totalMechanics,
      totalBookings,
      totalRevenue,
    });
  } catch (err) {
    next(err);
  }
});

// ── All Bookings ─────────────────────────────────────────────────────────────
router.get("/bookings", async (req, res, next) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const filter = status && status !== "all" ? { status } : {};

    const bookings = await Booking.find(filter)
      .populate("customer", "name email phone")
      .populate("assignedMechanic", "name email")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    const total = await Booking.countDocuments(filter);

    successResponse(res, "Bookings fetched", { bookings, total, page, limit });
  } catch (err) {
    next(err);
  }
});

// ── Single Booking ─────────────────────────────────────────────────────────
router.get("/bookings/:id", async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate("customer", "name email phone")
      .populate("assignedMechanic", "name email phone");

    if (!booking)
      return res.status(404).json({ success: false, message: "Not found" });

    successResponse(res, "Booking fetched", booking);
  } catch (err) {
    next(err);
  }
});

// ── Admin: Force-update booking status ────────────────────────────────────
router.put("/bookings/:id/status", async (req, res, next) => {
  try {
    const { status, note } = req.body;
    const booking = await Booking.findById(req.params.id);
    if (!booking)
      return res.status(404).json({ success: false, message: "Not found" });

    booking.status = status;
    booking.timeline.push({
      status,
      note: note || `Status set to ${status} by Admin`,
      updatedBy: req.user._id,
    });
    await booking.save();
    await booking.populate("customer", "name email");
    await booking.populate("assignedMechanic", "name email");

    getIO().to(`booking_${booking._id}`).emit("statusUpdate", { status, booking });

    successResponse(res, "Status updated by admin", booking);
  } catch (err) {
    next(err);
  }
});

// ── Admin: Assign mechanic to a booking ───────────────────────────────────
router.put("/bookings/:id/assign", async (req, res, next) => {
  try {
    const { mechanicId } = req.body;
    const booking = await Booking.findById(req.params.id);
    if (!booking)
      return res.status(404).json({ success: false, message: "Not found" });

    booking.assignedMechanic = mechanicId;
    booking.status = "Accepted";
    booking.timeline.push({
      status: "Accepted",
      note: "Mechanic assigned by Admin",
      updatedBy: req.user._id,
    });
    await booking.save();
    await booking.populate("customer", "name email");
    await booking.populate("assignedMechanic", "name email");

    getIO().to(`booking_${booking._id}`).emit("bookingAccepted", booking);

    successResponse(res, "Mechanic assigned", booking);
  } catch (err) {
    next(err);
  }
});

// ── Admin: Cancel a booking ────────────────────────────────────────────────
router.put("/bookings/:id/cancel", async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking)
      return res.status(404).json({ success: false, message: "Not found" });

    booking.status = "Cancelled";
    booking.timeline.push({
      status: "Cancelled",
      note: "Cancelled by Admin",
      updatedBy: req.user._id,
    });
    await booking.save();
    getIO().to(`booking_${booking._id}`).emit("statusUpdate", { status: "Cancelled", booking });
    getIO().to("mechanics").emit("bookingCancelled", booking._id);

    successResponse(res, "Booking cancelled", booking);
  } catch (err) {
    next(err);
  }
});

// ── All Users ─────────────────────────────────────────────────────────────
router.get("/users", async (req, res, next) => {
  try {
    const { role } = req.query;
    const filter = role && role !== "all" ? { role } : {};
    const users = await User.find(filter).select("-password").sort({ createdAt: -1 });
    successResponse(res, "Users fetched", users);
  } catch (err) {
    next(err);
  }
});

// ── Delete User ────────────────────────────────────────────────────────────
router.delete("/users/:id", async (req, res, next) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    successResponse(res, "User deleted");
  } catch (err) {
    next(err);
  }
});

// ── All Mechanics ─────────────────────────────────────────────────────────
router.get("/mechanics", async (req, res, next) => {
  try {
    const mechanics = await User.find({ role: "mechanic" })
      .select("-password")
      .sort({ createdAt: -1 });
    successResponse(res, "Mechanics fetched", mechanics);
  } catch (err) {
    next(err);
  }
});

export default router;
