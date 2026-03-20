import Navbar from "../components/Navbar";
import { Link } from "react-router-dom";

function SellerPage() {
  return (
    <>
      <Navbar />

      <div className="bg-gray-50 p-10 min-h-[70vh]">
        <div className="max-w-[1100px] mx-auto">
          <h1 className="m-0 text-[32px] font-extrabold text-gray-900">Seller Center</h1>
          <p className="mt-2 mb-6 text-gray-500">
            Manage your listings and create new products.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 max-w-[1100px] mx-auto">
          {/* Left Panel */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200 transition-all hover:-translate-y-0.5 hover:shadow-md">
            <h2 className="m-0 mb-2 text-gray-900 text-xl font-bold">View & Track Products</h2>
            <p className="m-0 mb-4 text-gray-500">
              See your active listings, inventory, and product status.
            </p>

            <Link
              className="inline-block bg-blue-600 text-white border-none py-2.5 px-4.5 rounded-lg cursor-pointer font-semibold no-underline transition-all hover:bg-blue-700 hover:-translate-y-px active:translate-y-0"
              to="/sell/view-products"
            >
              View Products
            </Link>
          </div>

          {/* Right Panel */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200 transition-all hover:-translate-y-0.5 hover:shadow-md">
            <h2 className="m-0 mb-2 text-gray-900 text-xl font-bold">Create & List a Product</h2>
            <p className="m-0 mb-4 text-gray-500">
              Add a new product with title, price, images, and category.
            </p>

            <Link
              className="inline-block bg-blue-600 text-white border-none py-2.5 px-4.5 rounded-lg cursor-pointer font-semibold no-underline transition-all hover:bg-blue-700 hover:-translate-y-px active:translate-y-0"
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