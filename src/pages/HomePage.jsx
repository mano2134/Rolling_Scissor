import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import BarberImg from "../assets/barber-hero.png";
import "../styles/home.css";
import { useShop } from "../context/ShopContext";

const HOURS = [
  { day: "Mon – Wed", time: "10:00 – 22:00", open: true },
  { day: "Thursday",  time: "Closed",         open: false },
  { day: "Fri – Sun", time: "10:00 – 22:00", open: true },
];

const STATS = [
  { num: "4.9★", label: "Rating" },
  { num: "500+", label: "Clients" },
];

export default function HomePage({ onBook }) {
  const navigate = useNavigate();
  const { user, getPortfolioLooks } = useShop();
  const [portfolios, setPortfolios] = useState([]);
  const isAdmin = user?.role === "admin";

  useEffect(() => {
    async function fetchPortfolios() {
      const res = await getPortfolioLooks();
      if (res?.success && res.portfolios) {
        setPortfolios(res.portfolios);
      }
    }
    fetchPortfolios();
  }, [getPortfolioLooks]);

  return (
    <>
    <div className="home-wrap">
      <div className="hero-left fade-up">
        <div className="badge badge-cyan">
          <span className="badge-dot" />
          Now Taking Bookings
        </div>

        <h1 className="hero-title">
          Fresh<br />cuts. <span className="accent-purple">Sharp</span>
          <br /><span className="accent-cyan">style.</span>
        </h1>

        <p className="hero-sub">
          Modern barbering built around your schedule.
          Book in seconds, walk in fresh.
        </p>

        <div className="cta-row">
          {!isAdmin && <button className="btn-primary" onClick={onBook}>Book Appointment</button>}
          {isAdmin && <button className="btn-primary" onClick={() => navigate("/admin")}>Go to Dashboard</button>}
          <button className="btn-ghost" onClick={() => navigate("/services")}>See Services</button>
        </div>
      </div>

      <div className="hero-right fade-up delay-1">
        <div className="hero-img-container">
          <img src={BarberImg} alt="Professional Barber" className="hero-img" />
          
          <div className="img-overlay-status">
            <span className="live-dot" />
            <span>Shop Open Now</span>
          </div>

          <div className="img-stats-row">
            {STATS.map((s) => (
              <div className="img-stat-card" key={s.label}>
                <div className="img-stat-num">{s.num}</div>
                <div className="img-stat-label">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
    
      <div className="section fade-up" style={{ padding: "4rem 2rem", maxWidth: "1200px", margin: "0 auto", marginTop: "2rem" }}>
        <div className="section-top" style={{ textAlign: "center", marginBottom: "3rem", display: "flex", flexDirection: "column", alignItems: "center" }}>
           <h2 className="section-title">Transformation Gallery</h2>
           <p style={{ color: "#9ca3af", marginTop: "1rem" }}>See the difference our premium haircuts make.</p>
        </div>
        
        {portfolios.length === 0 ? (
          <div style={{ textAlign: "center", padding: "4rem 2rem", background: "rgba(255,255,255,0.02)", borderRadius: "16px", border: "1px dashed rgba(255,255,255,0.1)" }}>
             <span style={{ fontSize: "3rem" }}>📸</span>
             <h3 style={{ color: "#fff", marginTop: "1rem" }}>Transformations Coming Soon</h3>
             <p style={{ color: "#9ca3af" }}>Check back later to see our amazing before & after gallery!</p>
          </div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: "2rem" }}>
             {portfolios.map(p => (
               <div key={p._id} style={{ background: "rgba(255,255,255,0.03)", borderRadius: "16px", overflow: "hidden", border: "1px solid rgba(255,255,255,0.05)", boxShadow: "0 10px 30px -10px rgba(0,0,0,0.5)" }}>
                  <div style={{ display: "flex", height: "250px", position: "relative" }}>
                     <div style={{ flex: 1, backgroundImage: `url(${p.beforeImageUrl})`, backgroundSize: "cover", backgroundPosition: "center", borderRight: "3px solid transparent", borderImage: "linear-gradient(to bottom, var(--cyan), var(--purple)) 1" }}>
                       <span style={{ position: "absolute", top: 0, left: 0, background: "rgba(0,0,0,0.8)", color: "#fff", padding: "6px 12px", fontSize: "12px", fontWeight: "bold", borderBottomRightRadius: "8px" }}>Before</span>
                     </div>
                     <div style={{ flex: 1, backgroundImage: `url(${p.afterImageUrl})`, backgroundSize: "cover", backgroundPosition: "center" }}>
                       <span style={{ position: "absolute", top: 0, right: 0, background: "rgba(0,0,0,0.8)", color: "#fff", padding: "6px 12px", fontSize: "12px", fontWeight: "bold", borderBottomLeftRadius: "8px" }}>After</span>
                     </div>
                  </div>
                  <div style={{ padding: "1.5rem" }}>
                     <h3 style={{ fontSize: "1.3rem", margin: 0, color: "var(--cyan)" }}>{p.title}</h3>
                     {p.customerName && <p style={{ margin: "0.5rem 0 0 0", color: "#9ca3af", fontSize: "0.9rem" }}>Client: {p.customerName}</p>}
                  </div>
               </div>
             ))}
          </div>
        )}
      </div>
    </>
  );
}

