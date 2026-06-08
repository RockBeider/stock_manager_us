import React, { useState, useEffect } from 'react';
import { Layout } from './components/Layout';
import { Dashboard } from './pages/Dashboard';
import { Portfolio } from './pages/Portfolio';
import { SearchModal } from './components/SearchModal';
import { useAuth } from './hooks/useAuth';
import { usePortfolioStore } from './store/usePortfolioStore';
import { usePriceRefresh } from './hooks/usePriceRefresh';
import { supabase } from './lib/supabase';

const GithubIcon = ({ size = 20 }) => (
  <svg 
    xmlns="http://www.w3.org/2000/svg" 
    width={size} 
    height={size} 
    viewBox="0 0 24 24" 
    fill="currentColor"
  >
    <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
  </svg>
);

function App() {
  const { user } = useAuth();
  const { fetchPortfolio, fetchWatchlist } = usePortfolioStore();
  
  const [currentPath, setCurrentPath] = useState('dashboard');
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  // Auth UI states
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // 실시간 주가 업데이트 Hook 실행
  usePriceRefresh();

  useEffect(() => {
    if (user) {
      fetchPortfolio(user.id);
      fetchWatchlist(user.id);
    }
  }, [user, fetchPortfolio, fetchWatchlist]);

  const handleLogin = async (e) => {
    e.preventDefault();
    await supabase.auth.signInWithPassword({ email, password });
  };

  const handleSignUp = async (e) => {
    e.preventDefault();
    await supabase.auth.signUp({ email, password });
    alert('가입 시도 완료. 이메일 인증이 꺼져있다면 로그인해주세요.');
  };

  if (!user) {
    return (
      <div style={{ display: 'flex', height: '100vh', alignItems: 'center', justifyContent: 'center' }}>
        <div className="glass-panel" style={{ padding: 40, width: 400 }}>
          <h2 style={{ marginBottom: 24, color: 'var(--text-primary)', textAlign: 'center' }}>로그인</h2>
          <form style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <input 
              type="email" 
              placeholder="이메일" 
              value={email}
              onChange={e => setEmail(e.target.value)}
              style={{ padding: 12, borderRadius: 8, background: 'rgba(0,0,0,0.2)', border: '1px solid var(--panel-border)', color: 'white' }}
            />
            <input 
              type="password" 
              placeholder="비밀번호" 
              value={password}
              onChange={e => setPassword(e.target.value)}
              style={{ padding: 12, borderRadius: 8, background: 'rgba(0,0,0,0.2)', border: '1px solid var(--panel-border)', color: 'white' }}
            />
            <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
              <button onClick={handleLogin} style={{ flex: 1, padding: 12, borderRadius: 8, background: 'var(--accent-color)', color: 'white' }}>로그인</button>
              <button onClick={handleSignUp} style={{ flex: 1, padding: 12, borderRadius: 8, border: '1px solid var(--panel-border)', color: 'white' }}>회원가입</button>
            </div>
          </form>
          
          <div style={{ marginTop: 24, paddingTop: 24, borderTop: '1px solid var(--panel-border)', display: 'flex', flexDirection: 'column' }}>
            <button 
              onClick={(e) => { e.preventDefault(); supabase.auth.signInWithOAuth({ provider: 'github' }); }}
              style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, padding: 12, borderRadius: 8, background: '#24292e', color: 'white', fontWeight: 500 }}
            >
              <GithubIcon size={20} />
              GitHub으로 로그인
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <Layout 
        currentPath={currentPath} 
        setCurrentPath={setCurrentPath}
        onOpenSearch={() => setIsSearchOpen(true)}
      >
        {currentPath === 'dashboard' && <Dashboard />}
        {currentPath === 'portfolio' && <Portfolio />}
        {currentPath === 'watchlist' && <div>관심종목 (추후 구현)</div>}
      </Layout>

      <SearchModal 
        isOpen={isSearchOpen} 
        onClose={() => setIsSearchOpen(false)} 
      />
    </>
  );
}

export default App;
