import { useMemo, useState } from 'react'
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
  profile: EmployeeProfile
  role?: UserRole
  onEdit?: () => void
}

const TABS: { key: TabKey; label: string }[] = [
  { key: 'personal',  label: 'Personal Details' },
  { key: 'job',       label: 'Job Details' },
  { key: 'salary',    label: 'Salary Structure' },
  { key: 'documents', label: 'Documents' },
  { key: 'photo',     label: 'Profile Picture' },
]

function Field({ label, value }: { label: string; value?: string }) {
  return (
    <div className="field">
      <label>{label}</label>
      <strong>{value || '—'}</strong>
    </div>
  )
}

export function ProfileView({ profile, role = 'Employee', onEdit }: ProfileViewProps) {
  const [tab, setTab] = useState<TabKey>('personal')
  const name       = getFullName(profile)
  const employeeId = getUserId(profile)
  const initials   = name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  const salaryLocked = role === 'Employee'
  const photo        = profile.profilePicture
  const docCount     = (profile.documents || []).length

  const netPay = useMemo(() => {
    const base       = profile.salaryStructure?.baseSalary    ?? 0
    const allowances = profile.salaryStructure?.allowances    ?? 0
    const deductions = profile.salaryStructure?.deductions    ?? 0
    return base + allowances - deductions
  }, [profile.salaryStructure])

  const personal = useMemo(
    () => [
      ['First name',   profile.personalDetails?.firstName],
      ['Last name',    profile.personalDetails?.lastName],
      [
        'Date of birth',
        profile.personalDetails?.dateOfBirth
          ? new Date(profile.personalDetails.dateOfBirth).toLocaleDateString()
          : '',
      ],
      ['Gender',       profile.personalDetails?.gender],
      ['Nationality',  profile.personalDetails?.nationality],
      ['Phone',        profile.contactInfo?.phone],
      ['Address',      formatAddress(profile.contactInfo?.address)],
    ],
    [profile],
  )

  return (
    <section className="profile-shell">
      {/* Header */}
      <header className="profile-header">
        <div className="profile-summary">
          <div className="avatar">
            {photo ? <img src={photo} alt={name} /> : initials || 'EMP'}
          </div>
          <div>
            <h2>{name}</h2>
            <p className="muted">
              {profile.jobDetails?.designation || 'No designation'} · ID {employeeId || '—'}
            </p>
          </div>
        </div>
        {onEdit ? (
          <button id="edit-profile-btn" className="btn primary" type="button" onClick={onEdit}>
            ✏️ Edit profile
          </button>
        ) : null}
      </header>

      {/* Tabs */}
      <nav className="tabs" aria-label="Profile sections">
        {TABS.map((item) => (
          <button
            key={item.key}
            id={`tab-${item.key}`}
            type="button"
            className={tab === item.key ? 'active' : ''}
            onClick={() => setTab(item.key)}
          >
            {item.label}
            {item.key === 'documents' && docCount > 0 ? (
              <span className="tab-badge">{docCount}</span>
            ) : null}
          </button>
        ))}
      </nav>

      {/* Personal Details */}
      {tab === 'personal' && (
        <div className="section-grid">
          {personal.map(([label, value]) => (
            <Field key={label} label={label as string} value={value as string | undefined} />
          ))}
        </div>
      )}

      {/* Job Details */}
      {tab === 'job' && (
        <div className="section-grid">
          <Field label="Department"        value={profile.jobDetails?.department} />
          <Field label="Designation"       value={profile.jobDetails?.designation} />
          <Field
            label="Date of joining"
            value={
              profile.jobDetails?.dateOfJoining
                ? new Date(profile.jobDetails.dateOfJoining).toLocaleDateString()
                : ''
            }
          />
          <Field label="Employment status" value={profile.jobDetails?.employmentStatus} />
        </div>
      )}

      {/* Salary Structure */}
      {tab === 'salary' && (
        <>
          {salaryLocked ? (
            <p className="banner">
              🔒 Salary structure is <strong>read-only</strong> for employees. Contact HR for details.
            </p>
          ) : null}
          {/* Net pay summary card (visible to Admins only) */}
          {!salaryLocked && (
            <div className="net-pay-card">
              <div>
                <p className="net-label">Net pay</p>
                <p className="net-amount">{formatMoney(netPay)}</p>
              </div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text)' }}>
                Base + Allowances − Deductions
              </div>
            </div>
          )}
          <div className="section-grid">
            <Field label="Base salary"  value={formatMoney(profile.salaryStructure?.baseSalary)} />
            <Field label="Allowances"   value={formatMoney(profile.salaryStructure?.allowances)} />
            <Field label="Deductions"   value={formatMoney(profile.salaryStructure?.deductions)} />
          </div>
        </>
      )}

      {/* Documents */}
      {tab === 'documents' && (
        <ul className="doc-list" id="document-list">
          {docCount === 0 ? (
            <li className="muted" style={{ padding: '20px 0' }}>📄 No documents uploaded yet.</li>
          ) : (
            (profile.documents || []).map((doc, index) => (
              <li key={`${doc.fileUrl}-${index}`} className="doc-item">
                <div className="doc-item-info">
                  <strong>{doc.title || 'Document'}</strong>
                  <small>{doc.uploadedAt ? new Date(doc.uploadedAt).toLocaleString() : ''}</small>
                </div>
                {doc.fileUrl ? (
                  <a href={doc.fileUrl} target="_blank" rel="noreferrer" className="doc-link">
                    Open ↗
                  </a>
                ) : null}
              </li>
            ))
          )}
        </ul>
      )}

      {/* Profile Picture */}
      {tab === 'photo' && (
        <div className="profile-summary" style={{ gap: 20, padding: '16px 0' }}>
          <div className="avatar" style={{ width: 120, height: 120, fontSize: '2rem' }}>
            {photo ? <img src={photo} alt={name} /> : initials || 'EMP'}
          </div>
          <div>
            <p style={{ fontWeight: 600, color: 'var(--text-h)', marginBottom: 6 }}>
              {photo ? 'Profile picture set' : 'No profile picture'}
            </p>
            {photo ? (
              <p className="muted" style={{ wordBreak: 'break-all', maxWidth: 400 }}>{photo}</p>
            ) : (
              <p className="muted">Use Edit Profile to add a picture URL.</p>
            )}
          </div>
        </div>
      )}
    </section>
  )
}

export default ProfileView
