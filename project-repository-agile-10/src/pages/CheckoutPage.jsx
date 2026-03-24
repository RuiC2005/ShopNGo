import { useState } from "react";
import { useCart } from "../contexts/CartContext";
import { Link, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import { db } from "../firebase";
import { collection, addDoc } from "firebase/firestore";

function CheckoutPage() {
  const { cartItems, getTotalPrice, clearCart } = useCart();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    state: "",
    zipCode: "",
    cardNumber: "",
    expirationDate: "",
    cvv: "",
    cardName: "",
  });

  const [selectedShipping, setSelectedShipping] = useState("standard");
  const [isProcessing, setIsProcessing] = useState(false);

  const shippingOptions = {
    standard: {
      label: "Standard Shipping",
      price: 5.99,
      description: "Delivers in 5–7 business days",
    },
    express: {
      label: "Express Shipping",
      price: 12.99,
      description: "Delivers in 2–3 business days",
    },
    overnight: {
      label: "Overnight Shipping",
      price: 24.99,
      description: "Next business day delivery",
    },
  };

  const subtotal = getTotalPrice();
  const shipping = shippingOptions[selectedShipping].price;
  const tax = subtotal * 0.08;
  const finalTotal = subtotal + shipping + tax;

  const handleInputChange = (e) => {
    const { name, value } = e.target;

    if (name === "cardNumber") {
      const numbersOnly = value.replace(/\D/g, "").slice(0, 16);
      const formatted = numbersOnly.replace(/(\d{4})(?=\d)/g, "$1 ");
      setFormData((prev) => ({ ...prev, [name]: formatted }));
      return;
    }

    if (name === "cvv") {
      const numbersOnly = value.replace(/\D/g, "");
      setFormData((prev) => ({ ...prev, [name]: numbersOnly.slice(0, 3) }));
      return;
    }

    if (name === "expirationDate") {
      let formatted = value.replace(/[^\d/]/g, "");
      if (formatted.length === 2 && !formatted.includes("/")) {
        formatted += "/";
      }

      setFormData((prev) => ({
        ...prev,
        [name]: formatted.slice(0, 5),
      }));
      return;
    }

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsProcessing(true);

    const expParts = formData.expirationDate.split("/");

    if (
      expParts.length === 2 &&
      expParts[0].length === 2 &&
      expParts[1].length === 2
    ) {
      const month = parseInt(expParts[0], 10);
      const year = parseInt(expParts[1], 10);

      const isValidMonth = month >= 1 && month <= 12;
      const isFuture = year > 26 || (year === 26 && month > 3);

      if (!isValidMonth || !isFuture) {
        alert("Expiration date must be a valid future date (04/26 or later).");
        setIsProcessing(false);
        return;
      }
    } else {
      alert("Invalid expiration date format. Please use MM/YY.");
      setIsProcessing(false);
      return;
    }

    try {
      const orderData = {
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
        items: cartItems.map((item) => ({
          id: item.id,
          title: item.title,
          price: item.price,
          quantity: item.quantity,
          images: item.images || [],
        })),
        shippingOption: {
          type: selectedShipping,
          label: shippingOptions[selectedShipping].label,
          description: shippingOptions[selectedShipping].description,
          price: shippingOptions[selectedShipping].price,
        },
        subtotal,
        shippingAmount: shipping,
        taxAmount: tax,
        totalAmount: finalTotal,
        createdAt: new Date().toISOString(),
      };

      await addDoc(collection(db, "orders"), orderData);

      clearCart();
      navigate("/checkout-success");
    } catch (error) {
      console.error("Error saving order:", error);
      alert("There was an error processing your order. Please try again.");
    } finally {
      setIsProcessing(false);
    }
  };

  if (cartItems.length === 0) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen bg-[#FFF7FB]">
          <div className="mx-auto max-w-[1280px] px-4 py-16 text-center sm:px-6 lg:px-8">
            <div className="rounded-[28px] border border-white/70 bg-white/90 py-16 shadow-[0_18px_45px_rgba(36,50,74,0.08)]">
              <h1 className="mb-4 text-3xl font-extrabold tracking-tight text-[#24324A]">
                No items to checkout
              </h1>
              <p className="mb-8 text-[#6F829A]">
                Your cart is empty. Add some items before checking out.
              </p>
              <Link
                to="/"
                className="inline-block rounded-full bg-[#7CC8F8] px-6 py-3 font-bold text-white transition-all hover:bg-[#67bced]"
              >
                Continue Shopping
              </Link>
            </div>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar />

      <div className="min-h-screen bg-[#FFF7FB]">
        <div className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6 lg:px-8">
          <div className="mb-8">
            <h1 className="mb-2 text-4xl font-extrabold tracking-tight text-[#24324A]">
              Checkout
            </h1>
            <p className="text-[#6F829A]">
              Enter your shipping, delivery, and payment information.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
            <div>
              <form onSubmit={handleSubmit} className="space-y-8">
                <div className="rounded-[28px] border border-white/70 bg-white/90 p-6 shadow-[0_18px_45px_rgba(36,50,74,0.08)]">
                  <h2 className="mb-5 text-2xl font-bold text-[#24324A]">
                    Shipping Information
                  </h2>

                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-sm font-medium text-[#5F728B]">
                        First Name
                      </label>
                      <input
                        type="text"
                        name="firstName"
                        value={formData.firstName}
                        onChange={handleInputChange}
                        required
                        className="w-full rounded-2xl border border-[#E7EAF0] px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#BDE7FF]"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-sm font-medium text-[#5F728B]">
                        Last Name
                      </label>
                      <input
                        type="text"
                        name="lastName"
                        value={formData.lastName}
                        onChange={handleInputChange}
                        required
                        className="w-full rounded-2xl border border-[#E7EAF0] px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#BDE7FF]"
                      />
                    </div>

                    <div className="md:col-span-2">
                      <label className="mb-1 block text-sm font-medium text-[#5F728B]">
                        Email
                      </label>
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        required
                        className="w-full rounded-2xl border border-[#E7EAF0] px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#BDE7FF]"
                      />
                    </div>

                    <div className="md:col-span-2">
                      <label className="mb-1 block text-sm font-medium text-[#5F728B]">
                        Phone
                      </label>
                      <input
                        type="tel"
                        name="phone"
                        value={formData.phone}
                        onChange={handleInputChange}
                        required
                        className="w-full rounded-2xl border border-[#E7EAF0] px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#BDE7FF]"
                      />
                    </div>

                    <div className="md:col-span-2">
                      <label className="mb-1 block text-sm font-medium text-[#5F728B]">
                        Address
                      </label>
                      <input
                        type="text"
                        name="address"
                        value={formData.address}
                        onChange={handleInputChange}
                        required
                        className="w-full rounded-2xl border border-[#E7EAF0] px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#BDE7FF]"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-sm font-medium text-[#5F728B]">
                        City
                      </label>
                      <input
                        type="text"
                        name="city"
                        value={formData.city}
                        onChange={handleInputChange}
                        required
                        className="w-full rounded-2xl border border-[#E7EAF0] px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#BDE7FF]"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-sm font-medium text-[#5F728B]">
                        State
                      </label>
                      <input
                        type="text"
                        name="state"
                        value={formData.state}
                        onChange={handleInputChange}
                        required
                        className="w-full rounded-2xl border border-[#E7EAF0] px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#BDE7FF]"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-sm font-medium text-[#5F728B]">
                        ZIP Code
                      </label>
                      <input
                        type="text"
                        name="zipCode"
                        value={formData.zipCode}
                        onChange={handleInputChange}
                        required
                        className="w-full rounded-2xl border border-[#E7EAF0] px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#BDE7FF]"
                      />
                    </div>
                  </div>
                </div>

                <div className="rounded-[28px] border border-white/70 bg-white/90 p-6 shadow-[0_18px_45px_rgba(36,50,74,0.08)]">
                  <h2 className="mb-5 text-2xl font-bold text-[#24324A]">
                    Shipping Options
                  </h2>

                  <div className="space-y-4">
                    {Object.entries(shippingOptions).map(([key, option]) => (
                      <label
                        key={key}
                        className={`flex cursor-pointer items-start gap-4 rounded-2xl border p-4 transition-all ${
                          selectedShipping === key
                            ? "border-[#7CC8F8] bg-[#F8FCFF]"
                            : "border-[#E7EAF0] bg-white hover:bg-[#FFF9FC]"
                        }`}
                      >
                        <input
                          type="radio"
                          name="shippingOption"
                          value={key}
                          checked={selectedShipping === key}
                          onChange={(e) => setSelectedShipping(e.target.value)}
                          className="mt-1"
                        />

                        <div className="flex-1">
                          <div className="flex items-start justify-between gap-4">
                            <div>
                              <p className="font-bold text-[#24324A]">
                                {option.label}
                              </p>
                              <p className="text-sm text-[#6F829A]">
                                {option.description}
                              </p>
                            </div>

                            <p className="font-bold text-[#24324A]">
                              ${option.price.toFixed(2)}
                            </p>
                          </div>
                        </div>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="rounded-[28px] border border-white/70 bg-white/90 p-6 shadow-[0_18px_45px_rgba(36,50,74,0.08)]">
                  <h2 className="mb-5 text-2xl font-bold text-[#24324A]">
                    Payment Information
                  </h2>

                  <div className="space-y-4">
                    <div>
                      <label className="mb-1 block text-sm font-medium text-[#5F728B]">
                        Card Number
                      </label>
                      <input
                        type="text"
                        name="cardNumber"
                        value={formData.cardNumber}
                        onChange={handleInputChange}
                        placeholder="1234 5678 9012 3456"
                        required
                        className="w-full rounded-2xl border border-[#E7EAF0] px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#BDE7FF]"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="mb-1 block text-sm font-medium text-[#5F728B]">
                          Expiration Date
                        </label>
                        <input
                          type="text"
                          name="expirationDate"
                          value={formData.expirationDate}
                          onChange={handleInputChange}
                          placeholder="MM/YY"
                          required
                          className="w-full rounded-2xl border border-[#E7EAF0] px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#BDE7FF]"
                        />
                      </div>

                      <div>
                        <label className="mb-1 block text-sm font-medium text-[#5F728B]">
                          CVV
                        </label>
                        <input
                          type="text"
                          name="cvv"
                          value={formData.cvv}
                          onChange={handleInputChange}
                          placeholder="123"
                          required
                          className="w-full rounded-2xl border border-[#E7EAF0] px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#BDE7FF]"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="mb-1 block text-sm font-medium text-[#5F728B]">
                        Name on Card
                      </label>
                      <input
                        type="text"
                        name="cardName"
                        value={formData.cardName}
                        onChange={handleInputChange}
                        required
                        className="w-full rounded-2xl border border-[#E7EAF0] px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#BDE7FF]"
                      />
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isProcessing}
                  className="w-full rounded-full bg-[#7CC8F8] px-6 py-4 text-lg font-bold text-white transition-all hover:bg-[#67bced] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isProcessing
                    ? "Processing..."
                    : `Complete Order - $${finalTotal.toFixed(2)}`}
                </button>
              </form>
            </div>

            <div className="lg:sticky lg:top-4 lg:self-start">
              <div className="rounded-[28px] border border-white/70 bg-white/90 p-6 shadow-[0_18px_45px_rgba(36,50,74,0.08)]">
                <h2 className="mb-5 text-2xl font-bold text-[#24324A]">
                  Order Summary
                </h2>

                <div className="mb-6 space-y-4">
                  {cartItems.map((item) => (
                    <div
                      key={item.id}
                      className="flex gap-3 rounded-2xl bg-[#FFF9FC] p-3"
                    >
                      <img
                        src={
                          item.images?.[0] ||
                          "data:image/svg+xml;charset=UTF-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22120%22%20height%3D%22120%22%20viewBox%3D%220%200%20120%20120%22%3E%3Crect%20width%3D%22120%22%20height%3D%22120%22%20fill%3D%22%23f3f4f6%22%2F%3E%3Ctext%20x%3D%2250%25%22%20y%3D%2250%25%22%20dominant-baseline%3D%22middle%22%20text-anchor%3D%22middle%22%20font-family%3D%22sans-serif%22%20font-size%3D%2212%22%20fill%3D%22%239ca3af%22%3ENo%20Image%3C%2Ftext%3E%3C%2Fsvg%3E"
                        }
                        alt={item.title}
                        className="h-14 w-14 rounded-xl bg-white object-contain p-1"
                      />

                      <div className="flex-1">
                        <h3 className="text-sm font-semibold text-[#24324A]">
                          {item.title}
                        </h3>
                        <p className="text-sm text-[#6F829A]">
                          Qty: {item.quantity}
                        </p>
                      </div>

                      <span className="text-sm font-bold text-[#24324A]">
                        ${(item.price * item.quantity).toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="space-y-3 border-t border-[#F1E7EC] pt-4">
                  <div className="flex justify-between text-[#6F829A]">
                    <span>Subtotal</span>
                    <span>${subtotal.toFixed(2)}</span>
                  </div>

                  <div className="flex justify-between text-[#6F829A]">
                    <span>{shippingOptions[selectedShipping].label}</span>
                    <span>${shipping.toFixed(2)}</span>
                  </div>

                  <div className="flex justify-between text-[#6F829A]">
                    <span>Tax</span>
                    <span>${tax.toFixed(2)}</span>
                  </div>

                  <div className="flex justify-between border-t border-[#F1E7EC] pt-3 text-xl font-bold text-[#24324A]">
                    <span>Total</span>
                    <span>${finalTotal.toFixed(2)}</span>
                  </div>
                </div>

                <Link
                  to="/cart"
                  className="mt-6 block text-center font-medium text-[#E16A8C] hover:underline"
                >
                  Back to Cart
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default CheckoutPage;