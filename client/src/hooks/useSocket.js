import { useEffect } from "react";
import { useSelector } from "react-redux";
import socket from "../app/socket";

const useSocket = () => {
  const { user, token } = useSelector((state) => state.auth);

  useEffect(() => {
    if (user && token) {
      socket.auth = { token };
      socket.connect();

      socket.on("connect", () => {
        console.log("Socket connected:", socket.id);
      });

      socket.on("connect_error", (err) => {
        console.error("Socket connection error:", err.message);
      });
    }

    return () => {
      socket.disconnect();
    };
  }, [user, token]);

  return socket;
};

export default useSocket;
