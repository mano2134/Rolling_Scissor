import { createContext, useContext, useState, useEffect } from "react";

const ShopContext = createContext(null);

export const ShopProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(localStorage.getItem("token") || null);

    useEffect(() => {
        if (token && !user) {
            fetch("https://barbershop-production-356d.up.railway.app/api/auth/me", {
                headers: { "Authorization": `Bearer ${token}` }
            })
            .then(res => res.json())
            .then(data => {
                if (data.user) {
                    setUser(data.user);
                } else {
                    setToken(null);
                    localStorage.removeItem("token");
                }
            })
            .catch(err => console.error("Error fetching user profile:", err));
        }
    }, [token]);

    const registerUser = async (userData) => {
        try {
            const response = await fetch("https://barbershop-production-356d.up.railway.app/api/auth/register", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(userData),
            });
            const data = await response.json();
            if (response.ok) {
                setToken(data.token);
                setUser(data.user);
                localStorage.setItem("token", data.token);
            }
            return { ...data, success: response.ok };
        } catch (error) {
            console.error("Error registering user:", error);
            if (error instanceof TypeError && error.message === "Failed to fetch") {
                return {
                    success: false,
                    message: "Cannot connect to server. Please ensure the backend is running on https://barbershop-production-356d.up.railway.app"
                };
            }
            return { success: false, message: error.message || "Registration failed" };
        }
    };

    const loginUser = async (userData) => {
        try {
            const response = await fetch("https://barbershop-production-356d.up.railway.app/api/auth/login", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(userData),
            });
            const data = await response.json();
            if (response.ok) {
                setToken(data.token);
                setUser(data.user);
                localStorage.setItem("token", data.token);
            }
            return { ...data, success: response.ok };
        } catch (error) {
            console.error("Error logging in:", error);
            if (error instanceof TypeError && error.message === "Failed to fetch") {
                return {
                    success: false,
                    message: "Cannot connect to server. Please ensure the backend is running on https://barbershop-production-356d.up.railway.app"
                };
            }
            return { success: false, message: error.message || "Login failed" };
        }
    };

    const getServices = async () => {
        try {
            const response = await fetch("https://barbershop-production-356d.up.railway.app/api/shop/services");
            const data = await response.json();
            return { ...data, success: response.ok };
        } catch (error) {
            console.error("Error fetching services:", error);
            return { success: false, message: "Could not load services" };
        }
    };

    const bookAppointment = async (bookingData) => {
        try {
            const response = await fetch("https://barbershop-production-356d.up.railway.app/api/bookings", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify(bookingData),
            });
            const data = await response.json();
            return { ...data, success: response.ok };
        } catch (error) {
            console.error("Error booking appointment:", error);
            return { success: false, message: "Booking failed. Please try again." };
        }
    };

    const getAllBookings = async () => {
        try {
            const response = await fetch("https://barbershop-production-356d.up.railway.app/api/admin/all-bookings", {
                headers: { "Authorization": `Bearer ${token}` }
            });
            const data = await response.json();
            return { ...data, success: response.ok };
        } catch (error) {
            console.error("Error fetching all bookings:", error);
            return { success: false, message: "Could not load bookings" };
        }
    };

    const updateStatus = async (id, status) => {
        try {
            const response = await fetch(`https://barbershop-production-356d.up.railway.app/api/admin/update-booking-status/${id}`, {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify({ status }),
            });
            const data = await response.json();
            return { ...data, success: response.ok };
        } catch (error) {
            console.error("Error updating status:", error);
            return { success: false, message: "Update failed" };
        }
    };

    const getRemindersList = async () => {
        try {
            const response = await fetch("https://barbershop-production-356d.up.railway.app/api/admin/reminders", {
                headers: { "Authorization": `Bearer ${token}` }
            });
            const data = await response.json();
            return { ...data, success: response.ok };
        } catch (error) {
            console.error("Error fetching reminders:", error);
            return { success: false, message: "Could not load reminders" };
        }
    };

    const getMyBookings = async () => {
        try {
            const response = await fetch("https://barbershop-production-356d.up.railway.app/api/bookings/my-bookings", {
                headers: { "Authorization": `Bearer ${token}` }
            });
            const data = await response.json();
            return { ...data, success: response.ok };
        } catch (error) {
            console.error("Error fetching my bookings:", error);
            return { success: false, message: "Could not load your bookings" };
        }
    };

    const getUsersList = async () => {
        try {
            const response = await fetch("https://barbershop-production-356d.up.railway.app/api/admin/all-customers", {
                headers: { "Authorization": `Bearer ${token}` }
            });
            const data = await response.json();
            return { ...data, success: response.ok };
        } catch (error) {
            console.error("Error fetching users:", error);
            return { success: false, message: "Could not load users" };
        }
    };

    const logout = () => {
        setToken(null);
        setUser(null);
        localStorage.removeItem("token");
    };

    const addService = async (serviceData) => {
        try {
            const response = await fetch("https://barbershop-production-356d.up.railway.app/api/admin/service", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify(serviceData)
            });
            const data = await response.json();
            return { ...data, success: response.ok };
        } catch (error) {
            console.error("Error adding service:", error);
            return { success: false, message: "Failed to add service" };
        }
    };

    const updateService = async (id, serviceData) => {
        try {
            const response = await fetch(`https://barbershop-production-356d.up.railway.app/api/admin/update-service/${id}`, {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify(serviceData)
            });
            const data = await response.json();
            return { ...data, success: response.ok };
        } catch (error) {
            console.error("Error updating service:", error);
            return { success: false, message: "Failed to update service" };
        }
    };

    const removeService = async (id) => {
        try {
            const response = await fetch(`https://barbershop-production-356d.up.railway.app/api/admin/remove-service/${id}`, {
                method: "DELETE",
                headers: { "Authorization": `Bearer ${token}` }
            });
            const data = await response.json();
            return { ...data, success: response.ok };
        } catch (error) {
            console.error("Error deleting service:", error);
            return { success: false, message: "Failed to delete service" };
        }
    };

    const removeCustomer = async (id) => {
        try {
            const response = await fetch(`https://barbershop-production-356d.up.railway.app/api/admin/remove-customer/${id}`, {
                method: "DELETE",
                headers: { "Authorization": `Bearer ${token}` }
            });
            const data = await response.json();
            return { ...data, success: response.ok };
        } catch (error) {
            console.error("Error deleting user:", error);
            return { success: false, message: "Failed to delete user" };
        }
    };

    const updateUserRole = async (id, role) => {
        try {
            const response = await fetch(`https://barbershop-production-356d.up.railway.app/api/admin/update-role/${id}`, {
                method: "PATCH",
                headers: { 
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}` 
                },
                body: JSON.stringify({ role })
            });
            const data = await response.json();
            return { ...data, success: response.ok };
        } catch (error) {
            console.error("Error updating user role:", error);
            return { success: false, message: "Failed to update user role" };
        }
    };

    const removeBooking = async (id) => {
        try {
            const response = await fetch(`https://barbershop-production-356d.up.railway.app/api/admin/remove-booking/${id}`, {
                method: "DELETE",
                headers: { "Authorization": `Bearer ${token}` }
            });
            const data = await response.json();
            return { ...data, success: response.ok };
        } catch (error) {
            console.error("Error deleting booking:", error);
            return { success: false, message: "Failed to delete booking" };
        }
    };

    const cancelUserBooking = async (id) => {
        try {
            const response = await fetch(`https://barbershop-production-356d.up.railway.app/api/bookings/cancel/${id}`, {
                method: "DELETE",
                headers: { "Authorization": `Bearer ${token}` }
            });
            const data = await response.json();
            return { ...data, success: response.ok };
        } catch (error) {
            console.error("Error cancelling booking:", error);
            return { success: false, message: "Failed to cancel booking" };
        }
    };

    const updateProfile = async (profileData) => {
        try {
            const response = await fetch("https://barbershop-production-356d.up.railway.app/api/auth/updateProfile", {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify(profileData)
            });
            const data = await response.json();
            if (response.ok && data.user) {
                setUser(data.user);
            }
            return { ...data, success: response.ok };
        } catch (error) {
            console.error("Error updating profile:", error);
            return { success: false, message: "Failed to update profile" };
        }
    };

    const getPortfolioLooks = async () => {
        try {
            const response = await fetch("https://barbershop-production-356d.up.railway.app/api/shop/portfolio");
            const data = await response.json();
            return { ...data, success: response.ok };
        } catch (error) {
            console.error("Error fetching portfolio:", error);
            return { success: false, message: "Could not load portfolio" };
        }
    };

    const uploadPortfolioLook = async (formData) => {
        try {
            const response = await fetch("https://barbershop-production-356d.up.railway.app/api/admin/portfolio", {
                method: "POST",
                headers: { "Authorization": `Bearer ${token}` },
                body: formData 
            });
            const data = await response.json();
            return { ...data, success: response.ok };
        } catch (error) {
            console.error("Error uploading portfolio:", error);
            return { success: false, message: "Failed to upload portfolio look" };
        }
    };

    const deletePortfolioLook = async (id) => {
        try {
            const response = await fetch(`https://barbershop-production-356d.up.railway.app/api/admin/portfolio/${id}`, {
                method: "DELETE",
                headers: { "Authorization": `Bearer ${token}` }
            });
            const data = await response.json();
            return { ...data, success: response.ok };
        } catch (error) {
            console.error("Error deleting portfolio:", error);
            return { success: false, message: "Failed to delete portfolio look" };
        }
    };

    const removeAllBookings = async () => {
        try {
            const response = await fetch("https://barbershop-production-356d.up.railway.app/api/admin/remove-all-bookings", {
                method: "DELETE",
                headers: { "Authorization": `Bearer ${token}` }
            });
            const data = await response.json();
            return { ...data, success: response.ok };
        } catch (error) {
            console.error("Error deleting all bookings:", error);
            return { success: false, message: "Failed to delete all bookings" };
        }
    };

    return (
        <ShopContext.Provider value={{ 
            registerUser, loginUser, user, token, logout, 
            getServices, bookAppointment, 
            getAllBookings, updateStatus, getRemindersList, getUsersList, getMyBookings,
            addService, updateService, removeService, removeCustomer, updateUserRole, removeBooking, cancelUserBooking,
            updateProfile, getPortfolioLooks, uploadPortfolioLook, deletePortfolioLook, removeAllBookings
        }}>
            {children}
        </ShopContext.Provider>
    )
}

export const useShop = () => {
    const context = useContext(ShopContext);
    if (context === null) {
        throw new Error("useShop must be used within ShopProvider");
    }
    return context;
}

export default ShopProvider;

