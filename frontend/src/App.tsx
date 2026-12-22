import { BrowserRouter, Routes, Route } from 'react-router-dom';
import NPDFormPage from './pages/NPDFormPage';
import NPDDashboardPage from './pages/NPDDashboardPage';
import Layout from './layouts/Layout';
import { ThemeProvider } from './theme/ThemeProvider';
import './index.css';

function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <div className="flex w-full h-screen overflow-hidden bg-canvas">
          <Routes>
            <Route path="/" element={<Layout />} />
            <Route path="/dashboard" element={<Layout />} />
            <Route path="/chat" element={<Layout />} />
            <Route path="/npd" element={<Layout />} />
            <Route path="/npd/form" element={<NPDFormPage />} />
            <Route path="/npd/dashboard" element={<NPDDashboardPage />} />
            <Route path="/products" element={<Layout />} />
            <Route path="/knowledge-base" element={<Layout />} />
            <Route path="/chat-history" element={<Layout />} />
            <Route path="/documentation" element={<Layout />} />
          </Routes>
        </div>
      </BrowserRouter>
    </ThemeProvider>
  );
}

export default App;
