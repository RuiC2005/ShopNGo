import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import { db } from "../firebase";
import {
  collection,
  onSnapshot,
  updateDoc,
  doc,
  serverTimestamp,
  query,
  orderBy,
} from "firebase/firestore";
import { Link } from "react-router-dom";

function AdminOrdersPage() {
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    const q = query(collection(db, "orders"), orderBy("createdAt", "desc"));

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const list = snapshot.docs.map((docSnap) => ({
          id: docSnap.id,
          ...docSnap.data(),
        }));
        setOrders(list);
      },
      (error) => {
        console.error("Error loading orders:", error);
      }
    );

    return () => unsubscribe();
  }, []);

  async function markFlagged(orderId) {
    try {
      await updateDoc(doc(db, "orders", orderId), {
        status: "flagged",
        fraudFlag: true,
        reviewedAt: serverTimestamp(),
      });
    } catch (error) {
      console.error("Error flagging order:", error);
      alert("Could not flag order.");
    }
  }

  async function clearFlag(orderId) {
    try {
      await updateDoc(doc(db, "orders", orderId), {
        status: "approved",
        fraudFlag: false,
        reviewedAt: serverTimestamp(),
      });
    } catch (error) {
      console.error("Error clearing order flag:", error);
      alert("Could not clear order flag.");
    }
  }

  async function cancelOrder(orderId) {
    try {
      await updateDoc(doc(db, "orders", orderId), {
        status: "canceled",
        fraudFlag: true,
        removedByAdmin: true,
        reviewedAt: serverTimestamp(),
      });
    } catch (error) {
      console.error("Error canceling order:", error);
      alert("Could not cancel order.");
    }
  }

  return (
    <>
      <Navbar />

      <div className="min-h-screen bg-[#FFF7FB]">
        <div className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6 lg:px-8">
          <div className="mb-8 flex items-end justify-between gap-4">
            <div>
              <h1 className="mb-2 text-4xl font-extrabold tracking-tight text-[#24324A]">
                Manage Orders
              </h1>
              <p className="text-[#6F829A]">
                Review transactions and flag suspicious orders.
              </p>
            </div>

            <Link
              to="/admin"
              className="rounded-full border border-[#E7ECF3] bg-white px-5 py-3 font-bold text-[#24324A] hover:bg-[#FDECF3]"
            >
              ← Back
            </Link>
          </div>

          <div className="rounded-[28px] border border-white/70 bg-white/90 p-8 shadow-[0_18px_45px_rgba(36,50,74,0.08)]">
            {orders.length === 0 ? (
              <p className="text-[#6F829A]">No orders found.</p>
            ) : (
              <div className="space-y-4">
                {orders.map((order) => (
                  <div
                    key={order.id}
                    className="rounded-[24px] border border-[#E8EDF5] bg-[#F8FBFF] p-5"
                  >
                    <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                      <div>
                        <h2 className="text-lg font-bold text-[#24324A]">
                          Order #{order.id.substring(0, 10).toUpperCase()}
                        </h2>

                        <p className="mt-1 text-sm text-[#6F829A]">
                          User:{" "}
                          {order.accountEmail ||
                            order.customerInfo?.email ||
                            "No email"}
                        </p>

                        <p className="mt-1 text-sm text-[#6F829A]">
                          Total: ${Number(order.totalAmount || 0).toFixed(2)}
                        </p>

                        <p className="mt-1 text-sm text-[#6F829A]">
                          Status: {order.status || "placed"}
                        </p>

                        <p className="mt-1 text-sm text-[#6F829A]">
                          Fraud Flag: {order.fraudFlag ? "Yes" : "No"}
                        </p>

                        {order.promoCode && (
                          <p className="mt-1 text-sm text-[#6F829A]">
                            Promo Code: {order.promoCode}
                          </p>
                        )}

                        {order.giftCardCode && (
                          <p className="mt-1 text-sm text-[#6F829A]">
                            Gift Card Used: {order.giftCardCode}
                          </p>
                        )}

                        <div className="mt-3">
                          <p className="text-sm font-bold text-[#24324A]">
                            Items:
                          </p>
                          <ul className="mt-2 space-y-1 text-sm text-[#6F829A]">
                            {order.items?.map((item, index) => (
                              <li key={index}>
                                {item.title} x {item.quantity}
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-3">
                        <button
                          onClick={() => markFlagged(order.id)}
                          className="rounded-full border border-[#F4CCD8] bg-[#FFF6F9] px-4 py-2 font-bold text-[#D85E83] hover:bg-[#FDECF3]"
                        >
                          Flag Order
                        </button>

                        <button
                          onClick={() => clearFlag(order.id)}
                          className="rounded-full bg-[#7CC8F8] px-4 py-2 font-bold text-white hover:bg-[#67bced]"
                        >
                          Clear Flag
                        </button>

                        <button
                          onClick={() => cancelOrder(order.id)}
                          className="rounded-full bg-[#24324A] px-4 py-2 font-bold text-white hover:opacity-95"
                        >
                          Cancel Order
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

export default AdminOrdersPage;