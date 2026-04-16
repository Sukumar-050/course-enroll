import { startTransition, useDeferredValue, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import Button from '../../components/common/Button.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import GlassCard from '../../components/common/GlassCard.jsx';
import SectionHeading from '../../components/common/SectionHeading.jsx';
import { dashboardService } from '../../services/dashboard.service.js';
import { formatDate } from '../../utils/formatters.js';

export default function UserManagementPage() {
  const [search, setSearch] = useState('');
  const deferredSearch = useDeferredValue(search);
  const [role, setRole] = useState('');
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyUserId, setBusyUserId] = useState('');

  async function loadUsers() {
    try {
      setLoading(true);
      const result = await dashboardService.users({
        search: deferredSearch,
        role,
        limit: 24
      });
      setUsers(result.items);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Unable to load users.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadUsers();
  }, [deferredSearch, role]);

  async function handleUserUpdate(userId, payload) {
    try {
      setBusyUserId(userId);
      const updated = await dashboardService.updateUser(userId, payload);
      setUsers((items) => items.map((item) => (item._id === userId ? updated : item)));
      toast.success('User updated successfully.');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Unable to update user.');
    } finally {
      setBusyUserId('');
    }
  }

  return (
    <div className="space-y-6">
      <SectionHeading
        eyebrow="Administration"
        title="User Management"
        description="Manage learner and instructor roles, control account status, and review platform activity."
      />

      <GlassCard>
        <div className="grid gap-4 md:grid-cols-[1fr_220px]">
          <input
            className="input-shell"
            placeholder="Search by name or email"
            value={search}
            onChange={(event) =>
              startTransition(() => {
                setSearch(event.target.value);
              })
            }
          />
          <select className="input-shell" value={role} onChange={(event) => setRole(event.target.value)}>
            <option value="">All roles</option>
            <option value="student">Student</option>
            <option value="instructor">Instructor</option>
            <option value="admin">Admin</option>
          </select>
        </div>
      </GlassCard>

      {loading ? (
        <EmptyState title="Loading users" description="Account and role data is syncing." />
      ) : users.length ? (
        <div className="grid gap-4 xl:grid-cols-2">
          {users.map((user) => (
            <GlassCard key={user._id}>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="font-display text-2xl text-white">{user.name}</p>
                  <p className="mt-2 text-sm text-slate-300">{user.email}</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <span className="rounded-full bg-emerald-100/10 px-3 py-1 text-xs font-semibold capitalize text-emerald-100">
                      {user.role}
                    </span>
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        user.isActive
                          ? 'bg-amber-300/20 text-amber-200'
                          : 'bg-rose-400/20 text-rose-200'
                      }`}
                    >
                      {user.isActive ? 'Active' : 'Disabled'}
                    </span>
                  </div>
                </div>
                <div className="text-right text-sm text-slate-400">
                  <p>{user.points} points</p>
                  <p className="mt-1">Joined {formatDate(user.createdAt)}</p>
                </div>
              </div>

              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                <select
                  className="input-shell"
                  value={user.role}
                  onChange={(event) => handleUserUpdate(user._id, { role: event.target.value })}
                  disabled={busyUserId === user._id}
                >
                  <option value="student">Student</option>
                  <option value="instructor">Instructor</option>
                  <option value="admin">Admin</option>
                </select>
                <Button
                  variant="secondary"
                  disabled={busyUserId === user._id}
                  onClick={() => handleUserUpdate(user._id, { isActive: !user.isActive })}
                >
                  {user.isActive ? 'Deactivate' : 'Activate'}
                </Button>
              </div>
            </GlassCard>
          ))}
        </div>
      ) : (
        <EmptyState title="No users found" description="Try adjusting the current filters." />
      )}
    </div>
  );
}
