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

export function ProfileView({ profile, role = 'Employee', onEdit }: ProfileViewProps) {
  const [tab, setTab] = useState<TabKey>('personal')
  const name = getFullName(profile)
  const employeeId = getUserId(profile)
  const initials = name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  const salaryLocked = role === 'Employee'
  const photo = profile.profilePicture

  const personal = useMemo(
    () => [
      ['First name', profile.personalDetails?.firstName],
      ['Last name', profile.personalDetails?.lastName],
      [
        'Date of birth',
        profile.personalDetails?.dateOfBirth
          ? new Date(profile.personalDetails.dateOfBirth).toLocaleDateString()
          : '',
      ],
      ['Gender', profile.personalDetails?.gender],
      ['Nationality', profile.personalDetails?.nationality],
      ['Phone', profile.contactInfo?.phone],
      ['Address', formatAddress(profile.contactInfo?.address)],
    ],
    [profile],
  )

  return (
    <section className="profile-shell">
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
          <button className="btn primary" type="button" onClick={onEdit}>
            Edit profile
          </button>
        ) : null}
      </header>

      <nav className="tabs" aria-label="Profile sections">
        {TABS.map((item) => (
          <button
            key={item.key}
            type="button"
            className={tab === item.key ? 'active' : ''}
            onClick={() => setTab(item.key)}
          >
            {item.label}
          </button>
        ))}
      </nav>

      {tab === 'personal' && (
        <div className="section-grid">
          {personal.map(([label, value]) => (
            <Field key={label} label={label} value={value} />
          ))}
        </div>
      )}

      {tab === 'job' && (
        <div className="section-grid">
          <Field label="Department" value={profile.jobDetails?.department} />
          <Field label="Designation" value={profile.jobDetails?.designation} />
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

      {tab === 'salary' && (
        <>
          {salaryLocked ? (
            <p className="banner">Salary structure is read-only for employees.</p>
          ) : null}
          <div className="section-grid">
            <Field label="Base salary" value={formatMoney(profile.salaryStructure?.baseSalary)} />
            <Field label="Allowances" value={formatMoney(profile.salaryStructure?.allowances)} />
            <Field label="Deductions" value={formatMoney(profile.salaryStructure?.deductions)} />
          </div>
        </>
      )}

      {tab === 'documents' && (
        <ul className="doc-list">
          {(profile.documents || []).length === 0 ? (
            <li className="muted">No documents uploaded.</li>
          ) : (
            (profile.documents || []).map((doc, index) => (
              <li key={`${doc.fileUrl}-${index}`} className="field">
                <strong>{doc.title || 'Document'}</strong>
                <p className="muted">
                  {doc.uploadedAt ? new Date(doc.uploadedAt).toLocaleString() : ''}
                </p>
                {doc.fileUrl ? (
                  <a href={doc.fileUrl} target="_blank" rel="noreferrer">
                    Open file
                  </a>
                ) : null}
              </li>
            ))
          )}
        </ul>
      )}

      {tab === 'photo' && (
        <div className="profile-summary">
          <div className="avatar" style={{ width: 120, height: 120 }}>
            {photo ? <img src={photo} alt={name} /> : initials || 'EMP'}
          </div>
          <p className="muted">{photo || 'No profile picture URL set.'}</p>
        </div>
      )}
    </section>
  )
}

export default ProfileView
