import { body } from "express-validator";

export const bookingValidation = [
  body("serviceType")
    .notEmpty()
    .withMessage("Service type is required"),
];