import { Link, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import { useCart } from "../contexts/CartContext";

function CartPage() {
  const { cartItems, updateQuantity, removeFromCart, clearCart } = useCart();
  const navigate = useNavigate();

  const subtotal = cartItems.reduce(
    (sum, item) => sum + Number(item.price || 0) * item.quantity,
    0
  );

  return (
    <>
      <Navbar />

      <div className="min-h-screen bg-[#FFF7FB]">
        <div className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6 lg:px-8">
          <div className="mb-8">
            <h1 className="mb-2 text-4xl font-extrabold tracking-tight text-[#24324A]">
              Your Cart
            </h1>
            <p className="text-[#6F829A]">
              Review your items before continuing to checkout.
            </p>
          </div>

          {cartItems.length === 0 ? (
            <div className="rounded-[28px] border border-white/70 bg-white/90 py-16 text-center shadow-[0_18px_45px_rgba(36,50,74,0.08)]">
              <h2 className="mb-2 text-xl font-bold text-[#24324A]">
                Your cart is empty
              </h2>
              <p className="mb-6 text-[#6F829A]">
                Add some items to get started.
              </p>
              <Link
                to="/"
                className="inline-block rounded-full bg-[#7CC8F8] px-6 py-3 font-bold text-white transition-all hover:bg-[#67bced]"
              >
                Continue Shopping
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
              <div className="lg:col-span-2">
                <div className="rounded-[28px] border border-white/70 bg-white/90 p-6 shadow-[0_18px_45px_rgba(36,50,74,0.08)]">
                  <h2 className="mb-6 text-2xl font-bold text-[#24324A]">
                    Cart Items
                  </h2>

                  <div className="space-y-5">
                    {cartItems.map((item) => (
                      <div
                        key={item.id}
                        className="flex flex-col gap-4 rounded-[24px] border border-[#F1E7EC] bg-[#FFF9FC] p-4 sm:flex-row"
                      >
                        <Link
                          to={`/product/${item.id}`}
                          className="block w-fit"
                          aria-label={`View ${item.title}`}
                        >
                          <img
                            src={
                              item.images?.[0] ||
                              "data:image/svg+xml;charset=UTF-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22200%22%20height%3D%22200%22%20viewBox%3D%220%200%20200%20200%22%3E%3Crect%20width%3D%22200%22%20height%3D%22200%22%20fill%3D%22%23f3f4f6%22%2F%3E%3Ctext%20x%3D%2250%25%22%20y%3D%2250%25%22%20dominant-baseline%3D%22middle%22%20text-anchor%3D%22middle%22%20font-family%3D%22sans-serif%22%20font-size%3D%2220%22%20fill%3D%22%239ca3af%22%3ENo%20Image%3C%2Ftext%3E%3C%2Fsvg%3E"
                            }
                            alt={item.title}
                            className="h-28 w-28 rounded-2xl bg-white object-contain p-2 transition-transform hover:scale-[1.02]"
                          />
                        </Link>

                        <div className="flex flex-1 flex-col justify-between">
                          <div>
                            <Link
                              to={`/product/${item.id}`}
                              className="text-lg font-bold text-[#24324A] hover:underline"
                            >
                              {item.title}
                            </Link>
                            <p className="mt-1 text-sm text-[#6F829A]">
                              ${Number(item.price).toFixed(2)} each
                            </p>
                          </div>

                          <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
                            <div className="flex items-center gap-3">
                              <span className="text-sm font-semibold text-[#6F829A]">
                                Qty:
                              </span>

                              <div className="flex items-center gap-2">
                                <button
                                  onClick={() =>
                                    updateQuantity(item.id, item.quantity - 1)
                                  }
                                  className="flex h-9 w-9 items-center justify-center rounded-full bg-white font-bold text-[#24324A] shadow-sm transition-colors hover:bg-[#FDECF3]"
                                  disabled={item.quantity <= 1}
                                >
                                  -
                                </button>

                                <span className="w-8 text-center font-bold text-[#24324A]">
                                  {item.quantity}
                                </span>

                                <button
                                  onClick={() =>
                                    updateQuantity(item.id, item.quantity + 1)
                                  }
                                  className="flex h-9 w-9 items-center justify-center rounded-full bg-white font-bold text-[#24324A] shadow-sm transition-colors hover:bg-[#DFF4FF]"
                                >
                                  +
                                </button>
                              </div>
                            </div>

                            <button
                              onClick={() => removeFromCart(item.id)}
                              className="text-sm font-semibold text-[#D85E83] hover:underline"
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="mt-6 border-t border-[#F1E7EC] pt-6">
                    <button
                      onClick={clearCart}
                      className="rounded-full border border-[#F4CCD8] bg-[#FFF6F9] px-5 py-3 font-semibold text-[#D85E83] transition-all hover:bg-[#FDECF3]"
                    >
                      Clear Cart
                    </button>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-1">
                <div className="sticky top-4 rounded-[28px] border border-white/70 bg-white/90 p-6 shadow-[0_18px_45px_rgba(36,50,74,0.08)]">
                  <h3 className="mb-4 text-xl font-bold text-[#24324A]">
                    Order Summary
                  </h3>

                  <div className="mb-6 space-y-3">
                    <div className="flex justify-between text-[#6F829A]">
                      <span>
                        Subtotal (
                        {cartItems.reduce(
                          (total, item) => total + item.quantity,
                          0
                        )}{" "}
                        items)
                      </span>
                      <span>${subtotal.toFixed(2)}</span>
                    </div>
                  </div>

                  <div className="mb-6 border-t border-[#F1E7EC] pt-4">
                    <div className="flex justify-between text-xl font-bold text-[#24324A]">
                      <span>Subtotal</span>
                      <span>${subtotal.toFixed(2)}</span>
                    </div>
                  </div>

                  <button
                    onClick={() => navigate("/checkout")}
                    className="mb-4 w-full rounded-full bg-[#7CC8F8] px-6 py-4 font-bold text-white transition-all hover:bg-[#67bced]"
                  >
                    Continue to Checkout
                  </button>

                  <Link
                    to="/"
                    className="block text-center font-medium text-[#E16A8C] hover:underline"
                  >
                    Continue Shopping
                  </Link>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

export default CartPage;