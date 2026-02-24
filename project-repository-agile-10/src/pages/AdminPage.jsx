import Navbar from "../components/Navbar";
import CategoryBar from "../components/CategoryBar";
 
function AdminPage() {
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
            <button className="admin-btn">Manage Products</button>
          </div>
 
          <div className="admin-card">
            <h2>Orders</h2>
            <p>View orders, update status, handle refunds.</p>
            <button className="admin-btn">View Orders</button>
          </div>
 
          <div className="admin-card">
            <h2>Users</h2>
            <p>View users, manage roles, disable accounts.</p>
            <button className="admin-btn">Manage Users</button>
          </div>
 
          <div className="admin-card">
            <h2>Analytics</h2>
            <p>Sales totals, top products, inventory alerts.</p>
            <button className="admin-btn">View Analytics</button>
          </div>
        </div>
      </div>
    </>
  );
}
 
export default AdminPage;