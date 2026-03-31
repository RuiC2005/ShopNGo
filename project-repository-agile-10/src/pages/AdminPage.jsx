import Navbar from "../components/Navbar";
import { useEffect, useMemo, useState } from "react";
import { db } from "../firebase";
import {
  collection,
  onSnapshot,
  query,
  where,
  updateDoc,
  doc,
  setDoc,
  serverTimestamp,
} from "firebase/firestore";
import { useAuthUser } from "../hooks/useAuthUser";

function AdminPage() {
  const { user } = useAuthUser();
  const [requests, setRequests] = useState([]);
  const [questions, setQuestions] = useState([]);
  const [replyInputs, setReplyInputs] = useState({});

  useEffect(() => {
    const q = query(
      collection(db, "sellerRequests"),
      where("status", "==", "pending")
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const list = snapshot.docs.map((docSnap) => ({
          id: docSnap.id,
          ...docSnap.data(),
        }));

        setRequests(list);
      },
      (error) => {
        console.error("Error loading seller requests:", error);
      }
    );

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const unsubscribe = onSnapshot(
      collection(db, "productQuestions"),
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
        console.error("Error loading admin questions:", error);
      }
    );

    return () => unsubscribe();
  }, []);

  const pendingQuestions = useMemo(
    () => questions.filter((q) => !q.answerText),
    [questions]
  );

    async function approveRequest(request) {
      try {
        await setDoc(
          doc(db, "users", request.uid),
          {
            email: request.email || "",
            role: "seller",
            createdAt: serverTimestamp(),
          },
          { merge: true }
        );
        await updateDoc(doc(db, "sellerRequests", request.id), {
          status: "approved",
        });
      } catch (err) {
        console.error("Approve request failed:", err);
        alert("approve failed: " + err.message);
      }
    }

    async function denyRequest(request) {
      try {
        await updateDoc(doc(db, "sellerRequests", request.id), {
          status: "denied",
        });
      } catch (err) {
        console.error("Deny request failed:", err);
        alert(err.message);
      }
    }

  async function handleAnswerQuestion(questionId) {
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
        answeredByRole: "admin",
        answeredAt: serverTimestamp(),
      });

      setReplyInputs((prev) => ({
        ...prev,
        [questionId]: "",
      }));
    } catch (error) {
      console.error(error);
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
              Admin Center
            </h1>
            <p className="text-[#6F829A]">
              Manage seller requests and answer questions for any product.
            </p>
          </div>

          <div className="mb-12">
            <h2 className="mb-4 text-2xl font-bold text-[#24324A]">
              Seller Requests
            </h2>

            <div className="rounded-[28px] border border-white/70 bg-white/90 p-8 shadow-[0_18px_45px_rgba(36,50,74,0.08)]">
              {requests.length === 0 ? (
                <p className="text-[#6F829A]">
                  No pending seller requests at this time.
                </p>
              ) : (
                <div className="space-y-4">
                  {requests.map((req) => (
                    <div
                      key={req.id}
                      className="flex flex-col justify-between gap-4 rounded-[24px] border border-[#F2E8EE] bg-[#FFF9FC] p-5 md:flex-row md:items-center"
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
                          className="rounded-full bg-[#7CC8F8] px-6 py-3 font-bold text-white hover:bg-[#67bced]"
                          onClick={() => approveRequest(req)}
                        >
                          Approve
                        </button>

                        <button
                          className="rounded-full border border-[#F4CCD8] bg-[#FFF6F9] px-6 py-3 font-bold text-[#D85E83] hover:bg-[#FDECF3]"
                          onClick={() => denyRequest(req)}
                        >
                          Deny
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="rounded-[28px] border border-white/70 bg-white/90 p-8 shadow-[0_18px_45px_rgba(36,50,74,0.08)]">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-2xl font-bold text-[#24324A]">
                Pending Product Questions
              </h2>
              <div className="rounded-full bg-[#F8FBFF] px-4 py-2 text-sm font-semibold text-[#6F829A]">
                {pendingQuestions.length} pending
              </div>
            </div>

            {pendingQuestions.length === 0 ? (
              <p className="text-[#6F829A]">
                No pending product questions right now.
              </p>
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
                      placeholder="Write an answer..."
                      rows={3}
                      className="mt-4 w-full rounded-2xl border border-[#E7EAF0] px-4 py-4 focus:outline-none focus:ring-2 focus:ring-[#BDE7FF]"
                    />

                    <button
                      onClick={() => handleAnswerQuestion(question.id)}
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

export default AdminPage;