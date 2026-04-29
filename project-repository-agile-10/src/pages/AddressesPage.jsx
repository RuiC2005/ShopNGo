import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import { auth, db } from "../firebase";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
} from "firebase/firestore";
import { Link, Navigate } from "react-router-dom";

function AddressesPage() {
  const user = auth.currentUser;

  const [addresses, setAddresses] = useState([]);
  const [loading, setLoading] = useState(true);

  const [showForm, setShowForm] = useState(false);
  const [editingAddressId, setEditingAddressId] = useState(null);

  const [formData, setFormData] = useState({
    fullName: "",
    phone: "",
    street: "",
    city: "",
    state: "",
    zipCode: "",
  });

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }

    const addressesRef = collection(db, "users", user.uid, "addresses");
    const q = query(addressesRef, orderBy("createdAt", "desc"));

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const list = snapshot.docs.map((docSnap) => ({
          id: docSnap.id,
          ...docSnap.data(),
        }));
        setAddresses(list);
        setLoading(false);
      },
      (error) => {
        console.error("Error loading addresses:", error);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [user]);

  if (!user) return <Navigate to="/register" replace />;

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const resetForm = () => {
    setFormData({
      fullName: "",
      phone: "",
      street: "",
      city: "",
      state: "",
      zipCode: "",
    });
    setEditingAddressId(null);
    setShowForm(false);
  };

  const handleAddOrUpdateAddress = async () => {
    const trimmedData = {
      fullName: formData.fullName.trim(),
      phone: formData.phone.trim(),
      street: formData.street.trim(),
      city: formData.city.trim(),
      state: formData.state.trim(),
      zipCode: formData.zipCode.trim(),
    };

    if (
      !trimmedData.fullName ||
      !trimmedData.phone ||
      !trimmedData.street ||
      !trimmedData.city ||
      !trimmedData.state ||
      !trimmedData.zipCode
    ) {
      alert("Please fill out all address fields.");
      return;
    }

    try {
      if (editingAddressId) {
        await updateDoc(doc(db, "users", user.uid, "addresses", editingAddressId), {
          ...trimmedData,
        });
      } else {
        await addDoc(collection(db, "users", user.uid, "addresses"), {
          ...trimmedData,
          isDefault: addresses.length === 0,
          createdAt: serverTimestamp(),
        });
      }

      resetForm();
    } catch (error) {
      console.error("Error saving address:", error);
      alert("Could not save address.");
    }
  };

  const handleEditAddress = (address) => {
    setFormData({
      fullName: address.fullName || "",
      phone: address.phone || "",
      street: address.street || "",
      city: address.city || "",
      state: address.state || "",
      zipCode: address.zipCode || "",
    });
    setEditingAddressId(address.id);
    setShowForm(true);
  };

  const handleDeleteAddress = async (id) => {
    try {
      await deleteDoc(doc(db, "users", user.uid, "addresses", id));
    } catch (error) {
      console.error("Error deleting address:", error);
      alert("Could not delete address.");
    }
  };

  const handleSetDefault = async (id) => {
    try {
      await Promise.all(
        addresses.map((address) =>
          updateDoc(doc(db, "users", user.uid, "addresses", address.id), {
            isDefault: address.id === id,
          })
        )
      );
    } catch (error) {
      console.error("Error setting default address:", error);
      alert("Could not set default address.");
    }
  };

  return (
    <>
      <Navbar />

      <div className="min-h-screen bg-[#FFF7FB] px-4 py-10">
        <div className="mx-auto mb-8 flex max-w-[950px] items-center justify-between gap-4">
          <h1 className="text-4xl font-extrabold tracking-tight text-[#24324A]">
            Saved Addresses
          </h1>

          <Link
            to="/user-account"
            className="rounded-full border border-[#E7ECF3] bg-white px-5 py-3 font-bold text-[#24324A] transition-all hover:bg-[#FDECF3]"
          >
            ← Back
          </Link>
        </div>

        <div className="mx-auto max-w-[950px] rounded-[30px] border border-white/70 bg-white/90 p-8 shadow-[0_18px_45px_rgba(36,50,74,0.08)]">
          <div className="mb-8 flex items-center justify-end">
            <button
              type="button"
              onClick={() => {
                setEditingAddressId(null);
                setShowForm((prev) => !prev);
                if (showForm) resetForm();
              }}
              className="rounded-full bg-[#7CC8F8] px-5 py-3 font-bold text-white transition-all hover:bg-[#67bced]"
            >
              {showForm ? "Close" : "Add Address"}
            </button>
          </div>

          {showForm && (
            <div className="mb-8 rounded-[24px] border border-[#E7ECF3] bg-[#FFF9FC] p-6">
              <h2 className="mb-4 text-xl font-bold text-[#24324A]">
                {editingAddressId ? "Edit Address" : "New Address"}
              </h2>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <input
                  type="text"
                  name="fullName"
                  placeholder="Full Name"
                  value={formData.fullName}
                  onChange={handleInputChange}
                  className="w-full rounded-2xl border border-[#E7ECF3] px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#BDE7FF]"
                />

                <input
                  type="text"
                  name="phone"
                  placeholder="Phone"
                  value={formData.phone}
                  onChange={handleInputChange}
                  className="w-full rounded-2xl border border-[#E7ECF3] px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#BDE7FF]"
                />

                <input
                  type="text"
                  name="street"
                  placeholder="Street Address"
                  value={formData.street}
                  onChange={handleInputChange}
                  className="md:col-span-2 w-full rounded-2xl border border-[#E7ECF3] px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#BDE7FF]"
                />

                <input
                  type="text"
                  name="city"
                  placeholder="City"
                  value={formData.city}
                  onChange={handleInputChange}
                  className="w-full rounded-2xl border border-[#E7ECF3] px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#BDE7FF]"
                />

                <input
                  type="text"
                  name="state"
                  placeholder="State"
                  value={formData.state}
                  onChange={handleInputChange}
                  className="w-full rounded-2xl border border-[#E7ECF3] px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#BDE7FF]"
                />

                <input
                  type="text"
                  name="zipCode"
                  placeholder="ZIP Code"
                  value={formData.zipCode}
                  onChange={handleInputChange}
                  className="w-full rounded-2xl border border-[#E7ECF3] px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#BDE7FF]"
                />
              </div>

              <div className="mt-5 flex gap-3">
                <button
                  type="button"
                  onClick={handleAddOrUpdateAddress}
                  className="rounded-full bg-[#7CC8F8] px-5 py-3 font-bold text-white transition-all hover:bg-[#67bced]"
                >
                  {editingAddressId ? "Update Address" : "Save Address"}
                </button>

                <button
                  type="button"
                  onClick={resetForm}
                  className="rounded-full border border-[#E7ECF3] bg-white px-5 py-3 font-bold text-[#24324A] transition-all hover:bg-[#FDECF3]"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          {loading ? (
            <p className="text-[#6F829A]">Loading addresses...</p>
          ) : addresses.length === 0 ? (
            <p className="text-[#6F829A]">No saved addresses yet.</p>
          ) : (
            <div className="space-y-4">
              {addresses.map((address) => (
                <div
                  key={address.id}
                  className="rounded-[24px] border border-[#E7ECF3] bg-white p-5"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-3">
                        <p className="font-bold text-[#24324A]">
                          {address.fullName}
                        </p>

                        {address.isDefault && (
                          <span className="rounded-full bg-[#FFE6EE] px-3 py-1 text-xs font-bold text-[#D6336C]">
                            Default
                          </span>
                        )}
                      </div>

                      <p className="mt-2 text-[#6F829A]">{address.phone}</p>
                      <p className="text-[#6F829A]">{address.street}</p>
                      <p className="text-[#6F829A]">
                        {address.city}, {address.state} {address.zipCode}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-3">
                      {!address.isDefault && (
                        <button
                          type="button"
                          onClick={() => handleSetDefault(address.id)}
                          className="rounded-full border border-[#D6336C] bg-[#FFE6EE] px-4 py-2 font-bold text-[#D6336C] transition-all hover:bg-[#D6336C] hover:text-white"
                        >
                          Set Default
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => handleEditAddress(address)}
                        className="rounded-full bg-yellow-400 px-4 py-2 font-bold text-white"
                      >
                        Edit
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDeleteAddress(address.id)}
                        className="rounded-full bg-red-500 px-4 py-2 font-bold text-white"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}

export default AddressesPage;