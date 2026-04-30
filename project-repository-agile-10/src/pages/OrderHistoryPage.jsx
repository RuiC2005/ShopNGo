import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import { db } from "../firebase";
import { collection, getDocs, query, where } from "firebase/firestore";
import { useAuthUser } from "../hooks/useAuthUser";
import { Link } from "react-router-dom";

function OrderHistoryPage() {
  const { user } = useAuthUser();
  const [orders, setOrders] = useState([]);
  const [productsCache, setProductsCache] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchOrders() {
      if (!user) {
        setLoading(false);
        return;
      }

      try {
        const productsSnapshot = await getDocs(collection(db, "products"));
        const pCache = {};

        productsSnapshot.forEach((docSnap) => {
          pCache[docSnap.id] = docSnap.data();
        });

        setProductsCache(pCache);

        const ordersQuery = query(
          collection(db, "orders"),
          where("userId", "==", user.uid)
        );

        const querySnapshot = await getDocs(ordersQuery);
        const fetchedOrders = [];

        querySnapshot.forEach((docSnap) => {
          const data = docSnap.data();
          fetchedOrders.push({ id: docSnap.id, ...data });
        });

        fetchedOrders.sort(
          (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
        );

        setOrders(fetchedOrders);
      } catch (error) {
        console.error("Error fetching orders:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchOrders();
  }, [user]);

  function getPaymentMethodText(order) {
    if (order.paymentMethod?.brand && order.paymentMethod?.last4) {
      return `${order.paymentMethod.brand} ending in ${order.paymentMethod.last4}`;
    }

    if (order.paymentCardBrand && order.paymentCardLast4) {
      return `${order.paymentCardBrand} ending in ${order.paymentCardLast4}`;
    }

    if (order.cardBrand && order.cardLast4) {
      return `${order.cardBrand} ending in ${order.cardLast4}`;
    }

    if (order.paymentInfo?.brand && order.paymentInfo?.last4) {
      return `${order.paymentInfo.brand} ending in ${order.paymentInfo.last4}`;
    }

    if (order.paymentCardLast4) {
      return `Card ending in ${order.paymentCardLast4}`;
    }

    if (order.cardLast4) {
      return `Card ending in ${order.cardLast4}`;
    }

    if (order.paymentMethodLast4) {
      return `Card ending in ${order.paymentMethodLast4}`;
    }

    if (order.paymentInfo?.type === "none") {
      return "No card charged";
    }

    return "Payment card not saved on this order";
  }

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen bg-[#FFF7FB]">
          <div className="mx-auto max-w-[1280px] px-4 py-16 text-center sm:px-6 lg:px-8">
            <p className="font-medium text-[#6F829A]">Loading your orders...</p>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar />

      <div className="min-h-screen bg-[#FFF7FB]">
        <div className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6 lg:px-8">
          <div className="mb-8 flex items-center justify-between gap-4">
            <h1 className="text-4xl font-extrabold tracking-tight text-[#24324A]">
              Order History
            </h1>

            <Link
              to="/user-account"
              className="rounded-full border border-[#E7ECF3] bg-white px-5 py-3 font-bold text-[#24324A] transition-all hover:bg-[#FDECF3]"
            >
              ← Back
            </Link>
          </div>

          {!user ? (
            <div className="rounded-[28px] border border-white/70 bg-white/90 py-16 text-center shadow-[0_18px_45px_rgba(36,50,74,0.08)]">
              <h2 className="mb-2 text-xl font-bold text-[#24324A]">
                Please log in
              </h2>
              <p className="mb-6 text-[#6F829A]">
                You must be logged in to view your order history.
              </p>
              <Link
                to="/register"
                className="inline-block rounded-full bg-[#7CC8F8] px-6 py-3 font-bold text-white transition-all hover:bg-[#67bced]"
              >
                Log In / Register
              </Link>
            </div>
          ) : orders.length === 0 ? (
            <div className="rounded-[28px] border border-white/70 bg-white/90 py-16 text-center shadow-[0_18px_45px_rgba(36,50,74,0.08)]">
              <h2 className="mb-2 text-xl font-bold text-[#24324A]">
                No orders found
              </h2>
              <p className="mb-6 text-[#6F829A]">
                Looks like you haven't bought anything yet.
              </p>
              <Link
                to="/"
                className="inline-block rounded-full bg-[#7CC8F8] px-6 py-3 font-bold text-white transition-all hover:bg-[#67bced]"
              >
                Start Shopping
              </Link>
            </div>
          ) : (
            <div className="space-y-6">
              {orders.map((order) => {
                const orderStatus = order.status || "placed";
                const isCanceled = orderStatus === "canceled";
                const paymentMethodText = getPaymentMethodText(order);

                return (
                  <div
                    key={order.id}
                    className="overflow-hidden rounded-[28px] border border-white/70 bg-white/90 shadow-[0_16px_38px_rgba(36,50,74,0.07)]"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#F1E7EC] bg-[#FFF9FC] px-6 py-4">
                      <div>
                        <p className="mb-1 text-xs font-bold tracking-wider text-[#8CA0B8]">
                          ORDER PLACED
                        </p>
                        <p className="text-sm font-medium text-[#24324A]">
                          {new Date(order.createdAt).toLocaleDateString(
                            "en-US",
                            {
                              year: "numeric",
                              month: "long",
                              day: "numeric",
                            }
                          )}
                        </p>
                      </div>

                      <div>
                        <p className="mb-1 text-xs font-bold tracking-wider text-[#8CA0B8]">
                          TOTAL
                        </p>
                        <p className="text-sm font-medium text-[#24324A]">
                          ${Number(order.totalAmount || 0).toFixed(2)}
                        </p>
                      </div>

                      <div>
                        <p className="mb-1 text-xs font-bold tracking-wider text-[#8CA0B8]">
                          STATUS
                        </p>
                        <p
                          className={`text-sm font-medium ${
                            isCanceled ? "text-[#D85E83]" : "text-[#24324A]"
                          }`}
                        >
                          {orderStatus.charAt(0).toUpperCase() +
                            orderStatus.slice(1)}
                        </p>
                      </div>

                      <div>
                        <p className="mb-1 text-xs font-bold tracking-wider text-[#8CA0B8]">
                          ORDER #
                        </p>
                        <p className="text-sm font-medium text-[#24324A]">
                          {order.id.substring(0, 10).toUpperCase()}
                        </p>
                      </div>
                    </div>

                    <div className="p-6">
                      {isCanceled && (
                        <div className="mb-6 rounded-2xl border border-[#F4CCD8] bg-[#FFF6F9] p-4">
                          <h3 className="font-bold text-[#D85E83]">
                            This order was canceled
                          </h3>
                          <p className="mt-1 text-sm text-[#6F829A]">
                            This order has been canceled by the store or admin
                            team.
                          </p>
                        </div>
                      )}

                      <div className="space-y-4">
                        {order.items?.map((item, idx) => (
                          <div key={idx} className="flex gap-4">
                            <img
                              src={
                                item.images?.[0] ||
                                productsCache[item.id]?.images?.[0] ||
                                "data:image/svg+xml;charset=UTF-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22200%22%20height%3D%22200%22%20viewBox%3D%220%200%20200%20200%22%3E%3Crect%20width%3D%22200%22%20height%3D%22200%22%20fill%3D%22%23f3f4f6%22%2F%3E%3Ctext%20x%3D%2250%25%22%20y%3D%2250%25%22%20dominant-baseline%3D%22middle%22%20text-anchor%3D%22middle%22%20font-family%3D%22sans-serif%22%20font-size%3D%2220%22%20fill%3D%22%239ca3af%22%3ENo%20Image%3C%2Ftext%3E%3C%2Fsvg%3E"
                              }
                              alt={item.title}
                              className="h-20 w-20 rounded-xl border border-[#F1E7EC] bg-white object-contain"
                            />

                            <div>
                              <h3 className="font-semibold text-[#24324A]">
                                {item.title}
                              </h3>
                              <p className="mt-1 text-sm text-[#6F829A]">
                                Qty: {item.quantity}
                              </p>
                              <p className="mt-1 text-sm font-semibold text-[#24324A]">
                                ${Number(item.price || 0).toFixed(2)}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>

                      <div className="mt-6 rounded-2xl bg-[#F8FCFF] p-4">
                        <h3 className="mb-2 font-bold text-[#24324A]">
                          Payment Method
                        </h3>
                        <p className="text-sm text-[#6F829A]">
                          {paymentMethodText}
                        </p>
                      </div>

                      {order.promoCode && (
                        <div className="mt-6 rounded-2xl border border-green-100 bg-green-50 p-4">
                          <h3 className="mb-2 font-bold text-[#24324A]">
                            Promo Code Used
                          </h3>

                          <p className="text-sm text-[#6F829A]">
                            Code:{" "}
                            <span className="font-bold text-[#24324A]">
                              {order.promoCode}
                            </span>
                          </p>

                          <p className="mt-1 text-sm text-green-700">
                            Discount applied: -$
                            {Number(order.discountAmount || 0).toFixed(2)}
                          </p>

                          {order.discountEligibleSubtotal !== undefined && (
                            <p className="mt-1 text-sm text-[#6F829A]">
                              Eligible subtotal: $
                              {Number(
                                order.discountEligibleSubtotal || 0
                              ).toFixed(2)}
                            </p>
                          )}
                        </div>
                      )}

                      {order.issuedGiftCards?.length > 0 && (
                        <div className="mt-6 rounded-2xl bg-[#FFF9FC] p-4">
                          <h3 className="mb-3 font-bold text-[#24324A]">
                            Gift Card Codes
                          </h3>

                          <div className="space-y-3">
                            {order.issuedGiftCards.map((card, idx) => (
                              <div
                                key={idx}
                                className="rounded-xl border border-[#F1E7EC] bg-white p-3"
                              >
                                <p className="text-xs font-bold uppercase tracking-[0.15em] text-[#8CA0B8]">
                                  Code
                                </p>
                                <p className="mt-1 break-all text-base font-extrabold text-[#24324A]">
                                  {card.code}
                                </p>
                                <p className="mt-1 text-sm text-[#6F829A]">
                                  Product: {card.productTitle}
                                </p>
                                <p className="mt-1 text-sm text-[#6F829A]">
                                  Amount: ${Number(card.amount || 0).toFixed(2)}
                                </p>
                                <p className="mt-1 text-sm text-[#6F829A]">
                                  Remaining: $
                                  {Number(card.remainingAmount || 0).toFixed(2)}
                                </p>
                                <p className="mt-1 text-sm text-[#6F829A]">
                                  Expires:{" "}
                                  {card.expiresAt
                                    ? new Date(
                                        card.expiresAt
                                      ).toLocaleDateString()
                                    : "No expiration"}
                                </p>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {order.giftCardCode && (
                        <div className="mt-6 rounded-2xl bg-[#F8FCFF] p-4">
                          <h3 className="mb-2 font-bold text-[#24324A]">
                            Gift Card Used on This Order
                          </h3>
                          <p className="text-sm text-[#6F829A]">
                            Code:{" "}
                            <span className="font-bold text-[#24324A]">
                              {order.giftCardCode}
                            </span>
                          </p>
                          <p className="mt-1 text-sm text-[#6F829A]">
                            Applied: $
                            {Number(order.giftCardAppliedAmount || 0).toFixed(
                              2
                            )}
                          </p>
                          <p className="mt-1 text-sm text-[#6F829A]">
                            Charged to payment card: $
                            {Number(order.paymentCardChargedAmount || 0).toFixed(
                              2
                            )}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </>
  );
}

export default OrderHistoryPage;