
import { useState } from "react";
import Login from "./components/Login";
import CustomerDashboard from "./components/CustomerDashboard";
import AdminStaffDashboard from "./components/AdminStaffDashboard";
import VerifyEmail from "./components/sections/VerifyEmail";
import ResetPassword from "./components/sections/ResetPassword";
import "./App.css";

type User = {
  id: number;
  name: string;
  email: string;
  phone: string;
  role: "admin" | "staff" | "customer";
};

function App() {
  const [user, setUser] = useState<User | null>(() => {
    try {
      const savedUser = localStorage.getItem("loggedInUser");

      return savedUser ? JSON.parse(savedUser) as User : null;
    } catch {
      localStorage.removeItem("loggedInUser");
      return null;
    }
  });

  const handleLogin = (loggedInUser: User) => {
    localStorage.setItem("loggedInUser", JSON.stringify(loggedInUser));
    setUser(loggedInUser);
  };

  const handleLogout = () => {
    localStorage.removeItem("loggedInUser");
    setUser(null);
  };

  const currentPath = window.location.pathname;

  if (currentPath === "/verify-email") {
    return <VerifyEmail />;
  }

  if (currentPath === "/reset-password") {
    return <ResetPassword />;
  }

  if (!user) {
    return <Login onLogin={handleLogin} />;
  }

  if (user.role === "customer") {
    return (
      <CustomerDashboard
        user={user}
        onLogout={handleLogout}
      />
    );
  }

  if (user.role === "admin" || user.role === "staff") {
    return (
      <AdminStaffDashboard
        user={user}
        onLogout={handleLogout}
      />
    );
  }

  return <Login onLogin={handleLogin} />;
}

export default App;
