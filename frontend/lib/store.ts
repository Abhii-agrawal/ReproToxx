import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { PredictionResult } from '@/types';

interface StoreState {
  history: PredictionResult[];
  addPrediction: (result: PredictionResult) => void;
  deletePrediction: (timestamp: string) => void;
  clearHistory: () => void;
}

export const useStore = create<StoreState>()(
  persist(
    (set) => ({
      history: [],
      addPrediction: (result) =>
        set((state) => {
          // Avoid identical consecutive submissions if desired, but general prepending is standard
          // We keep all results and filter/slice in the UI
          return { history: [result, ...state.history] };
        }),
      deletePrediction: (timestamp) =>
        set((state) => ({
          history: state.history.filter((item) => item.timestamp !== timestamp),
        })),
      clearHistory: () => set({ history: [] }),
    }),
    {
      name: 'darttoxxai-history-store',
    }
  )
);
