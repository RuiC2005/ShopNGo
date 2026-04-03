import { Link, useLocation } from "react-router-dom";
import Navbar from "../components/Navbar";

function CheckoutSuccessPage() {
  const location = useLocation();
  const issuedGiftCards = location.state?.issuedGiftCards || [];
  const appliedGiftCardSummary = location.state?.appliedGiftCardSummary || null;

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

            {appliedGiftCardSummary && (
              <div className="mb-8 rounded-[24px] bg-[#F8FCFF] p-6 text-left">
                <h2 className="mb-4 text-xl font-bold text-[#24324A]">
                  Gift Card Used
                </h2>
                <p className="text-sm text-[#6F829A]">
                  Code: <span className="font-bold text-[#24324A]">{appliedGiftCardSummary.code}</span>
                </p>
                <p className="mt-2 text-sm text-[#6F829A]">
                  Applied to this order: ${Number(appliedGiftCardSummary.appliedAmount || 0).toFixed(2)}
                </p>
                <p className="mt-1 text-sm text-[#6F829A]">
                  Remaining balance: ${Number(appliedGiftCardSummary.remainingAmount || 0).toFixed(2)}
                </p>
              </div>
            )}

            {issuedGiftCards.length > 0 && (
              <div className="mb-8 rounded-[24px] bg-[#FFF9FC] p-6 text-left">
                <h2 className="mb-4 text-xl font-bold text-[#24324A]">
                  Your Gift Card{issuedGiftCards.length > 1 ? "s" : ""}
                </h2>
                <p className="mb-5 text-sm text-[#6F829A]">
                  Save these codes. You will use them later to redeem the gift card balance.
                </p>

                <div className="space-y-4">
                  {issuedGiftCards.map((card) => (
                    <div
                      key={card.id}
                      className="rounded-2xl border border-[#F1E7EC] bg-white p-4"
                    >
                      <p className="text-xs font-bold uppercase tracking-[0.15em] text-[#8CA0B8]">
                        Gift Card Code
                      </p>
                      <p className="mt-2 break-all text-lg font-extrabold text-[#24324A]">
                        {card.code}
                      </p>
                      <p className="mt-2 text-sm text-[#6F829A]">
                        Amount: ${Number(card.originalAmount || 0).toFixed(2)}
                      </p>
                      <p className="mt-1 text-sm text-[#6F829A]">
                        Remaining: ${Number(card.remainingAmount || 0).toFixed(2)}
                      </p>
                      <p className="mt-1 text-sm text-[#6F829A]">
                        Expires: {card.expiresAt ? new Date(card.expiresAt).toLocaleDateString() : "No expiration"}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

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