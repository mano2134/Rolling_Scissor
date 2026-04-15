import BaberPortfolio from "../assets/barber-portfolio.png";
import "../styles/about.css";
import { useShop } from "../context/ShopContext";
import { useNavigate } from "react-router-dom";

export default function AboutSection({ onBook }) {
  const { user } = useShop();
  const navigate = useNavigate();
  const isAdmin = user?.role === "admin";

  return (
    <section className="about-section" id="about">
      <div className="container">
        {/* Top Section: Heading (Left) and Image (Right) */}
        <div className="about-header">
          <div className="about-info fade-up">
            <div className="about-badge">
              <div className="badge badge-cyan">
                <span className="badge-dot" />
                The Story Behind The Chair
              </div>
            </div>

            <h2 className="about-title">
              Crafting Identity <br />
              <span className="accent-purple">Through Precision.</span>
            </h2>

            <div className="about-stats-mini">
              <div className="stat-item">
                <span className="stat-value">8+</span>
                <span className="stat-label">Years Exp.</span>
              </div>
              <div className="stat-item">
                <span className="stat-value">5k+</span>
                <span className="stat-label">Cuts Style</span>
              </div>
            </div>
          </div>

          <div className="about-img-wrap fade-up" style={{ animationDelay: '0.1s' }}>
            <div className="about-img-container">
              <img 
                src={BaberPortfolio} 
                alt="Baber - Master Barber" 
                className="about-img" 
              />
            </div>
          </div>
        </div>

        {/* Bottom Section: Full Story Text and Footer */}
        <div className="about-body fade-up" style={{ animationDelay: '0.2s' }}>
          <p className="about-text-full">
            Meet Baber, the visionary behind Rolling Scissor. With over 8 years of 
            mastering the craft, Baber doesn't just cut hair; he sculpts confidence. 
            His approach blends classic barbering techniques with modern street-style 
            aesthetics, ensuring every client walks out with a look that defines them.
            Baber's passion for grooming goes beyond the clipper; it's about the connection
            made in the chair and the transformation that happens when style meets mastery.
          </p>

          <footer className="about-footer">
            {!isAdmin ? (
              <button className="btn-primary" onClick={onBook}>Book With Baber</button>
            ) : (
              <button className="btn-primary" onClick={() => navigate("/admin")}>Go to Dashboard</button>
            )}
            
            <div className="about-socials">
              <a href="#" className="social-link fb" title="Facebook">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"></path></svg>
              </a>
              <a href="#" className="social-link ig" title="Instagram">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line></svg>
              </a>
              <a href="#" className="social-link wa" title="WhatsApp">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path></svg>
              </a>
            </div>
          </footer>
        </div>
      </div>
      <div className="about-accent-bg" />
    </section>
  );
}
