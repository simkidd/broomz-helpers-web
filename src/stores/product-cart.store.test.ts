import { beforeEach, describe, expect, it } from "vitest";
import { useProductCartStore } from "./product-cart.store";

describe("product cart store", () => {
  beforeEach(() => {
    useProductCartStore.setState({ items: [], hydrated: true });
  });

  it("keeps products in separate lines and caps added quantities by stock", () => {
    const cart = useProductCartStore.getState();

    cart.addItem("product-a", 2, 5);
    cart.addItem("product-a", 5, 5);
    cart.addItem("product-b", 1, 4);

    expect(useProductCartStore.getState().items).toEqual([
      { productId: "product-a", quantity: 5 },
      { productId: "product-b", quantity: 1 },
    ]);
  });

  it("removes a line when its quantity is set to zero", () => {
    useProductCartStore.getState().addItem("product-a", 1, 5);

    useProductCartStore.getState().setQuantity("product-a", 0);

    expect(useProductCartStore.getState().items).toEqual([]);
  });
});
