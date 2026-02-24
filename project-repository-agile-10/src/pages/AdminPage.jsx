import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import CategoryBar from "../components/CategoryBar";

function AdminPage() {
  const navigate = useNavigate();

  return (
    <>
      <Navbar />
      <CategoryBar />

      <div className="admin-page">
        <div className="admin-header">
          <h1 className="admin-title">Admin</h1>
          <p className="admin-subtitle">Manage products, orders, and users.</p>
        </div>

        <div className="admin-grid">
          <div className="admin-card">
            <h2>Products</h2>
            <p>Add / edit / remove products, update price and inventory.</p>

            <button
              className="admin-btn"
              onClick={() => navigate("/sell")}
            >
              Manage Products
            </button>
          </div>

          {/* the rest stays the same... */}
        </div>
      </div>
    </>
  );
}

export default AdminPage;