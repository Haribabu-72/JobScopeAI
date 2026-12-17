import React from "react";

import { BrowserRouter, Routes, Route } from "react-router-dom";

import Sidebar from "./components/Sidebar";

import Dashboard from "./pages/Dashboard";
import ResumeAnalyzer from "./pages/ResumeAnalyzer";
import JobRecommendations from "./pages/JobRecommendations";

function App() {
  return (
    <BrowserRouter>
      <div className="flex h-screen overflow-hidden bg-slate-50">

        {/* COMMON SIDEBAR */}
        <Sidebar />

        {/* PAGE CONTENT */}
        <main className="min-w-0 flex-1 overflow-y-auto">
          <Routes>
            <Route path="/" element={<Dashboard />} />

            <Route path="/resume-analyzer" element={<ResumeAnalyzer />} />

            <Route path="/recommendations" element={<JobRecommendations />} />
          </Routes>
        </main>

      </div>
    </BrowserRouter>
  );
}

export default App;