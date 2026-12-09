import { Navigate } from "react-router-dom";
import { getAdminToken } from "../lib/adminSession";

export default function Protect({
  children,
}) {
  const token = getAdminToken();

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  return children;
}
