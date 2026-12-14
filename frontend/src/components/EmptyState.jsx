export default function EmptyState({ icon = 'bi-inbox', title, text, children }) {
  return (
    <div className="empty-state text-center">
      <div className="empty-icon">
        <i className={`bi ${icon}`} />
      </div>
      <h5 className="fw-bold mb-1">{title}</h5>
      {text && <p className="text-muted mb-3">{text}</p>}
      {children}
    </div>
  );
}
