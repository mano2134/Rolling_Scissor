import { createBrowserRouter, RouterProvider, useNavigate, Navigate } from "react-router-dom";
import { useShop } from "./context/ShopContext";
import Layout from "./components/Layout";
import HomePage from "./pages/HomePage";
import BookPage from "./pages/BookPage";
import AboutPage from "./pages/AboutPage";
import ServicesPage from "./pages/ServicesPage";
import LoginPage from "./pages/LoginPage";
import AdminPage from "./pages/AdminPage";
import ProfilePage from "./pages/ProfilePage";
import ErrorPage from "./pages/ErrorPage";
import "./styles/global.css";

const router = createBrowserRouter([
  {
    path: "/",
    element: <Layout />,
    errorElement: <ErrorPage />,
    children: [
      {
        path: "/",
        element: <HomeRoute />,
      },
      {
        path: "/admin",
        element: <AdminRoute />,
      },
      {
        path: "/profile",
        element: <ProfilePage />,
      },
      {
        path: "/about",
        element: <AboutPage />,
      },
      {
        path: "/services",
        element: <ServicesPage />,
      },
      {
        path: "/book",
        element: <BookRoute />,
      },
      {
        path: "/login",
        element: <LoginPage />,
      },
      
    ],
  },
]);

// Wrapper components to pass the onBook/onLogin props while in the router
function HomeRoute() {
  const navigate = useNavigate();
  return <HomePage onBook={() => navigate("/book")} />;
}

function BookRoute() {
  const { user } = useShop();
  if (user?.role === "admin") {
    return <Navigate to="/admin" replace />;
  }
  return <BookPage />;
}

export default function App() {
  return <RouterProvider router={router} />;
}

function AdminRoute() {
  const { user, token } = useShop();
  
  if (!token) {
    return <Navigate to="/login" replace />;
  }
  
  if (user?.role !== "admin") {
    return <Navigate to="/profile" replace />;
  }

  return <AdminPage />;
}
