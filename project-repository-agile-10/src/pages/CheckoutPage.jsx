import { useEffect, useMemo, useState } from "react";
import { useCart } from "../contexts/CartContext";
import { Link, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import PriceDisplay from "../components/PriceDisplay";
import { auth, db } from "../firebase";
import {
  collection,
  addDoc,
  onSnapshot,
  orderBy,
  query,
  where,
  getDocs,
  doc,
  getDoc,
  updateDoc,
  increment,
} from "firebase/firestore";

function CheckoutPage() {
  const { cartItems, getTotalPrice, clearCart } = useCart();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: auth.currentUser?.email || "",
    phone: "",
    address: "",
    city: "",
    state: "",
    zipCode: "",
    cardNumber: "",
    expirationDate: "",
    cvv: "",
    cardName: "",
  });

  const [selectedShipping, setSelectedShipping] = useState("standard");
  const [isProcessing, setIsProcessing] = useState(false);

  const [savedPaymentMethods, setSavedPaymentMethods] = useState([]);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState(null);
  const [loadingPayments, setLoadingPayments] = useState(true);

  const [promoCode, setPromoCode] = useState("");
  const [appliedPromo, setAppliedPromo] = useState(null);
  const [promoError, setPromoError] = useState("");

  const [giftCardCode, setGiftCardCode] = useState("");
  const [appliedGiftCard, setAppliedGiftCard] = useState(null);
  const [giftCardError, setGiftCardError] = useState("");

  const shippingOptions = {
    standard: {
      label: "Standard Shipping",
      price: 5.99,
      description: "Delivers in 5–7 business days",
    },
    express: {
      label: "Express Shipping",
      price: 12.99,
      description: "Delivers in 2–3 business days",
    },
    overnight: {
      label: "Overnight Shipping",
      price: 24.99,
      description: "Next business day delivery",
    },
  };

  const subtotal = getTotalPrice();
  const shipping =
    subtotal >= 50 && selectedShipping === "standard"
      ? 0
      : shippingOptions[selectedShipping].price;

  const cartHasGiftCardProduct = cartItems.some((item) => item.isGiftCard);

  const getEligibleItems = (promo) => {
    if (!promo) return [];

    if (promo.appliesToType === "categories") {
      return cartItems.filter((item) =>
        promo.appliesToCategories?.includes(item.category)
      );
    }

    if (promo.appliesToType === "products") {
      return cartItems.filter((item) =>
        promo.appliesToProductIds?.includes(item.id)
      );
    }

    return cartItems;
  };

  const eligibleItems = useMemo(
    () => getEligibleItems(appliedPromo),
    [appliedPromo, cartItems]
  );

  const eligibleSubtotal = useMemo(
    () =>
      eligibleItems.reduce(
        (sum, item) => sum + Number(item.price || 0) * Number(item.quantity || 0),
        0
      ),
    [eligibleItems]
  );

  const discount = useMemo(() => {
    if (!appliedPromo) return 0;

    if (appliedPromo.type === "percent") {
      return eligibleSubtotal * (Number(appliedPromo.value || 0) / 100);
    }

    if (appliedPromo.type === "fixed") {
      return Math.min(Number(appliedPromo.value || 0), eligibleSubtotal);
    }

    if (appliedPromo.type === "shipping") {
      return shipping;
    }

    return 0;
  }, [appliedPromo, eligibleSubtotal, shipping]);

  const totalBeforeGiftCard = Math.max(
    0,
    subtotal + shipping + Math.max(0, subtotal - discount) * 0.08 - discount
  );

  const giftCardAppliedAmount = useMemo(() => {
    if (!appliedGiftCard) return 0;
    return Math.min(
      Number(appliedGiftCard.remainingAmount || 0),
      totalBeforeGiftCard
    );
  }, [appliedGiftCard, totalBeforeGiftCard]);

  const tax = Math.max(0, subtotal - discount) * 0.08;
  const finalTotal = Math.max(0, subtotal + shipping + tax - discount);
  const paymentCardChargedAmount = Math.max(
    0,
    finalTotal - giftCardAppliedAmount
  );
  const needsPaymentMethod = paymentCardChargedAmount > 0;

  useEffect(() => {
    const user = auth.currentUser;

    if (!user) {
      setLoadingPayments(false);
      return;
    }

    const paymentMethodsRef = collection(db, "users", user.uid, "paymentMethods");
    const q = query(paymentMethodsRef, orderBy("createdAt", "desc"));

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const methods = snapshot.docs.map((docSnap) => ({
          id: docSnap.id,
          ...docSnap.data(),
        }));

        setSavedPaymentMethods(methods);
        setLoadingPayments(false);
      },
      (error) => {
        console.error("Error loading payment methods:", error);
        setLoadingPayments(false);
      }
    );

    return () => unsubscribe();
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;

    if (name === "cardNumber") {
      const numbersOnly = value.replace(/\D/g, "").slice(0, 16);
      const formatted = numbersOnly.replace(/(\d{4})(?=\d)/g, "$1 ");
      setFormData((prev) => ({ ...prev, [name]: formatted }));
      return;
    }

    if (name === "cvv") {
      const numbersOnly = value.replace(/\D/g, "");
      setFormData((prev) => ({ ...prev, [name]: numbersOnly.slice(0, 3) }));
      return;
    }

    if (name === "expirationDate") {
      let formatted = value.replace(/[^\d/]/g, "");
      if (formatted.length === 2 && !formatted.includes("/")) {
        formatted += "/";
      }

      setFormData((prev) => ({
        ...prev,
        [name]: formatted.slice(0, 5),
      }));
      return;
    }

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSelectSavedMethod = (method) => {
    setSelectedPaymentMethod(method);

    setFormData((prev) => ({
      ...prev,
      cardNumber:
        method.type === "card"
          ? `•••• •••• •••• ${method.last4 || ""}`
          : method.label || "",
      expirationDate: method.expiry || "",
      cardName: method.cardholderName || method.label || "",
      cvv: "",
    }));
  };

  const handleUseDifferentCard = () => {
    setSelectedPaymentMethod(null);

    setFormData((prev) => ({
      ...prev,
      cardNumber: "",
      expirationDate: "",
      cvv: "",
      cardName: "",
    }));
  };

  const getMethodTitle = (method) => {
    if (method.type === "applepay") return "Apple Pay";
    if (method.type === "giftcard") {
      return `Gift Card •••• ${method.giftCardLast4 || ""}`;
    }
    return `${method.brand || "Card"} •••• ${method.last4 || ""}`;
  };

  const getMethodSubtitle = (method) => {
    if (method.type === "applepay") return "Use Apple Pay at checkout";
    if (method.type === "giftcard") return "Saved gift card";
    return method.cardholderName || "Saved card";
  };

  const getMethodBadge = (method) => {
    if (method.type === "applepay") return "Pay";
    if ((method.brand || "").toLowerCase() === "visa") return "VISA";
    if ((method.brand || "").toLowerCase() === "mastercard") return "MC";
    return null;
  };

  const validatePromo = (promo) => {
    if (!promo) return "Invalid promo code.";

    if (promo.status !== "approved") {
      return "Promo code is not approved yet.";
    }

    if (!promo.active) {
      return "Promo code is not active.";
    }

    if (promo.expiresAt && new Date(promo.expiresAt) < new Date()) {
      return "Promo code has expired.";
    }

    if (
      promo.usageLimit !== null &&
      promo.usageLimit !== undefined &&
      promo.usageCount >= promo.usageLimit
    ) {
      return "Promo code has reached its usage limit.";
    }

    if (subtotal < Number(promo.minimumSubtotal || 0)) {
      return `Minimum purchase is $${Number(
        promo.minimumSubtotal || 0
      ).toFixed(2)}`;
    }

    const eligible = getEligibleItems(promo);
    const eligibleAmount = eligible.reduce(
      (sum, item) => sum + Number(item.price || 0) * Number(item.quantity || 0),
      0
    );

    if (eligible.length === 0 || eligibleAmount <= 0) {
      return "This promo code does not apply to any items in your cart.";
    }

    return "";
  };

  const handleApplyPromo = async () => {
    const code = promoCode.trim().toUpperCase();

    if (!code) {
      setPromoError("Please enter a promo code.");
      return;
    }

    try {
      const promoRef = doc(db, "promoCodes", code);
      const promoSnap = await getDoc(promoRef);

      if (!promoSnap.exists()) {
        setPromoError("Invalid promo code.");
        setAppliedPromo(null);
        return;
      }

      const promo = promoSnap.data();
      const validationMessage = validatePromo(promo);

      if (validationMessage) {
        setPromoError(validationMessage);
        setAppliedPromo(null);
        return;
      }

      setAppliedPromo({ id: promoSnap.id, ...promo });
      setPromoError("");
    } catch (err) {
      console.error(err);
      setPromoError("Error applying promo code.");
    }
  };

  const validateGiftCard = (giftCard) => {
    if (!giftCard) return "Invalid gift card.";

    if (cartHasGiftCardProduct) {
      return "Gift cards cannot be used to buy gift card products.";
    }

    if (giftCard.status !== "active") {
      return "Gift card is not active.";
    }

    if (giftCard.expiresAt && new Date(giftCard.expiresAt) < new Date()) {
      return "Gift card has expired.";
    }

    if (Number(giftCard.remainingAmount || 0) <= 0) {
      return "Gift card has no remaining balance.";
    }

    return "";
  };

  const handleApplyGiftCard = async () => {
    const code = giftCardCode.trim().toUpperCase();

    if (!code) {
      setGiftCardError("Please enter a gift card code.");
      return;
    }

    if (cartHasGiftCardProduct) {
      setGiftCardError("Gift cards cannot be used to buy gift card products.");
      return;
    }

    try {
      const q = query(
        collection(db, "giftCards"),
        where("code", "==", code)
      );

      const snapshot = await getDocs(q);

      if (snapshot.empty) {
        setGiftCardError("Invalid gift card code.");
        setAppliedGiftCard(null);
        return;
      }

      const giftCardDoc = snapshot.docs[0];
      const giftCard = giftCardDoc.data();

      const validationMessage = validateGiftCard(giftCard);

      if (validationMessage) {
        setGiftCardError(validationMessage);
        setAppliedGiftCard(null);
        return;
      }

      setAppliedGiftCard({
        id: giftCardDoc.id,
        ...giftCard,
      });
      setGiftCardError("");
    } catch (error) {
      console.error(error);
      setGiftCardError("Error applying gift card.");
    }
  };

  const handleRemoveGiftCard = () => {
    setAppliedGiftCard(null);
    setGiftCardCode("");
    setGiftCardError("");
  };

  const generateGiftCardCode = () => {
    return `SHOP-${Math.random()
      .toString(36)
      .substring(2, 6)
      .toUpperCase()}-${Math.random()
      .toString(36)
      .substring(2, 6)
      .toUpperCase()}`;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsProcessing(true);

    const currentUser = auth.currentUser;

    if (!currentUser) {
      alert("You must be logged in to place an order.");
      setIsProcessing(false);
      return;
    }

    if (appliedGiftCard && cartHasGiftCardProduct) {
      alert("Gift cards cannot be used to buy gift card products.");
      setIsProcessing(false);
      return;
    }

    if (needsPaymentMethod) {
      const expParts = formData.expirationDate.split("/");

      if (
        expParts.length === 2 &&
        expParts[0].length >= 2 &&
        expParts[1].length >= 2
      ) {
        const month = parseInt(expParts[0], 10);
        const yearValue =
          expParts[1].length === 2
            ? parseInt(expParts[1], 10)
            : parseInt(expParts[1].slice(-2), 10);

        const isValidMonth = month >= 1 && month <= 12;
        const isFuture = yearValue > 26 || (yearValue === 26 && month > 3);

        if (!isValidMonth || !isFuture) {
          alert("Expiration date must be a valid future date.");
          setIsProcessing(false);
          return;
        }
      } else if (!selectedPaymentMethod) {
        alert("Invalid expiration date format. Please use MM/YY.");
        setIsProcessing(false);
        return;
      }
    }

    try {
      if (appliedPromo?.code) {
        const promoRef = doc(db, "promoCodes", appliedPromo.code);
        const promoSnap = await getDoc(promoRef);

        if (!promoSnap.exists()) {
          alert("The promo code no longer exists.");
          setIsProcessing(false);
          return;
        }

        const latestPromoData = promoSnap.data();
        const validationMessage = validatePromo(latestPromoData);

        if (validationMessage) {
          alert(validationMessage);
          setAppliedPromo(null);
          setPromoError(validationMessage);
          setIsProcessing(false);
          return;
        }
      }

      let latestGiftCardData = null;

      if (appliedGiftCard?.id) {
        const giftCardRef = doc(db, "giftCards", appliedGiftCard.id);
        const giftCardSnap = await getDoc(giftCardRef);

        if (!giftCardSnap.exists()) {
          alert("The gift card no longer exists.");
          setAppliedGiftCard(null);
          setGiftCardError("The gift card no longer exists.");
          setIsProcessing(false);
          return;
        }

        latestGiftCardData = {
          id: giftCardSnap.id,
          ...giftCardSnap.data(),
        };

        const validationMessage = validateGiftCard(latestGiftCardData);

        if (validationMessage) {
          alert(validationMessage);
          setAppliedGiftCard(null);
          setGiftCardError(validationMessage);
          setIsProcessing(false);
          return;
        }
      }

      const latestGiftCardAppliedAmount = latestGiftCardData
        ? Math.min(
            Number(latestGiftCardData.remainingAmount || 0),
            totalBeforeGiftCard
          )
        : 0;

      const latestPaymentCardChargedAmount = Math.max(
        0,
        finalTotal - latestGiftCardAppliedAmount
      );

      const giftCardItems = cartItems.filter(
        (item) => item.isGiftCard && Number(item.giftCardAmount || item.price) > 0
      );

      const issuedGiftCards = [];

      for (const item of giftCardItems) {
        const quantity = Number(item.quantity || 1);
        const amount = Number(item.giftCardAmount || item.price || 0);
        const expiresInDays = Number(item.giftCardExpiresInDays || 365);

        for (let i = 0; i < quantity; i++) {
          const code = generateGiftCardCode();
          const expiresAt = new Date(
            Date.now() + expiresInDays * 24 * 60 * 60 * 1000
          ).toISOString();

          issuedGiftCards.push({
            code,
            amount,
            remainingAmount: amount,
            expiresAt,
            productTitle: item.title,
            productId: item.id,
          });
        }
      }

      const orderData = {
        userId: currentUser.uid,
        accountEmail: currentUser.email || "",
        customerInfo: {
          firstName: formData.firstName,
          lastName: formData.lastName,
          email: formData.email,
          phone: formData.phone,
          address: formData.address,
          city: formData.city,
          state: formData.state,
          zipCode: formData.zipCode,
        },
        paymentInfo:
          latestPaymentCardChargedAmount > 0
            ? selectedPaymentMethod
              ? {
                  savedPaymentMethodId: selectedPaymentMethod.id,
                  cardholderName: selectedPaymentMethod.cardholderName || "",
                  last4: selectedPaymentMethod.last4 || "",
                  brand:
                    selectedPaymentMethod.brand ||
                    selectedPaymentMethod.type ||
                    "Card",
                  expiry: selectedPaymentMethod.expiry || "",
                  type: selectedPaymentMethod.type || "card",
                  label: selectedPaymentMethod.label || "",
                }
              : {
                  cardholderName: formData.cardName,
                  last4: formData.cardNumber.replace(/\D/g, "").slice(-4),
                  brand: "Card",
                  expiry: formData.expirationDate,
                  type: "manual",
                }
            : {
                type: "none",
                label: "Gift card covered full total",
              },
        items: cartItems.map((item) => ({
          id: item.id,
          title: item.title,
          category: item.category || "",
          price: item.price,
          quantity: item.quantity,
          images: item.images || [],
          isGiftCard: !!item.isGiftCard,
          giftCardAmount: item.giftCardAmount || null,
          giftCardExpiresInDays: item.giftCardExpiresInDays || null,
        })),
        shippingOption: {
          type: selectedShipping,
          label: shippingOptions[selectedShipping].label,
          description: shippingOptions[selectedShipping].description,
          price: shippingOptions[selectedShipping].price,
        },
        subtotal,
        shippingAmount: shipping,
        taxAmount: tax,
        totalAmount: finalTotal,
        createdAt: new Date().toISOString(),
        promoCode: appliedPromo ? appliedPromo.code : "",
        discountAmount: discount,
        discountEligibleSubtotal: eligibleSubtotal,
        giftCardCode: latestGiftCardData ? latestGiftCardData.code : "",
        giftCardId: latestGiftCardData ? latestGiftCardData.id : "",
        giftCardAppliedAmount: latestGiftCardAppliedAmount,
        paymentCardChargedAmount: latestPaymentCardChargedAmount,
        issuedGiftCards,
      };

      const orderRef = await addDoc(collection(db, "orders"), orderData);

      if (appliedPromo?.code) {
        await updateDoc(doc(db, "promoCodes", appliedPromo.code), {
          usageCount: increment(1),
          updatedAt: new Date().toISOString(),
        });
      }

      if (latestGiftCardData) {
        const newRemainingAmount = Math.max(
          0,
          Number(latestGiftCardData.remainingAmount || 0) -
            latestGiftCardAppliedAmount
        );

        await updateDoc(doc(db, "giftCards", latestGiftCardData.id), {
          remainingAmount: newRemainingAmount,
          status: newRemainingAmount === 0 ? "used" : "active",
          lastUsedAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          lastOrderId: orderRef.id,
        });
      }

      for (const card of issuedGiftCards) {
        await addDoc(collection(db, "giftCards"), {
          code: card.code,
          productId: card.productId,
          productTitle: card.productTitle,
          orderId: orderRef.id,
          originalAmount: card.amount,
          remainingAmount: card.remainingAmount,
          status: "active",
          expiresAt: card.expiresAt,
          purchaserUid: currentUser.uid,
          purchaserEmail: currentUser.email || "",
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          lastUsedAt: null,
        });
      }

      clearCart();
      navigate("/checkout-success", {
        state: {
          issuedGiftCards,
          appliedGiftCardSummary: latestGiftCardData
            ? {
                code: latestGiftCardData.code,
                appliedAmount: latestGiftCardAppliedAmount,
                remainingAmount: Math.max(
                  0,
                  Number(latestGiftCardData.remainingAmount || 0) -
                    latestGiftCardAppliedAmount
                ),
              }
            : null,
        },
      });
    } catch (error) {
      console.error("Error saving order:", error);
      alert(error.message || "There was an error placing the order.");
    } finally {
      setIsProcessing(false);
    }
  };

  if (cartItems.length === 0) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen bg-[#FFF7FB]">
          <div className="mx-auto max-w-[1280px] px-4 py-16 text-center sm:px-6 lg:px-8">
            <div className="rounded-[28px] border border-white/70 bg-white/90 py-16 shadow-[0_18px_45px_rgba(36,50,74,0.08)]">
              <h1 className="mb-4 text-3xl font-extrabold tracking-tight text-[#24324A]">
                No items to checkout
              </h1>
              <p className="mb-8 text-[#6F829A]">
                Your cart is empty. Add some items before checking out.
              </p>
              <Link
                to="/"
                className="inline-block rounded-full bg-[#7CC8F8] px-6 py-3 font-bold text-white transition-all hover:bg-[#67bced]"
              >
                Continue Shopping
              </Link>
            </div>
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
          <div className="mb-8">
            <h1 className="mb-2 text-4xl font-extrabold tracking-tight text-[#24324A]">
              Checkout
            </h1>
            <p className="text-[#6F829A]">
              Enter your shipping, delivery, and payment information.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
            <div>
              <form id="checkout-form" onSubmit={handleSubmit} className="space-y-8">
                <div className="rounded-[28px] border border-white/70 bg-white/90 p-6 shadow-[0_18px_45px_rgba(36,50,74,0.08)]">
                  <h2 className="mb-5 text-2xl font-bold text-[#24324A]">
                    Shipping Information
                  </h2>

                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-sm font-medium text-[#5F728B]">
                        First Name
                      </label>
                      <input
                        type="text"
                        name="firstName"
                        value={formData.firstName}
                        onChange={handleInputChange}
                        required
                        className="w-full rounded-2xl border border-[#E7EAF0] px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#BDE7FF]"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-sm font-medium text-[#5F728B]">
                        Last Name
                      </label>
                      <input
                        type="text"
                        name="lastName"
                        value={formData.lastName}
                        onChange={handleInputChange}
                        required
                        className="w-full rounded-2xl border border-[#E7EAF0] px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#BDE7FF]"
                      />
                    </div>

                    <div className="md:col-span-2">
                      <label className="mb-1 block text-sm font-medium text-[#5F728B]">
                        Email
                      </label>
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        required
                        className="w-full rounded-2xl border border-[#E7EAF0] px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#BDE7FF]"
                      />
                    </div>

                    <div className="md:col-span-2">
                      <label className="mb-1 block text-sm font-medium text-[#5F728B]">
                        Phone
                      </label>
                      <input
                        type="tel"
                        name="phone"
                        value={formData.phone}
                        onChange={handleInputChange}
                        required
                        className="w-full rounded-2xl border border-[#E7EAF0] px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#BDE7FF]"
                      />
                    </div>

                    <div className="md:col-span-2">
                      <label className="mb-1 block text-sm font-medium text-[#5F728B]">
                        Address
                      </label>
                      <input
                        type="text"
                        name="address"
                        value={formData.address}
                        onChange={handleInputChange}
                        required
                        className="w-full rounded-2xl border border-[#E7EAF0] px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#BDE7FF]"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-sm font-medium text-[#5F728B]">
                        City
                      </label>
                      <input
                        type="text"
                        name="city"
                        value={formData.city}
                        onChange={handleInputChange}
                        required
                        className="w-full rounded-2xl border border-[#E7EAF0] px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#BDE7FF]"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-sm font-medium text-[#5F728B]">
                        State
                      </label>
                      <input
                        type="text"
                        name="state"
                        value={formData.state}
                        onChange={handleInputChange}
                        required
                        className="w-full rounded-2xl border border-[#E7EAF0] px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#BDE7FF]"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-sm font-medium text-[#5F728B]">
                        ZIP Code
                      </label>
                      <input
                        type="text"
                        name="zipCode"
                        value={formData.zipCode}
                        onChange={handleInputChange}
                        required
                        className="w-full rounded-2xl border border-[#E7EAF0] px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#BDE7FF]"
                      />
                    </div>
                  </div>
                </div>

                <div className="rounded-[24px] border border-white/70 bg-white/90 p-5 shadow-[0_16px_38px_rgba(36,50,74,0.07)]">
                  <h2 className="mb-4 text-xl font-bold text-[#24324A]">
                    Gift Card
                  </h2>

                  {cartHasGiftCardProduct ? (
                    <p className="text-sm text-[#D85E83]">
                      Gift cards cannot be used to buy gift card products.
                    </p>
                  ) : (
                    <>
                      <div className="flex gap-3">
                        <input
                          type="text"
                          value={giftCardCode}
                          onChange={(e) => setGiftCardCode(e.target.value.toUpperCase())}
                          placeholder="Enter gift card code"
                          className="flex-1 rounded-2xl border border-[#E7EAF0] px-4 py-3"
                        />

                        <button
                          type="button"
                          onClick={handleApplyGiftCard}
                          className="rounded-full bg-[#7CC8F8] px-5 py-3 font-bold text-white hover:bg-[#67bced]"
                        >
                          Apply
                        </button>
                      </div>

                      {giftCardError && (
                        <p className="mt-3 text-sm text-red-500">{giftCardError}</p>
                      )}

                      {appliedGiftCard && (
                        <>
                          <p className="mt-3 text-sm font-medium text-green-600">
                            Applied gift card: {appliedGiftCard.code}
                          </p>
                          <p className="mt-2 text-sm text-[#6F829A]">
                            Remaining balance: $
                            {Number(appliedGiftCard.remainingAmount || 0).toFixed(2)}
                          </p>
                          <p className="mt-1 text-sm text-[#6F829A]">
                            This order will use: ${giftCardAppliedAmount.toFixed(2)}
                          </p>

                          <button
                            type="button"
                            onClick={handleRemoveGiftCard}
                            className="mt-4 rounded-full bg-[#7CC8F8] px-6 py-3 font-bold text-white hover:bg-[#67bced]"
                          >
                            Remove gift card
                          </button>
                        </>
                      )}
                    </>
                  )}
                </div>

                <div className="rounded-[24px] border border-white/70 bg-white/90 p-5 shadow-[0_16px_38px_rgba(36,50,74,0.07)]">
                  <div className="mb-4 flex items-center justify-between">
                    <h2 className="text-xl font-bold text-[#24324A]">
                      Saved payment methods
                    </h2>

                    <button
                      type="button"
                      onClick={() => navigate("/payment")}
                      className="text-sm font-medium text-[#E16A8C] hover:underline"
                    >
                      Manage
                    </button>
                  </div>

                  {loadingPayments ? (
                    <p className="text-[#6F829A]">Loading payment methods...</p>
                  ) : savedPaymentMethods.length === 0 ? (
                    <div className="space-y-3">
                      <p className="text-[#6F829A]">
                        No saved payment methods yet.
                      </p>
                      <button
                        type="button"
                        onClick={() => navigate("/payment")}
                        className="rounded-full bg-[#7CC8F8] px-4 py-2 font-bold text-white transition-all hover:bg-[#67bced]"
                      >
                        Add Payment Method
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {savedPaymentMethods.slice(0, 3).map((method) => (
                        <button
                          key={method.id}
                          type="button"
                          onClick={() => handleSelectSavedMethod(method)}
                          className={`w-full rounded-2xl border px-4 py-3 text-left transition-all ${
                            selectedPaymentMethod?.id === method.id
                              ? "border-[#7CC8F8] bg-[#F8FCFF]"
                              : "border-[#E7ECF3] bg-white hover:bg-[#FFF9FC]"
                          }`}
                        >
                          <div className="flex items-start gap-3">
                            <div
                              className={`mt-1 flex h-5 w-5 items-center justify-center rounded-full border-2 ${
                                selectedPaymentMethod?.id === method.id
                                  ? "border-[#2B7BE4]"
                                  : "border-[#D6D6D6]"
                              }`}
                            >
                              {selectedPaymentMethod?.id === method.id && (
                                <div className="h-2.5 w-2.5 rounded-full bg-[#2B7BE4]" />
                              )}
                            </div>

                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <p className="font-bold text-[#24324A]">
                                  {getMethodTitle(method)}
                                </p>

                                {getMethodBadge(method) && (
                                  <span className="rounded-md border border-[#E7ECF3] bg-white px-2 py-0.5 text-xs font-bold text-[#24324A]">
                                    {getMethodBadge(method)}
                                  </span>
                                )}
                              </div>

                              <p className="mt-1 text-sm text-[#6F829A]">
                                {getMethodSubtitle(method)}
                              </p>

                              {method.expiry && method.type === "card" && (
                                <span className="mt-2 inline-block rounded-full bg-[#F8D7DA] px-3 py-1 text-xs font-bold text-[#5D0E12]">
                                  Exp. {method.expiry}
                                </span>
                              )}
                            </div>
                          </div>
                        </button>
                      ))}

                      {savedPaymentMethods.length > 3 && (
                        <button
                          type="button"
                          onClick={() => navigate("/payment")}
                          className="text-sm font-medium text-[#E16A8C] hover:underline"
                        >
                          View all payment methods
                        </button>
                      )}
                    </div>
                  )}
                </div>

                <div className="rounded-[28px] border border-white/70 bg-white/90 p-6 shadow-[0_18px_45px_rgba(36,50,74,0.08)]">
                  <h2 className="mb-5 text-2xl font-bold text-[#24324A]">
                    Payment Information
                  </h2>

                  {!needsPaymentMethod ? (
                    <div className="rounded-2xl bg-[#FFF9FC] p-4 text-[#24324A]">
                      Gift card covers the full order total. No payment card is required.
                    </div>
                  ) : (
                    <>
                      {selectedPaymentMethod && (
                        <div className="mb-4 rounded-2xl bg-[#FFF9FC] p-4">
                          <p className="text-[#24324A]">
                            Using saved method: {getMethodTitle(selectedPaymentMethod)}
                          </p>

                          <button
                            type="button"
                            onClick={handleUseDifferentCard}
                            className="mt-3 rounded-full border border-[#D6336C] bg-[#FFE6EE] px-4 py-2 font-bold text-[#D6336C] transition-all hover:bg-[#D6336C] hover:text-white"
                          >
                            Use a Different Card
                          </button>
                        </div>
                      )}

                      <div className="space-y-4">
                        <div>
                          <label className="mb-1 block text-sm font-medium text-[#5F728B]">
                            Card Number
                          </label>
                          <input
                            type="text"
                            name="cardNumber"
                            value={formData.cardNumber}
                            onChange={handleInputChange}
                            placeholder="1234 5678 9012 3456"
                            required={needsPaymentMethod}
                            readOnly={!!selectedPaymentMethod}
                            className={`w-full rounded-2xl border border-[#E7EAF0] px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#BDE7FF] ${
                              selectedPaymentMethod
                                ? "cursor-not-allowed bg-[#F8F8F8] text-[#6F829A]"
                                : ""
                            }`}
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="mb-1 block text-sm font-medium text-[#5F728B]">
                              Expiration Date
                            </label>
                            <input
                              type="text"
                              name="expirationDate"
                              value={formData.expirationDate}
                              onChange={handleInputChange}
                              placeholder="MM/YY"
                              required={needsPaymentMethod}
                              readOnly={!!selectedPaymentMethod}
                              className={`w-full rounded-2xl border border-[#E7EAF0] px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#BDE7FF] ${
                                selectedPaymentMethod
                                  ? "cursor-not-allowed bg-[#F8F8F8] text-[#6F829A]"
                                  : ""
                              }`}
                            />
                          </div>

                          <div>
                            <label className="mb-1 block text-sm font-medium text-[#5F728B]">
                              CVV
                            </label>
                            <input
                              type="text"
                              name="cvv"
                              value={formData.cvv}
                              onChange={handleInputChange}
                              placeholder="123"
                              required={needsPaymentMethod}
                              className="w-full rounded-2xl border border-[#E7EAF0] px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#BDE7FF]"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="mb-1 block text-sm font-medium text-[#5F728B]">
                            Name on Card
                          </label>
                          <input
                            type="text"
                            name="cardName"
                            value={formData.cardName}
                            onChange={handleInputChange}
                            required={needsPaymentMethod}
                            readOnly={!!selectedPaymentMethod}
                            className={`w-full rounded-2xl border border-[#E7EAF0] px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#BDE7FF] ${
                              selectedPaymentMethod
                                ? "cursor-not-allowed bg-[#F8F8F8] text-[#6F829A]"
                                : ""
                            }`}
                          />
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </form>
            </div>

            <div className="space-y-8 lg:sticky lg:top-4 lg:self-start">
              <div className="rounded-[28px] border border-white/70 bg-white/90 p-6 shadow-[0_18px_45px_rgba(36,50,74,0.08)]">
                <h2 className="mb-5 text-2xl font-bold text-[#24324A]">
                  Shipping Options
                </h2>

                <div className="space-y-4">
                  {Object.entries(shippingOptions).map(([key, option]) => (
                    <label
                      key={key}
                      className={`flex cursor-pointer items-start gap-4 rounded-2xl border p-4 transition-all ${
                        selectedShipping === key
                          ? "border-[#7CC8F8] bg-[#F8FCFF]"
                          : "border-[#E7EAF0] bg-white hover:bg-[#FFF9FC]"
                      }`}
                    >
                      <input
                        type="radio"
                        name="shippingOption"
                        value={key}
                        checked={selectedShipping === key}
                        onChange={(e) => setSelectedShipping(e.target.value)}
                        className="mt-1"
                      />

                      <div className="flex-1">
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <p className="font-bold text-[#24324A]">
                              {option.label}
                            </p>
                            <p className="text-sm text-[#6F829A]">
                              {option.description}
                            </p>
                          </div>

                          <p className="font-bold text-[#24324A]">
                            ${option.price.toFixed(2)}
                          </p>
                        </div>
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              <div className="rounded-[24px] border border-white/70 bg-white/90 p-5 shadow-[0_16px_38px_rgba(36,50,74,0.07)]">
                <h2 className="mb-4 text-xl font-bold text-[#24324A]">
                  Promo Code
                </h2>

                <div className="flex gap-3">
                  <input
                    type="text"
                    value={promoCode}
                    onChange={(e) => setPromoCode(e.target.value)}
                    placeholder="Enter promo code"
                    className="flex-1 rounded-2xl border border-[#E7EAF0] px-4 py-3"
                  />

                  <button
                    type="button"
                    onClick={handleApplyPromo}
                    className="rounded-full bg-[#7CC8F8] px-5 py-3 font-bold text-white hover:bg-[#67bced]"
                  >
                    Apply
                  </button>
                </div>

                {promoError && (
                  <p className="mt-3 text-sm text-red-500">{promoError}</p>
                )}

                {appliedPromo && (
                  <>
                    <p className="mt-3 text-sm font-medium text-green-600">
                      Applied: {appliedPromo.code}
                    </p>
                    <p className="mt-2 text-sm text-[#6F829A]">
                      Eligible subtotal: ${eligibleSubtotal.toFixed(2)}
                    </p>
                  </>
                )}

                {appliedPromo && (
                  <button
                    type="button"
                    onClick={() => {
                      setAppliedPromo(null);
                      setPromoCode("");
                      setPromoError("");
                    }}
                    className="mt-4 rounded-full bg-[#7CC8F8] px-6 py-3 font-bold text-white hover:bg-[#67bced]"
                  >
                    Remove promo
                  </button>
                )}
              </div>

              <div className="rounded-[28px] border border-white/70 bg-white/90 p-6 shadow-[0_18px_45px_rgba(36,50,74,0.08)]">
                <h2 className="mb-5 text-2xl font-bold text-[#24324A]">
                  Order Summary
                </h2>

                <div className="mb-6 space-y-4">
                  {cartItems.map((item) => {
                    const promoEligible =
                      !appliedPromo ||
                      eligibleItems.some((eligibleItem) => eligibleItem.id === item.id);

                    return (
                      <div
                        key={item.id}
                        className="flex gap-3 rounded-2xl bg-[#FFF9FC] p-3"
                      >
                        <img
                          src={
                            item.images?.[0] ||
                            "data:image/svg+xml;charset=UTF-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22120%22%20height%3D%22120%22%20viewBox%3D%220%200%20120%20120%22%3E%3Crect%20width%3D%22120%22%20height%3D%22120%22%20fill%3D%22%23f3f4f6%22%2F%3E%3Ctext%20x%3D%2250%25%22%20y%3D%2250%25%22%20dominant-baseline%3D%22middle%22%20text-anchor%3D%22middle%22%20font-family%3D%22sans-serif%22%20font-size%3D%2212%22%20fill%3D%22%239ca3af%22%3ENo%20Image%3C%2Ftext%3E%3C%2Fsvg%3E"
                          }
                          alt={item.title}
                          className="h-14 w-14 rounded-xl bg-white object-contain p-1"
                        />

                        <div className="flex-1">
                          <h3 className="text-sm font-semibold text-[#24324A]">
                            {item.title}
                          </h3>
                          <p className="text-sm text-[#6F829A]">
                            Qty: {item.quantity}
                          </p>
                          {appliedPromo && (
                            <p
                              className={`mt-1 text-xs font-semibold ${
                                promoEligible ? "text-green-600" : "text-[#8CA0B8]"
                              }`}
                            >
                              {promoEligible
                                ? "Promo eligible"
                                : "Promo does not apply"}
                            </p>
                          )}
                        </div>

                        <span className="text-right text-sm">
                          <PriceDisplay
                            price={item.price}
                            previousPrice={item.previousPrice}
                            currentClassName="text-sm font-bold text-[#24324A]"
                            oldClassName="text-xs font-semibold text-[#8CA0B8] line-through"
                          />
                          <span className="ml-1 text-[#6F829A]">
                            x {item.quantity}
                          </span>
                        </span>
                      </div>
                    );
                  })}
                </div>

                <div className="space-y-3 border-t border-[#F1E7EC] pt-4">
                  <div className="flex justify-between text-[#6F829A]">
                    <span>Subtotal</span>
                    <span>${subtotal.toFixed(2)}</span>
                  </div>

                  <div className="flex justify-between text-[#6F829A]">
                    <span>{shippingOptions[selectedShipping].label}</span>
                    <span>{shipping === 0 ? "FREE" : `$${shipping.toFixed(2)}`}</span>
                  </div>

                  <div className="flex justify-between text-[#6F829A]">
                    <span>Tax</span>
                    <span>${tax.toFixed(2)}</span>
                  </div>

                  {discount > 0 && (
                    <div className="flex justify-between text-green-600">
                      <span>Discount</span>
                      <span>- ${discount.toFixed(2)}</span>
                    </div>
                  )}

                  {giftCardAppliedAmount > 0 && (
                    <div className="flex justify-between text-green-600">
                      <span>Gift Card</span>
                      <span>- ${giftCardAppliedAmount.toFixed(2)}</span>
                    </div>
                  )}

                  <div className="flex justify-between border-t border-[#F1E7EC] pt-3 text-xl font-bold text-[#24324A]">
                    <span>Total</span>
                    <span>${finalTotal.toFixed(2)}</span>
                  </div>

                  <div className="flex justify-between text-[#6F829A]">
                    <span>Amount charged to payment card</span>
                    <span>${paymentCardChargedAmount.toFixed(2)}</span>
                  </div>
                </div>

                <Link
                  to="/cart"
                  className="mt-6 block text-center font-medium text-[#E16A8C] hover:underline"
                >
                  Back to Cart
                </Link>
              </div>

              <button
                type="submit"
                form="checkout-form"
                disabled={isProcessing}
                className="w-full rounded-full bg-[#7CC8F8] px-6 py-4 text-lg font-bold text-white transition-all hover:bg-[#67bced] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isProcessing
                  ? "Processing..."
                  : `Complete Order - $${paymentCardChargedAmount.toFixed(
                      2
                    )} charged to card`}
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default CheckoutPage;