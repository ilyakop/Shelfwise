import { create } from 'zustand';
import { Book } from '@/lib/types';

export const COMPARISON_TRAY_MAX = 3;

interface ComparisonTrayState {
  books: Book[];
  toggleBook: (book: Book) => void;
  remove: (bookId: string) => void;
  clear: () => void;
}

/**
 * Global by necessity, not by default: the tray is visible from every book
 * card and the persistent bottom drawer at once, so prop-drilling selection
 * state through the results grid would mean threading it through components
 * that otherwise have nothing to do with comparison.
 */
export const useComparisonTray = create<ComparisonTrayState>((set) => ({
  books: [],
  toggleBook: (book) =>
    set((state) => {
      const isSelected = state.books.some((b) => b.id === book.id);
      if (isSelected) {
        return { books: state.books.filter((b) => b.id !== book.id) };
      }
      if (state.books.length >= COMPARISON_TRAY_MAX) {
        return state;
      }
      return { books: [...state.books, book] };
    }),
  remove: (bookId) => set((state) => ({ books: state.books.filter((b) => b.id !== bookId) })),
  clear: () => set({ books: [] }),
}));
