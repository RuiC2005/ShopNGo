import Navbar from "../components/Navbar";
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
import { Link } from "react-router-dom";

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

      <div className="max-w-[1280px] mx-auto px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Admin Center</h1>
          <p className="text-gray-600">
            Manage your listings, orders, users, and incoming requests.
          </p>
        </div>

        {/*Seller Requests Section */}
        <div className="mb-12">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">Seller Requests</h2>
          <div className="bg-white rounded-xl p-8 shadow-sm border border-gray-200">
            
            {requests.length === 0 && (
              <div className="text-center py-8">
                <div className="w-12 h-12 bg-gray-50 text-[#2A75FF] rounded-full flex items-center justify-center mx-auto mb-3">
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
                </div>
                <p className="text-gray-500 font-medium">No pending seller requests at this time.</p>
              </div>
            )}

            <div className="space-y-4">
              {requests.map((req) => (
                <div key={req.id} className="flex flex-col md:flex-row md:items-center justify-between p-5 bg-gray-50 rounded-xl border border-gray-200 gap-4 transition-all hover:bg-gray-100">
                  <div>
                    <h3 className="font-bold text-gray-900 text-lg mb-1">{req.storeName}</h3>
                    <p className="text-gray-600 text-sm mb-1"><strong>Email:</strong> {req.email}</p>
                    <p className="text-gray-500 text-sm italic">"{req.reason}"</p>
                  </div>

                  <div className="flex gap-3">
                    <button
                      className="bg-[#2A75FF] hover:bg-blue-600 text-white py-2.5 px-6 rounded-lg font-semibold transition-colors flex-1 md:flex-none shadow-sm"
                      onClick={() => approveRequest(req)}
                    >
                      Approve
                    </button>

                    <button
                      className="bg-white border text-red-600 border-red-200 hover:bg-red-50 hover:border-red-300 py-2.5 px-6 rounded-lg font-semibold transition-colors flex-1 md:flex-none"
                      onClick={() => denyRequest(req)}
                    >
                      Deny
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Quick Actions Grid */}
        <h2 className="text-2xl font-semibold text-gray-900 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          
          <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow flex flex-col">
            <div className="w-12 h-12 bg-blue-50 text-[#2A75FF] rounded-lg flex items-center justify-center mb-4">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 8v13H3V8"/>
                <path d="M1 3h22v5H1z"/>
                <path d="M10 12h4"/>
              </svg>
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Products</h3>
            <p className="text-gray-600 text-sm mb-6 flex-grow">Manage full catalog inventory and categorization.</p>
            <button className="w-full bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold py-2.5 rounded-lg transition-colors cursor-not-allowed opacity-80" title="Coming Soon">
              Manage Products
            </button>
          </div>

          <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow flex flex-col">
            <div className="w-12 h-12 bg-blue-50 text-[#2A75FF] rounded-lg flex items-center justify-center mb-4">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>
              </svg>
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Orders</h3>
            <p className="text-gray-600 text-sm mb-6 flex-grow">View high-level order processing and shipment statuses.</p>
            <button className="w-full bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold py-2.5 rounded-lg transition-colors cursor-not-allowed opacity-80" title="Coming Soon">
              View Orders
            </button>
          </div>

          <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow flex flex-col">
            <div className="w-12 h-12 bg-blue-50 text-[#2A75FF] rounded-lg flex items-center justify-center mb-4">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>
              </svg>
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Users</h3>
            <p className="text-gray-600 text-sm mb-6 flex-grow">Promote, demote, or suspend user accounts remotely.</p>
            <button className="w-full bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold py-2.5 rounded-lg transition-colors cursor-not-allowed opacity-80" title="Coming Soon">
              Manage Users
            </button>
          </div>

          <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow flex flex-col">
            <div className="w-12 h-12 bg-blue-50 text-[#2A75FF] rounded-lg flex items-center justify-center mb-4">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/>
              </svg>
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Analytics</h3>
            <p className="text-gray-600 text-sm mb-6 flex-grow">Examine gross merchandise value and platform metrics.</p>
            <button className="w-full bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold py-2.5 rounded-lg transition-colors cursor-not-allowed opacity-80" title="Coming Soon">
              View Analytics
            </button>
          </div>

        </div>
      </div>
    </>
  );
}

export default AdminPage;