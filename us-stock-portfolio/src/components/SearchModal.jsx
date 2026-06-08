import React, { useState, useEffect } from 'react';
import { Search, X, Plus } from 'lucide-react';
import { usePortfolioStore } from '../store/usePortfolioStore';
import { useAuth } from '../hooks/useAuth';

export function SearchModal({ isOpen, onClose }) {
  const { user } = useAuth();
  const { addPortfolioItem } = usePortfolioStore();
  
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [selectedTicker, setSelectedTicker] = useState(null);
  const [priceInfo, setPriceInfo] = useState(null);
  
  const [quantity, setQuantity] = useState('');
  const [buyPrice, setBuyPrice] = useState('');

  // Debounced search
  useEffect(() => {
    if (!query) {
      setResults([]);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/yahoo/v6/finance/autocomplete?region=US&lang=en&query=${query}`);
        const data = await res.json();
        const quotes = data?.ResultSet?.Result || [];
        setResults(quotes.filter(q => q.typeDisp === 'Equity' || q.typeDisp === 'ETF'));
      } catch (e) {
        console.error(e);
      }
    }, 500);
    return () => clearTimeout(timer);
  }, [query]);

  if (!isOpen) return null;

  const handleSelect = async (item) => {
    setSelectedTicker(item);
    // Fetch quote for current price
    try {
      const res = await fetch(`/api/yahoo/v7/finance/quote?symbols=${item.symbol}`);
      const data = await res.json();
      const quote = data?.quoteResponse?.result?.[0];
      if (quote) {
        setPriceInfo(quote);
        setBuyPrice(quote.regularMarketPrice || '');
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleAdd = async () => {
    if (!user || !selectedTicker) return;
    
    await addPortfolioItem({
      user_id: user.id,
      ticker: selectedTicker.symbol,
      exchange: selectedTicker.exchDisp,
      name: selectedTicker.name,
      buy_price_usd: parseFloat(buyPrice),
      quantity: parseFloat(quantity)
    });
    
    // Reset and close
    setQuery('');
    setResults([]);
    setSelectedTicker(null);
    setQuantity('');
    setBuyPrice('');
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content glass-panel" onClick={e => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 24 }}>
          <h3>종목 검색 및 추가</h3>
          <button onClick={onClose}><X size={20} color="var(--text-secondary)" /></button>
        </div>

        {!selectedTicker ? (
          <>
            <div className="search-input-wrapper">
              <Search size={20} />
              <input 
                autoFocus
                type="text" 
                placeholder="티커 또는 회사명 입력..." 
                value={query}
                onChange={e => setQuery(e.target.value)}
              />
            </div>
            
            <div className="search-results">
              {results.map((r, i) => (
                <button key={i} className="result-item" onClick={() => handleSelect(r)}>
                  <div>
                    <div className="r-ticker">{r.symbol}</div>
                    <div className="r-name">{r.name}</div>
                  </div>
                  <div className="r-name">{r.exchDisp}</div>
                </button>
              ))}
            </div>
          </>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div>
              <h4 style={{ fontSize: '1.25rem', marginBottom: 4 }}>{selectedTicker.symbol}</h4>
              <div style={{ color: 'var(--text-secondary)' }}>{selectedTicker.name}</div>
              {priceInfo && (
                <div style={{ marginTop: 12, fontSize: '1.5rem', fontWeight: 600 }}>
                  ${priceInfo.regularMarketPrice?.toFixed(2)}
                </div>
              )}
            </div>
            
            <div style={{ display: 'flex', gap: 12 }}>
              <div style={{ flex: 1 }}>
                <label style={{ display: 'block', marginBottom: 8, fontSize: '0.875rem', color: 'var(--text-secondary)' }}>매수 단가 (USD)</label>
                <input 
                  type="number" 
                  step="0.01"
                  value={buyPrice} 
                  onChange={e => setBuyPrice(e.target.value)}
                  style={{ width: '100%', padding: '12px', borderRadius: 8, background: 'rgba(0,0,0,0.2)', border: '1px solid var(--panel-border)', color: 'white' }}
                />
              </div>
              <div style={{ flex: 1 }}>
                <label style={{ display: 'block', marginBottom: 8, fontSize: '0.875rem', color: 'var(--text-secondary)' }}>수량</label>
                <input 
                  type="number" 
                  step="0.0001"
                  value={quantity} 
                  onChange={e => setQuantity(e.target.value)}
                  style={{ width: '100%', padding: '12px', borderRadius: 8, background: 'rgba(0,0,0,0.2)', border: '1px solid var(--panel-border)', color: 'white' }}
                  placeholder="예: 1.5"
                />
              </div>
            </div>
            
            <div style={{ display: 'flex', gap: 12, marginTop: 16 }}>
              <button 
                onClick={() => setSelectedTicker(null)}
                style={{ flex: 1, padding: '12px', borderRadius: 8, border: '1px solid var(--panel-border)' }}
              >
                뒤로
              </button>
              <button 
                onClick={handleAdd}
                disabled={!quantity || !buyPrice}
                style={{ flex: 2, padding: '12px', borderRadius: 8, background: 'var(--accent-color)', color: 'white', fontWeight: 600, opacity: (!quantity || !buyPrice) ? 0.5 : 1 }}
              >
                포트폴리오에 추가
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
