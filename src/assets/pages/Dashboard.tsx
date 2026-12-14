import { NavLink, Outlet } from "react-router";

export default function Dashboard() {
  return (
    <>
      <nav>
        <NavLink to="/" end>
          Home
        </NavLink>
        <NavLink to="/about" end>
          About
        </NavLink>
      </nav>
      <div>
        <Outlet />
      </div>
    </>
  );
}