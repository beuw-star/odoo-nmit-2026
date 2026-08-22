import { useEffect, useMemo, useState } from 'react'
import { EditProfileModal } from '../profile/EditProfileModal'
import { fetchMyProfile } from '../profile/employeeApi'
import { ProfileView } from '../profile/ProfileView'
import {
  getFullName,
  getUserId,
  type AuthUser,
  type EmployeeProfile,
} from '../profile/profile.types'
import './dashboard.css'

type NavTarget = 'profile' | 'attendance' | 'leave'

type EmployeeDashboardProps = {
  user?: AuthUser
  onNavigate?: (target: NavTarget) => void
}

const QUICK_LINKS: { key: NavTarget; title: string; copy: string }[] = [
  { key: 'profile', title: 'Profile', copy: 'View and update your employee record.' },
  { key: 'attendance', title: 'Attendance', copy: 'Check in, check out, and review hours.' },
  { key: 'leave', title: 'Leave Requests', copy: 'Apply for leave and track approvals.' },
]

export function EmployeeDashboard({ user, onNavigate }: EmployeeDashboardProps) {
  const [profile, setProfile] = useState<EmployeeProfile | null>(null)
  const [error, setError] = useState('')
  const [editing, setEditing] = useState(false)
  const [showProfile, setShowProfile] = useState(false)

  useEffect(() => {
    let cancelled = false
    fetchMyProfile()
      .then((result) => {
        if (!cancelled) setProfile(result.data)
      })
      .catch((err) => {
        if (!cancelled) setError((err as Error).message)
      })
    return () => {
      cancelled = true
    }
  }, [])

  const name = getFullName(profile)
  const initials = name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  const activity = useMemo(() => {
    const items = [
      {
        title: 'Welcome to Dayflow HRMS',
        detail: 'Use the cards below to open Profile, Attendance, or Leave Requests.',
      },
    ]
    if (profile?.updatedAt) {
      items.unshift({
        title: 'Profile last updated',
        detail: new Date(profile.updatedAt).toLocaleString(),
      })
    }
    if (profile?.jobDetails?.employmentStatus === 'On Leave') {
      items.unshift({
        title: 'Leave alert',
        detail: 'Your employment status is currently On Leave.',
      })
    }
    return items
  }, [profile])

  function handleNavigate(target: NavTarget) {
    if (target === 'profile') {
      setShowProfile(true)
    }
    onNavigate?.(target)
  }

  return (
    <section className="dash">
      <p className="dash-kicker">Employee workspace</p>
      <h1>Dashboard</h1>
      <p>Quick access to the records you use every day.</p>
      {error ? <p className="dash-error">{error}</p> : null}

      <div className="card profile-card">
        <div className="dash-avatar">
          {profile?.profilePicture ? (
            <img src={profile.profilePicture} alt={name} />
          ) : (
            initials || 'ME'
          )}
        </div>
        <div>
          <h2>{name}</h2>
          <p>
            {profile?.jobDetails?.designation || 'Designation pending'}
            {profile?.jobDetails?.department ? ` · ${profile.jobDetails.department}` : ''}
          </p>
          <p>Employee ID: {profile ? getUserId(profile) : user?.id || '—'}</p>
        </div>
      </div>

      <div className="dash-grid">
        {QUICK_LINKS.map((link) => (
          <button
            key={link.key}
            type="button"
            className="card clickable"
            onClick={() => handleNavigate(link.key)}
          >
            <p className="label">{link.title}</p>
            <h3>{link.title}</h3>
            <p>{link.copy}</p>
          </button>
        ))}
      </div>

      <article className="card">
        <p className="label">Recent activity / alerts</p>
        <ul className="feed">
          {activity.map((item) => (
            <li key={item.title}>
              <strong>{item.title}</strong>
              <p>{item.detail}</p>
            </li>
          ))}
        </ul>
      </article>

      {showProfile && profile ? (
        <div className="card" style={{ marginTop: 16 }}>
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
