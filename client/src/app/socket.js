import { io } from "socket.io-client";

/*
  TODO:
  Future real-time tracking implementation
*/

const socket = io(import.meta.env.VITE_SOCKET_URL, {
  autoConnect: false,
});

export default socket;