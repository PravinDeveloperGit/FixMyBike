import { Server } from "socket.io";
import jwt from "jsonwebtoken";
import User from "../models/User.js";

let io;

export const initSocket = (server) => {
  io = new Server(server, {
    cors: {
      origin: process.env.CLIENT_URL,
      credentials: true,
    },
  });

  // JWT Middleware for Socket.io
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token;
      if (!token) {
        return next(new Error("Authentication error: Token missing"));
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id).select("-password");
      
      if (!user) {
        return next(new Error("Authentication error: User not found"));
      }

      socket.user = user;
      next();
    } catch (err) {
      next(new Error("Authentication error: Invalid token"));
    }
  });

  io.on("connection", (socket) => {
    console.log(`Socket Connected: ${socket.id} (User: ${socket.user.name}, Role: ${socket.user.role})`);

    // Mechanics join a specific room to receive broadcasted requests
    if (socket.user.role === "mechanic") {
      socket.join("mechanics");
    }

    // A user can join a room specific to their booking ID
    socket.on("joinBooking", (bookingId) => {
      socket.join(`booking_${bookingId}`);
      console.log(`User ${socket.user.name} joined booking room: booking_${bookingId}`);
    });

    // Mechanic sending live location updates
    socket.on("updateLocation", ({ bookingId, location }) => {
      // Broadcast to the booking room (customer will be in this room)
      io.to(`booking_${bookingId}`).emit("locationUpdate", {
        mechanicId: socket.user._id,
        location,
        timestamp: new Date()
      });
    });

    socket.on("disconnect", () => {
      console.log(`Socket Disconnected: ${socket.id}`);
    });
  });

  return io;
};

export const getIO = () => {
  if (!io) {
    throw new Error("Socket.io not initialized");
  }
  return io;
};