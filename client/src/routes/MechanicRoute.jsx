import { Navigate } from "react-router-dom";

function MechanicRoute({ children }) {
  const role = localStorage.getItem("role");

  if (role !== "mechanic") {
    return <Navigate to="/" />;
  }

  return children;
}

export default MechanicRoute;