import { useEffect, useMemo, useState } from 'react'
import { EditProfileModal } from './EditProfileModal'
import { fetchMyProfile } from './employeeApi'
import './profile.css'
import {
  formatAddress,
  formatMoney,
  getFullName,
  getUserId,
  type EmployeeProfile,
  type UserRole,
} from './profile.types'

type TabKey = 'personal' | 'job' | 'salary' | 'documents' | 'photo'

type ProfileViewProps = {
  profile?: EmployeeProfile | null
  role?: UserRole
  onEdit?: () => void
}

const TABS: { key: TabKey; label: string }[] = [
<<<<<<< HEAD
  ['personal', 'Personal Details'],
  ['job', 'Job Details'],
  ['salary', 'Salary Structure'],
  ['documents', 'Documents'],
  ['photo', 'Profile Picture'],
].map(([key, label]) => ({ key: key as TabKey, label }))
=======
  { key: 'personal', label: 'Personal Details' },
  { key: 'job', label: 'Job Details' },
  { key: 'salary', label: 'Salary Structure' },
  { key: 'documents', label: 'Documents' },
  { key: 'photo', label: 'Profile Picture' },
]
>>>>>>> 818e98c02ca593c1b60a182737003a6a0150f812

function Field({ label, value }: { label: string; value?: string }) {
  return (
    <div className="field">
      <label>{label}</label>
      <strong>{value || '—'}</strong>
    </div>
  )
}

