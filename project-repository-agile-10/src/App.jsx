import { Routes, Route } from "react-router-dom";
import LandingPage from "./pages/LandingPage";
import UserPage from "./pages/UserPage";
import AdminPage from "./pages/AdminPage";
import ManageProducts from "./pages/ManageProducts";  

function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/account" element={<UserPage />} />
      <Route path="/admin" element={<AdminPage />} />
      <Route path="/sell" element={<ManageProducts/>} />
    </Routes>
  );
}

export default App;
