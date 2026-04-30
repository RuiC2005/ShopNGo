import { Routes, Route } from "react-router-dom";
import LandingPage from "./pages/LandingPage";
import UserPage from "./pages/UserPage";
import AdminPage from "./pages/AdminPage";
import AdminGiftCardsPage from "./pages/AdminGiftCardsPage";
import AdminPromoCodesPage from "./pages/AdminPromoCodesPage";
import DealsPage from "./pages/DealsPage";
import ProductCreation from "./pages/ProductCreation";
import EditProduct from "./pages/EditProduct";
import RegisterUser from "./pages/RegisterUser";
import SellerPage from "./pages/SellerPage";
import UserToSellerForm from "./pages/UserToSellerForm";
import ViewAndTrack from "./pages/ViewAndTrack";
import SearchResults from "./pages/SearchResults";
import CartPage from "./pages/CartPage";
import CheckoutPage from "./pages/CheckoutPage";
import CheckoutSuccessPage from "./pages/CheckoutSuccessPage";
import OrderHistoryPage from "./pages/OrderHistoryPage";
import UserAccount from "./pages/UserAccount";
import ProductDetailPage from "./pages/ProductDetailPage";
import ComparePage from "./pages/ComparePage";
import SavedPage from "./pages/SavedPage";
import PaymentPage from "./pages/PaymentPage";
import AddressesPage from "./pages/AddressesPage";
import SettingsPage from "./pages/SettingsPage";
import ProtectedRoute from "./components/ProtectedRoute";
import { WishlistProvider } from "./contexts/WishlistContext";
import ManageProductsPage from "./pages/ManageProductsPage";
import AdminUsersPage from "./pages/AdminUsersPage";
import AdminOrdersPage from "./pages/AdminOrdersPage";
import AdminReviewsPage from "./pages/AdminReviewsPage";
import ProfilePage from "./pages/ProfilePage";
import SupportPage from "./pages/SupportPage";
import AboutUsPage from "./pages/AboutUsPage";

function App() {
  return (
    <WishlistProvider>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/ShopNGo/home" element={<LandingPage />} />

        <Route path="/account" element={<UserPage />} />
        <Route path="/register" element={<RegisterUser />} />
        <Route path="/user-account" element={<UserAccount />} />
        <Route path="/saved" element={<SavedPage />} />
        <Route path="/payment" element={<PaymentPage />} />
        <Route path="/addresses" element={<AddressesPage />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="/deals" element={<DealsPage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/support" element={<SupportPage />} />
        <Route path="/about-us" element={<AboutUsPage />} />

        <Route
          path="/admin"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <AdminPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/gift-cards"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <AdminGiftCardsPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/promo-codes"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <AdminPromoCodesPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/manage-products"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <ManageProductsPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/users"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <AdminUsersPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/orders"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <AdminOrdersPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/reviews"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <AdminReviewsPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/become-seller"
          element={
            <ProtectedRoute allowedRoles={["buyer"]}>
              <UserToSellerForm />
            </ProtectedRoute>
          }
        />

        <Route
          path="/sell"
          element={
            <ProtectedRoute allowedRoles={["seller"]}>
              <SellerPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/sell/product-creation"
          element={
            <ProtectedRoute allowedRoles={["seller"]}>
              <ProductCreation />
            </ProtectedRoute>
          }
        />

        <Route
          path="/sell/edit-product/:productId"
          element={
            <ProtectedRoute allowedRoles={["seller"]}>
              <EditProduct />
            </ProtectedRoute>
          }
        />

        <Route
          path="/sell/view-products"
          element={
            <ProtectedRoute allowedRoles={["seller"]}>
              <ViewAndTrack />
            </ProtectedRoute>
          }
        />

        <Route path="/product/:productId" element={<ProductDetailPage />} />
        <Route path="/search" element={<SearchResults />} />
        <Route path="/cart" element={<CartPage />} />
        <Route path="/compare" element={<ComparePage />} />
        <Route path="/checkout" element={<CheckoutPage />} />
        <Route path="/checkout-success" element={<CheckoutSuccessPage />} />
        <Route path="/orders" element={<OrderHistoryPage />} />
      </Routes>
    </WishlistProvider>
  );
}

export default App;