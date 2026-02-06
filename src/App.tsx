import { Suspense, lazy } from "react";
import { Routes, Route } from "react-router-dom";
import Home from "./components/home";

// Lazy load pages for code splitting
const OAuthCallback = lazy(() => import("./pages/OAuthCallback"));
const Demo = lazy(() => import("./pages/Demo"));

function App() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-[#0D1117] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-[#30363D] border-t-[#58A6FF] rounded-full animate-spin" />
      </div>
    }>
      <>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/demo" element={<Demo />} />
          <Route path="/auth/callback" element={<OAuthCallback />} />
          <Route path="/auth/callback/:provider" element={<OAuthCallback />} />
        </Routes>
      </>
    </Suspense>
  );
}

export default App;
