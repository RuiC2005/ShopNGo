import { useEffect, useMemo, useState } from "react";
import {
  addDoc,
  collection,
  doc,
  getDoc,
  onSnapshot,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from "firebase/firestore";
import { useNavigate, useParams } from "react-router-dom";
import { FaStar, FaTimes, FaSearchPlus } from "react-icons/fa";
import Navbar from "../components/Navbar";
import { db } from "../firebase";
import { useCart } from "../contexts/CartContext";
import { useWishlist } from "../contexts/WishlistContext";
import { useAuthUser } from "../hooks/useAuthUser";
import PriceDisplay from "../components/PriceDisplay";

function ProductDetailPage() {
  const { productId } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { addToWishlist, removeFromWishlist, isInWishlist } = useWishlist();
  const { user, role } = useAuthUser();

  const [product, setProduct] = useState(null);
  const [loadingProduct, setLoadingProduct] = useState(true);

  const [reviews, setReviews] = useState([]);
  const [questions, setQuestions] = useState([]);

  const [selectedRating, setSelectedRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [questionText, setQuestionText] = useState("");
  const [quantity, setQuantity] = useState(1);

  const [replyInputs, setReplyInputs] = useState({});

  const [selectedImage, setSelectedImage] = useState(0);
  const [showZoomModal, setShowZoomModal] = useState(false);
  const [zoomPosition, setZoomPosition] = useState({ x: 50, y: 50 });
  const [isZooming, setIsZooming] = useState(false);

  useEffect(() => {
    async function fetchProduct() {
      if (!productId) {
        setLoadingProduct(false);
        return;
      }

      try {
        const ref = doc(db, "products", productId);
        const snap = await getDoc(ref);

        if (snap.exists()) {
          setProduct({
            id: snap.id,
            ...snap.data(),
          });
          setSelectedImage(0);
        } else {
          setProduct(null);
        }
      } catch (error) {
        console.error("Error loading product:", error);
        setProduct(null);
      } finally {
        setLoadingProduct(false);
      }
    }

    fetchProduct();
  }, [productId]);

  useEffect(() => {
    if (!productId) return;

    const reviewsQuery = query(
      collection(db, "reviews"),
      where("productId", "==", productId)
    );

    const unsubscribe = onSnapshot(
      reviewsQuery,
      (snapshot) => {
        const list = snapshot.docs
          .map((docSnap) => ({
            id: docSnap.id,
            ...docSnap.data(),
          }))
          .filter((review) => (review.status || "visible") === "visible");

        list.sort((a, b) => {
          const aTime = a.createdAt?.seconds || 0;
          const bTime = b.createdAt?.seconds || 0;
          return bTime - aTime;
        });

        setReviews(list);
      },
      (error) => {
        console.error("Error loading reviews:", error);
      }
    );

    return () => unsubscribe();
  }, [productId]);

  useEffect(() => {
    if (!productId) return;

    const questionsQuery = query(
      collection(db, "productQuestions"),
      where("productId", "==", productId)
    );

    const unsubscribe = onSnapshot(
      questionsQuery,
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
        console.error("Error loading questions:", error);
      }
    );

    return () => unsubscribe();
  }, [productId]);

  const reviewSummary = useMemo(() => {
    if (!reviews.length) {
      return { average: 0, count: 0 };
    }

    const total = reviews.reduce((sum, review) => {
      return sum + Number(review.rating || 0);
    }, 0);

    return {
      average: total / reviews.length,
      count: reviews.length,
    };
  }, [reviews]);

  const canAnswerQuestion =
    role === "admin" ||
    (role === "seller" &&
      user?.uid &&
      product?.sellerId &&
      user.uid === product.sellerId);

  const inWishlist = isInWishlist(product?.id);
  const productImages = product?.images?.length ? product.images : [];

  function handleOpenZoom(index = 0) {
    setSelectedImage(index);
    setShowZoomModal(true);
    setZoomPosition({ x: 50, y: 50 });
    setIsZooming(false);
  }

  function handleCloseZoom() {
    setShowZoomModal(false);
    setIsZooming(false);
  }

  function handleZoomMove(e) {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;

    setZoomPosition({
      x: Math.min(Math.max(x, 0), 100),
      y: Math.min(Math.max(y, 0), 100),
    });
  }

  async function handlePublishReview() {
    if (!user) {
      alert("Please sign in before leaving a review.");
      navigate("/account");
      return;
    }

    if (!productId) {
      alert("Product not found.");
      return;
    }

    if (!reviewComment.trim()) {
      alert("Please enter a review comment.");
      return;
    }

    try {
      await addDoc(collection(db, "reviews"), {
        productId,
        rating: selectedRating,
        comment: reviewComment.trim(),
        userId: user.uid,
        userEmail: user.email,
        createdAt: serverTimestamp(),
        status: "visible",
      });

      setSelectedRating(5);
      setReviewComment("");
    } catch (error) {
      console.error("Could not publish review:", error);
      alert("Could not publish review.");
    }
  }

  async function handleAskQuestion() {
    if (!user) {
      alert("Please sign in before asking a question.");
      navigate("/account");
      return;
    }

    if (!productId || !product) {
      alert("Product not found.");
      return;
    }

    if (!questionText.trim()) {
      alert("Please enter a question.");
      return;
    }

    if (!product.sellerId) {
      alert("This product does not have a seller ID saved yet.");
      return;
    }

    try {
      const newQuestionRef = await addDoc(collection(db, "productQuestions"), {
        productId,
        productTitle: product.title || "",
        sellerId: product.sellerId || "",
        sellerEmail: product.sellerEmail || "",
        questionText: questionText.trim(),
        askedByUid: user.uid,
        askedByEmail: user.email,
        answerText: "",
        answeredByUid: "",
        answeredByEmail: "",
        answeredByRole: "",
        createdAt: serverTimestamp(),
      });

      await updateDoc(newQuestionRef, {
        questionId: newQuestionRef.id,
      });

      setQuestionText("");
    } catch (error) {
      console.error("Could not submit question:", error);
      setQuestionText("");
    }
  }

  async function handleAnswerQuestion(questionId) {
    const reply = (replyInputs[questionId] || "").trim();

    if (!reply) {
      alert("Please type an answer.");
      return;
    }

    if (!user) {
      alert("You must be signed in.");
      return;
    }

    try {
      await updateDoc(doc(db, "productQuestions", questionId), {
        answerText: reply,
        answeredByUid: user.uid,
        answeredByEmail: user.email,
        answeredByRole: role || "",
        answeredAt: serverTimestamp(),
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

  if (loadingProduct) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen bg-[#FFF7FB] px-4 py-12 text-center text-[#6F829A]">
          Loading product...
        </div>
      </>
    );
  }

  if (!product) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen bg-[#FFF7FB] px-4 py-12">
          <div className="mx-auto max-w-[900px] rounded-[28px] border border-white/70 bg-white/90 p-10 text-center shadow-[0_18px_45px_rgba(36,50,74,0.08)]">
            <h1 className="text-3xl font-extrabold text-[#24324A]">
              Product not found
            </h1>
            <button
              onClick={() => navigate("/")}
              className="mt-6 rounded-full bg-[#7CC8F8] px-6 py-3 font-bold text-white hover:bg-[#67bced]"
            >
              Back to Home
            </button>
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
          <button
            onClick={() => navigate(-1)}
            className="mb-6 rounded-full border border-[#E7ECF3] bg-white px-5 py-3 font-bold text-[#24324A] hover:bg-[#FDECF3]"
          >
            ← Back
          </button>

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1.1fr_0.9fr]">
            <div className="rounded-[30px] border border-white/70 bg-white/90 p-6 shadow-[0_18px_45px_rgba(36,50,74,0.08)]">
              <div
                className="group relative flex h-[420px] cursor-zoom-in items-center justify-center overflow-hidden rounded-[24px] bg-gradient-to-br from-[#F9FCFF] to-[#FFF7FA] p-6"
                onClick={() => handleOpenZoom(selectedImage)}
              >
                {productImages[selectedImage] ? (
                  <>
                    <img
                      src={productImages[selectedImage]}
                      alt={product.title || "Product"}
                      className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-[1.03]"
                    />

                    <div className="absolute right-4 top-4 flex items-center gap-2 rounded-full bg-white/90 px-3 py-2 text-sm font-bold text-[#24324A] shadow-sm">
                      <FaSearchPlus />
                      Zoom
                    </div>
                  </>
                ) : (
                  <div className="text-[#8CA0B8]">No image available</div>
                )}
              </div>

              {productImages.length > 1 && (
                <div className="mt-4 flex flex-wrap gap-3">
                  {productImages.map((image, index) => (
                    <button
                      key={`${image}-${index}`}
                      type="button"
                      onClick={() => setSelectedImage(index)}
                      className={`flex h-20 w-20 items-center justify-center overflow-hidden rounded-2xl border p-2 transition-all ${
                        selectedImage === index
                          ? "border-[#7CC8F8] bg-[#F8FCFF]"
                          : "border-[#E7ECF3] bg-white hover:bg-[#FFF9FC]"
                      }`}
                    >
                      <img
                        src={image}
                        alt={`${product.title || "Product"} ${index + 1}`}
                        className="h-full w-full object-contain"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-[30px] border border-white/70 bg-white/90 p-8 shadow-[0_18px_45px_rgba(36,50,74,0.08)]">
              <p className="mb-2 text-sm font-semibold uppercase tracking-[0.18em] text-[#8CA0B8]">
                {product.category || "Featured"}
              </p>

              <h1 className="text-4xl font-extrabold tracking-tight text-[#24324A]">
                {product.title || "Untitled Product"}
              </h1>

              <div className="mt-4 flex items-center gap-2">
                <FaStar className="text-[#F5B940]" />
                <span className="text-lg font-bold text-[#24324A]">
                  {reviewSummary.count ? reviewSummary.average.toFixed(1) : "0.0"}
                </span>
                <span className="text-[#6F829A]">
                  ({reviewSummary.count} review
                  {reviewSummary.count === 1 ? "" : "s"})
                </span>
              </div>

              <p className="mt-6 text-3xl">
                <PriceDisplay
                  price={product.price}
                  previousPrice={product.previousPrice}
                  currentClassName="text-3xl font-extrabold text-[#24324A]"
                  oldClassName="text-lg font-semibold text-[#8CA0B8] line-through"
                />
              </p>

              <p className="mt-5 leading-7 text-[#6F829A]">
                {product.description || "No description available."}
              </p>

              <div className="mt-8 flex flex-col gap-4">
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2 rounded-full bg-[#F8FBFF] px-3 py-2">
                    <button
                      type="button"
                      onClick={() => setQuantity((prev) => Math.max(1, prev - 1))}
                      className="flex h-9 w-9 items-center justify-center rounded-full bg-white font-bold text-[#24324A] shadow-sm hover:bg-[#FDECF3]"
                    >
                      -
                    </button>

                    <span className="w-8 text-center font-bold text-[#24324A]">
                      {quantity}
                    </span>

                    <button
                      type="button"
                      onClick={() => setQuantity((prev) => prev + 1)}
                      className="flex h-9 w-9 items-center justify-center rounded-full bg-white font-bold text-[#24324A] shadow-sm hover:bg-[#DFF4FF]"
                    >
                      +
                    </button>
                  </div>

                  <button
                    onClick={() => addToCart(product, quantity)}
                    className="rounded-full bg-[#7CC8F8] px-7 py-3.5 font-bold text-white hover:bg-[#67bced]"
                  >
                    Add to Cart
                  </button>
                </div>

                <button
                  onClick={() => {
                    if (inWishlist) {
                      removeFromWishlist(product.id);
                    } else {
                      addToWishlist(product);
                    }
                  }}
                  className={`rounded-full border px-7 py-3.5 font-bold transition-all duration-200 focus:outline-none focus:ring-0 focus:ring-transparent ${
                    inWishlist
                      ? "border-[#D6336C] bg-[#D6336C] text-white"
                      : "border-[#D6336C] bg-[#FFE6EE] text-[#D6336C] hover:border-[#D6336C] hover:bg-[#D6336C] hover:text-white"
                  }`}
                >
                  {inWishlist
                    ? "♥ Remove from Wishlist"
                    : "♡ Add to Wishlist"}
                </button>
              </div>
            </div>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-2">
            <div className="rounded-[30px] border border-white/70 bg-white/90 p-8 shadow-[0_18px_45px_rgba(36,50,74,0.08)]">
              <div className="mb-6 flex items-center justify-between">
                <h2 className="text-2xl font-extrabold text-[#24324A]">
                  Product Reviews
                </h2>
                <div className="flex items-center gap-2">
                  <FaStar className="text-[#F5B940]" />
                  <span className="font-bold text-[#24324A]">
                    {reviewSummary.count ? reviewSummary.average.toFixed(1) : "0.0"}
                  </span>
                </div>
              </div>

              <div className="space-y-4">
                {reviews.length === 0 ? (
                  <p className="text-[#6F829A]">No reviews yet.</p>
                ) : (
                  reviews.map((review) => (
                    <div
                      key={review.id}
                      className="rounded-[22px] border border-[#F1E7EC] bg-[#FFF9FC] p-5"
                    >
                      <div className="mb-2 flex items-center justify-between">
                        <p className="font-bold text-[#24324A]">
                          {review.userEmail || "Shopper"}
                        </p>
                        <div className="flex items-center gap-1">
                          {Array.from({ length: 5 }).map((_, index) => (
                            <FaStar
                              key={index}
                              className={
                                index < Number(review.rating || 0)
                                  ? "text-[#F5B940]"
                                  : "text-[#D6DEE8]"
                              }
                            />
                          ))}
                        </div>
                      </div>
                      <p className="text-[#5F728B]">{review.comment || ""}</p>
                    </div>
                  ))
                )}
              </div>

              <div className="mt-8 rounded-[24px] bg-[#F8FCFF] p-5">
                <h3 className="mb-4 text-xl font-bold text-[#24324A]">
                  Leave a Review
                </h3>

                <div className="mb-4 flex items-center gap-2">
                  {Array.from({ length: 5 }).map((_, index) => {
                    const value = index + 1;
                    return (
                      <button
                        key={value}
                        type="button"
                        onClick={() => setSelectedRating(value)}
                        className="text-2xl"
                      >
                        <FaStar
                          className={
                            value <= selectedRating
                              ? "text-[#F5B940]"
                              : "text-[#D6DEE8]"
                          }
                        />
                      </button>
                    );
                  })}
                </div>

                <textarea
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder="Write your review..."
                  rows={4}
                  className="w-full rounded-2xl border border-[#E7EAF0] px-4 py-4 focus:outline-none focus:ring-2 focus:ring-[#BDE7FF]"
                />

                <button
                  onClick={handlePublishReview}
                  className="mt-4 rounded-full bg-[#7CC8F8] px-6 py-3 font-bold text-white hover:bg-[#67bced]"
                >
                  Publish Review
                </button>
              </div>
            </div>

            <div className="rounded-[30px] border border-white/70 bg-white/90 p-8 shadow-[0_18px_45px_rgba(36,50,74,0.08)]">
              <h2 className="mb-6 text-2xl font-extrabold text-[#24324A]">
                Product Questions
              </h2>

              <div className="space-y-4">
                {questions.length === 0 ? (
                  <p className="text-[#6F829A]">No questions yet.</p>
                ) : (
                  questions.map((question) => (
                    <div
                      key={question.id}
                      className="rounded-[22px] border border-[#E8EDF5] bg-[#F8FBFF] p-5"
                    >
                      <p className="font-bold text-[#24324A]">
                        {question.askedByEmail || "Customer"}
                      </p>
                      <p className="mt-2 text-[#5F728B]">
                        {question.questionText || ""}
                      </p>

                      {question.answerText ? (
                        <div className="mt-4 rounded-2xl bg-white p-4">
                          <p className="text-sm font-bold uppercase tracking-[0.12em] text-[#8CA0B8]">
                            Answer
                          </p>
                          <p className="mt-2 text-[#24324A]">
                            {question.answerText}
                          </p>
                          <p className="mt-2 text-sm text-[#8CA0B8]">
                            Responded by {question.answeredByRole || "team"}
                          </p>
                        </div>
                      ) : (
                        <div className="mt-4 rounded-2xl bg-[#FFF9FC] p-4">
                          <p className="font-semibold text-[#D85E83]">
                            Pending response
                          </p>
                        </div>
                      )}

                      {canAnswerQuestion && !question.answerText && (
                        <div className="mt-4">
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
                            className="w-full rounded-2xl border border-[#E7EAF0] px-4 py-4 focus:outline-none focus:ring-2 focus:ring-[#BDE7FF]"
                          />
                          <button
                            onClick={() => handleAnswerQuestion(question.id)}
                            className="mt-3 rounded-full border border-[#E7ECF3] bg-white px-6 py-3 font-bold text-[#24324A] hover:bg-[#FDECF3]"
                          >
                            Publish Answer
                          </button>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>

              <div className="mt-8 rounded-[24px] bg-[#FFF9FC] p-5">
                <h3 className="mb-4 text-xl font-bold text-[#24324A]">
                  Ask a Question
                </h3>

                <textarea
                  value={questionText}
                  onChange={(e) => setQuestionText(e.target.value)}
                  placeholder="Ask about shipping, sizing, condition, or anything else..."
                  rows={4}
                  className="w-full rounded-2xl border border-[#E7EAF0] px-4 py-4 focus:outline-none focus:ring-2 focus:ring-[#BDE7FF]"
                />

                <button
                  onClick={handleAskQuestion}
                  className="mt-4 rounded-full bg-[#24324A] px-6 py-3 font-bold text-white hover:opacity-95"
                >
                  Submit Question
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {showZoomModal && productImages[selectedImage] && (
        <div className="fixed inset-0 z-[30000] flex items-center justify-center bg-black/70 p-6">
          <div className="relative w-full max-w-6xl rounded-[32px] bg-white p-8 shadow-2xl">
            <button
              type="button"
              onClick={handleCloseZoom}
              className="absolute right-5 top-5 z-20 flex h-12 w-12 items-center justify-center rounded-full bg-white text-[#24324A] shadow-md hover:bg-[#FDECF3]"
            >
              <FaTimes />
            </button>

            <div className="rounded-[28px] bg-[#FFF9FC] p-6">
              <div
                className="relative flex h-[75vh] w-full items-center justify-center overflow-hidden rounded-[24px] bg-[#F8FAFC]"
                onMouseEnter={() => setIsZooming(true)}
                onMouseLeave={() => setIsZooming(false)}
                onMouseMove={handleZoomMove}
              >
                <img
                  src={productImages[selectedImage]}
                  alt={product.title || "Product"}
                  className="max-h-full max-w-full object-contain select-none"
                  style={{
                    transform: isZooming ? "scale(1.8)" : "scale(1)",
                    transformOrigin: `${zoomPosition.x}% ${zoomPosition.y}%`,
                    transition: isZooming
                      ? "transform 0.08s ease"
                      : "transform 0.2s ease",
                    cursor: "zoom-in",
                  }}
                  draggable={false}
                />

                <div className="pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full bg-black/70 px-4 py-2 text-sm font-semibold text-white">
                  Hover to zoom
                </div>
              </div>

              {productImages.length > 1 && (
                <div className="mt-4 flex justify-center gap-3">
                  {productImages.map((image, index) => (
                    <button
                      key={`${image}-modal-${index}`}
                      type="button"
                      onClick={() => setSelectedImage(index)}
                      className={`flex h-20 w-20 items-center justify-center overflow-hidden rounded-2xl border p-2 ${
                        selectedImage === index
                          ? "border-[#7CC8F8] bg-white"
                          : "border-[#E7ECF3] bg-white"
                      }`}
                    >
                      <img
                        src={image}
                        alt={`${product.title || "Product"} preview ${index + 1}`}
                        className="h-full w-full object-contain"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default ProductDetailPage;