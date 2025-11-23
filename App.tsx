import React from 'react';
import { HashRouter as Router, Routes, Route, NavLink, useLocation } from 'react-router-dom';
import { GlobalProvider } from './context/GlobalContext';
import Dashboard from './pages/Dashboard';
import CalendarPage from './pages/CalendarPage';
import AIChat from './pages/AIChat';
import GoalManager from './pages/GoalManager';
import { LayoutDashboard, CalendarDays, Bot, Settings } from 'lucide-react';

const BottomNav = () => {
    const location = useLocation();
    
    const navItems = [
        { path: '/', icon: LayoutDashboard, label: '概览' },
        { path: '/calendar', icon: CalendarDays, label: '回顾' },
        { path: '/chat', icon: Bot, label: 'AI' },
        { path: '/goals', icon: Settings, label: '设置' }
    ];

    return (
        <nav className="fixed bottom-0 left-0 right-0 bg-slate-900 border-t border-slate-800 pb-safe pt-2 px-6 h-20 z-40">
            <div className="max-w-md mx-auto flex justify-between items-center h-full pb-4">
                {navItems.map(item => {
                    const isActive = location.pathname === item.path;
                    return (
                        <NavLink 
                            key={item.path} 
                            to={item.path}
                            className={`flex flex-col items-center gap-1 transition-colors ${isActive ? 'text-emerald-500' : 'text-slate-500 hover:text-slate-300'}`}
                        >
                            <item.icon size={24} strokeWidth={isActive ? 2.5 : 2} />
                            <span className="text-[10px] font-medium">{item.label}</span>
                        </NavLink>
                    )
                })}
            </div>
        </nav>
    );
};

const App: React.FC = () => {
    return (
        <GlobalProvider>
            <Router>
                <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-emerald-500/30">
                    <main className="max-w-md mx-auto min-h-screen p-4 pb-24 relative">
                        <Routes>
                            <Route path="/" element={<Dashboard />} />
                            <Route path="/calendar" element={<CalendarPage />} />
                            <Route path="/chat" element={<AIChat />} />
                            <Route path="/goals" element={<GoalManager />} />
                        </Routes>
                    </main>
                    <BottomNav />
                </div>
            </Router>
        </GlobalProvider>
    );
};

export default App;
