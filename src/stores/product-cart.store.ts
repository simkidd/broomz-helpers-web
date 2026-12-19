import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export interface ProductCartItem {
  productId: string;
  quantity: number;
}

interface ProductCartState {
  items: ProductCartItem[];
  hydrated: boolean;
  addItem: (productId: string, quantity: number, maxQuantity: number) => void;
  setQuantity: (productId: string, quantity: number) => void;
  removeItem: (productId: string) => void;
  clear: () => void;
  markHydrated: () => void;
}

type PersistedProductCart = Pick<ProductCartState, "items">;

export const useProductCartStore = create<ProductCartState>()(
  persist<ProductCartState, [], [], PersistedProductCart>(
    (set) => ({
      items: [],
      hydrated: false,
      addItem: (productId, quantity, maxQuantity) =>
        set((state) => {
          if (
            !Number.isInteger(quantity) ||
            quantity < 1 ||
            !Number.isInteger(maxQuantity) ||
            maxQuantity < 1
          )
            return state;

          const current = state.items.find(
            (item) => item.productId === productId,
          );
          const nextQuantity = Math.min(
            maxQuantity,
            (current?.quantity ?? 0) + quantity,
          );
          return {
            items: current
              ? state.items.map((item) =>
                  item.productId === productId
                    ? { ...item, quantity: nextQuantity }
                    : item,
                )
              : [...state.items, { productId, quantity: nextQuantity }],
          };
        }),
      setQuantity: (productId, quantity) =>
        set((state) => ({
          items:
            quantity > 0
              ? state.items.map((item) =>
                  item.productId === productId ? { ...item, quantity } : item,
                )
              : state.items.filter((item) => item.productId !== productId),
        })),
      removeItem: (productId) =>
        set((state) => ({
          items: state.items.filter((item) => item.productId !== productId),
        })),
      clear: () => set({ items: [] }),
      markHydrated: () => set({ hydrated: true }),
    }),
    {
      name: "broomz-product-cart",
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
      partialize: (state) => ({ items: state.items }),
      onRehydrateStorage: () => (state, error) => {
        if (error) console.error("Could not restore the product cart.", error);
        state?.markHydrated();
      },
    },
  ),
);
