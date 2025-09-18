import { Link } from 'react-router-dom'

/*
export default function App() {
    return (
        <div style={{ padding: 16 }}>
            <h1>BorrowBuddy</h1>
            <nav style={{ display: 'flex', gap: 12 }}>
                <Link to="/browse">Browse</Link>
                <Link to="/list">List an item</Link>
                <Link to="/Login">Login</Link>
                <Link to="/SignUp">Sign up</Link>
            </nav>
            <p>Replace these with Sprint 1.</p>
        </div>
    )
}*/


import "./App.css";

import SignUp from "./pages/SignUp.jsx";
import Login from "./pages/Login";

import { Route, Routes, Navigate } from "react-router-dom";
function App() {
    return (
        <div className="App">
            <div className="max-w-[90%] md:max-w-[50%] mx-auto">

                <Routes>
                    <Route path="/" element={<Login />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/signup" element={<SignUp />} />
                    <Route path="*" element={<Navigate to="/login" replace />} />
                </Routes>
            </div>
        </div>
    );
};

export default App;