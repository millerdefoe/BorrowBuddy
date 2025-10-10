// src/main.jsx
import React from "react";
import ReactDOM from "react-dom/client";
import { createBrowserRouter, RouterProvider, Link } from "react-router-dom";
import "./index.css";

import Home from "./pages/home/Home.jsx";
import Login from "./pages/Login.jsx";
import Signup from "./pages/Signup.jsx";
import ListItem from "./pages/ListItem.jsx";
import Favourites from "./pages/Favourites.jsx";
import Listings from "./pages/Listings.jsx";
import Requests from "./pages/Requests.jsx";
import Forum from "./pages/forum/Forum.jsx";
import RequireAuth from "./RequireAuth.jsx";

// If you created profile pages, keep these imports.
// Otherwise remove them or add the files accordingly.
import Profile from "./pages/profile/Profile.jsx";
import PublicProfile from "./pages/profile/PublicProfile.jsx";

import { Toaster } from "@/components/ui/sonner";

const router = createBrowserRouter([
  { path: "/", element: <Login /> },
  { path: "/login", element: <Login /> },
  { path: "/signup", element: <Signup /> },

  { path: "/home", element: <RequireAuth><Home /></RequireAuth> },
  { path: "/list", element: <RequireAuth><ListItem /></RequireAuth> },
  { path: "/favourites", element: <RequireAuth><Favourites /></RequireAuth> },
  { path: "/listings", element: <RequireAuth><Listings /></RequireAuth> },
  { path: "/requests", element: <RequireAuth><Requests /></RequireAuth> },
  { path: "/forum", element: <RequireAuth><Forum /></RequireAuth> },

  { path: "/profile", element: <RequireAuth><Profile /></RequireAuth> },
  { path: "/u/:uid", element: <PublicProfile /> },

  { path: "*", element: <div>Not Found <Link to="/">Go to login</Link></div> },
]);

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <Toaster />
    <RouterProvider router={router} />
  </React.StrictMode>
);

