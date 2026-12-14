import { formatPKR } from '../utils/helpers';

const MEDAL = ['text-gold', 'text-silver', 'text-bronze'];

// Shows real contributors only. It stays empty until the first handover is completed.
export default function Leaderboard({ leaders }) {
  if (!leaders.length) {
    return (
      <div className="text-center text-muted py-4">
        <i className="bi bi-trophy fs-1 d-block mb-2 opacity-50" />
        No contributors yet. Names appear here once students start handing over items.
      </div>
    );
  }

  return (
    <ol className="leaderboard list-unstyled mb-0">
      {leaders.slice(0, 5).map((l) => (
        <li key={l.userId} className="leader-row">
          <span className={`leader-rank ${MEDAL[l.rank - 1] || ''}`}>
            {l.rank <= 3 ? <i className="bi bi-trophy-fill" /> : l.rank}
          </span>
          <div className="flex-grow-1 min-w-0">
            <div className="fw-semibold text-truncate">{l.name}</div>
            <div className="small text-muted text-truncate">{l.department}</div>
          </div>
          <div className="text-end">
            <div className="fw-bold">
              {l.itemsDonated}{' '}
              <span className="small fw-normal text-muted">item{l.itemsDonated === 1 ? '' : 's'}</span>
            </div>
            <div className="small text-muted">{formatPKR(l.valueShared)}</div>
          </div>
        </li>
      ))}
    </ol>
  );
}
