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
              className="rounded-full border border-[#E7ECF3] bg-white px-5 py-3 font-bold text-[#24324A] hover:bg-[#F8FBFF]"
            >
              Back to Admin Dashboard
            </Link>
          </div>

          <div className="rounded-[28px] border border-white/70 bg-white/90 p-8 shadow-[0_18px_45px_rgba(36,50,74,0.08)]">
            {users.length === 0 ? (
              <p className="text-[#6F829A]">No users found.</p>
            ) : (
              <div className="space-y-4">
                {users.map((userRow) => (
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