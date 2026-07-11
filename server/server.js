// ✅ LOAD ENV VARIABLES FIRST
import "./src/config/env.js";

import dns from "dns";
dns.setServers(["1.1.1.1", "8.8.8.8"]);

import http from "http";

// ✅ APP
import app from "./src/app.js";

// ✅ DATABASE
import connectDB from "./src/config/db.js";

// ✅ SOCKET
import { initSocket } from "./src/config/socket.js";

// ======================================================
// HANDLE UNCAUGHT ERRORS — do NOT exit on EADDRINUSE here,
// the server 'error' event handles it below.
// ======================================================

process.on("uncaughtException", (error) => {
  // Let the server error handler deal with port conflicts
  if (error.code === "EADDRINUSE") return;
  console.error("❌ UNCAUGHT EXCEPTION", error.message);
  process.exit(1);
});

// ======================================================
// START SERVER
// ======================================================

const startServer = async () => {
  try {
    // ✅ CONNECT DATABASE
    await connectDB();

    // ✅ CREATE HTTP SERVER
    const server = http.createServer(app);

    // ✅ INITIALIZE SOCKET.IO
    initSocket(server);

    // ✅ PORT
    const PORT = parseInt(process.env.PORT || "5000", 10);

    // ✅ Handle server-level errors (EADDRINUSE, etc.)
    server.on("error", (err) => {
      if (err.code === "EADDRINUSE") {
        console.error(`\n❌ Port ${PORT} is already in use.`);
        console.error(`   Run this command to free it, then restart:\n`);
        console.error(`   cmd /c "taskkill /F /IM node.exe"\n`);
        process.exit(1); // Exit without looping — nodemon will wait for file change
      } else {
        console.error("❌ Server error:", err);
        process.exit(1);
      }
    });

    // ✅ START SERVER
    server.listen(PORT, () => {
      console.log(`
✅ FixMyBike Server Running
🌐 PORT: ${PORT}
      `);
    });

    // ======================================================
    // HANDLE UNHANDLED PROMISE REJECTIONS
    // ======================================================

    process.on("unhandledRejection", (error) => {
      console.error("❌ UNHANDLED REJECTION", error.message);
      server.close(() => {
        process.exit(1);
      });
    });

    // ======================================================
    // GRACEFUL SHUTDOWN
    // ======================================================

    process.on("SIGTERM", () => {
      console.log("⚠️ SIGTERM RECEIVED");
      server.close(() => {
        console.log("💤 Server Closed");
        process.exit(0);
      });
    });

    process.on("SIGINT", () => {
      console.log("\n⚠️ Server Stopped");
      server.close(() => {
        process.exit(0);
      });
    });

  } catch (error) {
    console.error("❌ SERVER START FAILED:", error.message);
    process.exit(1);
  }
};

// ======================================================
// RUN SERVER
// ======================================================

startServer();