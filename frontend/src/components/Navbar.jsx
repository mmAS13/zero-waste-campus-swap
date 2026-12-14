import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [pending, setPending] = useState(0);
  const menuRef = useRef(null);

  // Close menus on navigation
  useEffect(() => {
    setOpen(false);
    setMenuOpen(false);
  }, [location.pathname]);

  // Close the user menu when clicking elsewhere
  useEffect(() => {
    const onClick = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false);
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  // Pending incoming requests badge
  useEffect(() => {
    if (!user) {
      setPending(0);
      return;
    }
    api
      .get('/claims/received', { params: { status: 'Pending' } })
      .then(({ data }) => setPending(data.claims.length))
      .catch(() => {});
  }, [user, location.pathname]);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="navbar navbar-expand-lg zw-navbar sticky-top">
      <div className="container">
        <Link className="navbar-brand d-flex align-items-center" to="/">
          <span className="brand-mark">
            <i className="bi bi-recycle" />
          </span>
          <span className="brand-text">
            Zero-Waste <span>Campus Swap</span>
          </span>
        </Link>

        <button
          className="navbar-toggler border-0"
          type="button"
          aria-label="Toggle navigation"
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
        >
          <i className={`bi ${open ? 'bi-x-lg' : 'bi-list'} fs-3`} />
        </button>

        <div className={`collapse navbar-collapse ${open ? 'show' : ''}`}>
          <ul className="navbar-nav me-auto mb-2 mb-lg-0 ms-lg-3">
            <li className="nav-item">
              <NavLink className="nav-link" to="/" end>
                Home
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink className="nav-link" to="/browse">
                Browse Items
              </NavLink>
            </li>
            {user && (
              <>
                <li className="nav-item">
                  <NavLink className="nav-link" to="/dashboard">
                    Dashboard
                  </NavLink>
                </li>
                <li className="nav-item">
                  <NavLink className="nav-link" to="/requests">
                    My Requests
                    {pending > 0 && <span className="nav-pill">{pending}</span>}
                  </NavLink>
                </li>
              </>
            )}
          </ul>

          <div className="d-flex align-items-lg-center flex-column flex-lg-row gap-2">
            {user ? (
              <>
                <Link to="/items/new" className="btn btn-primary btn-sm px-3">
                  <i className="bi bi-plus-circle me-1" /> Post Item
                </Link>
                <div className="position-relative" ref={menuRef}>
                  <button
                    type="button"
                    className="user-btn"
                    onClick={() => setMenuOpen((m) => !m)}
                    aria-expanded={menuOpen}
                  >
                    <span className="avatar">{user.name.charAt(0).toUpperCase()}</span>
                    <span className="d-none d-xl-inline fw-semibold">{user.name.split(' ')[0]}</span>
                    <i className="bi bi-chevron-down small" />
                  </button>
                  {menuOpen && (
                    <div className="user-menu">
                      <div className="px-3 pt-2 pb-2 border-bottom">
                        <div className="fw-bold">{user.name}</div>
                        <div className="small text-muted">
                          {user.department} · Sem {user.semester}
                        </div>
                      </div>
                      <Link to="/dashboard" className="dropdown-item">
                        <i className="bi bi-speedometer2 me-2" />
                        Dashboard
                      </Link>
                      <Link to="/profile" className="dropdown-item">
                        <i className="bi bi-person-gear me-2" />
                        Profile
                      </Link>
                      <button type="button" className="dropdown-item text-danger" onClick={handleLogout}>
                        <i className="bi bi-box-arrow-right me-2" />
                        Log out
                      </button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <>
                <Link to="/login" className="btn btn-outline-primary btn-sm px-3">
                  Log in
                </Link>
                <Link to="/register" className="btn btn-primary btn-sm px-3">
                  Join the network
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
