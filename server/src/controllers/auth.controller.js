import {
  registerUser,
  loginUser,
} from "../services/auth.service.js";

import {
  successResponse,
} from "../utils/response.js";

export const register = async (
  req,
  res,
  next
) => {
  try {
    const result =
      await registerUser(req.body);

    successResponse(
      res,
      "User registered successfully",
      result,
      201
    );
  } catch (error) {
  console.error(error);

  res.status(500).json({
    success: false,
    message: error.message,
  });
}
};

export const login = async (
  req,
  res,
  next
) => {
  try {
    const result = await loginUser(
      req.body.email,
      req.body.password
    );

    successResponse(
      res,
      "Login successful",
      result
    );
  } catch (error) {
    next(error);
  }
};