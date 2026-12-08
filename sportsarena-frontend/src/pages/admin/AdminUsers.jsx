import { useMemo, useState } from 'react';
import { Search, Users } from 'lucide-react';
import EmptyState from '../../components/EmptyState';
import ErrorState from '../../components/ErrorState';
import { PageLoader } from '../../components/Loader';
import PageHeader from '../../components/PageHeader';
import StatusBadge from '../../components/StatusBadge';
import useAsync from '../../hooks/useAsync';
import useDocumentTitle from '../../hooks/useDocumentTitle';
import { getUsers } from '../../services/adminService';
import { initials, pluralize } from '../../utils/format';

export default function AdminUsers() {
  useDocumentTitle('Manage users');
  const { data: users, loading, error, reload } = useAsync(() => getUsers(), []);
  const [q, setQ] = useState('');
  const [role, setRole] = useState('');

  const visible = useMemo(() => {
    const term = q.trim().toLowerCase();
    return (users || [])
      .filter((u) => !role || u.role === role)
      .filter((u) => !term || [u.name, u.email, u.phone].some((v) => v && v.toLowerCase().includes(term)));
  }, [users, q, role]);

  return (
    <>
      <PageHeader title="Users" subtitle="Everyone with an account on SportsArena." />

      <div className="toolbar">
        <div className="input-icon">
          <Search size={17} />
          <input type="search" placeholder="Search by name, email or phone" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search users" />
        </div>
        <select value={role} onChange={(e) => setRole(e.target.value)} aria-label="Filter by role" className="select-sm">
          <option value="">All roles</option>
          <option value="USER">Customers</option>
          <option value="ADMIN">Admins</option>
        </select>
      </div>

      {loading && !users ? (
        <PageLoader label="Loading users" />
      ) : error ? (
        <ErrorState error={error} onRetry={reload} title="Users could not be loaded" />
      ) : visible.length === 0 ? (
        <EmptyState icon={Users} title="No users found" message="No accounts match this search." />
      ) : (
        <>
          <p className="result-count">{pluralize(visible.length, 'user')}</p>
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>User</th><th>Email</th><th>Phone</th><th>Role</th></tr></thead>
              <tbody>
                {visible.map((u) => (
                  <tr key={u.id}>
                    <td><div className="cell-media"><span className="avatar">{initials(u.name)}</span><strong>{u.name}</strong></div></td>
                    <td>{u.email}</td>
                    <td>{u.phone || <span className="muted">Not provided</span>}</td>
                    <td><StatusBadge status={u.role} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </>
  );
}
