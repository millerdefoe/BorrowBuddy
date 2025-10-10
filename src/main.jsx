// src/main.jsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import { createBrowserRouter, RouterProvider, Link } from 'react-router-dom';

import App from './App.jsx';
import './index.css';
import Login from './pages/Login.jsx';
import Signup from './pages/Signup.jsx';
import RequireAuth from './RequireAuth.jsx';
import Forum from './pages/forum/Forum.jsx';

// Define these BEFORE router:
//const Browse = () => <div>Browse (todo)</div>;
//const ListItem = () => <div>List Item (todo)</div>;

const router = createBrowserRouter([
    { path: '/', element: <App /> },

    { path: '/login', element: <Login /> },
    { path: '/signup', element: <Signup /> },
    { path: '/forum', element: <RequireAuth><Forum /></RequireAuth> },

    { path: '*', element: <div>Not Found <Link to="/browse">Go to Browse</Link></div> },
]);

ReactDOM.createRoot(document.getElementById('root')).render(
    <React.StrictMode>
        <RouterProvider router={router} />
    </React.StrictMode>,
);
