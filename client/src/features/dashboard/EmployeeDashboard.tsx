import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { EditProfileModal } from '../profile/EditProfileModal'
import { fetchMyProfile } from '../profile/employeeApi'
import { ProfileView } from '../profile/ProfileView'
<<<<<<< HEAD
=======
import CheckInOutButton from '../attendance/CheckInOutButton.jsx'
>>>>>>> 818e98c02ca593c1b60a182737003a6a0150f812
import {
  getFullName,
  getUserId,
  type AuthUser,
  type EmployeeProfile,
} from '../profile/profile.types'
import './dashboard.css'

type NavTarget = 'profile' | 'attendance' | 'leave' | 'payroll'

type EmployeeDashboardProps = {
  user?: AuthUser
  onNavigate?: (target: NavTarget) => void
}

const QUICK_LINKS: { key: NavTarget; path: string; icon: string; title: string; copy: string }[] = [
  { key: 'profile',    path: '/profile',    icon: '👤', title: 'My Profile',      copy: 'View and update your personal & job record.' },
  { key: 'attendance', path: '/attendance', icon: '🕐', title: 'Attendance',      copy: 'Check in, check out, and review logged hours.' },
  { key: 'leave',      path: '/timeoff',    icon: '🗓', title: 'Leave Requests',  copy: 'Apply for time off and track approval status.' },
  { key: 'payroll',    path: '/payroll',    icon: '💵', title: 'Salary & Payslip', copy: 'View your salary structure and monthly payslips.' },
]

function statusClass(s?: string) {
  if (!s) return 'status status-inactive'
  const map: Record<string, string> = {
    Active:     'status status-active',
    Probation:  'status status-probation',
    'On Leave': 'status status-on-leave',
    Inactive:   'status status-inactive',
    Terminated: 'status status-terminated',
  }
  return map[s] ?? 'status status-inactive'
}

