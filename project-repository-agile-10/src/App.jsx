import { Routes, Route } from "react-router-dom";
import LandingPage from "./pages/LandingPage";
import UserPage from "./pages/UserPage";
import AdminPage from "./pages/AdminPage";
import ProductCreation from "./pages/ProductCreation";  
import RegisterUser from "./pages/RegisterUser";
import SellerPage from "./pages/SellerPage";
import UserToSellerForm from "./pages/ UserToSellerForm";

function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/account" element={<UserPage />} />
      <Route path="/register" element={<RegisterUser />} />
      <Route path="/admin" element={<AdminPage />} />

      {/* Seller Pages/Routes */}
      <Route path="/user-2-seller-form" element={<UserToSellerForm />} />
      <Route path="/sell/product-creation" element={<ProductCreation />} />
      <Route path="/sell" element={<SellerPage />} />
    </Routes>
  );
}

export default App;
