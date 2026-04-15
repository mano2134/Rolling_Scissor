import { useRouteError, useNavigate } from "react-router-dom";

export default function ErrorPage() {
  const error = useRouteError();
  const navigate = useNavigate();
  console.error(error);

  return (
    <div style={{ height: "100vh", display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column", textAlign: "center", padding: "2rem", color: "#fff", background: "var(--bg)" }}>
      <div style={{ background: "rgba(0,0,0,0.5)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "20px", padding: "3rem", maxWidth: "600px", width: "100%", boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.5)" }}>
        <h1 style={{ fontSize: "5rem", margin: 0, color: "var(--cyan)", textShadow: "0 0 20px var(--cyan)" }}>Oops!</h1>
        <h2 style={{ fontSize: "2rem", marginTop: "1rem", marginBottom: "1.5rem" }}>Something went wrong</h2>
        <p style={{ color: "#9ca3af", marginBottom: "2rem", fontSize: "1.1rem" }}>
          {error?.statusText || error?.message || "An unexpected error occurred while loading the page."}
        </p>
        <div style={{ display: "flex", gap: "1rem", justifyContent: "center" }}>
          <button className="btn-primary" onClick={() => navigate("/")}>
            Go Home
          </button>
          <button className="btn-ghost" onClick={() => window.location.reload()}>
            Try Again
          </button>
        </div>
      </div>
    </div>
  );
}
