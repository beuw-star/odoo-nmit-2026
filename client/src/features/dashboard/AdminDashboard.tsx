import { useEffect, useMemo, useState } from 'react'
import { EditProfileModal } from '../profile/EditProfileModal'
import '../profile/profile.css'
import { fetchAllEmployees, fetchEmployeeByUserId } from '../profile/employeeApi'
import { ProfileView } from '../profile/ProfileView'
import {
  getFullName,
  getUserId,
  type AuthUser,
  type EmployeeProfile,
  type PaginationMeta,
} from '../profile/profile.types'
import './dashboard.css'

type AdminDashboardProps = {
  user?: AuthUser
}

const EMPTY_PAGINATION: PaginationMeta = {
  page: 1,
  limit: 8,
  total: 0,
  totalPages: 1,
}

export function AdminDashboard({ user }: AdminDashboardProps) {
  const [search, setSearch] = useState('')
  const [debounced, setDebounced] = useState('')
  const [page, setPage] = useState(1)
  const [items, setItems] = useState<EmployeeProfile[]>([])
  const [pagination, setPagination] = useState<PaginationMeta>(EMPTY_PAGINATION)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [selectedId, setSelectedId] = useState('')
  const [selected, setSelected] = useState<EmployeeProfile | null>(null)
  const [switcherOpen, setSwitcherOpen] = useState(false)
  const [editing, setEditing] = useState(false)

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebounced(search.trim())
      setPage(1)
    }, 250)
    return () => window.clearTimeout(timer)
  }, [search])

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    fetchAllEmployees({ search: debounced, page, limit: pagination.limit })
      .then((result) => {
        if (cancelled) return
        setItems(result.data.items)
        setPagination(result.data.pagination)
        setError('')
      })
      .catch((err) => {
        if (!cancelled) setError((err as Error).message)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [debounced, page, pagination.limit])

  useEffect(() => {
    if (!selectedId) {
      setSelected(null)
      return
    }
    let cancelled = false
    fetchEmployeeByUserId(selectedId)
      .then((result) => {
        if (!cancelled) setSelected(result.data)
      })
      .catch((err) => {
        if (!cancelled) setError((err as Error).message)
      })
    return () => {
      cancelled = true
    }
  }, [selectedId])

  const presentToday = useMemo(
    () => items.filter((item) => item.jobDetails?.employmentStatus === 'Active').length,
    [items],
  )
  const onLeave = useMemo(
    () => items.filter((item) => item.jobDetails?.employmentStatus === 'On Leave').length,
    [items],
  )

  function selectEmployee(profile: EmployeeProfile) {
    const id = getUserId(profile)
    setSelectedId(id)
    setSelected(profile)
    setSwitcherOpen(false)
  }

  return (
    <section className="dash">
      <p className="dash-kicker">Admin workspace</p>
      <h1>Company dashboard</h1>
      <p>
        Directory, employee switcher, and org-level signals
        {user?.email ? ` · ${user.email}` : ''}.
      </p>
      {error ? <p className="dash-error">{error}</p> : null}

      <div className="dash-grid">
        <article className="card">
          <p className="label">Headcount</p>
          <div className="stat">{pagination.total}</div>
          <p>Employee profiles on file</p>
        </article>
        <article className="card">
          <p className="label">Company-wide attendance</p>
          <div className="stat">{presentToday}</div>
          <p>Active on this page · {onLeave} on leave</p>
        </article>
        <article className="card">
          <p className="label">Pending leave approvals</p>
          <div className="stat">{onLeave}</div>
          <p>Awaiting the leave module for live queue counts</p>
        </article>
      </div>

      <div className="toolbar">
        <input
          type="search"
          placeholder="Search name, department, designation, phone"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          aria-label="Search employees"
        />
        <div>
          <label>
            Employee switcher{' '}
            <select
              value={selectedId}
              onChange={(event) => setSelectedId(event.target.value)}
              aria-label="Switch employee profile"
            >
              <option value="">Select an employee</option>
              {items.map((item) => (
                <option key={getUserId(item)} value={getUserId(item)}>
                  {getFullName(item)} — {item.jobDetails?.designation || 'No role'}
                </option>
              ))}
            </select>
          </label>
          <button type="button" onClick={() => setSwitcherOpen(true)}>
            Open switcher
          </button>
        </div>
      </div>

      <div className="table-wrap">
        <table className="directory">
          <thead>
            <tr>
              <th>Name</th>
              <th>Designation</th>
              <th>Department</th>
              <th>Status</th>
              <th>Phone</th>
            </tr>
          </thead>
          <tbody>
            {items.length === 0 ? (
              <tr>
                <td colSpan={5}>{loading ? 'Loading directory…' : 'No employees found.'}</td>
              </tr>
            ) : (
              items.map((item) => {
                const id = getUserId(item)
                return (
                  <tr
                    key={id}
                    className={id === selectedId ? 'active' : ''}
                    onClick={() => selectEmployee(item)}
                  >
                    <td>{getFullName(item)}</td>
                    <td>{item.jobDetails?.designation || '—'}</td>
                    <td>{item.jobDetails?.department || '—'}</td>
                    <td>
                      <span className="status">{item.jobDetails?.employmentStatus || '—'}</span>
                    </td>
                    <td>{item.contactInfo?.phone || '—'}</td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>

      <div className="toolbar">
        <button type="button" disabled={page <= 1} onClick={() => setPage((value) => value - 1)}>
          Previous
        </button>
        <span>
          Page {pagination.page} of {pagination.totalPages}
        </span>
        <button
          type="button"
          disabled={page >= pagination.totalPages}
          onClick={() => setPage((value) => value + 1)}
        >
          Next
        </button>
      </div>

      {selected ? (
        <div className="card">
          <ProfileView profile={selected} role="Admin" onEdit={() => setEditing(true)} />
        </div>
      ) : null}

      {switcherOpen ? (
        <div className="modal-backdrop" role="presentation" onClick={() => setSwitcherOpen(false)}>
          <div
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="switcher-title"
            onClick={(event) => event.stopPropagation()}
          >
            <h3 id="switcher-title">Switch employee record</h3>
            <p>Choose whose profile and records to inspect.</p>
            <ul className="feed">
              {items.map((item) => (
                <li key={getUserId(item)}>
                  <button type="button" className="card clickable" onClick={() => selectEmployee(item)}>
                    <strong>{getFullName(item)}</strong>
                    <p>
                      {item.jobDetails?.designation || 'No designation'} ·{' '}
                      {item.jobDetails?.department || 'No department'}
                    </p>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      ) : null}

      <EditProfileModal
        open={editing}
        profile={selected}
        role="Admin"
        onClose={() => setEditing(false)}
        onSaved={(next) => {
          setSelected(next)
          setItems((current) =>
            current.map((item) => (getUserId(item) === getUserId(next) ? next : item)),
          )
          setEditing(false)
        }}
      />
    </section>
  )
}

export default AdminDashboard
