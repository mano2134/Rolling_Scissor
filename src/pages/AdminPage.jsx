import { useState, useEffect } from "react";
import "../styles/admin.css";
import { useShop } from "../context/ShopContext";
import Loader from "../components/Loader";

const TABS = ["all", "pending", "confirmed", "completed", "cancelled", "reminders"];

export default function AdminPage() {
  const { user, getAllBookings, updateStatus, getRemindersList, getUsersList, getServices, addService, updateService, removeService, removeCustomer, updateUserRole, removeBooking, token, updateProfile, logout, getPortfolioLooks, uploadPortfolioLook, deletePortfolioLook, removeAllBookings } = useShop();
  const [activeTab, setActiveTab] = useState("all");
  const [bookings, setBookings] = useState([]);
  const [users, setUsers] = useState([]);
  const [reminders, setReminders] = useState([]);
  const [services, setServices] = useState([]);
  const [portfolios, setPortfolios] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Modal states
  const [showServiceModal, setShowServiceModal] = useState(false);
  const [editingServiceId, setEditingServiceId] = useState(null);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showPortfolioModal, setShowPortfolioModal] = useState(false);
  
  // Form states
  const [newService, setNewService] = useState({ serviceName: "", price: "", duration: "", description: "" });
  const [profileForm, setProfileForm] = useState({ username: "", email: "", password: "" });
  const [portfolioForm, setPortfolioForm] = useState({ title: "", customerName: "", before: null, after: null });
  const [uploadingPortfolio, setUploadingPortfolio] = useState(false);

  const openEditProfile = () => {
    setProfileForm({ username: user?.username || "", email: user?.email || "", password: "" });
    setShowProfileModal(true);
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    const res = await updateProfile(profileForm);
    if (res.success) {
      alert("Profile updated successfully!");
      setShowProfileModal(false);
    } else {
      alert(res.message || "Failed to update profile");
    }
  };

  const openAddService = () => {
    setEditingServiceId(null);
    setNewService({ serviceName: "", price: "", duration: "", description: "" });
    setShowServiceModal(true);
  };

  const openEditService = (service) => {
    setEditingServiceId(service._id);
    setNewService({ ...service });
    setShowServiceModal(true);
  };

  useEffect(() => {
    async function fetchData() {
      if (!token) return;
      setLoading(true);
      const [bookRes, userRes, remindRes, serviceRes, portfolioRes] = await Promise.all([
        getAllBookings(),
        getUsersList(),
        getRemindersList(),
        getServices(),
        getPortfolioLooks()
      ]);

      if (bookRes.success) setBookings(bookRes.bookings);
      if (userRes.success) setUsers(userRes.users);
      if (remindRes.success) setReminders(remindRes.reminders);
      if (serviceRes.success) setServices(serviceRes.data || serviceRes.services || []);
      if (portfolioRes.success) setPortfolios(portfolioRes.portfolios || []);
      setLoading(false);
    }
    fetchData();
  }, [token]);

  const stats = [
    { label: "Pending",   count: bookings.filter(b => b.status === "pending").length,   color: "#fbbf24" },
    { label: "Confirmed", count: bookings.filter(b => b.status === "confirmed").length, color: "#4ade80" },
    { label: "Completed", count: bookings.filter(b => b.status === "completed").length, color: "#a5a0ff" },
    { label: "Reminders", count: reminders.length,                                      color: "#f87171" },
  ];

  const handleStatusUpdate = async (id, newStatus) => {
    const res = await updateStatus(id, newStatus);
    if (res.success) {
      setBookings(prev => prev.map(b => b._id === id ? { ...b, status: newStatus } : b));
      // Refresh reminders if someone was marked completed
      if (newStatus === "completed") {
        const remRes = await getRemindersList();
        if (remRes.success) setReminders(remRes.reminders);
      }
    } else {
      alert(res.message || "Update failed");
    }
  };

  const filtered =
    activeTab === "all"
      ? bookings
      : activeTab === "reminders"
      ? reminders
      : bookings.filter((b) => b.status === activeTab);

  const handleSaveService = async (e) => {
    e.preventDefault();
    let res;
    if (editingServiceId) {
      res = await updateService(editingServiceId, newService);
    } else {
      res = await addService(newService);
    }

    if (res.success) {
      alert(editingServiceId ? "Service updated successfully!" : "Service added successfully!");
      setShowServiceModal(false);
      setEditingServiceId(null);
      setNewService({ serviceName: "", price: "", duration: "", description: "" });
      // Refresh services
      const sRes = await getServices();
      if (sRes.success) setServices(sRes.data || sRes.services || []);
    } else {
      alert(res.message || "Failed to save service");
    }
  };

  const handleDeleteService = async (id) => {
    if (window.confirm("Are you sure you want to delete this service?")) {
      const res = await removeService(id);
      if (res.success) {
        setServices(prev => prev.filter(s => s._id !== id));
      } else {
        alert(res.message || "Failed to delete service");
      }
    }
  };

  const handleDeleteUser = async (id) => {
    if (window.confirm("Are you sure you want to completely remove this user? All their bookings will also be deleted.")) {
      // Find user email before deleting
      const userToDelete = users.find(u => u._id === id);
      const res = await removeCustomer(id);
      if (res.success) {
        setUsers(prev => prev.filter(u => u._id !== id));
        // Also remove that user's bookings from local state
        if (userToDelete) {
          setBookings(prev => prev.filter(b => b.email !== userToDelete.email));
        }
      } else {
        alert(res.message || "Failed to remove user");
      }
    }
  };

  const handleUpdateRole = async (id, role) => {
    if (window.confirm(`Are you sure you want to change this user's role to ${role}?`)) {
      const res = await updateUserRole(id, role);
      if (res.success) {
        setUsers(prev => prev.map(u => u._id === id ? { ...u, role } : u));
      } else {
        alert(res.message || "Failed to update role");
      }
    }
  };

  const handleDeleteBooking = async (id) => {
    if (window.confirm("Are you sure you want to permanently delete this cancelled booking?")) {
      const res = await removeBooking(id);
      if (res.success) {
        setBookings(prev => prev.filter(b => b._id !== id));
      } else {
        alert(res.message || "Failed to remove booking");
      }
    }
  };

  const handleSavePortfolio = async (e) => {
    e.preventDefault();
    if (!portfolioForm.before || !portfolioForm.after) return alert("Both images are required!");
    setUploadingPortfolio(true);
    
    const formData = new FormData();
    formData.append("title", portfolioForm.title);
    formData.append("customerName", portfolioForm.customerName);
    formData.append("before", portfolioForm.before);
    formData.append("after", portfolioForm.after);

    const res = await uploadPortfolioLook(formData);
    setUploadingPortfolio(false);
    if (res.success) {
      alert("Transformation uploaded successfully!");
      setShowPortfolioModal(false);
      setPortfolioForm({ title: "", customerName: "", before: null, after: null });
      const pRes = await getPortfolioLooks();
      if (pRes.success) setPortfolios(pRes.portfolios || []);
    } else {
      alert(res.message || "Failed to upload");
    }
  };

  const handleDeletePortfolio = async (id) => {
    if (window.confirm("Are you sure you want to delete this transformation?")) {
      const res = await deletePortfolioLook(id);
      if (res.success) {
        setPortfolios(prev => prev.filter(p => p._id !== id));
      } else {
        alert(res.message || "Failed to delete portfolio");
      }
    }
  };

  const handleDeleteAllBookings = async () => {
    if (window.confirm("WARNING: Are you sure you want to delete ALL bookings? This cannot be undone.")) {
      const res = await removeAllBookings();
      if (res.success) {
        setBookings([]);
        setReminders([]);
        alert("All bookings have been cleared.");
      } else {
        alert(res.message || "Failed to delete all bookings");
      }
    }
  };

  const handleWhatsAppReminder = (b) => {
    const message = `Assalam-o-Alaikum ${b.customerName}, Rolling Scissor Barber Shop se yaad-dahani! Pichli baar aap ne service li thi, umeed hai aap ka experience acha raha hoga. Aap ke baal barh gaye honge, dobara tashreef layein aur fresh look payein!`;
    const encodedMessage = encodeURIComponent(message);
    // Remove any non-digit characters from phone
    const cleanPhone = b.phone.replace(/\D/g, "");
    // Ensure we have a country code (assuming 92 if starts with 0 or has 10 digits)
    let finalPhone = cleanPhone;
    if (cleanPhone.startsWith("0")) {
      finalPhone = "92" + cleanPhone.substring(1);
    } else if (cleanPhone.length === 10) {
      finalPhone = "92" + cleanPhone;
    }
    
    window.open(`https://wa.me/${finalPhone}?text=${encodedMessage}`, "_blank");
  };

  if (loading) return <Loader fullPage text="Preparing Dashboard" />;

  return (
    <>
      <div className="section fade-up" style={{ position: "relative", zIndex: 1 }}>
        <div className="section-top admin-header">
          <h2 className="section-title">Admin Dashboard</h2>
          <div className="admin-actions" style={{ display: "flex", gap: "10px" }}>
            <button className="btn-danger btn-sm" onClick={handleDeleteAllBookings}>🗑️ Delete All Bookings</button>
            <button className="btn-ghost btn-sm" onClick={() => setShowPortfolioModal(true)}>+ Add Transformation</button>
            <button className="btn-ghost btn-sm" onClick={openAddService}>+ Add Service</button>
            <button className="btn-primary btn-sm" onClick={openEditProfile}>⚙️ Edit Profile</button>
            <button className="btn-danger btn-sm" onClick={logout}>Logout</button>
          </div>
        </div>

        {/* Stats */}
        <div className="admin-stats">
          <div 
            className={`admin-stat-card ${activeTab === "all" ? "active" : ""}`} 
            onClick={() => setActiveTab("all")}
            style={{ borderColor: activeTab === "all" ? "var(--purple)" : "" }}
          >
            <div className="admin-stat-num" style={{ color: "#fff" }}>{bookings.length}</div>
            <div className="admin-stat-label">Total Bookings</div>
          </div>
          {stats.map((s) => (
            <div 
              className={`admin-stat-card ${activeTab === s.label.toLowerCase() ? "active" : ""}`} 
              key={s.label}
              onClick={() => setActiveTab(s.label.toLowerCase())}
              style={{ borderColor: activeTab === s.label.toLowerCase() ? s.color : "" }}
            >
              <div className="admin-stat-num" style={{ color: s.color }}>{s.count}</div>
              <div className="admin-stat-label">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Bookings List */}
        <div className="section-top" style={{ marginTop: "3rem" }}>
          <h2 className="section-title">
            {activeTab === "reminders" ? "Customers Due for Visit (>30 Days)" : "Recent Bookings"}
          </h2>
        </div>

        <div className="bookings-list">
          {filtered.length === 0 && (
            <div className="empty-state">No records found in this category</div>
          )}
          {filtered.map((b) => (
            <div className="booking-item" key={b._id}>
              <div className="booking-info">
                <div className="booking-name">{b.customerName}</div>
                <div className="booking-meta">
                  {b.phone} · {b.serviceIds?.length} Services · {new Date(b.startAt).toLocaleString()}
                </div>
              </div>
              <div className="booking-actions">
                <span className={`status status-${b.status}`}>{b.status}</span>
                {b.status === "pending" && (
                  <>
                    <button className="btn-ghost btn-sm" onClick={() => handleStatusUpdate(b._id, "confirmed")}>Confirm</button>
                    <button className="btn-danger" style={{ padding: "5px 10px", fontSize: "11px", borderRadius: "6px" }} onClick={() => handleStatusUpdate(b._id, "cancelled")}>Cancel</button>
                  </>
                )}
                {b.status === "confirmed" && (
                  <button className="btn-ghost btn-sm" onClick={() => handleStatusUpdate(b._id, "completed")}>Mark Done</button>
                )}
                {activeTab === "reminders" && (
                  <button className="btn-primary btn-sm" style={{ display: "flex", alignItems: "center", gap: "5px", backgroundColor: "#25D366" }} onClick={() => handleWhatsAppReminder(b)}>
                    <span style={{ fontSize: "14px" }}>💬</span> Remind on WhatsApp
                  </button>
                )}
                {b.status === "cancelled" && (
                  <button className="btn-danger" style={{ padding: "5px 10px", fontSize: "11px", borderRadius: "6px" }} onClick={() => handleDeleteBooking(b._id)}>Delete</button>
                )}
                {activeTab === "reminders" && (
                  <div className="reminder-badge" style={{ color: "var(--purple)", fontSize: "12px", display: "flex", alignItems: "center", gap: "5px" }}>
                    <span>🔔</span> 30+ Days Since Last Visit
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Services Management */}
        <div className="section-top" style={{ marginTop: "4rem" }}>
          <h2 className="section-title">Manage Services</h2>
          <span className="step-tag">{services?.length || 0} Total Services</span>
        </div>
        <div className="services-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
          {services?.map(s => (
            <div key={s._id} className="user-card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div className="user-card-info">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div className="user-card-name">{s.serviceName}</div>
                  <span style={{ fontSize: '14px', fontWeight: 'bold', color: 'var(--cyan)' }}>Rs {s.price}</span>
                </div>
                <div className="user-card-email">Duration: {s.duration} mins</div>
                {s.description && <div style={{ fontSize: '13px', color: '#9ca3af', marginTop: '4px', lineHeight: '1.4' }}>{s.description}</div>}
              </div>
              <div style={{ display: 'flex', gap: '8px', marginTop: 'auto' }}>
                <button className="btn-ghost btn-sm" style={{ flex: 1, padding: '6px', fontSize: '11px' }} onClick={() => openEditService(s)}>Edit</button>
                <button className="btn-danger btn-sm" style={{ flex: 1, padding: '6px', fontSize: '11px' }} onClick={() => handleDeleteService(s._id)}>Remove</button>
              </div>
            </div>
          ))}
          {(!services || services.length === 0) && (
            <div className="empty-state" style={{ gridColumn: '1 / -1' }}>No services available. Please add some.</div>
          )}
        </div>

        {/* Transformations Management */}
        <div className="section-top" style={{ marginTop: "4rem" }}>
          <h2 className="section-title">Manage Transformations</h2>
          <span className="step-tag">{portfolios?.length || 0} Total Looks</span>
        </div>
        <div className="services-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
          {portfolios?.map(p => (
            <div key={p._id} className="user-card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem', padding: '10px' }}>
               <div style={{ display: 'flex', gap: '5px' }}>
                 <div style={{ flex: 1, height: '120px', backgroundImage: `url(${p.beforeImageUrl})`, backgroundSize: 'cover', backgroundPosition: 'center', borderRadius: '8px' }} />
                 <div style={{ flex: 1, height: '120px', backgroundImage: `url(${p.afterImageUrl})`, backgroundSize: 'cover', backgroundPosition: 'center', borderRadius: '8px' }} />
               </div>
               <div className="user-card-info" style={{ marginTop: '5px' }}>
                  <div className="user-card-name" style={{ fontSize: '16px' }}>{p.title}</div>
                  {p.customerName && <div className="user-card-email" style={{ fontSize: '12px' }}>Client: {p.customerName}</div>}
               </div>
               <button className="btn-danger btn-sm" style={{ padding: '6px', fontSize: '11px', marginTop: 'auto' }} onClick={() => handleDeletePortfolio(p._id)}>Remove Transformation</button>
            </div>
          ))}
          {(!portfolios || portfolios.length === 0) && (
            <div className="empty-state" style={{ gridColumn: '1 / -1' }}>No portfolio items available. Please add some.</div>
          )}
        </div>

        {/* Registered Users Section */}
        <div className="section-top" style={{ marginTop: "4rem" }}>
          <h2 className="section-title">Registered Customers</h2>
          <span className="step-tag">{users.length} Total Users</span>
        </div>

        <div className="users-grid">
          {users.map((u) => (
            <div className="user-card" key={u._id}>
              <div className="user-card-info">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div className="user-card-name">{u.username}</div>
                  <span style={{ fontSize: '10px', padding: '2px 6px', borderRadius: '4px', backgroundColor: u.role === 'admin' ? 'var(--purple)' : 'var(--cyan)', color: '#fff', textTransform: 'uppercase' }}>
                    {u.role}
                  </span>
                </div>
                <div className="user-card-email">{u.email}</div>
                <div className="user-card-joined">Joined: {new Date(u.createdAt).toLocaleDateString()}</div>
                <div style={{ fontSize: '13px', color: '#9ca3af', marginTop: '6px' }}>
                  Total Bookings: {bookings.filter(b => b.email === u.email).length} 
                  <span style={{ fontSize: '11px', display: 'block', marginTop: '3px' }}>
                    ({bookings.filter(b => b.email === u.email && b.status === 'pending').length} Pending / {bookings.filter(b => b.email === u.email && b.status === 'completed').length} Completed)
                  </span>
                </div>
              </div>
              <div style={{ display: "flex", gap: "8px", marginTop: '1rem' }}>
                {u.role === 'customer' ? (
                  <button 
                    className="btn-ghost btn-sm" 
                    style={{ flex: 1, fontSize: '11px', padding: '6px' }}
                    onClick={() => handleUpdateRole(u._id, 'admin')}
                  >
                    Make Admin
                  </button>
                ) : u.role === 'admin' ? (
                  <button 
                    className="btn-ghost btn-sm" 
                    style={{ flex: 1, fontSize: '11px', padding: '6px' }}
                    onClick={() => handleUpdateRole(u._id, 'customer')}
                  >
                    Demote
                  </button>
                ) : null}
                <button 
                  className="btn-danger btn-sm" 
                  style={{ flex: 1, fontSize: '11px', padding: '6px' }}
                  onClick={() => handleDeleteUser(u._id)}
                >
                  Delete User
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {showServiceModal && (
        <div className="admin-overlay" onClick={() => setShowServiceModal(false)}>
          <div className="admin-modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{editingServiceId ? "Edit Service" : "Add New Service"}</h3>
              <button className="close-btn" onClick={() => setShowServiceModal(false)}>&times;</button>
            </div>
            <form onSubmit={handleSaveService} className="modal-form">
              <div className="field">
                <label>Service Name</label>
                <input required placeholder="e.g. Scissor Cut" value={newService.serviceName} onChange={e => setNewService({...newService, serviceName: e.target.value})} />
              </div>
              <div className="field">
                <label>Description</label>
                <textarea placeholder="Service details..." value={newService.description} onChange={e => setNewService({...newService, description: e.target.value})} style={{ minHeight: "80px", padding: "10px", borderRadius: "12px", border: "1px solid rgba(255, 255, 255, 0.1)", background: "rgba(0, 0, 0, 0.2)", color: "#fff", width: "100%", fontFamily: "inherit" }} />
              </div>
              <div className="grid-2">
                <div className="field"><label>Price (Rs)</label><input required type="number" placeholder="500" value={newService.price} onChange={e => setNewService({...newService, price: e.target.value})} /></div>
                <div className="field"><label>Duration (min)</label><input required type="number" placeholder="30" value={newService.duration} onChange={e => setNewService({...newService, duration: e.target.value})} /></div>
              </div>
              <button type="submit" className="btn-primary" style={{ width: "100%", marginTop: "1rem" }}>{editingServiceId ? "Save Changes" : "Save Service"}</button>
            </form>
          </div>
        </div>
      )}

      {showProfileModal && (
        <div className="admin-overlay" onClick={() => setShowProfileModal(false)}>
          <div className="admin-modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Edit Profile</h3>
              <button className="close-btn" onClick={() => setShowProfileModal(false)}>&times;</button>
            </div>
            <form onSubmit={handleUpdateProfile} className="modal-form">
              <div className="field">
                <label>Username</label>
                <input required placeholder="Your Name" value={profileForm.username} onChange={e => setProfileForm({...profileForm, username: e.target.value})} style={{ padding: "10px", borderRadius: "12px", border: "1px solid rgba(255, 255, 255, 0.1)", background: "rgba(0, 0, 0, 0.2)", color: "#fff", width: "100%" }} />
              </div>
              <div className="field">
                <label>Email</label>
                <input required type="email" placeholder="Your Email" value={profileForm.email} onChange={e => setProfileForm({...profileForm, email: e.target.value})} style={{ padding: "10px", borderRadius: "12px", border: "1px solid rgba(255, 255, 255, 0.1)", background: "rgba(0, 0, 0, 0.2)", color: "#fff", width: "100%" }} />
              </div>
              <div className="field">
                <label>New Password</label>
                <input type="password" placeholder="Leave blank to keep current" value={profileForm.password} onChange={e => setProfileForm({...profileForm, password: e.target.value})} style={{ padding: "10px", borderRadius: "12px", border: "1px solid rgba(255, 255, 255, 0.1)", background: "rgba(0, 0, 0, 0.2)", color: "#fff", width: "100%" }} />
              </div>
              <button type="submit" className="btn-primary" style={{ width: "100%", marginTop: "1rem" }}>Save Changes</button>
            </form>
          </div>
        </div>
      )}

      {showPortfolioModal && (
        <div className="admin-overlay" onClick={() => !uploadingPortfolio && setShowPortfolioModal(false)}>
          <div className="admin-modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Add Transformation Makeover</h3>
              <button className="close-btn" disabled={uploadingPortfolio} onClick={() => setShowPortfolioModal(false)}>&times;</button>
            </div>
            <form onSubmit={handleSavePortfolio} className="modal-form">
              <div className="field">
                <label>Title (e.g., Summer Fade)</label>
                <input required placeholder="Summer Fade" value={portfolioForm.title} onChange={e => setPortfolioForm({...portfolioForm, title: e.target.value})} style={{ padding: "10px", borderRadius: "12px", border: "1px solid rgba(255, 255, 255, 0.1)", background: "rgba(0, 0, 0, 0.2)", color: "#fff", width: "100%" }} />
              </div>
              <div className="field">
                <label>Customer Name (Optional)</label>
                <input placeholder="John Doe" value={portfolioForm.customerName} onChange={e => setPortfolioForm({...portfolioForm, customerName: e.target.value})} style={{ padding: "10px", borderRadius: "12px", border: "1px solid rgba(255, 255, 255, 0.1)", background: "rgba(0, 0, 0, 0.2)", color: "#fff", width: "100%" }} />
              </div>
              <div className="grid-2">
                <div className="field">
                  <label>Before Image</label>
                  <input required type="file" accept="image/*" onChange={e => setPortfolioForm({...portfolioForm, before: e.target.files[0]})} style={{ fontSize: "14px", color: "var(--cyan)" }} />
                </div>
                <div className="field">
                  <label>After Image</label>
                  <input required type="file" accept="image/*" onChange={e => setPortfolioForm({...portfolioForm, after: e.target.files[0]})} style={{ fontSize: "14px", color: "var(--purple)" }} />
                </div>
              </div>
              <button type="submit" className="btn-primary" disabled={uploadingPortfolio} style={{ width: "100%", marginTop: "1rem" }}>
                {uploadingPortfolio ? "Uploading to ImageKit..." : "Upload Transformation"}
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
