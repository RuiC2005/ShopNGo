import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";

function CheckoutSuccessPage() {
  return (
    <>
      <Navbar />

      <div className="min-h-screen bg-[#FFF7FB]">
        <div className="mx-auto max-w-[1280px] px-4 py-16 sm:px-6 lg:px-8 text-center">
          <div className="mx-auto max-w-[700px] rounded-[30px] border border-white/70 bg-white/90 p-10 shadow-[0_20px_50px_rgba(36,50,74,0.08)]">
            <div className="mb-8">
              <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-[#FDECF3]">
                <svg
                  className="h-9 w-9 text-[#E16A8C]"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2.5}
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              </div>

              <h1 className="text-4xl font-extrabold tracking-tight text-[#24324A]">
                Order Confirmed!
              </h1>

              <p className="mt-3 text-lg text-[#6F829A]">
                Thank you for your purchase. Your order has been successfully placed.
              </p>
            </div>

            <div className="mb-8 rounded-[24px] bg-[#F8FCFF] p-6 text-left">
              <h2 className="mb-5 text-xl font-bold text-[#24324A]">What’s Next?</h2>

              <div className="space-y-4">
                {[
                  ["1", "Order Processing", "We’ll start processing your order within 24 hours."],
                  ["2", "Shipping", "You’ll receive shipping updates by email."],
                  ["3", "Delivery", "Expected delivery is within 3–5 business days."],
                ].map(([num, title, text]) => (
                  <div key={num} className="flex items-start gap-3">
                    <div className="mt-0.5 flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-[#DFF4FF] text-sm font-bold text-[#24324A]">
                      {num}
                    </div>
                    <div>
                      <h3 className="font-bold text-[#24324A]">{title}</h3>
                      <p className="text-sm text-[#6F829A]">{text}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              <Link
                to="/"
                className="block w-full rounded-full bg-[#7CC8F8] px-6 py-4 font-bold text-white transition-all hover:bg-[#67bced]"
              >
                Continue Shopping
              </Link>

              <Link
                to="/orders"
                className="block w-full rounded-full border border-[#E7ECF3] bg-white px-6 py-4 font-bold text-[#24324A] transition-all hover:bg-[#FDECF3]"
              >
                View Order History
              </Link>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default CheckoutSuccessPage;