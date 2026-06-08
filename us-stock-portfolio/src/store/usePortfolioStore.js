import { create } from 'zustand';
import { supabase } from '../lib/supabase';

export const usePortfolioStore = create((set, get) => ({
  portfolioItems: [],
  watchlist: [],
  fxRate: 1300,
  isUSD: true,
  
  // 상태 업데이트
  setFxRate: (rate) => set({ fxRate: rate }),
  toggleCurrency: () => set((state) => ({ isUSD: !state.isUSD })),
  
  // 주가 업데이트 (가격 정보만 병합)
  updatePrices: (priceData) => set((state) => {
    const updateList = (list) => list.map(item => {
      const priceInfo = priceData[item.ticker];
      if (priceInfo) {
        return { ...item, ...priceInfo };
      }
      return item;
    });
    return {
      portfolioItems: updateList(state.portfolioItems),
      watchlist: updateList(state.watchlist)
    };
  }),

  // Supabase Fetch
  fetchPortfolio: async (userId) => {
    if (!userId) return;
    const { data, error } = await supabase.from('portfolio_items').select('*').eq('user_id', userId);
    if (!error && data) set({ portfolioItems: data });
  },
  
  fetchWatchlist: async (userId) => {
    if (!userId) return;
    const { data, error } = await supabase.from('watchlist').select('*').eq('user_id', userId);
    if (!error && data) set({ watchlist: data });
  },

  // Supabase Mutations
  addPortfolioItem: async (item) => {
    const { data, error } = await supabase.from('portfolio_items').insert([item]).select().single();
    if (!error && data) {
      set((state) => ({ portfolioItems: [...state.portfolioItems, data] }));
    }
    return { data, error };
  },
  
  updatePortfolioItem: async (id, updates) => {
    const { data, error } = await supabase.from('portfolio_items').update(updates).eq('id', id).select().single();
    if (!error && data) {
      set((state) => ({
        portfolioItems: state.portfolioItems.map(item => item.id === id ? data : item)
      }));
    }
    return { data, error };
  },
  
  deletePortfolioItem: async (id) => {
    const { error } = await supabase.from('portfolio_items').delete().eq('id', id);
    if (!error) {
      set((state) => ({
        portfolioItems: state.portfolioItems.filter(item => item.id !== id)
      }));
    }
    return { error };
  },

  addWatchlistItem: async (item) => {
    const { data, error } = await supabase.from('watchlist').insert([item]).select().single();
    if (!error && data) {
      set((state) => ({ watchlist: [...state.watchlist, data] }));
    }
    return { data, error };
  },
  
  deleteWatchlistItem: async (id) => {
    const { error } = await supabase.from('watchlist').delete().eq('id', id);
    if (!error) {
      set((state) => ({
        watchlist: state.watchlist.filter(item => item.id !== id)
      }));
    }
    return { error };
  }
}));
