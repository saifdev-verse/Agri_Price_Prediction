
import { NavLink } from "react-router-dom";
import {
  Sprout,
  House,
  LayoutDashboard,
  ChartNoAxesCombined,
  Brain,
  SlidersHorizontal,
  ChartLine,
} from "lucide-react";

const links = [
  { name: "Home", path: "/", Icon: House },
  {
    name: "Dashboard",
    path: "/dashboard",
    Icon: LayoutDashboard,
  },
  {
    name: "Inflation Drivers",
    path: "/drivers",
    Icon: ChartNoAxesCombined,
  },
  {
    name: "Price Prediction",
    path: "/predict",
    Icon: Brain,
  },
  {
    name: "Scenario Simulator",
    path: "/scenario",
    Icon: SlidersHorizontal,
  },
  {
    name: "Price Explorer",
    path: "/explorer",
    Icon: ChartLine,
  },
];

export default function Navbar() {
  return (
    <aside className="sidebar">
      <NavLink to="/" className="sidebar-brand">
        <Sprout size={36} />

        <div>
          <strong>AGRI PRICE</strong>
          <strong>INTELLIGENCE</strong>
          <small>Telangana · PS 1805</small>
        </div>
      </NavLink>

      <div className="sidebar-divider" />

      <p className="sidebar-label">MAIN MENU</p>

      <nav className="sidebar-nav">
        {links.map(({ name, path, Icon }) => (
          <NavLink
            key={path}
            to={path}
            end={path === "/"}
            className={({ isActive }) =>
              `sidebar-link ${isActive ? "active" : ""}`
            }
          >
            <Icon size={21} />
            <span>{name}</span>
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-bottom">
        <div className="sidebar-divider" />
        <p>AGRICULTURAL ECONOMICS</p>
        <small>Inflation Intelligence Platform</small>
      </div>
    </aside>
  );
}
