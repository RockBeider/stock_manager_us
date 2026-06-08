import React from 'react';
import { usePortfolioStore } from '../store/usePortfolioStore';

export function Portfolio() {
  const { portfolioItems, isUSD, fxRate, deletePortfolioItem } = usePortfolioStore();

  const formatPrice = (usdPrice) => {
    if (isUSD) return `$${usdPrice.toFixed(2)}`;
    return `₩${(usdPrice * fxRate).toLocaleString('ko-KR', { maximumFractionDigits: 0 })}`;
  };

  return (
    <div>
      <h2 style={{ marginBottom: 24 }}>포트폴리오</h2>
      
      {portfolioItems.length === 0 ? (
        <div style={{ color: 'var(--text-secondary)' }}>포트폴리오가 비어있습니다. 종목을 추가해보세요.</div>
      ) : (
        <div className="glass-panel" style={{ overflow: 'hidden' }}>
          <table className="portfolio-table">
            <thead>
              <tr>
                <th>종목</th>
                <th>현재가</th>
                <th>매수단가</th>
                <th>수량</th>
                <th>평가금액</th>
                <th>수익률</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {portfolioItems.map(item => {
                const currentPrice = item.regularMarketPrice || item.buy_price_usd;
                const totalValue = currentPrice * item.quantity;
                const buyValue = item.buy_price_usd * item.quantity;
                const profit = totalValue - buyValue;
                const profitPercent = (profit / buyValue) * 100;
                
                // 장전/장후 가격
                const extendedPrice = item.postMarketPrice || item.preMarketPrice;
                const hasExtended = extendedPrice && extendedPrice !== currentPrice;

                return (
                  <tr key={item.id}>
                    <td>
                      <div className="ticker">{item.ticker}</div>
                      <div className="name">{item.name}</div>
                    </td>
                    <td>
                      <div className="price-group">
                        <span className="main-price">{formatPrice(currentPrice)}</span>
                        {hasExtended && (
                          <span className="sub-price">Ext: {formatPrice(extendedPrice)}</span>
                        )}
                      </div>
                    </td>
                    <td>{formatPrice(item.buy_price_usd)}</td>
                    <td>{item.quantity}</td>
                    <td style={{ fontWeight: 600 }}>{formatPrice(totalValue)}</td>
                    <td>
                      <div className={`profit ${profit >= 0 ? 'positive' : 'negative'}`}>
                        {profit >= 0 ? '+' : ''}{formatPrice(profit)} ({profitPercent.toFixed(2)}%)
                      </div>
                    </td>
                    <td>
                      <button 
                        onClick={() => deletePortfolioItem(item.id)}
                        style={{ color: 'var(--negative)', padding: '8px', fontSize: '0.875rem' }}
                      >
                        삭제
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
