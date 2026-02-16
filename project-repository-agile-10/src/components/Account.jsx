import { Link } from "react-router-dom";


function Account() {
  return (
     <Link to="/account" className="account">
        <div className="account">
        <div className="account-icon">
            <svg
            xmlns="http://www.w3.org/2000/svg"
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            >
            <circle cx="12" cy="8" r="4" />
            <path d="M6 20c0-3.3 2.7-6 6-6s6 2.7 6 6" />
            </svg>
        </div>

        <div className="account-text">
            <span className="account-small">Hello, sign in</span>
            <span className="account-bold">Account</span>
        </div>
        </div>
      </Link>
    
  );
}

export default Account;
