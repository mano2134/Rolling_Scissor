import { useState, useEffect } from "react";
import { useNavigate, Navigate } from "react-router-dom";
import { useShop } from "../context/ShopContext";
import "../styles/profile.css";
import Loader from "../components/Loader";

export default function ProfilePage() {
  const { user, logout, getMyBookings, cancelUserBooking, token, updateProfile } = useShop();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({ username: "", email: "", password: "" });
  const navigate = useNavigate();

  useEffect(() => {
    if (!token) {
      navigate("/login");
      return;
    }

    async function fetchHistory() {
      const res = await getMyBookings();
      if (res.success) {
        setBookings(res.bookings);
      }
      setLoading(false);
    }

    fetchHistory();
  }, [token, navigate]);

  // Admins should not have a profile — redirect them to the dashboard
  if (user?.role === "admin") {
    return <Navigate to="/admin" replace />;
  }

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const handleEditToggle = () => {
    if (!isEditing) {
      setEditForm({ username: user?.username || "", email: user?.email || "", password: "" });
    }
    setIsEditing(!isEditing);
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    const res = await updateProfile(editForm);
    if (res.success) {
      alert("Profile updated successfully!");
      setIsEditing(false);
    } else {
      alert(res.message || "Failed to update profile");
    }
  };

  const handleCancelBooking = async (id) => {
    if (window.confirm("Are you sure you want to cancel and delete this booking?")) {
      const res = await cancelUserBooking(id);
      if (res.success) {
        setBookings(prev => prev.filter(b => b._id !== id));
      } else {
        alert(res.message || "Failed to cancel booking");
      }
    }
  };

  if (loading) {
    return <Loader fullPage text="Syncing Profile" />;
  }

  return (
    <div className="profile-page">
      <div className="container">
        {/* User Info Card */}
        <div className="profile-card fade-up">
          <div className="profile-header">
            {isEditing ? (
              <form className="user-main-info" onSubmit={handleUpdateProfile} style={{ width: "100%" }}>
                <p className="user-label">Edit Profile</p>
                <div style={{ display: "flex", gap: "10px", flexDirection: "column", marginTop: "10px" }}>
                  <input required value={editForm.username} onChange={e => setEditForm({...editForm, username: e.target.value})} placeholder="Username" style={{ padding: "8px", borderRadius: "8px", border: "1px solid rgba(255,255,255,0.2)", background: "transparent", color: "white" }} />
                  <input required type="email" value={editForm.email} onChange={e => setEditForm({...editForm, email: e.target.value})} placeholder="Email" style={{ padding: "8px", borderRadius: "8px", border: "1px solid rgba(255,255,255,0.2)", background: "transparent", color: "white" }} />
                  <input type="password" value={editForm.password} onChange={e => setEditForm({...editForm, password: e.target.value})} placeholder="New Password (leave blank to keep current)" style={{ padding: "8px", borderRadius: "8px", border: "1px solid rgba(255,255,255,0.2)", background: "transparent", color: "white" }} />
                  <div style={{ display: "flex", gap: "10px", marginTop: "10px" }}>
                    <button type="submit" className="btn-primary btn-sm">Save</button>
                    <button type="button" className="btn-ghost btn-sm" onClick={handleEditToggle}>Cancel</button>
                  </div>
                </div>
              </form>
            ) : (
              <>
                <div className="user-main-info">
                  <p className="user-label">Welcome</p>
                  <h1 className="user-name-bold">{user?.username || 'User'}</h1>
                  <p className="user-email">{user?.email}</p>
                </div>
                <div className="profile-header-actions" style={{ display: "flex", gap: "10px", alignItems: "flex-start" }}>
                  <button className="btn-ghost btn-sm" onClick={handleEditToggle}>
                    Edit Profile
                  </button>
                  <button className="btn-danger btn-sm" onClick={handleLogout}>
                    Logout
                  </button>
                </div>
              </>
            )}
          </div>

          <div className="profile-stats">
            <div className="stat-item">
              <span className="stat-num">{bookings.length}</span>
              <span className="stat-label">Total Appointments</span>
            </div>
            <div className="stat-item">
              <span className="stat-num">
                {bookings.filter(b => b.status === "completed").length}
              </span>
              <span className="stat-label">Services Completed</span>
            </div>
            <div className="stat-item">
              <span className="stat-num">
                {bookings.filter(b => b.status === "pending" || b.status === "confirmed").length}
              </span>
              <span className="stat-label">Upcoming</span>
            </div>
          </div>
        </div>

        {/* Booking History */}
        <div className="history-section fade-up" style={{ animationDelay: "0.2s" }}>
          <h2 className="history-title">
            <span className="logo-dot" style={{ width: "12px", height: "12px" }}></span>
            Your Booking History
          </h2>

          {bookings.length === 0 ? (
            <div className="no-bookings">
              <h3>No bookings found</h3>
              <p>You haven't scheduled any appointments yet.</p>
              <button 
                className="btn-primary" 
                style={{ marginTop: "1.5rem" }}
                onClick={() => navigate("/book")}
              >
                Book Now
              </button>
            </div>
          ) : (
            <div className="history-list">
              {bookings.map((b) => (
                <div className="history-item" key={b._id}>
                  <div className="booking-main">
                    <div style={{ fontWeight: 'bold', color: 'var(--cyan)', marginBottom: '5px', fontSize: '15px' }}>{b.customerName}</div>
                    <div className="booking-services">
                      {b.serviceIds?.length} {b.serviceIds?.length === 1 ? 'Service' : 'Services'} Selected
                    </div>
                    <div className="booking-date">
                      {new Date(b.startAt).toLocaleDateString('en-US', {
                        weekday: 'long',
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </div>
                  </div>
                  <div className={`booking-status status-${b.status}`}>
                    {b.status}
                  </div>
                  {(b.status === "pending" || b.status === "confirmed") && (
                    <button
                      onClick={() => handleCancelBooking(b._id)}
                      style={{
                        marginTop: '10px',
                        padding: '6px 14px',
                        fontSize: '12px',
                        borderRadius: '8px',
                        border: 'none',
                        background: 'rgba(239,68,68,0.15)',
                        color: '#f87171',
                        cursor: 'pointer',
                        transition: 'background 0.2s'
                      }}
                      onMouseOver={e => e.target.style.background='rgba(239,68,68,0.3)'}
                      onMouseOut={e => e.target.style.background='rgba(239,68,68,0.15)'}
                    >
                      Cancel Booking
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
        </div>
      </div>
  );
}
