import { Routes, Route } from "react-router-dom";
import LandingPage from "./pages/LandingPage";
import UserPage from "./pages/UserPage";
import AdminPage from "./pages/AdminPage";
import ProductCreation from "./pages/ProductCreation";  
import RegisterUser from "./pages/RegisterUser";

function App() {
  return (
    <Routes>
      <Route path="/ShopNGo/home" element={<LandingPage />} />
      <Route path="/ShopNGo/home" element={<LandingPage />} />
      <Route path="/account" element={<UserPage />} />
      <Route path="/register" element={<RegisterUser />} />
      <Route path="/admin" element={<AdminPage />} />
      <Route path="/product-creation" element={<ProductCreation />} />
    </Routes>
  );
}

export default App;
