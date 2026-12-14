import { Link } from 'react-router-dom';
import { imageUrl } from '../api/client';
import { CATEGORY_ICONS, CONDITION_CLASS, formatPKR, timeAgo } from '../utils/helpers';

export default function ItemCard({ item }) {
  const img = imageUrl(item.image);
  const claimed = item.status === 'Claimed';
  const isFree = item.type === 'Free Donation';

  return (
    <Link to={`/items/${item._id}`} className="text-decoration-none">
      <div className={`item-card h-100 ${claimed ? 'is-claimed' : ''}`}>
        <div className="item-media">
          {img ? (
            <img src={img} alt={item.title} loading="lazy" />
          ) : (
            <div className="item-placeholder">
              <i className={`bi ${CATEGORY_ICONS[item.category] || 'bi-box-seam'}`} />
            </div>
          )}
          <span className={`type-tag ${isFree ? 'type-free' : 'type-swap'}`}>
            <i className={`bi ${isFree ? 'bi-gift' : 'bi-arrow-left-right'} me-1`} />
            {isFree ? 'Free' : 'Swap'}
          </span>
          {claimed && <span className="claimed-ribbon">Claimed</span>}
        </div>

        <div className="p-3">
          <div className="d-flex justify-content-between align-items-start gap-2 mb-1">
            <span className="cat-label">
              <i className={`bi ${CATEGORY_ICONS[item.category]} me-1`} />
              {item.category}
            </span>
            <span className={`cond-pill ${CONDITION_CLASS[item.condition]}`}>{item.condition}</span>
          </div>
          <h6 className="item-title mb-2">{item.title}</h6>
          <div className="item-value mb-2">{formatPKR(item.estimatedValue)}</div>
          <div className="small text-muted d-flex align-items-center mb-1">
            <i className="bi bi-geo-alt me-1" />
            <span className="text-truncate">{item.pickupLocation}</span>
          </div>
          <div className="small text-muted d-flex justify-content-between">
            <span className="text-truncate me-2">
              <i className="bi bi-person me-1" />
              {item.owner?.name}
            </span>
            <span className="text-nowrap">{timeAgo(item.createdAt)}</span>
          </div>
        </div>
      </div>
    </Link>
  );
}
