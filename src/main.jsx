import React from "react";
import ReactDOM from "react-dom/client";
import { createBrowserRouter, RouterProvider, Link } from "react-router-dom";
import App from "./App.jsx";
import "./index.css";
import Home from "./pages/home/Home.jsx";
import Login from "./pages/Login.jsx";
import Signup from "./pages/Signup.jsx";
import ListItem from "./pages/ListItem.jsx";
import Favourites from "./pages/Favourites.jsx";
import { Toaster } from "@/components/ui/sonner";

const router = createBrowserRouter([
  { path: "/", element: <App /> },
  { path: "/home", element: <Home /> },
  { path: "/login", element: <Login /> },
  { path: "/signup", element: <Signup /> },
  { path: "/list", element: <ListItem /> },
  { path: "/favourites", element: <Favourites /> },
  {
    path: "*",
    element: (
      <div>
        Not Found <Link to="/home">Go to home</Link>
      </div>
    ),
  },
]);

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <Toaster />
    <RouterProvider router={router} />
  </React.StrictMode>,
);
