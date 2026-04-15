import { useState, useEffect } from "react";
import "../styles/services.css";
import { useShop } from "../context/ShopContext";

export default function ServicesSection({ onBook }) {
  const { getServices } = useShop();
  const [dbServices, setDbServices] = useState([]);

  useEffect(() => {
    async function loadServices() {
      const res = await getServices();
      if (res.success) {
        setDbServices(res.services);
      }
    }
    loadServices();
  }, [getServices]);

  return (
    <section className="services-section" id="services">
      <div className="container">
        <div className="services-header fade-up">
          <div className="badge badge-cyan">
             <span className="badge-dot" />
             Our Menu
          </div>
          <h2 className="hero-title" style={{ marginTop: '1rem' }}>
            Sharp Styles. <span className="accent-purple">Fair Prices.</span>
          </h2>
          <p className="hero-sub" style={{ margin: '1rem auto', maxWidth: '500px' }}>
            Choose from our range of premium grooming services tailored for the modern man.
          </p>
        </div>

        <div className="services-grid">
          {dbServices.length > 0 ? (
            dbServices.map((svc, idx) => (
              <div 
                className={`service-card fade-up`} 
                style={{ animationDelay: `${idx * 0.05}s` }}
                key={svc._id}
              >
                <div className="service-info">
                  <h3 className="service-name">{svc.serviceName}</h3>
                  <p className="about-text" style={{ fontSize: '13px', marginBottom: '0' }}>
                    {svc.description || "Professional styling and grooming tailored to your preference."}
                  </p>
                </div>
                <div className="service-meta">
                  <div className="service-duration">
                    {svc.duration} min
                  </div>
                  <div className="service-price">
                    Rs {svc.price}
                  </div>
                </div>
              </div>
            ))
          ) : (
            <p style={{ textAlign: 'center', gridColumn: '1/-1' }}>Loading our latest styles...</p>
          )}
        </div>

        <div className="cta-row" style={{ justifyContent: 'center', marginTop: '4rem' }}>
          <button className="btn-primary" onClick={onBook}>Book Your Slot</button>
          <button className="btn-ghost" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>View Gallery</button>
        </div>
      </div>
    </section>
  );
}
