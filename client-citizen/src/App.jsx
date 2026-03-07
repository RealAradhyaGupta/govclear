import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Home from './components/Home';
import ReportIncident from './components/ReportIncident';
import TrackStatus from './pages/TrackStatus';
import Confirmation from './pages/Confirmation';

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/report" element={<ReportIncident />} />
      <Route path="/track" element={<TrackStatus />} />
      <Route path="/confirmation/:claimId" element={<Confirmation />} />
    </Routes>
  );
}

export default App;