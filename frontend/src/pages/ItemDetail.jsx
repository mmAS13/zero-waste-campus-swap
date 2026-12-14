import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import api, { errMsg, imageUrl } from '../api/client';
import ContactCard from '../components/ContactCard';
import EmptyState from '../components/EmptyState';
import Modal from '../components/Modal';
import RequestModal from '../components/RequestModal';
import Spinner from '../components/Spinner';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { CATEGORY_ICONS, CONDITION_CLASS, formatPKR, timeAgo } from '../utils/helpers';

const REQUEST_STATUS = {
  Pending: { cls: 'alert-warning', icon: 'bi-hourglass-split', text: 'Your request is pending. The owner has not responded yet.' },
  Rejected: { cls: 'alert-secondary', icon: 'bi-x-circle', text: 'Your request was not approved for this item.' },
  Approved: { cls: 'alert-success', icon: 'bi-check-circle', text: 'Your request was approved!' },
};

export default function ItemDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showRequest, setShowRequest] = useState(false);
  const [showDelete, setShowDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await api.get(`/items/${id}`);
      setData(res.data);
      setError('');
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    setLoading(true);
    load();
  }, [load, user?._id]);

  if (loading) return <Spinner label="Loading item..." className="py-6" />;
  if (error || !data) {
    return (
      <div className="container page-pad">
        <EmptyState icon="bi-emoji-frown" title="Item not found" text={error}>
          <Link to="/browse" className="btn btn-primary">
            Back to browse
          </Link>
        </EmptyState>
      </div>
    );
  }

  const { item, myRequest, handover, pendingRequests } = data;
  const img = imageUrl(item.image);
  const isOwner = user && item.owner._id === user._id;
  const available = item.status === 'Available';
  const isFree = item.type === 'Free Donation';

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await api.delete(`/items/${item._id}`);
      toast.success('Listing deleted');
      navigate('/dashboard');
    } catch (err) {
      toast.error(errMsg(err));
      setDeleting(false);
      setShowDelete(false);
    }
  };

  const renderAction = () => {
    if (isOwner) {
      return (
        <div className="d-flex flex-wrap gap-2">
          {available && (
            <>
              <Link to={`/items/${item._id}/edit`} className="btn btn-outline-primary">
                <i className="bi bi-pencil me-2" />
                Edit
              </Link>
              <button type="button" className="btn btn-outline-danger" onClick={() => setShowDelete(true)}>
                <i className="bi bi-trash me-2" />
                Delete
              </button>
            </>
          )}
          <Link to="/requests" className="btn btn-primary">
            <i className="bi bi-inbox me-2" />
            Requests {pendingRequests > 0 && <span className="badge bg-light text-success ms-1">{pendingRequests}</span>}
          </Link>
        </div>
      );
    }

    if (!available) {
      return (
        <div className="alert alert-secondary mb-0">
          <i className="bi bi-lock me-2" />
          This item has already been claimed.
        </div>
      );
    }

    if (!user) {
      return (
        <Link to="/login" state={{ from: location.pathname }} className="btn btn-primary btn-lg w-100">
          <i className="bi bi-box-arrow-in-right me-2" />
          Log in to request this item
        </Link>
      );
    }

    if (myRequest) {
      const s = REQUEST_STATUS[myRequest.status];
      return (
        <div className={`alert ${s.cls} mb-0`}>
          <i className={`bi ${s.icon} me-2`} />
          {s.text}
          {myRequest.message && <div className="small mt-2 fst-italic">&ldquo;{myRequest.message}&rdquo;</div>}
        </div>
      );
    }

    return (
      <button type="button" className="btn btn-primary btn-lg w-100" onClick={() => setShowRequest(true)}>
        <i className={`bi ${isFree ? 'bi-gift' : 'bi-arrow-left-right'} me-2`} />
        Request to {isFree ? 'claim' : 'swap'}
      </button>
    );
  };

  return (
    <div className="container page-pad">
      <nav aria-label="breadcrumb" className="mb-3">
        <ol className="breadcrumb mb-0">
          <li className="breadcrumb-item">
            <Link to="/browse">Browse</Link>
          </li>
          <li className="breadcrumb-item active">{item.category}</li>
        </ol>
      </nav>

      <div className="row g-4">
        <div className="col-lg-7">
          <div className="detail-media">
            {img ? (
              <img src={img} alt={item.title} />
            ) : (
              <div className="item-placeholder big">
                <i className={`bi ${CATEGORY_ICONS[item.category]}`} />
              </div>
            )}
            {!available && <span className="claimed-ribbon">Claimed</span>}
          </div>

          <div className="panel mt-3">
            <h5 className="fw-bold">Description</h5>
            <p className="mb-0 detail-desc">{item.description}</p>
          </div>
        </div>

        <div className="col-lg-5">
          <div className="panel">
            <div className="d-flex flex-wrap gap-2 mb-2">
              <span className={`type-tag static ${isFree ? 'type-free' : 'type-swap'}`}>
                <i className={`bi ${isFree ? 'bi-gift' : 'bi-arrow-left-right'} me-1`} />
                {item.type}
              </span>
              <span className={`cond-pill ${CONDITION_CLASS[item.condition]}`}>{item.condition}</span>
              <span className={`status-pill ${available ? 'status-available' : 'status-claimed'}`}>{item.status}</span>
            </div>

            <h1 className="detail-title">{item.title}</h1>
            <div className="item-value fs-3 mb-3">{formatPKR(item.estimatedValue)}</div>

            <ul className="list-unstyled detail-facts">
              <li>
                <i className={`bi ${CATEGORY_ICONS[item.category]}`} />
                <span>Category</span>
                <strong>{item.category}</strong>
              </li>
              <li>
                <i className="bi bi-geo-alt" />
                <span>Pickup</span>
                <strong>{item.pickupLocation}</strong>
              </li>
              <li>
                <i className="bi bi-clock" />
                <span>Posted</span>
                <strong>{timeAgo(item.createdAt)}</strong>
              </li>
            </ul>

            <div className="mt-3">{renderAction()}</div>
          </div>

          <div className="panel mt-3">
            <div className="small text-uppercase fw-bold text-muted mb-2">Shared by</div>
            <div className="d-flex align-items-center">
              <span className="avatar lg me-3">{item.owner.name.charAt(0).toUpperCase()}</span>
              <div>
                <div className="fw-bold">{item.owner.name}</div>
                <div className="small text-muted">
                  {item.owner.department} · Semester {item.owner.semester}
                </div>
              </div>
            </div>
          </div>

          {handover && (
            <div className="mt-3">
              <ContactCard
                title={handover.role === 'donor' ? 'Receiver details' : 'Donor details'}
                person={handover.counterpart}
                pickupLocation={item.pickupLocation}
                itemTitle={item.title}
              />
            </div>
          )}
        </div>
      </div>

      <RequestModal
        item={item}
        show={showRequest}
        onClose={() => setShowRequest(false)}
        onSent={() => {
          setShowRequest(false);
          load();
        }}
      />

      <Modal
        show={showDelete}
        onClose={() => setShowDelete(false)}
        title="Delete this listing?"
        footer={
          <>
            <button type="button" className="btn btn-light" onClick={() => setShowDelete(false)} disabled={deleting}>
              Keep it
            </button>
            <button type="button" className="btn btn-danger" onClick={handleDelete} disabled={deleting}>
              {deleting ? 'Deleting...' : 'Yes, delete'}
            </button>
          </>
        }
      >
        <p className="mb-0">
          <strong>{item.title}</strong> and all pending requests for it will be removed. This cannot be undone.
        </p>
      </Modal>
    </div>
  );
}
