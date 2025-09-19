import React from "react";
import ReactDOM from "react-dom/client";
import { createBrowserRouter, RouterProvider, Link } from "react-router-dom";
import App from "./App.jsx";
import "./index.css";

import Login from "./pages/Login.jsx";
import Signup from "./pages/SignUp.jsx"; //


const Browse = () => <div className="container"><h2>Browse (todo)</h2></div>;
const ListItem = () => <div className="container"><h2>List Item (todo)</h2></div>;

const router = createBrowserRouter([
    { path: "/", element: <App /> },
    { path: "/browse", element: <Browse /> },
    { path: "/list", element: <ListItem /> },
    { path: "/login", element: <Login /> },
    { path: "/signup", element: <Signup /> },
    {
        path: "*",
        element: (
            <div className="container">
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
