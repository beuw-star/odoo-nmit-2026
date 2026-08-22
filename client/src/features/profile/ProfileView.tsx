import { useEffect, useMemo, useState } from 'react'
import { EditProfileModal } from './EditProfileModal'
import { fetchMyProfile } from './employeeApi'
import './profile.css'
import {
  formatAddress,
  formatMoney,
  getFullName,
  getUserId,
  getEmployeeId,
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
  { key: 'personal', label: 'Personal Details' },
  { key: 'job', label: 'Job Details' },
  { key: 'salary', label: 'Salary Structure' },
  { key: 'documents', label: 'Documents' },
  { key: 'photo', label: 'Profile Picture' },
]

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

  useEffect(() => {
    if (initialProfile) {
      setProfile(initialProfile)
      setLoading(false)
      return
    }

    loadProfile()
  }, [initialProfile])

  const name = getFullName(profile)
  const employeeId = getEmployeeId(profile)
  const initials = name
    ? name
        .split(' ')
        .filter(Boolean)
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
      <section className="profile-shell" style={{ padding: '2rem' }}>
        <p style={{ color: 'var(--text-secondary, #94a3b8)' }}>⏳ Loading employee profile...</p>
      </section>
    )
  }

  if (error && !profile) {
    return (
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
      </section>
    )
  }

  return (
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
        </div>

        <div className="profile-actions">
          <button
            type="button"
            className="btn primary"
            onClick={handleEditClick}
          >
            ✏️ Edit Profile
          </button>
        </div>
      </header>

      <nav className="tabs" aria-label="Profile sections">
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
          <div className="section-grid">
            {personal.map(([k, v]) => (
              <Field key={k} label={k!} value={v} />
            ))}
          </div>
        )}

        {tab === 'job' && (
          <div className="section-grid">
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
                  color: 'var(--text-secondary, #94a3b8)',
                }}
              >
                🔒 Salary structure is read-only for employees. Contact HR or
                Finance to request adjustments.
              </div>
            )}
            <div className="net-pay-card">
              <div>
                <div className="net-label">Estimated Monthly Net Pay</div>
                <div className="net-amount">{formatMoney(netPay)}</div>
              </div>
            </div>
            <div className="section-grid">
              {salary.map(([k, v]) => (
                <Field key={k} label={k!} value={v} />
              ))}
            </div>
          </div>
        )}

        {tab === 'documents' && (
          <div>
            {docCount === 0 ? (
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
                    <a
                      href={doc.fileUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="doc-link"
                    >
                      View ↗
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
              <p style={{ color: 'var(--text-secondary, #94a3b8)' }}>
                No custom profile photo set. Click &ldquo;Edit Profile&rdquo; to add a picture URL.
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
