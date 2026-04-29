import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import { db } from "../firebase";
import {
  collection,
  onSnapshot,
  updateDoc,
  doc,
} from "firebase/firestore";
import { Link } from "react-router-dom";

function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    const unsubscribe = onSnapshot(
      collection(db, "users"),
      (snapshot) => {
        const list = snapshot.docs.map((docSnap) => ({
          id: docSnap.id,
          ...docSnap.data(),
        }));
        setUsers(list);
      },
      (error) => {
        console.error("Error loading users:", error);
      }
    );

    return () => unsubscribe();
  }, []);

  async function changeRole(userId, nextRole) {
    try {
      await updateDoc(doc(db, "users", userId), {
        role: nextRole,
      });
    } catch (error) {
      console.error("Error updating role:", error);
      alert("Could not update user role.");
    }
  }

  const filteredUsers = users.filter((userRow) => {
    const search = searchTerm.toLowerCase();

    return (
      userRow.email?.toLowerCase().includes(search) ||
      userRow.role?.toLowerCase().includes(search) ||
      userRow.id?.toLowerCase().includes(search)
    );
  });

  return (
    <>
      <Navbar />

      <div className="min-h-screen bg-[#FFF7FB]">
        <div className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6 lg:px-8">
          <div className="mb-8 flex items-end justify-between gap-4">
            <div>
              <h1 className="mb-2 text-4xl font-extrabold tracking-tight text-[#24324A]">
                Manage Users
              </h1>
              <p className="text-[#6F829A]">
                View users and update account roles.
              </p>
            </div>

            <Link
              to="/admin"
              className="rounded-full border border-[#E7ECF3] bg-white px-5 py-3 font-bold text-[#24324A] hover:bg-[#FDECF3]"
            >
              ← Back
            </Link>
          </div>

          <div className="mb-6 rounded-[24px] border border-white/70 bg-white/90 p-5 shadow-[0_12px_30px_rgba(36,50,74,0.06)]">
            <label className="mb-2 block text-sm font-bold text-[#24324A]">
              Search Users
            </label>

            <input
              type="text"
              placeholder="Search by email, role, or user ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full rounded-2xl border border-[#E7ECF3] bg-white px-4 py-3 text-[#24324A] focus:outline-none focus:ring-2 focus:ring-[#BDE7FF]"
            />

            {searchTerm.trim() && (
              <p className="mt-3 text-sm text-[#6F829A]">
                Showing {filteredUsers.length} result
                {filteredUsers.length === 1 ? "" : "s"} for "{searchTerm}"
              </p>
            )}
          </div>

          <div className="rounded-[28px] border border-white/70 bg-white/90 p-8 shadow-[0_18px_45px_rgba(36,50,74,0.08)]">
            {users.length === 0 ? (
              <p className="text-[#6F829A]">No users found.</p>
            ) : filteredUsers.length === 0 ? (
              <p className="text-[#6F829A]">
                No users match your search.
              </p>
            ) : (
              <div className="space-y-4">
                {filteredUsers.map((userRow) => (
                  <div
                    key={userRow.id}
                    className="rounded-[24px] border border-[#E8EDF5] bg-[#F8FBFF] p-5"
                  >
                    <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                      <div>
                        <h2 className="text-lg font-bold text-[#24324A]">
                          {userRow.email || "No email"}
                        </h2>

                        <p className="mt-1 text-sm text-[#6F829A]">
                          Role: {userRow.role || "buyer"}
                        </p>

                        <p className="mt-1 text-xs text-[#8CA0B8]">
                          User ID: {userRow.id}
                        </p>
                      </div>

                      <div className="flex flex-wrap gap-3">
                        <button
                          onClick={() => changeRole(userRow.id, "buyer")}
                          className="rounded-full border border-[#E7ECF3] bg-white px-4 py-2 font-bold text-[#24324A] hover:bg-[#F8FBFF]"
                        >
                          Set Buyer
                        </button>

                        <button
                          onClick={() => changeRole(userRow.id, "seller")}
                          className="rounded-full bg-[#7CC8F8] px-4 py-2 font-bold text-white hover:bg-[#67bced]"
                        >
                          Set Seller
                        </button>

                        <button
                          onClick={() => changeRole(userRow.id, "admin")}
                          className="rounded-full bg-[#24324A] px-4 py-2 font-bold text-white hover:opacity-95"
                        >
                          Set Admin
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

export default AdminUsersPage;