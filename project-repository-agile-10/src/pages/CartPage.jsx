import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import { useCart } from "../contexts/CartContext";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { auth, db } from "../firebase";

function CartPage() {
  const { cartItems, updateQuantity, removeFromCart, clearCart } = useCart();
  const navigate = useNavigate();

  const [isProcessing, setIsProcessing] = useState(false);

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: auth.currentUser?.email || "",
    phone: "",
    address: "",
    city: "",
    state: "",
    zipCode: "",
    cardNumber: "",
    expMonth: "",
    expYear: "",
    cvv: "",
    cardName: "",
  });

  const totalPrice = cartItems.reduce(
    (sum, item) => sum + Number(item.price || 0) * item.quantity,
    0
  );

  const shipping = totalPrice >= 50 ? 0 : 7.99;
  const tax = totalPrice * 0.0825;
  const finalTotal = totalPrice + shipping + tax;

  const handleInputChange = (e) => {
    const { name, value } = e.target;

    if (name === "cardNumber") {
      const cleaned = value.replace(/\D/g, "").slice(0, 16);
      const formatted = cleaned.replace(/(\d{4})(?=\d)/g, "$1 ");
      setFormData((prev) => ({ ...prev, [name]: formatted }));
      return;
    }

    if (name === "expMonth") {
      const cleaned = value.replace(/\D/g, "").slice(0, 2);
      setFormData((prev) => ({ ...prev, [name]: cleaned }));
      return;
    }

    if (name === "expYear") {
      const cleaned = value.replace(/\D/g, "").slice(0, 2);
      setFormData((prev) => ({ ...prev, [name]: cleaned }));
      return;
    }

    if (name === "cvv") {
      const cleaned = value.replace(/\D/g, "").slice(0, 4);
      setFormData((prev) => ({ ...prev, [name]: cleaned }));
      return;
    }

    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (cartItems.length === 0) {
      alert("Your cart is empty.");
      return;
    }

    setIsProcessing(true);

    try {
      const orderPayload = {
        accountEmail: auth.currentUser?.email || "",
        customerInfo: {
          firstName: formData.firstName,
          lastName: formData.lastName,
          email: formData.email,
          phone: formData.phone,
          address: formData.address,
          city: formData.city,
          state: formData.state,
          zipCode: formData.zipCode,
        },
        items: cartItems,
        subtotal: totalPrice,
        shipping,
        tax,
        totalAmount: finalTotal,
        createdAt: new Date().toISOString(),
        createdAtServer: serverTimestamp(),
        status: "placed",
      };

      await addDoc(collection(db, "orders"), orderPayload);

      clearCart();
      navigate("/checkout-success");
    } catch (error) {
      console.error("Checkout error:", error);
      alert("There was a problem placing your order.");
    } finally {
      setIsProcessing(false);
    }
  };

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
              Review your items and complete checkout.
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
                        <img
                          src={
                            item.images?.[0] ||
                            "data:image/svg+xml;charset=UTF-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22200%22%20height%3D%22200%22%20viewBox%3D%220%200%20200%20200%22%3E%3Crect%20width%3D%22200%22%20height%3D%22200%22%20fill%3D%22%23f3f4f6%22%2F%3E%3Ctext%20x%3D%2250%25%22%20y%3D%2250%25%22%20dominant-baseline%3D%22middle%22%20text-anchor%3D%22middle%22%20font-family%3D%22sans-serif%22%20font-size%3D%2220%22%20fill%3D%22%239ca3af%22%3ENo%20Image%3C%2Ftext%3E%3C%2Fsvg%3E"
                          }
                          alt={item.title}
                          className="h-28 w-28 rounded-2xl bg-white object-contain p-2"
                        />

                        <div className="flex flex-1 flex-col justify-between">
                          <div>
                            <h3 className="text-lg font-bold text-[#24324A]">
                              {item.title}
                            </h3>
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

                  <div className="mt-6 border-b border-[#F1E7EC] pb-8">
                    <button
                      onClick={clearCart}
                      className="text-sm font-semibold text-[#D85E83] hover:underline"
                    >
                      Clear Cart
                    </button>
                  </div>

                  <div className="mt-8">
                    <h2 className="mb-6 text-2xl font-bold text-[#24324A]">
                      Payment & Shipping
                    </h2>

                    <form id="checkout-form" onSubmit={handleSubmit} className="space-y-8">
                      <div className="rounded-[24px] bg-[#FFF9FC] p-6">
                        <h3 className="mb-4 text-xl font-bold text-[#24324A]">
                          Shipping Information
                        </h3>

                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                          <div>
                            <label className="mb-1 block text-sm font-medium text-[#5F728B]">
                              First Name
                            </label>
                            <input type="text" name="firstName" value={formData.firstName} onChange={handleInputChange} required className="w-full rounded-2xl border border-[#E7EAF0] px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#BDE7FF]" />
                          </div>
                          <div>
                            <label className="mb-1 block text-sm font-medium text-[#5F728B]">
                              Last Name
                            </label>
                            <input type="text" name="lastName" value={formData.lastName} onChange={handleInputChange} required className="w-full rounded-2xl border border-[#E7EAF0] px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#BDE7FF]" />
                          </div>
                          <div className="md:col-span-2">
                            <label className="mb-1 block text-sm font-medium text-[#5F728B]">
                              Email
                            </label>
                            <input type="email" name="email" value={formData.email} onChange={handleInputChange} required className="w-full rounded-2xl border border-[#E7EAF0] px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#BDE7FF]" />
                          </div>
                          <div className="md:col-span-2">
                            <label className="mb-1 block text-sm font-medium text-[#5F728B]">
                              Phone
                            </label>
                            <input type="tel" name="phone" value={formData.phone} onChange={handleInputChange} required className="w-full rounded-2xl border border-[#E7EAF0] px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#BDE7FF]" />
                          </div>
                          <div className="md:col-span-2">
                            <label className="mb-1 block text-sm font-medium text-[#5F728B]">
                              Address
                            </label>
                            <input type="text" name="address" value={formData.address} onChange={handleInputChange} required className="w-full rounded-2xl border border-[#E7EAF0] px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#BDE7FF]" />
                          </div>
                          <div>
                            <label className="mb-1 block text-sm font-medium text-[#5F728B]">
                              City
                            </label>
                            <input type="text" name="city" value={formData.city} onChange={handleInputChange} required className="w-full rounded-2xl border border-[#E7EAF0] px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#BDE7FF]" />
                          </div>
                          <div>
                            <label className="mb-1 block text-sm font-medium text-[#5F728B]">
                              State
                            </label>
                            <input type="text" name="state" value={formData.state} onChange={handleInputChange} required className="w-full rounded-2xl border border-[#E7EAF0] px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#BDE7FF]" />
                          </div>
                          <div>
                            <label className="mb-1 block text-sm font-medium text-[#5F728B]">
                              ZIP Code
                            </label>
                            <input type="text" name="zipCode" value={formData.zipCode} onChange={handleInputChange} required className="w-full rounded-2xl border border-[#E7EAF0] px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#BDE7FF]" />
                          </div>
                        </div>
                      </div>

                      <div className="rounded-[24px] bg-[#F8FCFF] p-6">
                        <h3 className="mb-4 text-xl font-bold text-[#24324A]">
                          Payment Information
                        </h3>

                        <div className="space-y-4">
                          <div>
                            <label className="mb-1 block text-sm font-medium text-[#5F728B]">
                              Card Number
                            </label>
                            <input type="text" name="cardNumber" value={formData.cardNumber} onChange={handleInputChange} placeholder="1234 5678 9012 3456" required className="w-full rounded-2xl border border-[#E7EAF0] px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#BDE7FF]" />
                          </div>

                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <label className="mb-1 block text-sm font-medium text-[#5F728B]">
                                Expiration Date
                              </label>
                              <div className="flex items-center rounded-2xl border border-[#E7EAF0] bg-white px-4 py-3 focus-within:ring-2 focus-within:ring-[#BDE7FF]">
                                <input type="text" name="expMonth" value={formData.expMonth} onChange={handleInputChange} placeholder="MM" className="w-8 bg-transparent text-center outline-none" required />
                                <span className="mx-1 text-gray-400">/</span>
                                <input type="text" name="expYear" value={formData.expYear} onChange={handleInputChange} placeholder="YY" className="w-8 bg-transparent text-center outline-none" required />
                              </div>
                            </div>

                            <div>
                              <label className="mb-1 block text-sm font-medium text-[#5F728B]">
                                CVV
                              </label>
                              <input type="text" name="cvv" value={formData.cvv} onChange={handleInputChange} placeholder="123" required className="w-full rounded-2xl border border-[#E7EAF0] px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#BDE7FF]" />
                            </div>
                          </div>

                          <div>
                            <label className="mb-1 block text-sm font-medium text-[#5F728B]">
                              Name on Card
                            </label>
                            <input type="text" name="cardName" value={formData.cardName} onChange={handleInputChange} required className="w-full rounded-2xl border border-[#E7EAF0] px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#BDE7FF]" />
                          </div>
                        </div>
                      </div>
                    </form>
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
                        Subtotal ({cartItems.reduce((total, item) => total + item.quantity, 0)} items)
                      </span>
                      <span>${totalPrice.toFixed(2)}</span>
                    </div>

                    <div className="flex justify-between text-[#6F829A]">
                      <span>Shipping</span>
                      <span>{shipping === 0 ? "Free" : `$${shipping.toFixed(2)}`}</span>
                    </div>

                    <div className="flex justify-between text-[#6F829A]">
                      <span>Tax</span>
                      <span>${tax.toFixed(2)}</span>
                    </div>
                  </div>

                  <div className="mb-6 border-t border-[#F1E7EC] pt-4">
                    <div className="flex justify-between text-xl font-bold text-[#24324A]">
                      <span>Total</span>
                      <span>${finalTotal.toFixed(2)}</span>
                    </div>
                  </div>

                  <button
                    type="submit"
                    form="checkout-form"
                    disabled={isProcessing}
                    className="mb-4 w-full rounded-full bg-[#7CC8F8] px-6 py-4 font-bold text-white transition-all hover:bg-[#67bced] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {isProcessing
                      ? "Processing..."
                      : `Complete Order - $${finalTotal.toFixed(2)}`}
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