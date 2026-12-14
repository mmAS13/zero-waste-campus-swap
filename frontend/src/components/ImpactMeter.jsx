import useCountUp from '../hooks/useCountUp';
import { formatPKR } from '../utils/helpers';
import CategoryChart from './CategoryChart';
import Leaderboard from './Leaderboard';
import Spinner from './Spinner';

function StatTile({ icon, label, value, prefix = '', tone = 'emerald' }) {
  const animated = useCountUp(value);
  return (
    <div className={`stat-tile tone-${tone}`}>
      <div className="stat-icon">
        <i className={`bi ${icon}`} />
      </div>
      <div>
        <div className="stat-value">
          {prefix}
          {animated.toLocaleString('en-PK')}
        </div>
        <div className="stat-label">{label}</div>
      </div>
    </div>
  );
}

export default function ImpactMeter({ stats, error }) {
  if (error && !stats) {
    return <div className="alert alert-warning">Could not load impact numbers: {error}</div>;
  }
  if (!stats) return <Spinner label="Loading impact meter..." />;

  const hasData = stats.categoryBreakdown.some((c) => c.count > 0);

  return (
    <div className="impact-meter">
      <div className="d-flex align-items-center mb-3">
        <span className="live-dot" />
        <span className="small text-muted ms-2">Live campus numbers, refreshed automatically</span>
      </div>

      <div className="row g-3 mb-4">
        <div className="col-6 col-lg-3">
          <StatTile icon="bi-recycle" label="Items saved from waste" value={stats.itemsSaved} />
        </div>
        <div className="col-6 col-lg-3">
          <StatTile icon="bi-cash-coin" label="Saved by students (PKR)" value={stats.moneySaved} prefix="PKR " tone="gold" />
        </div>
        <div className="col-6 col-lg-3">
          <StatTile icon="bi-box-seam" label="Items available now" value={stats.availableItems} tone="teal" />
        </div>
        <div className="col-6 col-lg-3">
          <StatTile icon="bi-people" label="Students in the network" value={stats.totalUsers} tone="lime" />
        </div>
      </div>

      <div className="row g-3">
        <div className="col-lg-7">
          <div className="panel h-100">
            <div className="d-flex justify-content-between align-items-start mb-2">
              <div>
                <h5 className="fw-bold mb-0">Category breakdown</h5>
                <div className="small text-muted">Items rescued per category</div>
              </div>
              <span className="small text-muted">{formatPKR(stats.moneySaved)} total</span>
            </div>
            {hasData ? (
              <CategoryChart data={stats.categoryBreakdown} />
            ) : (
              <div className="text-center text-muted py-5">
                <i className="bi bi-bar-chart fs-1 d-block mb-2 opacity-50" />
                The chart fills up as soon as the first item is handed over.
              </div>
            )}
          </div>
        </div>
        <div className="col-lg-5">
          <div className="panel h-100">
            <h5 className="fw-bold mb-0">Top campus contributors</h5>
            <div className="small text-muted mb-3">Ranked by items donated and handed over</div>
            <Leaderboard leaders={stats.leaderboard} />
          </div>
        </div>
      </div>
    </div>
  );
}
