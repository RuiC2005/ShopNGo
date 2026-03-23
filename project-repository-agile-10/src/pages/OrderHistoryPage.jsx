import { useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import { db } from '../firebase';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { useAuthUser } from '../hooks/useAuthUser';
import { Link } from 'react-router-dom';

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
        // Fetch all products just to have a fallback index for images!
        const productsSnapshot = await getDocs(collection(db, 'products'));
        const pCache = {};
        productsSnapshot.forEach(doc => {
          pCache[doc.id] = doc.data();
        });
        setProductsCache(pCache);

        const querySnapshot = await getDocs(collection(db, 'orders'));
        const fetchedOrders = [];
        querySnapshot.forEach((doc) => {
          const data = doc.data();
          // Match if the order explicitly belongs to the logged in account, OR if the email they typed in the form matches
          if (data.accountEmail === user.email || data.customerInfo?.email === user.email) {
            fetchedOrders.push({ id: doc.id, ...data });
          }
        });
        
        // Sort chronologically newest first
        fetchedOrders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        
        setOrders(fetchedOrders);
      } catch (error) {
        console.error("Error fetching orders:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchOrders();
  }, [user]);

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="max-w-[1280px] mx-auto px-8 py-16 text-center">
          <p className="text-gray-500 font-medium">Loading your orders...</p>
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <div className="max-w-[1280px] mx-auto px-8 py-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Order History</h1>

        {!user ? (
          <div className="text-center py-16 bg-white border border-gray-200 rounded-xl">
            <h2 className="text-xl font-semibold text-gray-700 mb-2">Please log in</h2>
            <p className="text-gray-500 mb-6">You must be logged in to view your order history.</p>
            <Link to="/register" className="bg-[#2A75FF] text-white font-semibold py-3 px-6 rounded-xl hover:bg-blue-600 transition-colors inline-block">
              Log In / Register
            </Link>
          </div>
        ) : orders.length === 0 ? (
          <div className="text-center py-16 bg-white border border-gray-200 rounded-xl">
            <h2 className="text-xl font-semibold text-gray-700 mb-2">No orders found</h2>
            <p className="text-gray-500 mb-6">Looks like you haven't bought anything yet.</p>
            <Link to="/" className="bg-[#2A75FF] text-white font-semibold py-3 px-6 rounded-xl hover:bg-blue-600 transition-colors inline-block">
              Start Shopping
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            {orders.map((order) => (
              <div key={order.id} className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
                <div className="bg-gray-50 border-b border-gray-200 px-6 py-4 flex flex-wrap justify-between items-center gap-4">
                  <div>
                    <p className="text-xs font-bold text-gray-500 tracking-wider mb-1">ORDER PLACED</p>
                    <p className="text-sm font-medium text-gray-900">
                      {new Date(order.createdAt).toLocaleDateString('en-US', {
                        year: 'numeric', month: 'long', day: 'numeric'
                      })}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-bold text-gray-500 tracking-wider mb-1">TOTAL</p>
                    <p className="text-sm font-medium text-gray-900">${Number(order.totalAmount).toFixed(2)}</p>
                  </div>
                  <div>
                    <p className="text-xs font-bold text-gray-500 tracking-wider mb-1">ORDER #</p>
                    <p className="text-sm font-medium text-gray-900">{order.id.substring(0, 10).toUpperCase()}</p>
                  </div>
                </div>
                
                <div className="p-6">
                  <div className="space-y-4">
                    {order.items?.map((item, idx) => (
                      <div key={idx} className="flex gap-4">
                        <img 
                          src={item.images?.[0] || productsCache[item.id]?.images?.[0] || 'data:image/svg+xml;charset=UTF-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22200%22%20height%3D%22200%22%20viewBox%3D%220%200%20200%20200%22%3E%3Crect%20width%3D%22200%22%20height%3D%22200%22%20fill%3D%22%23f3f4f6%22%2F%3E%3Ctext%20x%3D%2250%25%22%20y%3D%2250%25%22%20dominant-baseline%3D%22middle%22%20text-anchor%3D%22middle%22%20font-family%3D%22sans-serif%22%20font-size%3D%2220%22%20fill%3D%22%239ca3af%22%3ENo%20Image%3C%2Ftext%3E%3C%2Fsvg%3E'} 
                          alt={item.title} 
                          className="w-20 h-20 object-contain bg-white rounded-lg border border-gray-100"
                        />
                        <div>
                          <h3 className="font-semibold text-gray-900">{item.title}</h3>
                          <p className="text-sm text-gray-500 mt-1">Qty: {item.quantity}</p>
                          <p className="text-sm font-semibold text-[#2A75FF] mt-1">${Number(item.price).toFixed(2)}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}

export default OrderHistoryPage;
