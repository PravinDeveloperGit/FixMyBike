import express from "express";

import {
  createBooking,
  getCustomerBookings,
  getAssignedBookings,
  getMechanicHistory,
  getPendingBookings,
  assignMechanic,
  cancelBooking,
  acceptBooking,
  updateBookingStatus,
  generateInvoice,
  submitReview,
  getPublicReviews
} from "../controllers/booking.controller.js";

import protect from "../middlewares/auth.middleware.js";

import authorizeRoles from "../middlewares/role.middleware.js";

import upload from "../middlewares/upload.middleware.js";
import { optionalUpload } from "../middlewares/upload.middleware.js";

import {
  bookingValidation,
} from "../validations/booking.validation.js";

import validate from "../middlewares/validation.middleware.js";

const router = express.Router();

router.get("/reviews/public", getPublicReviews);

router.post(
  "/",
  protect,
  authorizeRoles("customer"),
  upload.array("images", 5),
  bookingValidation,
  validate,
  createBooking
);

router.get(
  "/my-bookings",
  protect,
  authorizeRoles("customer"),
  getCustomerBookings
);

router.get(
  "/pending",
  protect,
  authorizeRoles("mechanic"),
  getPendingBookings
);

router.get(
  "/assigned",
  protect,
  authorizeRoles("mechanic"),
  getAssignedBookings
);

router.get(
  "/mechanic-history",
  protect,
  authorizeRoles("mechanic"),
  getMechanicHistory
);

router.put(
  "/assign/:id",
  protect,
  authorizeRoles("admin"),
  assignMechanic
);

router.put(
  "/cancel/:id",
  protect,
  authorizeRoles("customer"),
  cancelBooking
);

router.put(
  "/accept/:id",
  protect,
  authorizeRoles("mechanic"),
  acceptBooking
);

router.put(
  "/status/:id",
  protect,
  authorizeRoles("mechanic"),
  optionalUpload.array("images", 5),
  updateBookingStatus
);

router.post(
  "/:id/invoice",
  protect,
  authorizeRoles("mechanic"),
  generateInvoice
);

router.post(
  "/:id/review",
  protect,
  authorizeRoles("customer"),
  submitReview
);

export default router;