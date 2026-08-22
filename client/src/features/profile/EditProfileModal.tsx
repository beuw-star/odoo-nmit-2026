import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { adminUpdateProfile, updateMyProfile } from './employeeApi'
import './profile.css'
import {
  formatAddress,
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
    line1: address.line1 || '',
    city: address.city || '',
    state: address.state || '',
    country: address.country || '',
    postalCode: address.postalCode || '',
  }
}

function profileToForm(profile: EmployeeProfile): FormState {
  const address = splitAddress(profile.contactInfo?.address)
  return {
    firstName: profile.personalDetails?.firstName || '',
    lastName: profile.personalDetails?.lastName || '',
    dateOfBirth: toDateInput(profile.personalDetails?.dateOfBirth),
    gender: profile.personalDetails?.gender || '',
    nationality: profile.personalDetails?.nationality || '',
    phone: profile.contactInfo?.phone || '',
    addressLine1: address.line1,
    city: address.city,
    state: address.state,
    country: address.country,
    postalCode: address.postalCode,
    profilePicture: profile.profilePicture || '',
    department: profile.jobDetails?.department || '',
    designation: profile.jobDetails?.designation || '',
    dateOfJoining: toDateInput(profile.jobDetails?.dateOfJoining),
    employmentStatus: profile.jobDetails?.employmentStatus || 'Active',
    baseSalary: String(profile.salaryStructure?.baseSalary ?? ''),
    allowances: String(profile.salaryStructure?.allowances ?? ''),
    deductions: String(profile.salaryStructure?.deductions ?? ''),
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
  const [form, setForm] = useState<FormState>(EMPTY)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [info, setInfo] = useState('')

  useEffect(() => {
    if (open && profile) {
      setForm(profileToForm(profile))
      setError('')
      setInfo('')
    }
  }, [open, profile])

  const canEdit = Boolean(profile)

  const addressPreview = useMemo(
    () =>
      formatAddress({
        line1: form.addressLine1,
        city: form.city,
        state: form.state,
        country: form.country,
        postalCode: form.postalCode,
      }),
    [form],
  )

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
      line1: form.addressLine1,
      city: form.city,
      state: form.state,
      country: form.country,
      postalCode: form.postalCode,
    }

    try {
      if (privileged) {
        const payload = {
          profilePicture: form.profilePicture,
          personalDetails: {
            firstName: form.firstName,
            lastName: form.lastName,
            dateOfBirth: form.dateOfBirth || undefined,
            gender: form.gender,
            nationality: form.nationality,
          },
          contactInfo: {
            phone: form.phone,
            address,
          },
          jobDetails: {
            department: form.department,
            designation: form.designation,
            dateOfJoining: form.dateOfJoining || undefined,
            employmentStatus: form.employmentStatus,
          },
          salaryStructure: {
            baseSalary: Number(form.baseSalary || 0),
            allowances: Number(form.allowances || 0),
            deductions: Number(form.deductions || 0),
          },
        }
        const result = await adminUpdateProfile(getUserId(profile), payload)
        setInfo(result.message)
        onSaved?.(result.data)
      } else {
        const payload = {
          phone: form.phone,
          address,
          profilePicture: form.profilePicture,
        }
        const result = await updateMyProfile(payload)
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
    <div className="modal-backdrop" role="presentation" onClick={onClose}>
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-profile-title"
        onClick={(event) => event.stopPropagation()}
      >
        <header className="profile-header">
          <h3 id="edit-profile-title">{privileged ? 'Edit employee profile' : 'Edit my profile'}</h3>
          <button className="btn" type="button" onClick={onClose}>
            Close
          </button>
        </header>

        {!privileged ? (
          <p className="banner">
            Employees may only update phone, address, and profile picture. Job, salary, and personal
            identity fields stay locked.
          </p>
        ) : null}

        {error ? <p className="banner error">{error}</p> : null}
        {info ? <p className="banner">{info}</p> : null}

        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <label>
              First name
              <input
                value={form.firstName}
                disabled={!privileged}
                onChange={(event) => updateField('firstName', event.target.value)}
              />
            </label>
            <label>
              Last name
              <input
                value={form.lastName}
                disabled={!privileged}
                onChange={(event) => updateField('lastName', event.target.value)}
              />
            </label>
            <label>
              Date of birth
              <input
                type="date"
                value={form.dateOfBirth}
                disabled={!privileged}
                onChange={(event) => updateField('dateOfBirth', event.target.value)}
              />
            </label>
            <label>
              Gender
              <input
                value={form.gender}
                disabled={!privileged}
                onChange={(event) => updateField('gender', event.target.value)}
              />
            </label>
            <label>
              Nationality
              <input
                value={form.nationality}
                disabled={!privileged}
                onChange={(event) => updateField('nationality', event.target.value)}
              />
            </label>
            <label>
              Phone
              <input
                value={form.phone}
                disabled={!canEdit}
                onChange={(event) => updateField('phone', event.target.value)}
              />
            </label>
            <label>
              Address line
              <input
                value={form.addressLine1}
                disabled={!canEdit}
                onChange={(event) => updateField('addressLine1', event.target.value)}
              />
            </label>
            <label>
              City
              <input
                value={form.city}
                disabled={!canEdit}
                onChange={(event) => updateField('city', event.target.value)}
              />
            </label>
            <label>
              State
              <input
                value={form.state}
                disabled={!canEdit}
                onChange={(event) => updateField('state', event.target.value)}
              />
            </label>
            <label>
              Country
              <input
                value={form.country}
                disabled={!canEdit}
                onChange={(event) => updateField('country', event.target.value)}
              />
            </label>
            <label>
              Postal code
              <input
                value={form.postalCode}
                disabled={!canEdit}
                onChange={(event) => updateField('postalCode', event.target.value)}
              />
            </label>
            <label>
              Profile picture URL
              <input
                value={form.profilePicture}
                disabled={!canEdit}
                onChange={(event) => updateField('profilePicture', event.target.value)}
              />
            </label>
            <label>
              Department
              <input
                value={form.department}
                disabled={!privileged}
                onChange={(event) => updateField('department', event.target.value)}
              />
            </label>
            <label>
              Designation
              <input
                value={form.designation}
                disabled={!privileged}
                onChange={(event) => updateField('designation', event.target.value)}
              />
            </label>
            <label>
              Date of joining
              <input
                type="date"
                value={form.dateOfJoining}
                disabled={!privileged}
                onChange={(event) => updateField('dateOfJoining', event.target.value)}
              />
            </label>
            <label>
              Employment status
              <select
                value={form.employmentStatus}
                disabled={!privileged}
                onChange={(event) => updateField('employmentStatus', event.target.value)}
              >
                <option>Active</option>
                <option>Probation</option>
                <option>On Leave</option>
                <option>Inactive</option>
                <option>Terminated</option>
              </select>
            </label>
            <label>
              Base salary
              <input
                type="number"
                min="0"
                value={form.baseSalary}
                disabled={!privileged}
                onChange={(event) => updateField('baseSalary', event.target.value)}
              />
            </label>
            <label>
              Allowances
              <input
                type="number"
                min="0"
                value={form.allowances}
                disabled={!privileged}
                onChange={(event) => updateField('allowances', event.target.value)}
              />
            </label>
            <label>
              Deductions
              <input
                type="number"
                min="0"
                value={form.deductions}
                disabled={!privileged}
                onChange={(event) => updateField('deductions', event.target.value)}
              />
            </label>
          </div>

          <p className="muted">Address preview: {addressPreview}</p>

          <div className="modal-actions">
            <button className="btn" type="button" onClick={onClose}>
              Cancel
            </button>
            <button className="btn primary" type="submit" disabled={saving}>
              {saving ? 'Saving…' : 'Save changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default EditProfileModal
