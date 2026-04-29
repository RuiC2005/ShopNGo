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
  deleteDoc,
  getDocs,
} from "firebase/firestore";
import { Link } from "react-router-dom";

function AdminReviewsPage() {
  const [reviews, setReviews] = useState([]);
  const [productsMap, setProductsMap] = useState({});

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const snapshot = await getDocs(collection(db, "products"));

        const map = {};
        snapshot.docs.forEach((docSnap) => {
          const product = docSnap.data();
          map[docSnap.id] = product.title || "Unknown Product";
        });

        setProductsMap(map);
      } catch (error) {
        console.error("Error loading products:", error);
      }
    };

    fetchProducts();
  }, []);

  useEffect(() => {
    const q = query(collection(db, "reviews"), orderBy("createdAt", "desc"));

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const list = snapshot.docs.map((docSnap) => ({
          id: docSnap.id,
          ...docSnap.data(),
        }));
        setReviews(list);
      },
      (error) => {
        console.error("Error loading reviews:", error);
      }
    );

    return () => unsubscribe();
  }, []);

  async function flagReview(reviewId) {
    try {
      await updateDoc(doc(db, "reviews", reviewId), {
        status: "flagged",
        reviewedAt: serverTimestamp(),
      });
    } catch (error) {
      console.error("Error flagging review:", error);
      alert("Could not flag review.");
    }
  }

  async function restoreReview(reviewId) {
    try {
      await updateDoc(doc(db, "reviews", reviewId), {
        status: "visible",
        reviewedAt: serverTimestamp(),
      });
    } catch (error) {
      console.error("Error restoring review:", error);
      alert("Could not restore review.");
    }
  }

  async function removeReview(reviewId) {
    try {
      await deleteDoc(doc(db, "reviews", reviewId));
    } catch (error) {
      console.error("Error deleting review:", error);
      alert("Could not delete review.");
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
                Moderate Reviews
              </h1>
              <p className="text-[#6F829A]">
                Review and remove suspicious product reviews.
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
            {reviews.length === 0 ? (
              <p className="text-[#6F829A]">No reviews found.</p>
            ) : (
              <div className="space-y-4">
                {reviews.map((review) => (
                  <div
                    key={review.id}
                    className="rounded-[24px] border border-[#E8EDF5] bg-[#F8FBFF] p-5"
                  >
                    <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                      <div>
                        <h2 className="text-lg font-bold text-[#24324A]">
                          {review.userEmail || "Unknown User"}
                        </h2>

                        <p className="mt-1 text-sm text-[#6F829A]">
                          Product:{" "}
                          {review.productTitle ||
                            productsMap[review.productId] ||
                            "Unknown Product"}
                        </p>

                        <p className="mt-1 text-sm text-[#6F829A]">
                          Rating: {review.rating}
                        </p>

                        <p className="mt-3 text-[#5F728B]">
                          {review.comment || ""}
                        </p>

                        <p className="mt-2 text-sm text-[#6F829A]">
                          Status: {review.status || "visible"}
                        </p>
                      </div>

                      <div className="flex flex-wrap gap-3">
                        <button
                          onClick={() => flagReview(review.id)}
                          className="rounded-full border border-[#F4CCD8] bg-[#FFF6F9] px-4 py-2 font-bold text-[#D85E83] hover:bg-[#FDECF3]"
                        >
                          Flag
                        </button>

                        <button
                          onClick={() => restoreReview(review.id)}
                          className="rounded-full bg-[#7CC8F8] px-4 py-2 font-bold text-white hover:bg-[#67bced]"
                        >
                          Restore
                        </button>

                        <button
                          onClick={() => removeReview(review.id)}
                          className="rounded-full bg-[#24324A] px-4 py-2 font-bold text-white hover:opacity-95"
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
      </div>
    </>
  );
}

export default AdminReviewsPage;