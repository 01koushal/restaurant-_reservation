import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <Link to="/" className="navbar-brand">
        The Reservation Book
      </Link>

      <div className="navbar-links">
        {!isAuthenticated && (
          <>
            <Link to="/login">Login</Link>
            <Link to="/register">Register</Link>
          </>
        )}

        {isAuthenticated && !isAdmin && (
          <>
            <Link to="/dashboard">Dashboard</Link>
            <Link to="/reservations/new">New Reservation</Link>
            <Link to="/reservations">My Reservations</Link>
          </>
        )}

        {isAuthenticated && isAdmin && (
          <>
            <Link to="/admin">Admin Dashboard</Link>
            <Link to="/admin/tables">Manage Tables</Link>
          </>
        )}

        {isAuthenticated && (
          <>
            <span className="navbar-badge">{user.role}</span>
            <button className="btn btn-outline btn-sm" onClick={handleLogout} type="button">
              Logout
            </button>
          </>
        )}
      </div>
    </nav>
  );
}
