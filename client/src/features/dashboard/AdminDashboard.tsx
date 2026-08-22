import { useEffect, useMemo, useState } from 'react'
import { EditProfileModal } from '../profile/EditProfileModal'
import '../profile/profile.css'
import { fetchAllEmployees, fetchEmployeeByUserId } from '../profile/employeeApi'
import { ProfileView } from '../profile/ProfileView'
import {
  getFullName,
  getUserId,
  getEmployeeId,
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
  limit: 10,
  total: 0,
  totalPages: 1,
}

/** Returns a CSS class string matching the status badge design system. */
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

export function AdminDashboard({ user }: AdminDashboardProps) {
  const [search, setSearch]       = useState('')
  const [debounced, setDebounced] = useState('')
  const [page, setPage]           = useState(1)
  const [items, setItems]         = useState<EmployeeProfile[]>([])
  const [pagination, setPagination] = useState<PaginationMeta>(EMPTY_PAGINATION)
  const [error, setError]         = useState('')
  const [loading, setLoading]     = useState(false)
  const [selectedId, setSelectedId] = useState('')
  const [selected, setSelected]   = useState<EmployeeProfile | null>(null)
  const [switcherOpen, setSwitcherOpen] = useState(false)
  const [switcherSearch, setSwitcherSearch] = useState('')
  const [editing, setEditing]     = useState(false)

  /* ── Debounce search ──────────────────────────────────────────────── */
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebounced(search.trim())
      setPage(1)
    }, 250)
    return () => window.clearTimeout(timer)
  }, [search])

  /* ── Fetch directory ──────────────────────────────────────────────── */
  // eslint-disable-next-line react/set-state-in-effect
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
      .catch((err) => { if (!cancelled) setError((err as Error).message) })
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [debounced, page, pagination.limit])

  /* ── Fetch selected employee ──────────────────────────────────────── */
  // eslint-disable-next-line react/set-state-in-effect
  useEffect(() => {
    if (!selectedId) { setSelected(null); return }
    let cancelled = false
    fetchEmployeeByUserId(selectedId)
      .then((result) => { if (!cancelled) setSelected(result.data) })
      .catch((err)   => { if (!cancelled) setError((err as Error).message) })
    return () => { cancelled = true }
  }, [selectedId])

  /* ── Summary widgets ──────────────────────────────────────────────── */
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

  const switcherFiltered = useMemo(() => {
    if (!switcherSearch.trim()) return items
    const q = switcherSearch.trim().toLowerCase()
    return items.filter(
      (item) =>
        getFullName(item).toLowerCase().includes(q) ||
        getEmployeeId(item).toLowerCase().includes(q) ||
        item.jobDetails?.designation?.toLowerCase().includes(q) ||
        item.jobDetails?.department?.toLowerCase().includes(q),
    )
  }, [items, switcherSearch])

  return (
    <section className="dash">
      <p className="dash-kicker">Admin workspace</p>
      <h1>Company dashboard</h1>
      <p>
        Directory, employee switcher, and org-level signals
        {user?.email ? ` · ${user.email}` : ''}.
      </p>

      {error ? <p className="dash-error">{error}</p> : null}

      {/* ── Summary widgets ──────────────────────────────────────────── */}
      <div className="dash-grid">
        <article className="card" id="widget-headcount">
          <p className="label">Total headcount</p>
          <div className="stat">{pagination.total}</div>
          <p>Employee profiles on file</p>
        </article>
        <article className="card" id="widget-attendance">
          <p className="label">Company-wide attendance</p>
          <div className="stat">{presentToday}</div>
          <p>Active on this page · {onLeave} on leave</p>
        </article>
        <article className="card" id="widget-leave">
          <p className="label">Pending leave approvals</p>
          <div className="stat">{onLeave}</div>
          <p>Awaiting the leave module for live queue</p>
        </article>
      </div>

      {/* ── Toolbar ──────────────────────────────────────────────────── */}
      <div className="toolbar">
        <input
          type="search"
          id="employee-search"
          placeholder="🔍  Search by Emp ID, Name, Dept…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          aria-label="Search employees"
        />
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <select
            id="employee-switcher-select"
            value={selectedId}
            onChange={(e) => setSelectedId(e.target.value)}
            aria-label="Switch employee profile"
          >
            <option value="">Quick-switch employee…</option>
            {items.map((item) => (
              <option key={getUserId(item)} value={getUserId(item)}>
                {getEmployeeId(item)} — {getFullName(item)}
              </option>
            ))}
          </select>
          <button
            id="open-switcher-modal"
            type="button"
            className="btn-switcher"
            onClick={() => setSwitcherOpen(true)}
          >
            👥 Browse all
          </button>
        </div>
      </div>

      {/* ── Directory table ───────────────────────────────────────────── */}
      <div className="table-wrap">
        <table className="directory" id="employee-directory">
          <thead>
            <tr>
              <th>Emp ID</th>
              <th>Name</th>
              <th>Designation</th>
              <th>Department</th>
              <th>Status</th>
              <th>Phone</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {items.length === 0 ? (
              <tr>
                <td colSpan={6} style={{ textAlign: 'center', padding: '28px', color: 'var(--text)' }}>
                  {loading ? '⏳ Loading directory…' : '🔍 No employees found.'}
                </td>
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
                    <td>
                      <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.85em', color: 'var(--text-muted)' }}>
                        {getEmployeeId(item)}
                      </span>
                    </td>
                    <td>
                      <strong style={{ color: 'var(--text-h)', fontWeight: 600 }}>
                        {getFullName(item)}
                      </strong>
                    </td>
                    <td>{item.jobDetails?.designation || '—'}</td>
                    <td>{item.jobDetails?.department || '—'}</td>
                    <td>
                      <span className={statusClass(item.jobDetails?.employmentStatus)}>
                        {item.jobDetails?.employmentStatus || '—'}
                      </span>
                    </td>
                    <td>{item.contactInfo?.phone || '—'}</td>
                    <td onClick={(e) => e.stopPropagation()}>
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        onClick={() => selectEmployee(item)}
                      >
                        View
                      </button>
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>

      {/* ── Pagination ────────────────────────────────────────────────── */}
      <div className="pagination">
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          disabled={page <= 1}
          onClick={() => setPage((v) => v - 1)}
        >
          ← Prev
        </button>
        <span>Page {pagination.page} of {pagination.totalPages}</span>
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          disabled={page >= pagination.totalPages}
          onClick={() => setPage((v) => v + 1)}
        >
          Next →
        </button>
      </div>

      {/* ── Selected employee profile ─────────────────────────────────── */}
      {selected ? (
        <div className="card" style={{ marginTop: 24 }}>
          <ProfileView profile={selected} role="Admin" onEdit={() => setEditing(true)} />
        </div>
      ) : null}

      {/* ── Employee Switcher modal ───────────────────────────────────── */}
      {switcherOpen ? (
        <div
          className="modal-backdrop"
          role="presentation"
          onClick={() => setSwitcherOpen(false)}
        >
          <div
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="switcher-title"
            onClick={(e) => e.stopPropagation()}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: 16,
              }}
            >
              <h3 id="switcher-title">👥 Switch employee record</h3>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => setSwitcherOpen(false)}
              >
                ✕ Close
              </button>
            </div>
            <p className="muted" style={{ marginBottom: 14 }}>
              Choose whose profile and records to inspect.
            </p>
            <input
              type="search"
              id="switcher-search"
              placeholder="Filter by name, role, department…"
              value={switcherSearch}
              onChange={(e) => setSwitcherSearch(e.target.value)}
              style={{
                width: '100%',
                marginBottom: 16,
                font: '0.9rem var(--sans)',
                border: '1px solid var(--border-strong)',
                borderRadius: 'var(--radius-sm)',
                padding: '9px 12px',
                background: 'var(--bg)',
                color: 'var(--text-h)',
                outline: 'none',
              }}
            />
            <ul className="feed" style={{ maxHeight: 340, overflowY: 'auto' }}>
              {switcherFiltered.length === 0 ? (
                <li style={{ color: 'var(--text)' }}>No matches found.</li>
              ) : (
                switcherFiltered.map((item) => (
                  <li key={getUserId(item)} style={{ borderLeft: 'none', padding: 0 }}>
                    <button
                      type="button"
                      className="card clickable"
                      style={{ marginBottom: 6 }}
                      onClick={() => { selectEmployee(item); setSwitcherSearch('') }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: 12,
                        }}
                      >
                        <div>
                          <strong style={{ color: 'var(--text-h)' }}>{getFullName(item)}</strong>
                          <span style={{ marginLeft: 8, fontFamily: 'var(--font-mono)', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                            {getEmployeeId(item)}
                          </span>
                          <p style={{ fontSize: '0.85rem', marginTop: 2 }}>
                            {item.jobDetails?.designation || 'No designation'} ·{' '}
                            {item.jobDetails?.department || 'No department'}
                          </p>
                        </div>
                        <span className={statusClass(item.jobDetails?.employmentStatus)}>
                          {item.jobDetails?.employmentStatus || 'Unknown'}
                        </span>
                      </div>
                    </button>
                  </li>
                ))
              )}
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
