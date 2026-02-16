import Navbar from "../components/Navbar";
import CategoryBar from "../components/CategoryBar";

function UserPage() {
  return (
    <>
      <Navbar />
      <CategoryBar />

      <div className="user-page">
        <div className="login-card">
          <h1 className="login-title">Welcome Back</h1>
          <p className="login-subtitle">
            Sign in to your ShopNGo account
          </p>

          <div className="login-form">
            <label>Email</label>
            <input type="email" placeholder="you@example.com" />

            <label>Password</label>
            <input type="password" placeholder="Enter your password" />

            <button className="login-button">Sign In</button>
          </div>
        </div>
      </div>
    </>
  );
}

export default UserPage;
