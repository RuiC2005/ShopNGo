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

      <div className="bg-gray-50 p-10 min-h-[70vh]">
        <div className="max-w-[1100px] mx-auto mb-6">
          <h1 className="m-0 text-[32px] font-extrabold text-gray-900">Admin</h1>
          <p className="mt-2 text-gray-500">
            Manage products, orders, and users.
          </p>
        </div>

        {/*Seller Requests Section */}
        <div className="max-w-[1100px] mx-auto mb-5">
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
            <h2 className="mt-0 mb-2 text-gray-900 font-bold text-xl">Seller Requests</h2>

            {requests.length === 0 && (
              <p>No pending seller requests.</p>
            )}

            {requests.map((req) => (
              <div key={req.id} style={{ marginBottom: "15px" }}>
                <p><strong>Email:</strong> {req.email}</p>
                <p><strong>Store:</strong> {req.storeName}</p>
                <p><strong>Reason:</strong> {req.reason}</p>

                <button
                  className="bg-green-600 text-white border-none py-2.5 px-4.5 rounded-lg cursor-pointer font-semibold transition-all duration-200 hover:bg-green-700 hover:-translate-y-px active:translate-y-0 mr-2.5"
                  onClick={() => approveRequest(req)}
                >
                  Approve
                </button>

                <button
                  className="bg-red-600 text-white border-none py-2.5 px-4.5 rounded-lg cursor-pointer font-semibold transition-all duration-200 hover:bg-red-700 hover:-translate-y-px active:translate-y-0"
                  onClick={() => denyRequest(req)}
                >
                  Deny
                </button>

                <hr />
              </div>
            ))}
          </div>
        </div>

        <div className="max-w-[1100px] mx-auto grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
            <h2 className="mt-0 mb-2 text-gray-900 font-bold text-xl">Products</h2>
            <p className="m-0 mb-4 text-gray-500">Add / edit / remove products.</p>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
            <h2 className="mt-0 mb-2 text-gray-900 font-bold text-xl">Orders</h2>
            <p className="m-0 mb-4 text-gray-500">View orders, update status.</p>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
            <h2 className="mt-0 mb-2 text-gray-900 font-bold text-xl">Users</h2>
            <p className="m-0 mb-4 text-gray-500">View users, manage roles.</p>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
            <h2 className="mt-0 mb-2 text-gray-900 font-bold text-xl">Analytics</h2>
            <p className="m-0 mb-4 text-gray-500">Sales totals, top products.</p>
          </div>
        </div>
      </div>
    </>
  );
}

export default AdminPage;