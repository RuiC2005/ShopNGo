import Navbar from "../components/Navbar";
import { Link } from "react-router-dom";

function SellerPage() {
  return (
    <>
      <Navbar />

      <div className="max-w-[1280px] mx-auto px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Seller Center</h1>
          <p className="text-gray-600">
            Manage your listings and create new products.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Left Panel */}
          <div className="bg-white border border-gray-200 rounded-xl p-8 shadow-sm hover:shadow-md transition-shadow">
            <div className="w-14 h-14 bg-blue-50 text-[#2A75FF] rounded-lg flex items-center justify-center mb-6">
              <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 8v13H3V8"/>
                <path d="M1 3h22v5H1z"/>
                <path d="M10 12h4"/>
              </svg>
            </div>
            <h2 className="text-2xl font-semibold text-gray-900 mb-3">View & Track Products</h2>
            <p className="text-gray-600 mb-8 h-12">
              See your active listings, inventory, and product status.
            </p>

            <Link
              className="inline-block bg-[#2A75FF] text-white font-semibold py-3 px-6 rounded-xl hover:bg-blue-600 transition-colors w-full text-center"
              to="/sell/view-products"
            >
              View Products
            </Link>
          </div>

          {/* Right Panel */}
          <div className="bg-white border border-gray-200 rounded-xl p-8 shadow-sm hover:shadow-md transition-shadow">
            <div className="w-14 h-14 bg-blue-50 text-[#2A75FF] rounded-lg flex items-center justify-center mb-6">
              <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 5v14"/>
                <path d="M5 12h14"/>
              </svg>
            </div>
            <h2 className="text-2xl font-semibold text-gray-900 mb-3">Create & List a Product</h2>
            <p className="text-gray-600 mb-8 h-12">
              Add a new product with title, price, images, and category.
            </p>

            <Link
              className="inline-block bg-[#2A75FF] text-white font-semibold py-3 px-6 rounded-xl hover:bg-blue-600 transition-colors w-full text-center"
              to="/sell/product-creation"
            >
              Create Product
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}

export default SellerPage;