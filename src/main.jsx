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
import Contact from "./pages/Contact.jsx";
import { Toaster } from "@/components/ui/sonner";

const router = createBrowserRouter([
  { path: "/", element: <Login /> },
  { path: "/login", element: <Login /> },
  { path: "/home", element: <Home /> },
  { path: "/signup", element: <Signup /> },
  { path: "/list", element: <ListItem /> },
  { path: "/favourites", element: <Favourites /> },
  { path: "/listings", element: <Listings /> },
  { path: "/requests", element: <Requests /> },
  { path: "/contact", element: <Contact /> },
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
    <Toaster />
    <RouterProvider router={router} />
  </React.StrictMode>
);
