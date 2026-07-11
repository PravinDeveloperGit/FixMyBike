import User from "../models/User.js";

import ApiError from "../utils/ApiError.js";

import generateToken from "../utils/generateToken.js";

export const registerUser = async (
  userData
) => {
  const { email } = userData;

  const existingUser =
    await User.findOne({ email });

  if (existingUser) {
    throw new ApiError(
      "User already exists",
      400
    );
  }

  const user = await User.create(
    userData
  );

  const token = generateToken(
    user._id
  );

  return {
    user,
    token,
  };
};

export const loginUser = async (
  email,
  password
) => {
  const user = await User.findOne({
    email,
  });

  if (!user) {
    throw new ApiError(
      "Invalid credentials",
      401
    );
  }

  const isMatch =
    await user.comparePassword(
      password
    );

  if (!isMatch) {
    throw new ApiError(
      "Invalid credentials",
      401
    );
  }

  const token = generateToken(
    user._id
  );

  return {
    user,
    token,
  };
};