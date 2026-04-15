import { useState, useEffect } from "react";
import "../styles/book.css";
import { useShop } from "../context/ShopContext";
import { useNavigate } from "react-router-dom";

export default function BookPage() {
  const { user, bookAppointment, getServices, token } = useShop();
  const navigate = useNavigate();
  const [dbServices, setDbServices] = useState([]);
  const [selected, setSelected] = useState(new Set());
  const [form, setForm] = useState({ name: "", phone: "", email: "", datetime: "" });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    async function loadServices() {
      const res = await getServices();
      if (res.success) {
        setDbServices(res.services);
      }
    }
    loadServices();
  }, []);

  useEffect(() => {
    if (user) {
      setForm((prev) => ({
        ...prev,
        name: user.username || "",
        email: user.email || "",
      }));
    }
  }, [user]);

  const toggleService = (id) => {
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const handleChange = (e) =>
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!token) {
      alert("Please login to book an appointment");
      navigate("/login");
      return;
    }

    if (selected.size === 0) {
      alert("Please select at least one service");
      return;
    }

    if (!form.datetime) {
      alert("Please select a date and time");
      return;
    }

    setLoading(true);
    const bookingData = {
      customerName: form.name,
      phone: form.phone,
      email: form.email,
      serviceIds: Array.from(selected),
      startAt: form.datetime,
    };

    const res = await bookAppointment(bookingData);
    setLoading(false);

    if (res.success) {
      alert("Appointment booked successfully!");
      setSelected(new Set());
      setForm({ name: user?.username || "", phone: "", email: user?.email || "", datetime: "" });
    } else {
      alert(res.message || "Booking failed");
    }
  };

  return (
    <div style={{ position: "relative", zIndex: 1 }}>
      {/* Services */}
      <div className="section fade-up">
        <div className="section-top">
          <h2 className="section-title">Pick your service</h2>
          <span className="step-tag">Step 1 / 2</span>
        </div>

        <div className="services-grid">
          {dbServices.length > 0 ? (
            dbServices.map((svc) => (
              <div
                key={svc._id}
                className={`svc-card ${selected.has(svc._id) ? "selected" : ""}`}
                onClick={() => toggleService(svc._id)}
              >
                {selected.has(svc._id) && <span className="svc-check">✓</span>}
                <span className="svc-icon">✂</span>
                <div className="svc-name">{svc.serviceName}</div>
                <div className="svc-row">
                  <span className="svc-time">{svc.duration} min</span>
                  <span className="svc-price">Rs {svc.price}</span>
                </div>
              </div>
            ))
          ) : (
            <p>Loading services...</p>
          )}
        </div>
      </div>

      <hr className="divider" />

      {/* Form */}
      <div className="section fade-up delay-1">
        <div className="section-top">
          <h2 className="section-title">Your details</h2>
          <span className="step-tag">Step 2 / 2</span>
        </div>

        <form onSubmit={handleSubmit} className="book-form-grid">
          {!token && (
            <div className="alert-info full-col">
              Login karein appointment book karne ke liye →{" "}
              <a onClick={() => navigate("/login")}>Login here</a>
            </div>
          )}

          <div className="field">
            <label>Full Name</label>
            <input
              name="name"
              required
              value={form.name}
              onChange={handleChange}
              placeholder="Ali Raza"
            />
          </div>

          <div className="field">
            <label>Phone</label>
            <input
              name="phone"
              required
              value={form.phone}
              onChange={handleChange}
              placeholder="0300-0000000"
            />
          </div>

          <div className="field">
            <label>Email</label>
            <input
              name="email"
              type="email"
              required
              value={form.email}
              onChange={handleChange}
              placeholder="ali@email.com"
            />
          </div>

          <div className="field">
            <label>Date &amp; Time</label>
            <input
              name="datetime"
              type="datetime-local"
              required
              value={form.datetime}
              onChange={handleChange}
            />
          </div>

          <div className="full-col">
            <button 
              type="submit" 
              className="btn-primary confirm-btn"
              disabled={loading || !token}
            >
              {loading ? "Processing..." : token ? "Confirm Appointment" : "Please Login to Book"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
