import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

const Logout = ({ onLogout }) => {
  const navigate = useNavigate();

  useEffect(() => {
    onLogout();
    navigate("/login"); // Redirect to login after logout
  }, [onLogout, navigate]);

  return null;
};

export default Logout;
