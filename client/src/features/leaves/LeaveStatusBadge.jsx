import './leaves.css'

const STATUS_CONFIG = {
  Pending: { className: 'badge badge--pending', label: 'Pending' },
  Approved: { className: 'badge badge--approved', label: 'Approved' },
  Rejected: { className: 'badge badge--rejected', label: 'Rejected' },
}

export default function LeaveStatusBadge({ status }) {
  const config = STATUS_CONFIG[status] || STATUS_CONFIG.Pending
  return <span className={config.className}>{config.label}</span>
}
