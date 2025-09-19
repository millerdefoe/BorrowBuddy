
import React from "react";
import ReactDOM from "react-dom/client";
import { createBrowserRouter, RouterProvider, Link } from "react-router-dom";
import App from "./App.jsx";
import "./index.css";

// Use the real pages you created
import Login from "./pages/Login.jsx";
import Signup from "./pages/Signup.jsx";

// Keep temporary stubs for the others (with unique names)
const Browse = () => <div>Browse (todo)</div>;
const ListItem = () => <div>List Item (todo)</div>;

const router = createBrowserRouter([
    { path: "/", element: <App /> },
    { path: "/browse", element: <Browse /> },
    { path: "/list", element: <ListItem /> },
    { path: "/login", element: <Login /> },   // real component
    { path: "/signup", element: <Signup /> }, // real component
    {
        path: "*",
        element: (
            <div>
                Not Found · <Link to="/browse">Go to Browse</Link>
            </div>
        ),
    },
]);

ReactDOM.createRoot(document.getElementById("root")).render(
    <React.StrictMode>
        <RouterProvider router={router} />
    </React.StrictMode>
);
