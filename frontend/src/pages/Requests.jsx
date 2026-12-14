import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { errMsg, imageUrl } from '../api/client';
import ContactCard from '../components/ContactCard';
import EmptyState from '../components/EmptyState';
import Spinner from '../components/Spinner';
import { useToast } from '../context/ToastContext';
import { CATEGORY_ICONS, formatPKR, timeAgo } from '../utils/helpers';

const STATUS_CLASS = {
  Pending: 'req-pending',
  Approved: 'req-approved',
  Rejected: 'req-rejected',
};

function ClaimCard({ claim, mode, busy, onApprove, onReject, onCancel }) {
  const item = claim.item;
  const other = mode === 'received' ? claim.requester : claim.owner;
  const img = item ? imageUrl(item.image) : null;
  const approved = claim.status === 'Approved';

  return (
    <div className="claim-card">
      <div className="d-flex gap-3">
        <Link to={item ? `/items/${item._id}` : '#'} className="claim-thumb">
          {img ? <img src={img} alt="" /> : <i className={`bi ${CATEGORY_ICONS[item?.category] || 'bi-box-seam'}`} />}
        </Link>

        <div className="flex-grow-1 min-w-0">
          <div className="d-flex flex-wrap justify-content-between gap-2">
            <div className="min-w-0">
              <Link to={item ? `/items/${item._id}` : '#'} className="fw-bold text-decoration-none text-body">
                {item ? item.title : 'Removed item'}
              </Link>
              {item && (
                <div className="small text-muted">
                  {item.type} · {formatPKR(item.estimatedValue)}
                </div>
              )}
            </div>
            <div className="text-end">
              <span className={`req-pill ${STATUS_CLASS[claim.status]}`}>{claim.status}</span>
              <div className="small text-muted mt-1">{timeAgo(claim.createdAt)}</div>
            </div>
          </div>

          <div className="d-flex align-items-center flex-wrap gap-2 mt-2">
            <span className="small text-muted">{mode === 'received' ? 'From' : 'Owner'}:</span>
            <strong>{other?.name}</strong>
            <span className="small text-muted">
              {other?.department} · Sem {other?.semester}
            </span>
          </div>

          <div className="claim-message mt-2">
            <i className="bi bi-chat-quote me-2" />
            {claim.message}
          </div>
          {claim.swapOffer && (
            <div className="small mt-2">
              <i className="bi bi-arrow-left-right me-2 text-success" />
              <strong>Swap offer:</strong> {claim.swapOffer}
            </div>
          )}

          {mode === 'received' && claim.status === 'Pending' && (
            <div className="d-flex gap-2 mt-3">
              <button type="button" className="btn btn-primary btn-sm" disabled={busy} onClick={() => onApprove(claim._id)}>
                <i className="bi bi-check-lg me-1" />
                Approve
              </button>
              <button type="button" className="btn btn-outline-danger btn-sm" disabled={busy} onClick={() => onReject(claim._id)}>
                <i className="bi bi-x-lg me-1" />
                Reject
              </button>
            </div>
          )}

          {mode === 'sent' && claim.status === 'Pending' && (
            <button type="button" className="btn btn-outline-secondary btn-sm mt-3" disabled={busy} onClick={() => onCancel(claim._id)}>
              Cancel request
            </button>
          )}
        </div>
      </div>

      {approved && other && (
        <div className="mt-3">
          <ContactCard
            title={mode === 'received' ? 'Receiver contact details' : 'Donor contact details'}
            person={other}
            pickupLocation={item?.pickupLocation}
            itemTitle={item?.title}
          />
        </div>
      )}
    </div>
  );
}

export default function Requests() {
  const toast = useToast();
  const [tab, setTab] = useState('received');
  const [status, setStatus] = useState('');
  const [received, setReceived] = useState([]);
  const [sent, setSent] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState('');

  const load = useCallback(async () => {
    try {
      const [r, s] = await Promise.all([api.get('/claims/received'), api.get('/claims/sent')]);
      setReceived(r.data.claims);
      setSent(s.data.claims);
      setError('');
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const act = async (id, fn, successMsg) => {
    setBusyId(id);
    try {
      await fn();
      toast.success(successMsg);
      await load();
    } catch (err) {
      toast.error(errMsg(err));
      await load();
    } finally {
      setBusyId('');
    }
  };

  const approve = (id) =>
    act(id, () => api.patch(`/claims/${id}/approve`), 'Approved! Contact details are now shared.');
  const reject = (id) => act(id, () => api.patch(`/claims/${id}/reject`), 'Request rejected');
  const cancel = (id) => act(id, () => api.delete(`/claims/${id}`), 'Request cancelled');

  const list = (tab === 'received' ? received : sent).filter((c) => !status || c.status === status);
  const pendingReceived = received.filter((c) => c.status === 'Pending').length;

  return (
    <div className="container page-pad">
      <h1 className="page-title">My Requests</h1>
      <p className="text-muted">
        Approve or reject requests for your items, and track the requests you have sent.
      </p>

      <ul className="nav zw-tabs mb-3">
        <li className="nav-item">
          <button type="button" className={`nav-link ${tab === 'received' ? 'active' : ''}`} onClick={() => setTab('received')}>
            <i className="bi bi-inbox me-2" />
            Received
            {pendingReceived > 0 && <span className="nav-pill">{pendingReceived}</span>}
          </button>
        </li>
        <li className="nav-item">
          <button type="button" className={`nav-link ${tab === 'sent' ? 'active' : ''}`} onClick={() => setTab('sent')}>
            <i className="bi bi-send me-2" />
            Sent
          </button>
        </li>
      </ul>

      <div className="d-flex flex-wrap gap-2 mb-3">
        {['', 'Pending', 'Approved', 'Rejected'].map((s) => (
          <button
            key={s || 'all'}
            type="button"
            className={`btn btn-sm ${status === s ? 'btn-primary' : 'btn-outline-secondary'}`}
            onClick={() => setStatus(s)}
          >
            {s || 'All'}
          </button>
        ))}
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      {loading ? (
        <Spinner label="Loading requests..." />
      ) : list.length === 0 ? (
        <EmptyState
          icon={tab === 'received' ? 'bi-inbox' : 'bi-send'}
          title={tab === 'received' ? 'No requests here' : 'You have not sent any requests'}
          text={
            tab === 'received'
              ? 'When someone requests one of your items, it will show up here.'
              : 'Find something useful and send a request to its owner.'
          }
        >
          {tab === 'sent' && (
            <Link to="/browse" className="btn btn-primary">
              Browse items
            </Link>
          )}
        </EmptyState>
      ) : (
        <div className="d-flex flex-column gap-3">
          {list.map((claim) => (
            <ClaimCard
              key={claim._id}
              claim={claim}
              mode={tab}
              busy={busyId === claim._id}
              onApprove={approve}
              onReject={reject}
              onCancel={cancel}
            />
          ))}
        </div>
      )}
    </div>
  );
}
