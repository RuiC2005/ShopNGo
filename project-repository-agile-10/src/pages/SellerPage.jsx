import Navbar from "../components/Navbar";
import { Link } from "react-router-dom";

function SellerPage() {
  return (
    <>
      <Navbar />

      <div className="min-h-screen bg-[#FFF7FB]">
        <div className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6 lg:px-8">
          <div className="mb-8">
            <h1 className="mb-2 text-4xl font-extrabold tracking-tight text-[#24324A]">
              Seller Center
            </h1>
            <p className="text-[#6F829A]">
              Manage your listings and create new products.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
            <div className="rounded-[28px] border border-white/70 bg-white/90 p-8 shadow-[0_18px_45px_rgba(36,50,74,0.08)]">
              <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#DFF4FF] text-[#54AEE8]">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="28"
                  height="28"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M21 8v13H3V8" />
                  <path d="M1 3h22v5H1z" />
                  <path d="M10 12h4" />
                </svg>
              </div>

              <h2 className="mb-3 text-2xl font-bold text-[#24324A]">
                View & Track Products
              </h2>
              <p className="mb-8 text-[#6F829A]">
                See your active listings, inventory, and product status.
              </p>

              <Link
                className="inline-block w-full rounded-full bg-[#7CC8F8] px-6 py-3 text-center font-bold text-white transition-all hover:bg-[#67bced]"
                to="/sell/view-products"
              >
                View Products
              </Link>
            </div>

            <div className="rounded-[28px] border border-white/70 bg-white/90 p-8 shadow-[0_18px_45px_rgba(36,50,74,0.08)]">
              <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FDECF3] text-[#E16A8C]">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="28"
                  height="28"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M12 5v14" />
                  <path d="M5 12h14" />
                </svg>
              </div>

              <h2 className="mb-3 text-2xl font-bold text-[#24324A]">
                Create & List a Product
              </h2>
              <p className="mb-8 text-[#6F829A]">
                Add a new product with title, price, images, and category.
              </p>

              <Link
                className="inline-block w-full rounded-full bg-[#7CC8F8] px-6 py-3 text-center font-bold text-white transition-all hover:bg-[#67bced]"
                to="/sell/product-creation"
              >
                Create Product
              </Link>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default SellerPage;