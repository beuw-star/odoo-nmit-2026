import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { adminUpdateProfile, updateMyProfile } from './employeeApi'
import './profile.css'
import {
  formatAddress,
  getFullName,
  getUserId,
  isPrivilegedRole,
  type Address,
  type EmployeeProfile,
  type UserRole,
} from './profile.types'

type EditProfileModalProps = {
  open: boolean
  profile: EmployeeProfile | null
  role: UserRole
  onClose: () => void
  onSaved?: (profile: EmployeeProfile) => void
}

type FormState = {
  firstName: string
  lastName: string
  dateOfBirth: string
  gender: string
  nationality: string
  phone: string
  addressLine1: string
  city: string
  state: string
  country: string
  postalCode: string
  profilePicture: string
  department: string
  designation: string
  dateOfJoining: string
  employmentStatus: string
  baseSalary: string
  allowances: string
  deductions: string
}

const EMPTY: FormState = {
  firstName: '',
  lastName: '',
  dateOfBirth: '',
  gender: '',
  nationality: '',
  phone: '',
  addressLine1: '',
  city: '',
  state: '',
  country: '',
  postalCode: '',
  profilePicture: '',
  department: '',
  designation: '',
  dateOfJoining: '',
  employmentStatus: 'Active',
  baseSalary: '',
  allowances: '',
  deductions: '',
}

function toDateInput(value?: string) {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  return date.toISOString().slice(0, 10)
}

function splitAddress(address?: Address | string) {
  if (!address) return { line1: '', city: '', state: '', country: '', postalCode: '' }
  if (typeof address === 'string') {
    return { line1: address, city: '', state: '', country: '', postalCode: '' }
  }
  return {
    line1:      address.line1      || '',
    city:       address.city       || '',
    state:      address.state      || '',
    country:    address.country    || '',
    postalCode: address.postalCode || '',
  }
}

function profileToForm(profile: EmployeeProfile): FormState {
  const address = splitAddress(profile.contactInfo?.address)
  return {
    firstName:        profile.personalDetails?.firstName    || '',
    lastName:         profile.personalDetails?.lastName     || '',
    dateOfBirth:      toDateInput(profile.personalDetails?.dateOfBirth),
    gender:           profile.personalDetails?.gender       || '',
    nationality:      profile.personalDetails?.nationality  || '',
    phone:            profile.contactInfo?.phone            || '',
    addressLine1:     address.line1,
    city:             address.city,
    state:            address.state,
    country:          address.country,
    postalCode:       address.postalCode,
    profilePicture:   profile.profilePicture               || '',
    department:       profile.jobDetails?.department        || '',
    designation:      profile.jobDetails?.designation       || '',
    dateOfJoining:    toDateInput(profile.jobDetails?.dateOfJoining),
    employmentStatus: profile.jobDetails?.employmentStatus  || 'Active',
    baseSalary:       String(profile.salaryStructure?.baseSalary  ?? ''),
    allowances:       String(profile.salaryStructure?.allowances  ?? ''),
    deductions:       String(profile.salaryStructure?.deductions  ?? ''),
  }
}

/** Checks if a string looks like a valid image URL (http/https ending with common image ext or arbitrary). */
function isImageUrl(url: string): boolean {
  if (!url) return false
  try {
    const parsed = new URL(url)
    return parsed.protocol === 'https:' || parsed.protocol === 'http:'
  } catch {
    return false
  }
}

