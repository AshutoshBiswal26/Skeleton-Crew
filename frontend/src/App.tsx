import React, { useState } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import LandingPage from './pages/LandingPage';
import PlanPage from './pages/PlanPage';

function App() {
  const [isHalloween, setIsHalloween] = useState(false);

  React.useEffect(() => {
    if (isHalloween) {
      document.body.classList.add('halloween');
    } else {
      document.body.classList.remove('halloween');
    }
  }, [isHalloween]);

  return (
    <BrowserRouter>
      <div className="min-h-screen">
        {/* Theme Toggle */}
        <div className="fixed top-4 right-4 z-50">
          <button
            onClick={() => setIsHalloween(!isHalloween)}
            className="px-4 py-2 rounded-lg font-semibold transition-all duration-300 shadow-lg"
            style={{
              background: isHalloween ? 'linear-gradient(135deg, #ff6b35 0%, #f7931e 100%)' : '#3b82f6',
              color: 'white'
            }}
          >
            {isHalloween ? '🎃 Halloween Mode' : '👻 Normal Mode'}
          </button>
        </div>

        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/plan/:id" element={<PlanPage />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}

export default App;
