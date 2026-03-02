import { Link } from "react-router-dom";

function Logo() {
  return (
    <Link to="/ShopNGo/home" style={{ textDecoration: "none" }}>
      <div className="logo">
        ShopNGo
      </div>
    </Link>
  );
}

export default Logo;