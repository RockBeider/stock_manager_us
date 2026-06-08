import React from 'react';
import { usePortfolioStore } from '../store/usePortfolioStore';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';

export function Dashboard() {
  const { portfolioItems, fxRate, isUSD } = usePortfolioStore();

  const totalUsdValue = portfolioItems.reduce((acc, item) => {
    const price = item.regularMarketPrice || item.buy_price_usd;
    return acc + (price * item.quantity);
  }, 0);

  const totalBuyUsdValue = portfolioItems.reduce((acc, item) => {
    return acc + (item.buy_price_usd * item.quantity);
  }, 0);

  const totalProfitUsd = totalUsdValue - totalBuyUsdValue;
  const totalProfitPercent = totalBuyUsdValue > 0 ? (totalProfitUsd / totalBuyUsdValue) * 100 : 0;

  const chartData = portfolioItems.map(item => ({
    name: item.ticker,
    value: (item.regularMarketPrice || item.buy_price_usd) * item.quantity
  })).sort((a, b) => b.value - a.value);

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4'];

  const formatPrice = (usdPrice) => {
    if (isUSD) return `$${usdPrice.toFixed(2)}`;
    return `₩${(usdPrice * fxRate).toLocaleString('ko-KR', { maximumFractionDigits: 0 })}`;
  };

  return (
    <div>
      <h2 style={{ marginBottom: 24 }}>대시보드</h2>
      
      <div className="dashboard-summary">
        <div className="summary-card glass-panel">
          <div className="label">총 자산</div>
          <div className="value">{formatPrice(totalUsdValue)}</div>
        </div>
        <div className="summary-card glass-panel">
          <div className="label">총 수익</div>
          <div className={`value ${totalProfitUsd >= 0 ? 'positive' : 'negative'}`} style={{ color: totalProfitUsd >= 0 ? 'var(--positive)' : 'var(--negative)'}}>
            {totalProfitUsd >= 0 ? '+' : ''}{formatPrice(totalProfitUsd)} ({totalProfitPercent.toFixed(2)}%)
          </div>
        </div>
        <div className="summary-card glass-panel">
          <div className="label">적용 환율</div>
          <div className="value">₩{fxRate.toLocaleString('ko-KR', { maximumFractionDigits: 2 })} / USD</div>
        </div>
      </div>

      <div className="glass-panel" style={{ padding: 24, height: 400 }}>
        <h3 style={{ marginBottom: 16 }}>자산 비중</h3>
        {chartData.length > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                innerRadius={80}
                outerRadius={120}
                paddingAngle={5}
                dataKey="value"
                stroke="none"
              >
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip 
                formatter={(value) => formatPrice(value)}
                contentStyle={{ background: 'var(--panel-bg)', border: '1px solid var(--panel-border)', borderRadius: 8 }}
                itemStyle={{ color: 'var(--text-primary)' }}
              />
            </PieChart>
          </ResponsiveContainer>
        ) : (
          <div style={{ color: 'var(--text-secondary)', textAlign: 'center', marginTop: 100 }}>데이터가 없습니다.</div>
        )}
      </div>
    </div>
  );
}
