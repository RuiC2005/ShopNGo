import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';

function CheckoutSuccessPage() {
  return (
    <>
      <Navbar />
      <div className="max-w-[1280px] mx-auto px-8 py-16 text-center">
        <div className="max-w-md mx-auto">
          <div className="mb-8">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg
                className="w-8 h-8 text-green-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M5 13l4 4L19 7"
                />
              </svg>
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Order Confirmed!</h1>
            <p className="text-gray-600">
              Thank you for your purchase. Your order has been successfully placed.
            </p>
          </div>

          <div className="bg-white border border-gray-200 rounded-xl p-6 mb-8">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">What's Next?</h2>
            <div className="space-y-3 text-left">
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-blue-600 text-sm font-semibold">1</span>
                </div>
                <div>
                  <h3 className="font-medium text-gray-900">Order Processing</h3>
                  <p className="text-sm text-gray-600">We'll start processing your order within 24 hours.</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-blue-600 text-sm font-semibold">2</span>
                </div>
                <div>
                  <h3 className="font-medium text-gray-900">Shipping</h3>
                  <p className="text-sm text-gray-600">You'll receive shipping updates via email.</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-blue-600 text-sm font-semibold">3</span>
                </div>
                <div>
                  <h3 className="font-medium text-gray-900">Delivery</h3>
                  <p className="text-sm text-gray-600">Expected delivery within 3-5 business days.</p>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <Link
              to="/"
              className="block w-full bg-[#2A75FF] text-white font-semibold py-3 px-6 rounded-xl hover:bg-blue-600 transition-colors"
            >
              Continue Shopping
            </Link>
            <Link
              to="/account"
              className="block w-full bg-white text-[#2A75FF] font-semibold py-3 px-6 rounded-xl border border-[#2A75FF] hover:bg-blue-50 transition-colors"
            >
              View Order History
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}

export default CheckoutSuccessPage;