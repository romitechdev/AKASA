const statusConfig = {
  PENDING: { label: 'Pending', modifier: 'pending' },
  APPROVED: { label: 'Approved', modifier: 'approved' },
  DENIED: { label: 'Denied', modifier: 'denied' },
};

function StatusBadge({ status, size }) {
  const config = statusConfig[status] || statusConfig.PENDING;
  const sizeClass = size ? `badge--${size}` : '';

  return (
    <span className={`badge badge--${config.modifier} ${sizeClass}`.trim()}>
      <span className={`badge__dot badge__dot--${config.modifier}`} />
      {config.label}
    </span>
  );
}

export default StatusBadge;
