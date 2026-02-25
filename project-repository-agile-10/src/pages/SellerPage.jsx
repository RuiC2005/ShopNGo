import Navbar from "../components/Navbar";
import { Link } from "react-router-dom";

function SellerPage() {
  return (
    <>
      <Navbar />

      <div className="seller-page">
        <h1 className="seller-title">Seller Center</h1>
        <p className="seller-subtitle">
          Manage your listings and create new products.
        </p>

        <div className="seller-grid">
          {/* Left Panel */}
          <div className="seller-card">
            <h2 className="seller-card-title">View & Track Products</h2>
            <p className="seller-card-text">
              See your active listings, inventory, and product status.
            </p>

            {/* placeholder link (use later when you create the page) */}
            <button className="seller-btn" type="button">
              View Products
            </button>
          </div>

          {/* Right Panel */}
          <div className="seller-card">
            <h2 className="seller-card-title">Create & List a Product</h2>
            <p className="seller-card-text">
              Add a new product with title, price, images, and category.
            </p>

            <Link className="seller-btn seller-btn-link" to="product-creation">
              Create Product
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}

export default SellerPage;