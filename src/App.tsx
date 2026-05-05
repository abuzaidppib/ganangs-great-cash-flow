import { useState } from 'react';
import type { FC } from 'react';
import { BrowserRouter, Routes, Route, NavLink } from 'react-router-dom';
import { Wallet, PieChart, Users, FileText, BarChart2, CircleDollarSign } from 'lucide-react';
import { AppProvider } from './context/AppContext';

// Pages
import ExpensePage from './pages/ExpensePage';
import TofuPage from './pages/TofuPage';
import IncomePage from './pages/IncomePage';
import DebtsPage from './pages/DebtsPage';
import BudgetPage from './pages/BudgetPage';
import ReportsPage from './pages/ReportsPage';
import SettingsPage from './pages/SettingsPage';
import PINPage from './pages/PINPage';

const App: FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  if (!isAuthenticated) {
    return (
      <div className="app-container">
        <PINPage onAuthenticate={() => setIsAuthenticated(true)} />
      </div>
    );
  }

  return (
    <AppProvider>
      <BrowserRouter>
        <div className="app-container">
          <div className="page-content">
            <Routes>
              <Route path="/" element={<ExpensePage />} />
              <Route path="/tofu" element={<TofuPage />} />
              <Route path="/income" element={<IncomePage />} />
              <Route path="/debts" element={<DebtsPage />} />
              <Route path="/budget" element={<BudgetPage />} />
              <Route path="/reports" element={<ReportsPage />} />
              <Route path="/settings" element={<SettingsPage />} />
            </Routes>
          </div>

          {/* Bottom Navigation — 6 items */}
          <nav className="bottom-nav">
            <NavLink to="/"       className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`} end>
              <Wallet size={20} /><span>Expense</span>
            </NavLink>
            <NavLink to="/tofu"   className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
              <PieChart size={20} /><span>Tofu</span>
            </NavLink>
            <NavLink to="/income" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
              <CircleDollarSign size={20} /><span>Income</span>
            </NavLink>
            <NavLink to="/debts"  className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
              <FileText size={20} /><span>Debts</span>
            </NavLink>
            <NavLink to="/budget" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
              <Users size={20} /><span>Budget</span>
            </NavLink>
            <NavLink to="/reports" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
              <BarChart2 size={20} /><span>Reports</span>
            </NavLink>
          </nav>
        </div>
      </BrowserRouter>
    </AppProvider>
  );
};

export default App;
