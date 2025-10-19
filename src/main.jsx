// src/main.jsx
import React from "react";
import ReactDOM from "react-dom/client";
import { createBrowserRouter, RouterProvider, Link } from "react-router-dom";
import "./index.css";
import { Toaster } from "@/components/ui/sonner";

// Layout/header (their App)
import App from "./App.jsx";

// Their pages
import Home from "./pages/home/Home.jsx";
import Login from "./pages/Login.jsx";
import Signup from "./pages/Signup.jsx";
import ListItem from "./pages/ListItem.jsx";
import Favourites from "./pages/Favourites.jsx";
import Listings from "./pages/Listings.jsx";
import Requests from "./pages/Requests.jsx";
import Contact from "./pages/Contact.jsx";
import AboutUs from "./pages/AboutUs";


import ResetPassword from "./pages/ResetPassword.jsx";


import RequireAuth from "./RequireAuth.jsx";
import Forum from "./pages/Forum/Forum.jsx";
import Profile from "./pages/Profile.jsx";
import ProfileView from "./pages/ProfileView.jsx";

// Keep their overall approach (flat routes), add yours where needed
const router = createBrowserRouter([
  // Keep their defaults
  { path: "/", element: <Login /> },
  { path: "/login", element: <Login /> },
  { path: "/home", element: <Home /> },
  { path: "/signup", element: <Signup /> },
  { path: "/list", element: <ListItem /> },
  { path: "/favourites", element: <Favourites /> },
  { path: "/listings", element: <Listings /> },
  { path: "/requests", element: <Requests /> },
  { path: "/contact", element: <Contact /> },
  { path: "/about", element: <AboutUs /> },


  // New: reset password route (used by Login link)
  { path: "/reset-password", element: <ResetPassword /> },


  { path: "/forum", element: <RequireAuth><Forum /></RequireAuth> },
  { path: "/profile", element: <RequireAuth><ProfileView /></RequireAuth> },
  { path: "/profile/edit", element: <RequireAuth><Profile /></RequireAuth> },


  {
    path: "*",
    element: (
      <div>
        Not Found <Link to="/">Go to login</Link>
      </div>
    ),
  },
]);

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    {/* Toaster once at the app root (their style) */}
    <Toaster />
    {/* RouterProvider controls page rendering */}
    <RouterProvider router={router} />
  </React.StrictMode>
);
