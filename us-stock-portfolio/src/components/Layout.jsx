import React from 'react';
import { useAuth } from '../hooks/useAuth';
import { usePortfolioStore } from '../store/usePortfolioStore';
import { Activity, PieChart, Briefcase, Star, LogOut, Search, DollarSign } from 'lucide-react';

export function Layout({ children, currentPath, setCurrentPath, onOpenSearch }) {
  const { user, signOut } = useAuth();
  const { isUSD, toggleCurrency } = usePortfolioStore();

  const navItems = [
    { id: 'dashboard', label: '대시보드', icon: PieChart },
    { id: 'portfolio', label: '포트폴리오', icon: Briefcase },
    { id: 'watchlist', label: '관심종목', icon: Star },
  ];

  return (
    <div className="app-container">
      <aside className="sidebar">
        <div className="logo">
          <Activity size={24} />
          <span>Antigravity Stock</span>
        </div>
        <nav className="nav-links">
          {navItems.map(item => {
            const Icon = item.icon;
            return (
              <button 
                key={item.id} 
                className={currentPath === item.id ? 'active' : ''}
                onClick={() => setCurrentPath(item.id)}
              >
                <Icon size={20} />
                {item.label}
              </button>
            );
          })}
        </nav>
      </aside>
      
      <main className="main-content">
        <header className="header">
          <button className="btn-search" onClick={onOpenSearch}>
            <Search size={16} />
            종목 검색...
          </button>
          
          <div className="market-status">
            <span className="indicator open"></span>
            Market Open
          </div>
          
          <button className="btn-toggle" onClick={toggleCurrency}>
            <DollarSign size={16} />
            {isUSD ? 'USD 표시' : 'KRW 표시'}
          </button>

          {user && (
            <button className="btn-logout" onClick={signOut}>
              <LogOut size={16} />
              로그아웃
            </button>
          )}
        </header>
        
        <div className="page-content">
          {children}
        </div>
      </main>
    </div>
  );
}
