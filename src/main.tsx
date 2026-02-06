import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import { BrowserRouter } from "react-router-dom";
import { Toaster } from "sonner";

const basename = import.meta.env.BASE_URL;

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <BrowserRouter basename={basename}>
      <App />
      <Toaster 
        position="bottom-center"
        toastOptions={{
          style: {
            background: '#161B22',
            color: '#C9D1D9',
            border: '1px solid #30363D',
          },
        }}
      />
    </BrowserRouter>
  </React.StrictMode>,
);
