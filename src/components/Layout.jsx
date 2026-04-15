import { Outlet } from "react-router-dom";
import Navbar from "./Navbar";
import BackButton from "./BackButton";

export default function Layout() {
  return (
    <div className="app-root">
      <div className="bg-glow glow-1" />
      <div className="bg-glow glow-2" />
      <div className="bg-glow glow-3" />
      <Navbar />
      <div style={{ height: "140px" }} className="nav-spacer" />
      <main className="container">
        <BackButton />
        <Outlet />
      </main>
      <footer style={{ textAlign: "center", padding: "2rem", color: "#9ca3af", borderTop: "1px solid rgba(255,255,255,0.05)", marginTop: "4rem", fontSize: "0.9rem" }}>
        &copy; {new Date().getFullYear()} All rights reserved. Rolling Scissor.
      </footer>
    </div>
  );
}
