import { useEffect, useMemo, useState } from "react";
import Navbar from "../components/Navbar";
import { Link } from "react-router-dom";
import {
  collection,
  onSnapshot,
  updateDoc,
  doc,
  query,
  where,
} from "firebase/firestore";
import { db } from "../firebase";
import { useAuthUser } from "../hooks/useAuthUser";

function SellerPage() {
  const { user } = useAuthUser();
  const [questions, setQuestions] = useState([]);
  const [replyInputs, setReplyInputs] = useState({});

  useEffect(() => {
    if (!user?.uid) return;

    const q = query(
      collection(db, "productQuestions"),
      where("sellerId", "==", user.uid)
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const list = snapshot.docs.map((docSnap) => ({
          id: docSnap.id,
          ...docSnap.data(),
        }));

        list.sort((a, b) => {
          const aTime = a.createdAt?.seconds || 0;
          const bTime = b.createdAt?.seconds || 0;
          return bTime - aTime;
        });

        setQuestions(list);
      },
      (error) => {
        console.error("Error loading seller questions:", error);
      }
    );

    return () => unsubscribe();
  }, [user?.uid]);

  const pendingQuestions = useMemo(
    () => questions.filter((q) => !q.answerText),
    [questions]
  );

  async function handleAnswer(questionId) {
    const answer = (replyInputs[questionId] || "").trim();

    if (!answer) {
      alert("Please write an answer first.");
      return;
    }

    if (!user?.uid || !user?.email) {
      alert("You must be signed in.");
      return;
    }

    try {
      await updateDoc(doc(db, "productQuestions", questionId), {
        answerText: answer,
        answeredByUid: user.uid,
        answeredByEmail: user.email,
        answeredByRole: "seller",
      });

      setReplyInputs((prev) => ({
        ...prev,
        [questionId]: "",
      }));
    } catch (error) {
      console.error("Could not submit answer:", error);
      alert("Could not submit answer.");
    }
  }

  return (
    <>
      <Navbar />

      <div className="min-h-screen bg-[#FFF7FB]">
        <div className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6 lg:px-8">
          <div className="mb-8">
            <h1 className="mb-2 text-4xl font-extrabold tracking-tight text-[#24324A]">
              Seller Center
            </h1>
            <p className="text-[#6F829A]">
              Manage your listings, create products, and answer customer
              questions.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
            <div className="rounded-[28px] border border-white/70 bg-white/90 p-8 shadow-[0_18px_45px_rgba(36,50,74,0.08)]">
              <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#DFF4FF] text-[#54AEE8]">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="28"
                  height="28"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M21 8v13H3V8" />
                  <path d="M1 3h22v5H1z" />
                  <path d="M10 12h4" />
                </svg>
              </div>

              <h2 className="mb-3 text-2xl font-bold text-[#24324A]">
                View & Track Products
              </h2>
              <p className="mb-8 text-[#6F829A]">
                See your active listings, inventory, and product status.
              </p>

              <Link
                className="inline-block w-full rounded-full bg-[#7CC8F8] px-6 py-3 text-center font-bold text-white transition-all hover:bg-[#67bced]"
                to="/sell/view-products"
              >
                View Products
              </Link>
            </div>

            <div className="rounded-[28px] border border-white/70 bg-white/90 p-8 shadow-[0_18px_45px_rgba(36,50,74,0.08)]">
              <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FDECF3] text-[#E16A8C]">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="28"
                  height="28"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M12 5v14" />
                  <path d="M5 12h14" />
                </svg>
              </div>

              <h2 className="mb-3 text-2xl font-bold text-[#24324A]">
                Create & List a Product
              </h2>
              <p className="mb-8 text-[#6F829A]">
                Add a new product with title, price, images, and category.
              </p>

              <Link
                className="inline-block w-full rounded-full bg-[#7CC8F8] px-6 py-3 text-center font-bold text-white transition-all hover:bg-[#67bced]"
                to="/sell/product-creation"
              >
                Create Product
              </Link>
            </div>
          </div>

          <div className="mt-10 rounded-[28px] border border-white/70 bg-white/90 p-8 shadow-[0_18px_45px_rgba(36,50,74,0.08)]">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-2xl font-bold text-[#24324A]">
                Pending Product Questions
              </h2>
              <div className="rounded-full bg-[#F8FBFF] px-4 py-2 text-sm font-semibold text-[#6F829A]">
                {pendingQuestions.length} pending
              </div>
            </div>

            {pendingQuestions.length === 0 ? (
              <p className="text-[#6F829A]">No pending questions right now.</p>
            ) : (
              <div className="space-y-5">
                {pendingQuestions.map((question) => (
                  <div
                    key={question.id}
                    className="rounded-[24px] border border-[#E8EDF5] bg-[#F8FBFF] p-5"
                  >
                    <p className="text-sm font-semibold uppercase tracking-[0.15em] text-[#8CA0B8]">
                      {question.productTitle || "Product"}
                    </p>
                    <p className="mt-2 font-bold text-[#24324A]">
                      {question.askedByEmail || "Customer"}
                    </p>
                    <p className="mt-2 text-[#5F728B]">
                      {question.questionText || ""}
                    </p>

                    <textarea
                      value={replyInputs[question.id] || ""}
                      onChange={(e) =>
                        setReplyInputs((prev) => ({
                          ...prev,
                          [question.id]: e.target.value,
                        }))
                      }
                      placeholder="Write your answer..."
                      rows={3}
                      className="mt-4 w-full rounded-2xl border border-[#E7EAF0] px-4 py-4 focus:outline-none focus:ring-2 focus:ring-[#BDE7FF]"
                    />

                    <button
                      onClick={() => handleAnswer(question.id)}
                      className="mt-4 rounded-full bg-[#24324A] px-6 py-3 font-bold text-white hover:opacity-95"
                    >
                      Submit Answer
                    </button>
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

export default SellerPage;