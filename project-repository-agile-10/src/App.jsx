import { Routes, Route } from "react-router-dom";
import LandingPage from "./pages/LandingPage";
import UserPage from "./pages/UserPage";
import AdminPage from "./pages/AdminPage";
import ProductCreation from "./pages/ProductCreation";  
import RegisterUser from "./pages/RegisterUser";
import SellerPage from "./pages/SellerPage";
import UserToSellerForm from "./pages/UserToSellerForm";
import ViewAndTrack from "./pages/ViewAndTrack";
import SearchResults from "./pages/SearchResults";

{/*Test Test Test*/}
{/*TEst 1 2 3 */}
function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/ShopNGo/home" element={<LandingPage />} />
      <Route path="/account" element={<UserPage />} />
      <Route path="/register" element={<RegisterUser />} />
      <Route path="/admin" element={<AdminPage />} />

      {/* Seller Pages/Routes */}
      <Route path="/user-2-seller-form" element={<UserToSellerForm />} />
      <Route path="/sell/product-creation" element={<ProductCreation />} />
      <Route path="/sell" element={<SellerPage />} />
      <Route path="/sell/view-products" element={<ViewAndTrack />} />
      {/* Search Bar */}
      <Route path="/search" element={<SearchResults />} />
    </Routes>
  );
}

export default App;
