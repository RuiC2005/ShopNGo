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

function AdminPage() {
  const [requests, setRequests] = useState([]);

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

  async function approveRequest(request) {
    try {
      await updateDoc(doc(db, "sellerRequests", request.id), {
        status: "approved",
      });

      await updateDoc(doc(db, "users", request.uid), {
        role: "seller",
      });

      setRequests((prev) => prev.filter((r) => r.id !== request.id));
    } catch (err) {
      alert(err.message);
    }
  }

  async function denyRequest(request) {
    try {
      await updateDoc(doc(db, "sellerRequests", request.id), {
        status: "denied",
      });

      setRequests((prev) => prev.filter((r) => r.id !== request.id));
    } catch (err) {
      alert(err.message);
    }
  }

  return (
    <>
      <Navbar />

      <div className="min-h-screen bg-[#FFF7FB]">
        <div className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6 lg:px-8">
          <div className="mb-8">
            <h1 className="mb-2 text-4xl font-extrabold tracking-tight text-[#24324A]">
              Admin Center
            </h1>
            <p className="text-[#6F829A]">
              Manage seller requests, platform activity, and future admin tools.
            </p>
          </div>

          <div className="mb-12">
            <h2 className="mb-4 text-2xl font-bold text-[#24324A]">
              Seller Requests
            </h2>

            <div className="rounded-[28px] border border-white/70 bg-white/90 p-8 shadow-[0_18px_45px_rgba(36,50,74,0.08)]">
              {requests.length === 0 && (
                <div className="py-8 text-center">
                  <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[#FDECF3] text-[#E16A8C]">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="26"
                      height="26"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                      <polyline points="22 4 12 14.01 9 11.01" />
                    </svg>
                  </div>
                  <p className="font-medium text-[#6F829A]">
                    No pending seller requests at this time.
                  </p>
                </div>
              )}

              <div className="space-y-4">
                {requests.map((req) => (
                  <div
                    key={req.id}
                    className="flex flex-col justify-between gap-4 rounded-[24px] border border-[#F2E8EE] bg-[#FFF9FC] p-5 transition-all hover:bg-white md:flex-row md:items-center"
                  >
                    <div>
                      <h3 className="mb-1 text-lg font-bold text-[#24324A]">
                        {req.storeName}
                      </h3>
                      <p className="mb-1 text-sm text-[#6F829A]">
                        <strong>Email:</strong> {req.email}
                      </p>
                      <p className="text-sm italic text-[#8CA0B8]">
                        "{req.reason}"
                      </p>
                    </div>

                    <div className="flex gap-3">
                      <button
                        className="flex-1 rounded-full bg-[#7CC8F8] px-6 py-3 font-bold text-white transition-all hover:bg-[#67bced] md:flex-none"
                        onClick={() => approveRequest(req)}
                      >
                        Approve
                      </button>

                      <button
                        className="flex-1 rounded-full border border-[#F4CCD8] bg-[#FFF6F9] px-6 py-3 font-bold text-[#D85E83] transition-all hover:bg-[#FDECF3] md:flex-none"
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

          <h2 className="mb-4 text-2xl font-bold text-[#24324A]">
            Quick Actions
          </h2>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            {[
              {
                title: "Products",
                text: "Manage full catalog inventory and categorization.",
                icon: (
                  <>
                    <path d="M21 8v13H3V8" />
                    <path d="M1 3h22v5H1z" />
                    <path d="M10 12h4" />
                  </>
                ),
              },
              {
                title: "Orders",
                text: "View high-level order processing and shipment statuses.",
                icon: (
                  <>
                    <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                    <line x1="16" y1="2" x2="16" y2="6" />
                    <line x1="8" y1="2" x2="8" y2="6" />
                    <line x1="3" y1="10" x2="21" y2="10" />
                  </>
                ),
              },
              {
                title: "Users",
                text: "Promote, demote, or suspend user accounts remotely.",
                icon: (
                  <>
                    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                    <circle cx="9" cy="7" r="4" />
                    <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                  </>
                ),
              },
              {
                title: "Analytics",
                text: "Examine gross merchandise value and platform metrics.",
                icon: (
                  <>
                    <line x1="18" y1="20" x2="18" y2="10" />
                    <line x1="12" y1="20" x2="12" y2="4" />
                    <line x1="6" y1="20" x2="6" y2="14" />
                  </>
                ),
              },
            ].map((card) => (
              <div
                key={card.title}
                className="flex flex-col rounded-[28px] border border-white/70 bg-white/90 p-6 shadow-[0_18px_45px_rgba(36,50,74,0.08)]"
              >
                <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#DFF4FF] text-[#54AEE8]">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    {card.icon}
                  </svg>
                </div>

                <h3 className="mb-2 text-xl font-bold text-[#24324A]">
                  {card.title}
                </h3>
                <p className="mb-6 flex-grow text-sm text-[#6F829A]">
                  {card.text}
                </p>

                <button
                  className="w-full cursor-not-allowed rounded-full bg-[#F4F7FB] py-3 font-bold text-[#7E91A8] opacity-90"
                  title="Coming Soon"
                >
                  Coming Soon
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}

export default AdminPage;