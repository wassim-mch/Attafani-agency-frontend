import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import "react-datepicker/dist/react-datepicker.css";
import "./index.css";
import { AuthProvider } from "./context/AuthContext.jsx";


ReactDOM.createRoot(document.getElementById("root")).render(
    <AuthProvider>
        <App />
    </AuthProvider>
);