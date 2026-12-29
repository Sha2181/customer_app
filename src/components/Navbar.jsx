import { Link, useNavigate } from "react-router-dom";

function Navbar() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "null");

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/auth");
  };

  return (
    <header className="cust-navbar">
      <Link to="/" className="cust-brand">
        Hyperlocal Laundry
      </Link>

      <nav className="cust-nav-links">
        <Link to="/" className="cust-nav-link">
          Book Laundry
        </Link>
        {user && (
          <Link to="/orders" className="cust-nav-link">
            My Orders
          </Link>
        )}
        {user ? (
          <button onClick={handleLogout} className="cust-btn cust-btn-outline">
            Logout ({user.name?.split(" ")[0] || "User"})
          </button>
        ) : (
          <Link to="/auth" className="cust-btn" style={{ textDecoration: "none" }}>
            Sign In
          </Link>
        )}
      </nav>
    </header>
  );
}

export default Navbar;