export function ProfileView({
  profile: initialProfile,
  role = 'Employee',
  onEdit,
}: ProfileViewProps) {
  const [profile, setProfile] = useState<EmployeeProfile | null>(
    initialProfile ?? null,
  )
  const [loading, setLoading] = useState(!initialProfile)
  const [error, setError] = useState('')
  const [tab, setTab] = useState<TabKey>('personal')
  const [modalOpen, setModalOpen] = useState(false)

<<<<<<< HEAD
=======
  const loadProfile = () => {
    setLoading(true)
    setError('')
    fetchMyProfile()
      .then((res) => {
        if (res?.data) {
          setProfile(res.data)
        }
      })
      .catch((err) => {
        setError(err.message || 'Failed to load profile')
      })
      .finally(() => {
        setLoading(false)
      })
  }

>>>>>>> 818e98c02ca593c1b60a182737003a6a0150f812
  useEffect(() => {
    if (initialProfile) {
      setProfile(initialProfile)
      setLoading(false)
      return
    }

<<<<<<< HEAD
    let cancelled = false
    fetchMyProfile()
      .then((res) => {
        if (!cancelled && res.data) {
          setProfile(res.data)
        }
      })
      .catch((err) => {
        if (!cancelled) setError(err.message || 'Failed to load profile')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
=======
    loadProfile()
>>>>>>> 818e98c02ca593c1b60a182737003a6a0150f812
  }, [initialProfile])

  const name = getFullName(profile)
  const employeeId = getUserId(profile)
  const initials = name
    ? name
        .split(' ')
<<<<<<< HEAD
=======
        .filter(Boolean)
>>>>>>> 818e98c02ca593c1b60a182737003a6a0150f812
        .map((part) => part[0])
        .join('')
        .slice(0, 2)
        .toUpperCase()
    : 'ME'

  const salaryLocked = role === 'Employee'
  const photo = profile?.profilePicture
  const docCount = (profile?.documents || []).length

  const netPay = useMemo(() => {
    if (!profile) return 0
    const base = profile.salaryStructure?.baseSalary ?? 0
    const allowances = profile.salaryStructure?.allowances ?? 0
    const deductions = profile.salaryStructure?.deductions ?? 0
    return base + allowances - deductions
  }, [profile])

  const personal = useMemo(
    () => [
      ['First name', profile?.personalDetails?.firstName],
      ['Last name', profile?.personalDetails?.lastName],
      [
        'Date of birth',
        profile?.personalDetails?.dateOfBirth
          ? new Date(profile.personalDetails.dateOfBirth).toLocaleDateString()
          : '',
      ],
      ['Gender', profile?.personalDetails?.gender],
      ['Nationality', profile?.personalDetails?.nationality],
      ['Phone', profile?.contactInfo?.phone],
      ['Address', formatAddress(profile?.contactInfo?.address)],
    ],
    [profile],
  )

  const job = useMemo(
    () => [
      ['Department', profile?.jobDetails?.department],
      ['Designation', profile?.jobDetails?.designation],
      [
        'Date of joining',
        profile?.jobDetails?.dateOfJoining
          ? new Date(profile.jobDetails.dateOfJoining).toLocaleDateString()
          : '',
      ],
      ['Employment status', profile?.jobDetails?.employmentStatus],
    ],
    [profile],
  )

  const salary = useMemo(
    () => [
      ['Base salary', formatMoney(profile?.salaryStructure?.baseSalary)],
      ['Allowances', formatMoney(profile?.salaryStructure?.allowances)],
      ['Deductions', formatMoney(profile?.salaryStructure?.deductions)],
      ['Net estimated pay', formatMoney(netPay)],
    ],
    [profile, netPay],
  )

  function handleEditClick() {
    if (onEdit) {
      onEdit()
    } else {
      setModalOpen(true)
    }
  }

  if (loading) {
    return (
<<<<<<< HEAD
      <section className="profile-view" style={{ padding: '2rem' }}>
        <p style={{ color: 'var(--text-secondary)' }}>Loading employee profile...</p>
=======
      <section className="profile-shell" style={{ padding: '2rem' }}>
        <p style={{ color: 'var(--text-secondary, #94a3b8)' }}>⏳ Loading employee profile...</p>
>>>>>>> 818e98c02ca593c1b60a182737003a6a0150f812
      </section>
    )
  }

  if (error && !profile) {
    return (
<<<<<<< HEAD
      <section className="profile-view" style={{ padding: '2rem' }}>
        <div style={{ color: 'var(--danger)', marginBottom: '1rem' }}>
          <strong>Error:</strong> {error}
        </div>
=======
      <section className="profile-shell" style={{ padding: '2rem' }}>
        <div className="banner error" style={{ marginBottom: '1rem' }}>
          <strong>Error:</strong> {error}
        </div>
        <button
          className="btn primary"
          type="button"
          onClick={loadProfile}
        >
          🔄 Retry Loading Profile
        </button>
>>>>>>> 818e98c02ca593c1b60a182737003a6a0150f812
      </section>
    )
  }

  return (
<<<<<<< HEAD
    <section className="profile-view">
      <header className="profile-header">
        <div className="profile-avatar">
          {photo ? (
            <img src={photo} alt={name} />
          ) : (
            <span className="profile-avatar-fallback">{initials}</span>
          )}
        </div>

        <div className="profile-identity">
          <h2>{name || 'Employee Profile'}</h2>
          <p>
            {profile?.jobDetails?.designation || 'Designation pending'}
            {profile?.jobDetails?.department
              ? ` · ${profile.jobDetails.department}`
              : ''}
          </p>
          <p style={{ marginTop: '0.25rem', fontSize: '0.875rem' }}>
            Employee ID: <strong>{employeeId || '—'}</strong>
          </p>
=======
    <section className="profile-shell">
      <header className="profile-header">
        <div className="profile-summary">
          <div className="avatar">
            {photo ? (
              <img src={photo} alt={name} />
            ) : (
              <span>{initials}</span>
            )}
          </div>
          <div>
            <h2>{name || 'Employee Profile'}</h2>
            <p className="muted">
              {profile?.jobDetails?.designation || 'Designation pending'}
              {profile?.jobDetails?.department
                ? ` · ${profile.jobDetails.department}`
                : ''}
            </p>
            <p style={{ marginTop: '0.25rem', fontSize: '0.875rem' }}>
              Employee ID: <strong>{employeeId || '—'}</strong>
            </p>
          </div>
>>>>>>> 818e98c02ca593c1b60a182737003a6a0150f812
        </div>

        <div className="profile-actions">
          <button
            type="button"
<<<<<<< HEAD
            className="btn btn-primary"
=======
            className="btn primary"
>>>>>>> 818e98c02ca593c1b60a182737003a6a0150f812
            onClick={handleEditClick}
          >
            ✏️ Edit Profile
          </button>
        </div>
      </header>

<<<<<<< HEAD
      <nav className="profile-tabs" aria-label="Profile sections">
=======
      <nav className="tabs" aria-label="Profile sections">
>>>>>>> 818e98c02ca593c1b60a182737003a6a0150f812
        {TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            className={tab === t.key ? 'active' : ''}
            onClick={() => setTab(t.key)}
          >
            {t.label}
            {t.key === 'documents' && docCount > 0 ? (
              <span className="tab-badge">{docCount}</span>
            ) : null}
          </button>
        ))}
      </nav>

      <div className="profile-body">
        {tab === 'personal' && (
<<<<<<< HEAD
          <div className="profile-grid">
=======
          <div className="section-grid">
>>>>>>> 818e98c02ca593c1b60a182737003a6a0150f812
            {personal.map(([k, v]) => (
              <Field key={k} label={k!} value={v} />
            ))}
          </div>
        )}

        {tab === 'job' && (
<<<<<<< HEAD
          <div className="profile-grid">
=======
          <div className="section-grid">
>>>>>>> 818e98c02ca593c1b60a182737003a6a0150f812
            {job.map(([k, v]) => (
              <Field key={k} label={k!} value={v} />
            ))}
          </div>
        )}

        {tab === 'salary' && (
          <div>
            {salaryLocked && (
              <div
                style={{
                  marginBottom: '1rem',
                  padding: '0.75rem 1rem',
                  background: 'rgba(255,255,255,0.05)',
                  borderRadius: '6px',
                  fontSize: '0.875rem',
<<<<<<< HEAD
                  color: 'var(--text-secondary)',
=======
                  color: 'var(--text-secondary, #94a3b8)',
>>>>>>> 818e98c02ca593c1b60a182737003a6a0150f812
                }}
              >
                🔒 Salary structure is read-only for employees. Contact HR or
                Finance to request adjustments.
              </div>
            )}
<<<<<<< HEAD
            <div className="profile-grid">
=======
            <div className="net-pay-card">
              <div>
                <div className="net-label">Estimated Monthly Net Pay</div>
                <div className="net-amount">{formatMoney(netPay)}</div>
              </div>
            </div>
            <div className="section-grid">
>>>>>>> 818e98c02ca593c1b60a182737003a6a0150f812
              {salary.map(([k, v]) => (
                <Field key={k} label={k!} value={v} />
              ))}
            </div>
          </div>
        )}

        {tab === 'documents' && (
          <div>
            {docCount === 0 ? (
<<<<<<< HEAD
              <p style={{ color: 'var(--text-secondary)' }}>
                No documents uploaded yet.
              </p>
            ) : (
              <ul className="profile-doc-list">
                {profile?.documents.map((doc, idx) => (
                  <li key={idx} className="profile-doc-item">
                    <span>📄 {doc.title}</span>
=======
              <p style={{ color: 'var(--text-secondary, #94a3b8)' }}>
                No documents uploaded yet.
              </p>
            ) : (
              <ul className="doc-list">
                {profile?.documents?.map((doc, idx) => (
                  <li key={idx} className="doc-item">
                    <div className="doc-item-info">
                      <strong>📄 {doc.title}</strong>
                      {doc.uploadedAt ? (
                        <small>Uploaded {new Date(doc.uploadedAt).toLocaleDateString()}</small>
                      ) : null}
                    </div>
>>>>>>> 818e98c02ca593c1b60a182737003a6a0150f812
                    <a
                      href={doc.fileUrl}
                      target="_blank"
                      rel="noreferrer"
<<<<<<< HEAD
                      className="btn btn-sm btn-secondary"
                    >
                      View
=======
                      className="doc-link"
                    >
                      View ↗
>>>>>>> 818e98c02ca593c1b60a182737003a6a0150f812
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {tab === 'photo' && (
          <div style={{ textAlign: 'center', padding: '1rem 0' }}>
            {photo ? (
              <img
                src={photo}
                alt={name}
                style={{
                  maxWidth: 240,
                  maxHeight: 240,
                  borderRadius: '1rem',
                  boxShadow: '0 8px 24px rgba(0,0,0,0.3)',
                  margin: '0 auto',
                }}
              />
            ) : (
<<<<<<< HEAD
              <p style={{ color: 'var(--text-secondary)' }}>
                No custom profile photo set.
=======
              <p style={{ color: 'var(--text-secondary, #94a3b8)' }}>
                No custom profile photo set. Click &ldquo;Edit Profile&rdquo; to add a picture URL.
>>>>>>> 818e98c02ca593c1b60a182737003a6a0150f812
              </p>
            )}
          </div>
        )}
      </div>

      <EditProfileModal
        open={modalOpen}
        profile={profile}
        role={role}
        onClose={() => setModalOpen(false)}
        onSaved={(updated) => {
          setProfile(updated)
          setModalOpen(false)
        }}
      />
    </section>
  )
}

export default ProfileView
