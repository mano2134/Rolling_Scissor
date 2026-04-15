import { useState } from "react";
import { NavLink, useNavigate, useLocation } from "react-router-dom";
import { useShop } from "../context/ShopContext";

export default function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { token, logout, user } = useShop();
  const isLoggedIn = !!token;
  const isAdmin = user?.role === "admin";

  const links = [
    { id: "home",     label: "Home",     to: "/" },
    ...(isAdmin ? [{ id: "admin", label: "Dashboard", to: "/admin" }] : []),
    { id: "about",    label: "About",    to: "/about" },
    { id: "services", label: "Services", to: "/services" },
    ...(!isAdmin ? [{ id: "book-link", label: "Booking", to: "/book" }] : []),
  ];

  const handleLinkClick = () => {
    setIsMenuOpen(false);
  };

  const handleAuthClick = () => {
    if (isLoggedIn) {
      navigate(isAdmin ? "/admin" : "/profile");
    } else {
      navigate("/login");
    }
    setIsMenuOpen(false);
  };

  return (
    <nav className="navbar">
      <div className="container">
        <div className="logo" onClick={() => navigate("/")}>
          <span className="logo-dot" />
          Rolling<span className="logo-accent">Scissor</span>
        </div>

        <div className={`nav-container ${isMenuOpen ? "open" : ""}`}>
          <ul className="nav-links">
            {links.map((l) => (
              <li key={l.id}>
                <NavLink 
                  to={l.to}
                  onClick={handleLinkClick}
                  className={({ isActive }) => isActive ? "active" : ""}
                >
                  {l.label}
                </NavLink>
              </li>
            ))}
          </ul>

          <button className="btn-primary mobile-book-btn" onClick={handleAuthClick}>
            {isLoggedIn ? (isAdmin ? "Dashboard" : "Profile") : "Sign In / Sign Up"}
          </button>
        </div>

        <button className="btn-primary desktop-book-btn" onClick={handleAuthClick}>
          {isLoggedIn ? (isAdmin ? "Dashboard" : "Profile") : "Sign In / Sign Up"}
        </button>

        <button 
          className={`hamburger ${isMenuOpen ? "active" : ""}`} 
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          aria-label="Toggle menu"
        >
          <span></span>
          <span></span>
          <span></span>
        </button>
      </div>
    </nav>
  );
}

