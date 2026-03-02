import Navbar from "../components/Navbar";
import CategoryBar from "../components/CategoryBar";
import { useEffect, useState } from "react";
import { db } from "../firebase";
import {
  collection,
  getDocs,
  query,
  where,
  updateDoc,
  doc,
} from "firebase/firestore";

function AdminPage() {
  const [requests, setRequests] = useState([]);

  // Load pending seller requests
  useEffect(() => {
    async function fetchRequests() {
      const q = query(
        collection(db, "sellerRequests"),
        where("status", "==", "pending")
      );

      const snapshot = await getDocs(q);

      const list = snapshot.docs.map((docSnap) => ({
        id: docSnap.id,
        ...docSnap.data(),
      }));

      setRequests(list);
    }

    fetchRequests();
  }, []);

  //Approve seller
  async function approveRequest(request) {
    try {
      //Update sellerRequests status
      await updateDoc(doc(db, "sellerRequests", request.id), {
        status: "approved",
      });

      //Update user role
      await updateDoc(doc(db, "users", request.uid), {
        role: "seller",
      });

      setRequests((prev) =>
        prev.filter((r) => r.id !== request.id)
      );
    } catch (err) {
      alert(err.message);
    }
  }

  //deny seller
  async function denyRequest(request) {
    try {
      await updateDoc(doc(db, "sellerRequests", request.id), {
        status: "denied",
      });

      setRequests((prev) =>
        prev.filter((r) => r.id !== request.id)
      );
    } catch (err) {
      alert(err.message);
    }
  }

  return (
    <>
      <Navbar />
      <CategoryBar />

      <div className="admin-page">
        <div className="admin-header">
          <h1 className="admin-title">Admin</h1>
          <p className="admin-subtitle">
            Manage products, orders, and users.
          </p>
        </div>

        {/*Seller Requests Section */}
        <div className="admin-card">
          <h2>Seller Requests</h2>

          {requests.length === 0 && (
            <p>No pending seller requests.</p>
          )}

          {requests.map((req) => (
            <div key={req.id} style={{ marginBottom: "15px" }}>
              <p><strong>Email:</strong> {req.email}</p>
              <p><strong>Store:</strong> {req.storeName}</p>
              <p><strong>Reason:</strong> {req.reason}</p>

              <button
                className="admin-btn"
                onClick={() => approveRequest(req)}
                style={{ marginRight: "10px", backgroundColor: "green" }}
              >
                Approve
              </button>

              <button
                className="admin-btn"
                onClick={() => denyRequest(req)}
                style={{ backgroundColor: "red" }}
              >
                Deny
              </button>

              <hr />
            </div>
          ))}
        </div>

        <div className="admin-grid">
          <div className="admin-card">
            <h2>Products</h2>
            <p>Add / edit / remove products.</p>
          </div>

          <div className="admin-card">
            <h2>Orders</h2>
            <p>View orders, update status.</p>
          </div>

          <div className="admin-card">
            <h2>Users</h2>
            <p>View users, manage roles.</p>
          </div>

          <div className="admin-card">
            <h2>Analytics</h2>
            <p>Sales totals, top products.</p>
          </div>
        </div>
      </div>
    </>
  );
}

export default AdminPage;