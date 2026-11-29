import { BrowserRouter, Routes, Route } from "react-router-dom";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Home from "./pages/Home";
import Dashboard from "./pages/Dashboard";
import "./App.css";
import PriceExplorer from "./pages/PriceExplorer";
import InflationDrivers from "./pages/InflationDrivers";
import PricePrediction from "./pages/PricePrediction";
import ScenarioSimulator from "./pages/ScenarioSimulator";

function UpcomingPage({ title }: { title: string }) {
  return (
    <main>
      <h1>{title}</h1>
      <article>
        <p>This module is currently being developed.</p>
      </article>
    </main>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <div className="app-layout">
        <Navbar />

        <div className="app-content">
          <Routes>
            <Route path="/" element={<Home />} />

            <Route path="/dashboard" element={<Dashboard />} />

            <Route path="/drivers" element={<InflationDrivers />} />

            <Route path="/predict" element={<PricePrediction />} />

            <Route path="/scenario" element={<ScenarioSimulator />} />

            <Route path="/explorer" element={<PriceExplorer />} />

            <Route path="*" element={<UpcomingPage title="Page not found" />} />
          </Routes>

          <Footer />
        </div>
      </div>
    </BrowserRouter>
  );
}