export function EmployeeDashboard({ user, onNavigate }: EmployeeDashboardProps) {
  const navigate = useNavigate()
  const { logout } = useAuth()
  const [profile, setProfile] = useState<EmployeeProfile | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [editing, setEditing] = useState(false)
  const [showProfile, setShowProfile] = useState(false)

  useEffect(() => {
    let cancelled = false
    fetchMyProfile()
      .then((result) => {
        if (!cancelled) {
          setProfile(result.data)
          setLoading(false)
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError((err as Error).message)
          setLoading(false)
        }
      })
    return () => {
      cancelled = true
    }
  }, [])

  const name = getFullName(profile)
  const initials = name
    ? name
        .split(' ')
<<<<<<< HEAD
        .map((part) => part[0])
=======
        .filter(Boolean)
        .map((p) => p[0])
>>>>>>> 818e98c02ca593c1b60a182737003a6a0150f812
        .join('')
        .slice(0, 2)
        .toUpperCase()
    : 'ME'

<<<<<<< HEAD
  const activity = useMemo(() => {
    const items = [
      {
        title: 'Welcome to Dayflow HRMS',
        detail: 'Use the quick-access cards below to navigate to Profile, Attendance, Time Off, or Payroll.',
      },
    ]
    if (profile?.updatedAt) {
      items.unshift({
        title: 'Profile record active',
        detail: `Last updated: ${new Date(profile.updatedAt).toLocaleString()}`,
      })
    }
    if (profile?.jobDetails?.employmentStatus === 'On Leave') {
      items.unshift({
        title: '⚠️ Leave alert',
        detail: 'Your employment status is currently set to On Leave.',
      })
    }
    return items
  }, [profile])
=======
  const activity = useMemo(
    () => [
      {
        title: 'Profile Updated',
        detail: profile?.updatedAt
          ? `Last synced ${new Date(profile.updatedAt).toLocaleDateString()}`
          : 'Your employee record is active and verified.',
      },
      {
        title: 'Attendance Shift',
        detail: 'Standard working shift is active. Remember to check in daily.',
      },
      {
        title: 'Leave Balance',
        detail: 'Paid time-off and sick quota available for application.',
      },
    ],
    [profile],
  )
>>>>>>> 818e98c02ca593c1b60a182737003a6a0150f812

  function handleNavigate(target: NavTarget, path: string) {
    if (onNavigate) {
      onNavigate(target)
    } else {
      navigate(path)
    }
  }

  return (
<<<<<<< HEAD
    <section className="dash">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <p className="dash-kicker">Employee workspace</p>
          <h1>Dashboard</h1>
          <p>Quick access to your HR tools, records, and requests.</p>
=======
    <section className="dash" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <span className="page-pill">Employee workspace</span>
          <h1>Welcome, {profile?.personalDetails?.firstName || name || 'Employee'}</h1>
          <p>Quick access to your HR tools, punch clock, records, and requests.</p>
>>>>>>> 818e98c02ca593c1b60a182737003a6a0150f812
        </div>
        <button
          type="button"
          className="btn btn--secondary"
          onClick={logout}
          style={{ alignSelf: 'center' }}
        >
          Sign Out
        </button>
      </div>

      {error ? <p className="dash-error">{error}</p> : null}

<<<<<<< HEAD
      {/* ── Profile summary card ─────────────────────────────────────── */}
      <div className="card profile-card" style={{ marginTop: '1rem' }}>
=======
      {/* ── 1-Click Check In / Check Out Attendance Widget ─────────── */}
      <CheckInOutButton user={user} variant="compact" />

      {/* ── Profile summary card ─────────────────────────────────────── */}
      <div className="card profile-card">
>>>>>>> 818e98c02ca593c1b60a182737003a6a0150f812
        <div className="dash-avatar">
          {loading ? (
            <span className="skeleton skeleton-avatar" style={{ width: 80, height: 80 }} />
          ) : profile?.profilePicture ? (
            <img src={profile.profilePicture} alt={name} />
          ) : (
            initials || 'ME'
          )}
        </div>
        <div style={{ flex: 1 }}>
          {loading ? (
            <>
              <span className="skeleton skeleton-text wide" style={{ display: 'block', marginBottom: 8 }} />
              <span className="skeleton skeleton-text short" style={{ display: 'block', marginBottom: 6 }} />
              <span className="skeleton skeleton-text short" style={{ display: 'block' }} />
            </>
          ) : (
            <>
              <h2>{name || 'Employee'}</h2>
              <p>
                {profile?.jobDetails?.designation || 'Designation pending'}
                {profile?.jobDetails?.department ? ` · ${profile.jobDetails.department}` : ''}
              </p>
              <p style={{ marginTop: 4 }}>
                ID: {profile ? getUserId(profile) : user?.id || '—'}
                {profile?.jobDetails?.employmentStatus ? (
                  <>
                    {' '}&nbsp;
                    <span className={statusClass(profile.jobDetails.employmentStatus)}>
                      {profile.jobDetails.employmentStatus}
                    </span>
                  </>
                ) : null}
              </p>
              <div className="profile-card-actions">
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  style={{ background: 'rgba(255,255,255,0.15)', border: '1px solid rgba(255,255,255,0.35)', color: '#fff' }}
                  onClick={() => { setShowProfile(true); setEditing(true) }}
                >
                  ✏️ Edit Profile
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {/* ── Quick-access cards ───────────────────────────────────────── */}
      <div className="dash-grid">
        {QUICK_LINKS.map((link) => (
          <button
            key={link.key}
            type="button"
            id={`quick-link-${link.key}`}
            className="card clickable quick-card"
            onClick={() => handleNavigate(link.key, link.path)}
          >
            <span className="quick-card-icon">{link.icon}</span>
            <h3>{link.title}</h3>
            <p>{link.copy}</p>
          </button>
        ))}
      </div>

      {/* ── Recent activity feed ─────────────────────────────────────── */}
      <article className="card">
        <p className="label">Recent activity / alerts</p>
        <ul className="feed">
          {activity.map((item, idx) => (
            <li key={idx}>
              <strong>{item.title}</strong>
              <p>{item.detail}</p>
            </li>
          ))}
        </ul>
      </article>

      {/* ── Inline profile view ──────────────────────────────────────── */}
      {showProfile && profile ? (
        <div className="card" style={{ marginTop: 20 }}>
          <ProfileView
            profile={profile}
            role={user?.role || 'Employee'}
            onEdit={() => setEditing(true)}
          />
        </div>
      ) : null}

      <EditProfileModal
        open={editing}
        profile={profile}
        role={user?.role || 'Employee'}
        onClose={() => setEditing(false)}
        onSaved={(next) => {
          setProfile(next)
          setEditing(false)
        }}
      />
    </section>
  )
}

export default EmployeeDashboard
