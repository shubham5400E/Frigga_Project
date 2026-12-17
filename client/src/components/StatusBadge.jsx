export default function StatusBadge({ status }) {
  const isFixed = status === 'fixed';
  return (
    <span className={`status-badge ${isFixed ? 'status-badge-fixed' : 'status-badge-open'}`}>
      {isFixed ? 'Fixed' : 'Open'}
    </span>
  );
}