export function EditProfileModal({
  open,
  profile,
  role,
  onClose,
  onSaved,
}: EditProfileModalProps) {
  const privileged = isPrivilegedRole(role)
  const [form, setForm]     = useState<FormState>(EMPTY)
  const [saving, setSaving] = useState(false)
  const [error, setError]   = useState('')
  const [info, setInfo]     = useState('')

  // eslint-disable-next-line react/set-state-in-effect -- intentional: reset form when modal opens
  useEffect(() => {
    if (open && profile) {
      setForm(profileToForm(profile))
      setError('')
      setInfo('')
    }
  }, [open, profile])

  const addressPreview = useMemo(
    () =>
      formatAddress({
        line1:      form.addressLine1,
        city:       form.city,
        state:      form.state,
        country:    form.country,
        postalCode: form.postalCode,
      }),
    [form],
  )

  const avatarPreviewUrl = isImageUrl(form.profilePicture) ? form.profilePicture : ''
  const name             = profile ? getFullName(profile) : ''
  const initials         = name
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  if (!open || !profile) return null

  function updateField(key: keyof FormState, value: string) {
    setForm((current) => ({ ...current, [key]: value }))
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (!profile) return
    setSaving(true)
    setError('')
    setInfo('')

    const address = {
      line1:      form.addressLine1,
      city:       form.city,
      state:      form.state,
      country:    form.country,
      postalCode: form.postalCode,
    }

    try {
      if (privileged) {
        const payload = {
          profilePicture: form.profilePicture,
          personalDetails: {
            firstName:   form.firstName,
            lastName:    form.lastName,
            dateOfBirth: form.dateOfBirth || undefined,
            gender:      form.gender,
            nationality: form.nationality,
          },
          contactInfo: { phone: form.phone, address },
          jobDetails: {
            department:       form.department,
            designation:      form.designation,
            dateOfJoining:    form.dateOfJoining || undefined,
            employmentStatus: form.employmentStatus,
          },
          salaryStructure: {
            baseSalary:  Number(form.baseSalary  || 0),
            allowances:  Number(form.allowances  || 0),
            deductions:  Number(form.deductions  || 0),
          },
        }
        const result = await adminUpdateProfile(getUserId(profile), payload)
        setInfo(result.message)
        onSaved?.(result.data)
      } else {
        const payload = { phone: form.phone, address, profilePicture: form.profilePicture }
        const result  = await updateMyProfile(payload)
        setInfo(result.message)
        onSaved?.(result.data)
      }
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onClick={onClose}
    >
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-profile-title"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal header */}
        <header className="profile-header" style={{ marginBottom: 16 }}>
          <h3 id="edit-profile-title">
            {privileged ? '✏️ Edit employee profile' : '✏️ Edit my profile'}
          </h3>
          <button id="close-modal-btn" className="btn" type="button" onClick={onClose}>
            ✕ Close
          </button>
        </header>

        {/* Avatar live preview */}
        <div className="avatar-preview">
          <div className="avatar" style={{ width: 60, height: 60, fontSize: '1rem' }}>
            {avatarPreviewUrl ? (
              <img
                src={avatarPreviewUrl}
                alt={name}
                onError={(e) => { (e.target as HTMLImageElement).style.display = 'none' }}
              />
            ) : (
              initials || 'EMP'
            )}
          </div>
          <div>
            <p className="avatar-preview-name">{name || 'Employee'}</p>
            <p className="avatar-preview-url">
              {form.profilePicture || 'No picture URL set — enter a URL below to preview'}
            </p>
          </div>
        </div>

        {!privileged ? (
          <p className="banner">
            🔒 As an employee you may only update <strong>phone</strong>, <strong>address</strong>,
            and <strong>profile picture</strong>. All other fields are locked.
          </p>
        ) : null}

        {error ? <p className="banner error">{error}</p>  : null}
        {info  ? <p className="banner success">{info}</p> : null}

        <form onSubmit={handleSubmit}>

          {/* ── Contact section (all users) ─────────────────────────── */}
          <p className="form-section-title">Contact information</p>
          <div className="form-grid">
            <label>
              Phone
              <input
                id="field-phone"
                value={form.phone}
                onChange={(e) => updateField('phone', e.target.value)}
              />
            </label>
            <label>
              Address line
              <input
                id="field-address-line1"
                value={form.addressLine1}
                onChange={(e) => updateField('addressLine1', e.target.value)}
              />
            </label>
            <label>
              City
              <input
                id="field-city"
                value={form.city}
                onChange={(e) => updateField('city', e.target.value)}
              />
            </label>
            <label>
              State
              <input
                id="field-state"
                value={form.state}
                onChange={(e) => updateField('state', e.target.value)}
              />
            </label>
            <label>
              Country
              <input
                id="field-country"
                value={form.country}
                onChange={(e) => updateField('country', e.target.value)}
              />
            </label>
            <label>
              Postal code
              <input
                id="field-postal"
                value={form.postalCode}
                onChange={(e) => updateField('postalCode', e.target.value)}
              />
            </label>
            <label>
              Profile picture URL
              <input
                id="field-profile-picture"
                value={form.profilePicture}
                placeholder="https://…"
                onChange={(e) => updateField('profilePicture', e.target.value)}
              />
            </label>
          </div>

          <p className="muted" style={{ marginTop: 6, fontSize: '0.8rem' }}>
            📍 Address preview: {addressPreview}
          </p>

          {/* ── Personal identity (admin only) ───────────────────────── */}
          <p className="form-section-title">Personal identity</p>
          <div className="form-grid">
            <label>
              First name
              <input
                id="field-first-name"
                value={form.firstName}
                disabled={!privileged}
                onChange={(e) => updateField('firstName', e.target.value)}
              />
            </label>
            <label>
              Last name
              <input
                id="field-last-name"
                value={form.lastName}
                disabled={!privileged}
                onChange={(e) => updateField('lastName', e.target.value)}
              />
            </label>
            <label>
              Date of birth
              <input
                id="field-dob"
                type="date"
                value={form.dateOfBirth}
                disabled={!privileged}
                onChange={(e) => updateField('dateOfBirth', e.target.value)}
              />
            </label>
            <label>
              Gender
              <input
                id="field-gender"
                value={form.gender}
                disabled={!privileged}
                onChange={(e) => updateField('gender', e.target.value)}
              />
            </label>
            <label>
              Nationality
              <input
                id="field-nationality"
                value={form.nationality}
                disabled={!privileged}
                onChange={(e) => updateField('nationality', e.target.value)}
              />
            </label>
          </div>

          {/* ── Job details (admin only) ─────────────────────────────── */}
          <p className="form-section-title">Job details</p>
          <div className="form-grid">
            <label>
              Department
              <input
                id="field-department"
                value={form.department}
                disabled={!privileged}
                onChange={(e) => updateField('department', e.target.value)}
              />
            </label>
            <label>
              Designation
              <input
                id="field-designation"
                value={form.designation}
                disabled={!privileged}
                onChange={(e) => updateField('designation', e.target.value)}
              />
            </label>
            <label>
              Date of joining
              <input
                id="field-doj"
                type="date"
                value={form.dateOfJoining}
                disabled={!privileged}
                onChange={(e) => updateField('dateOfJoining', e.target.value)}
              />
            </label>
            <label>
              Employment status
              <select
                id="field-employment-status"
                value={form.employmentStatus}
                disabled={!privileged}
                onChange={(e) => updateField('employmentStatus', e.target.value)}
              >
                <option>Active</option>
                <option>Probation</option>
                <option>On Leave</option>
                <option>Inactive</option>
                <option>Terminated</option>
              </select>
            </label>
          </div>

          {/* ── Salary structure (admin only) ────────────────────────── */}
          <p className="form-section-title">Salary structure</p>
          <div className="form-grid">
            <label>
              Base salary (₹)
              <input
                id="field-base-salary"
                type="number"
                min="0"
                value={form.baseSalary}
                disabled={!privileged}
                onChange={(e) => updateField('baseSalary', e.target.value)}
              />
            </label>
            <label>
              Allowances (₹)
              <input
                id="field-allowances"
                type="number"
                min="0"
                value={form.allowances}
                disabled={!privileged}
                onChange={(e) => updateField('allowances', e.target.value)}
              />
            </label>
            <label>
              Deductions (₹)
              <input
                id="field-deductions"
                type="number"
                min="0"
                value={form.deductions}
                disabled={!privileged}
                onChange={(e) => updateField('deductions', e.target.value)}
              />
            </label>
          </div>

          <div className="modal-actions">
            <button id="cancel-modal-btn" className="btn" type="button" onClick={onClose}>
              Cancel
            </button>
            <button
              id="save-profile-btn"
              className="btn primary"
              type="submit"
              disabled={saving}
            >
              {saving ? '⏳ Saving…' : '💾 Save changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default EditProfileModal
