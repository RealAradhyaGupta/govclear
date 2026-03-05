import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import ReportClaim from './pages/ReportClaim';
import TrackStatus from './pages/TrackStatus';
import Confirmation from './pages/Confirmation';

function App() {
  return (
    <div>
      <Router>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/report" element={<ReportClaim />} />
          <Route path="/track" element={<TrackStatus />} />
          <Route path="/confirmation/:claimId" element={<Confirmation />} />
        </Routes>
      </Router>
    </div>
  );
}

export default App;