export default function Spinner({ label = 'Loading...', className = 'py-5' }) {
  return (
    <div className={`text-center text-muted ${className}`}>
      <div className="spinner-border zw-spinner" role="status" aria-hidden="true" />
      <div className="small mt-2">{label}</div>
    </div>
  );
}
