import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export interface ProductCartItem {
  productId: string;
  variantId?: string;
  quantity: number;
}

function sameCartLine(
  a: { productId: string; variantId?: string },
  productId: string,
  variantId?: string,
) {
  return a.productId === productId && (a.variantId ?? undefined) === (variantId ?? undefined);
}

interface ProductCartState {
  items: ProductCartItem[];
  hydrated: boolean;
  addItem: (
    productId: string,
    quantity: number,
    maxQuantity: number,
    variantId?: string,
  ) => void;
  setQuantity: (productId: string, quantity: number, variantId?: string) => void;
  removeItem: (productId: string, variantId?: string) => void;
  clear: () => void;
  markHydrated: () => void;
}

type PersistedProductCart = Pick<ProductCartState, "items">;

export const useProductCartStore = create<ProductCartState>()(
  persist<ProductCartState, [], [], PersistedProductCart>(
    (set) => ({
      items: [],
      hydrated: false,
      addItem: (productId, quantity, maxQuantity, variantId) =>
        set((state) => {
          if (
            !Number.isInteger(quantity) ||
            quantity < 1 ||
            !Number.isInteger(maxQuantity) ||
            maxQuantity < 1
          )
            return state;

          const current = state.items.find((item) =>
            sameCartLine(item, productId, variantId),
          );
          const nextQuantity = Math.min(
            maxQuantity,
            (current?.quantity ?? 0) + quantity,
          );
          return {
            items: current
              ? state.items.map((item) =>
                  sameCartLine(item, productId, variantId)
                    ? { ...item, quantity: nextQuantity }
                    : item,
                )
              : [
                  ...state.items,
                  {
                    productId,
                    ...(variantId ? { variantId } : {}),
                    quantity: nextQuantity,
                  },
                ],
          };
        }),
      setQuantity: (productId, quantity, variantId) =>
        set((state) => ({
          items:
            quantity > 0
              ? state.items.map((item) =>
                  sameCartLine(item, productId, variantId)
                    ? { ...item, quantity }
                    : item,
                )
              : state.items.filter(
                  (item) => !sameCartLine(item, productId, variantId),
                ),
        })),
      removeItem: (productId, variantId) =>
        set((state) => ({
          items: state.items.filter(
            (item) => !sameCartLine(item, productId, variantId),
          ),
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
