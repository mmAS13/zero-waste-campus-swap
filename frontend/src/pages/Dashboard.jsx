import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { errMsg, imageUrl } from '../api/client';
import CategoryChart from '../components/CategoryChart';
import EmptyState from '../components/EmptyState';
import ImpactMeter from '../components/ImpactMeter';
import Modal from '../components/Modal';
import Spinner from '../components/Spinner';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import useImpactStats from '../hooks/useImpactStats';
import { CATEGORY_ICONS, formatPKR } from '../utils/helpers';

function MiniStat({ icon, label, value, tone }) {
  return (
    <div className={`mini-stat tone-${tone}`}>
      <i className={`bi ${icon}`} />
      <div>
        <div className="mini-value">{value}</div>
        <div className="mini-label">{label}</div>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const toast = useToast();
  const { stats: impact, error: impactError } = useImpactStats();

  const [me, setMe] = useState(null);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    try {
      const [statsRes, itemsRes] = await Promise.all([api.get('/stats/me'), api.get('/items/mine')]);
      setMe(statsRes.data);
      setItems(itemsRes.data.items);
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

  const confirmDelete = async () => {
    setDeleting(true);
    try {
      await api.delete(`/items/${toDelete._id}`);
      toast.success('Listing deleted');
      setToDelete(null);
      load();
    } catch (err) {
      toast.error(errMsg(err));
    } finally {
      setDeleting(false);
    }
  };

  if (loading) return <Spinner label="Loading your dashboard..." className="py-6" />;

  const hasMyChart = me?.categoryBreakdown.some((c) => c.count > 0);
  const sentTotal = me ? Object.values(me.sentRequests).reduce((a, b) => a + b, 0) : 0;

  return (
    <div className="container page-pad">
      <div className="d-flex flex-wrap justify-content-between align-items-end gap-2 mb-4">
        <div>
          <h1 className="page-title mb-1">Hi, {user.name.split(' ')[0]}</h1>
          <p className="text-muted mb-0">
            {user.department} · Semester {user.semester}. Here is your activity on the network.
          </p>
        </div>
        <Link to="/items/new" className="btn btn-primary">
          <i className="bi bi-plus-circle me-2" />
          Post an item
        </Link>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      {me && (
        <>
          <div className="row g-3 mb-4">
            <div className="col-6 col-md-4 col-xl-2">
              <MiniStat icon="bi-gift" label="Items donated" value={me.itemsDonated} tone="emerald" />
            </div>
            <div className="col-6 col-md-4 col-xl-2">
              <MiniStat icon="bi-bag-check" label="Items received" value={me.itemsReceived} tone="teal" />
            </div>
            <div className="col-6 col-md-4 col-xl-2">
              <MiniStat icon="bi-cash-coin" label="Money saved" value={formatPKR(me.moneySaved)} tone="gold" />
            </div>
            <div className="col-6 col-md-4 col-xl-2">
              <MiniStat icon="bi-box-seam" label="Active listings" value={me.activeListings} tone="lime" />
            </div>
            <div className="col-6 col-md-4 col-xl-2">
              <Link to="/requests" className="text-decoration-none">
                <MiniStat icon="bi-inbox" label="Pending requests" value={me.pendingIncomingRequests} tone="orange" />
              </Link>
            </div>
            <div className="col-6 col-md-4 col-xl-2">
              <MiniStat icon="bi-send" label="Requests sent" value={sentTotal} tone="teal" />
            </div>
          </div>

          <div className="panel mb-4">
            <h5 className="fw-bold mb-0">Your impact by category</h5>
            <div className="small text-muted mb-2">Items you have donated or received</div>
            {hasMyChart ? (
              <CategoryChart data={me.categoryBreakdown} height={220} />
            ) : (
              <div className="text-center text-muted py-4">
                Your chart appears after your first completed handover.
              </div>
            )}
          </div>
        </>
      )}

      {/* My listings */}
      <div className="panel mb-5">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h5 className="fw-bold mb-0">My listings</h5>
          <span className="small text-muted">{items.length} total</span>
        </div>

        {items.length === 0 ? (
          <EmptyState icon="bi-box2-heart" title="You have not posted anything yet" text="That spare textbook could help someone this semester.">
            <Link to="/items/new" className="btn btn-primary">
              Post your first item
            </Link>
          </EmptyState>
        ) : (
          <div className="table-responsive">
            <table className="table align-middle zw-table mb-0">
              <thead>
                <tr>
                  <th>Item</th>
                  <th>Type</th>
                  <th>Value</th>
                  <th>Status</th>
                  <th>Requests</th>
                  <th className="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => {
                  const img = imageUrl(item.image);
                  return (
                    <tr key={item._id}>
                      <td>
                        <Link to={`/items/${item._id}`} className="d-flex align-items-center text-decoration-none text-body">
                          <span className="thumb me-2">
                            {img ? <img src={img} alt="" /> : <i className={`bi ${CATEGORY_ICONS[item.category]}`} />}
                          </span>
                          <span className="fw-semibold">{item.title}</span>
                        </Link>
                      </td>
                      <td className="small">{item.type}</td>
                      <td className="small text-nowrap">{formatPKR(item.estimatedValue)}</td>
                      <td>
                        <span className={`status-pill ${item.status === 'Available' ? 'status-available' : 'status-claimed'}`}>
                          {item.status}
                        </span>
                        {item.claimedBy && <div className="small text-muted">to {item.claimedBy.name}</div>}
                      </td>
                      <td>
                        {item.pendingRequests > 0 ? (
                          <Link to="/requests" className="badge rounded-pill text-bg-warning text-decoration-none">
                            {item.pendingRequests} pending
                          </Link>
                        ) : (
                          <span className="text-muted small">-</span>
                        )}
                      </td>
                      <td className="text-end text-nowrap">
                        {item.status === 'Available' ? (
                          <>
                            <Link to={`/items/${item._id}/edit`} className="btn btn-sm btn-outline-primary me-1" title="Edit">
                              <i className="bi bi-pencil" />
                            </Link>
                            <button type="button" className="btn btn-sm btn-outline-danger" title="Delete" onClick={() => setToDelete(item)}>
                              <i className="bi bi-trash" />
                            </button>
                          </>
                        ) : (
                          <span className="small text-muted">Handed over</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Campus-wide impact */}
      <div className="section-head">
        <span className="section-kicker">Impact meter</span>
        <h2>Campus-wide impact</h2>
      </div>
      <ImpactMeter stats={impact} error={impactError} />

      <Modal
        show={Boolean(toDelete)}
        onClose={() => setToDelete(null)}
        title="Delete this listing?"
        footer={
          <>
            <button type="button" className="btn btn-light" onClick={() => setToDelete(null)} disabled={deleting}>
              Keep it
            </button>
            <button type="button" className="btn btn-danger" onClick={confirmDelete} disabled={deleting}>
              {deleting ? 'Deleting...' : 'Yes, delete'}
            </button>
          </>
        }
      >
        <p className="mb-0">
          <strong>{toDelete?.title}</strong> and its pending requests will be permanently removed.
        </p>
      </Modal>
    </div>
  );
}
