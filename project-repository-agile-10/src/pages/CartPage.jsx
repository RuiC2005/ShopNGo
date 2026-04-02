import { Link, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import { useCart } from "../contexts/CartContext";
import { auth } from "../firebase";
import PriceDisplay from "../components/PriceDisplay";


function CartPage() {
  const { cartItems, updateQuantity, removeFromCart, clearCart } = useCart();
  const navigate = useNavigate();

  
  const handleCheckoutClick = () => {
    const user = auth.currentUser;

    if (!user) {
      alert("Please sign in or create an account before checking out.");
      navigate("/register");
      return;
    }

    navigate("/checkout");
  };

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
                        >
                          <img
                            src={item.images?.[0]}
                            alt={item.title}
                            className="h-28 w-28 rounded-2xl bg-white object-contain p-2"
                          />
                        </Link>

                        <div className="flex flex-1 flex-col justify-between">
                          <div>
                            <Link
                              to={`/product/${item.id}`}
                              className="text-lg font-bold text-[#24324A]"
                            >
                              {item.title}
                            </Link>
                            <p className="text-sm text-[#6F829A]">
                              <PriceDisplay
                                price={item.price}
                                previousPrice={item.previousPrice}
                                currentClassName="text-sm font-semibold text-[#6F829A]"
                                oldClassName="text-xs font-semibold text-[#8CA0B8] line-through"
                              />{" "}
                              each
                            </p>
                          </div>

                          <div className="mt-4 flex justify-between">
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() =>
                                  updateQuantity(item.id, item.quantity - 1)
                                }
                                disabled={item.quantity <= 1}
                              >
                                -
                              </button>

                              <span>{item.quantity}</span>

                              <button
                                onClick={() =>
                                  updateQuantity(item.id, item.quantity + 1)
                                }
                              >
                                +
                              </button>
                            </div>

                            <button
                              onClick={() => removeFromCart(item.id)}
                              className="text-[#D85E83]"
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <button
                    onClick={clearCart}
                    className="mt-6 rounded-full border px-5 py-3 text-[#D85E83]"
                  >
                    Clear Cart
                  </button>
                </div>
              </div>

              <div>
                <div className="sticky top-4 rounded-[28px] bg-white/90 p-6 shadow">
                  <h3 className="mb-4 text-xl font-bold text-[#24324A]">
                    Order Summary
                  </h3>

                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span>${subtotal.toFixed(2)}</span>
                  </div>

                  {}
                  <button
                    onClick={handleCheckoutClick}
                    className="mt-6 w-full rounded-full bg-[#7CC8F8] px-6 py-4 font-bold text-white"
                  >
                    Continue to Checkout
                  </button>

                  <Link
                    to="/"
                    className="block text-center mt-3 text-[#E16A8C]"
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