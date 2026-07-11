import {
  updateBookingStatusService,
} from "../services/serviceUpdate.service.js";

import {
  successResponse,
} from "../utils/response.js";

export const updateServiceStatus =
  async (req, res, next) => {
    try {
      const booking =
        await updateBookingStatusService(
          req.params.id,
          req.user._id,
          req.body.status,
          req.body.note,
          req.files
        );

      successResponse(
        res,
        "Service updated successfully",
        booking
      );
    } catch (error) {
      next(error);
    }
  };