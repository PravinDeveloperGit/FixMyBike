import express from "express";

import {
  updateServiceStatus,
} from "../controllers/service.controller.js";

import protect from "../middlewares/auth.middleware.js";

import authorizeRoles from "../middlewares/role.middleware.js";

import upload from "../middlewares/upload.middleware.js";

const router = express.Router();

router.put(
  "/:id",
  protect,
  authorizeRoles("mechanic"),
  upload.array("images", 5),
  updateServiceStatus
);

export default router;