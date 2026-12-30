
import { create } from 'zustand';
import { MarketplaceListing } from '../types';
import {
  getMarketplaceListings,
  createMarketplaceListing,
} from '../repositories/MarketplaceRepository';

interface MarketplaceState {
  listings: MarketplaceListing[];
  loading: boolean;
  error: string | null;
  loadListings: () => Promise<void>;
  saveListing: (listing: MarketplaceListing) => Promise<void>;
}

export const useMarketplaceStore = create<MarketplaceState>((set) => ({
  listings: [],
  loading: false,
  error: null,

  // Load marketplace listings from Supabase
  loadListings: async () => {
    set({ loading: true, error: null });

    try {
      const listings = await getMarketplaceListings();

      set({
        listings,
        loading: false,
        error: null,
      });
    } catch (error) {
      console.error('Marketplace loading failed:', error);

      set({
        loading: false,
        error:
          error instanceof Error
            ? error.message
            : 'Failed to load marketplace listings',
      });
    }
  },

  // Save a new marketplace listing to Supabase
  saveListing: async (listing) => {
    set({ loading: true, error: null });

    try {
      const savedListing = await createMarketplaceListing(listing);

      set((state) => ({
        listings: [savedListing, ...state.listings],
        loading: false,
        error: null,
      }));
    } catch (error) {
      console.error('Marketplace saving failed:', error);

      set({
        loading: false,
        error:
          error instanceof Error
            ? error.message
            : 'Failed to save marketplace listing',
      });

      throw error;
    }
  },
}));
