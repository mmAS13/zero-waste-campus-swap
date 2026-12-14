import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="zw-footer mt-auto">
      <div className="container py-4">
        <div className="row gy-3 align-items-center">
          <div className="col-md-6">
            <div className="fw-bold fs-5">
              <i className="bi bi-recycle me-2" />
              Zero-Waste Campus Swap Network
            </div>
            <div className="small opacity-75">
              Give items a second life. Save money. Keep our campus green.
            </div>
          </div>
          <div className="col-md-6 text-md-end small">
            <Link to="/browse" className="me-3">
              Browse
            </Link>
            <Link to="/items/new" className="me-3">
              Post an item
            </Link>
            <Link to="/dashboard">Dashboard</Link>
            <div className="opacity-75 mt-2">© {new Date().getFullYear()} Zero-Waste Campus Swap</div>
          </div>
        </div>
      </div>
    </footer>
  );
}
