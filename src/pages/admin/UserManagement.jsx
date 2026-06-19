import { useState, useMemo } from 'react';
import { Users, ShieldCheck, Shield } from 'lucide-react';

import { mockUsers, mockRequests } from '../../data/mockData';
import { useAuth } from '../../contexts/AuthContext';
import RoleBadge from '../../components/RoleBadge';
import Modal from '../../components/Modal';
import TypingEffect from '../../components/effect';

const fmt = (d) =>
  new Date(d).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });

function UserManagement() {
  const { user: me } = useAuth();
  const [users, setUsers] = useState(mockUsers);
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState(false);
  const [selected, setSelected] = useState(null);

  const reqCounts = useMemo(() => {
    const c = {};
    mockRequests.forEach(r => { c[r.userId] = (c[r.userId] || 0) + 1; });
    return c;
  }, []);

  const filtered = users.filter(u => {
    if (!search) return true;
    const q = search.toLowerCase();
    return u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q);
  });

  const toggle = () => {
    setUsers(prev => prev.map(u => u.id === selected.id ? { ...u, role: u.role === 'ADMIN' ? 'USER' : 'ADMIN' } : u));
    setModal(false); setSelected(null);
  };

  const newRole = selected?.role === 'ADMIN' ? 'USER' : 'ADMIN';

  return (
    <>
      <div className="page-header">
        <div className="page-header__content">
          <h1 className="page-header__title">User Management</h1>
           <p className="page-header__description m-0">
              <TypingEffect text= "Manage portal users and roles" speed={40} />
            </p>
        </div>
      

      <div className="page-header__actions">
      <div className="toolbar">
        <div className="toolbar__search">
          <input type="text" className="form-input" placeholder="Search users…" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
      </div>
      </div>
      </div>

      <div className="card">
        <div className="card__body--flush">
          <div className="data-table-wrapper">
            <table className="data-table">
              <thead>
                <tr><th>User</th><th>Email</th><th>Role</th><th>Registered</th><th>Requests</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr><td colSpan={6}>
                    <div className="empty-state">
                      <div className="empty-state__icon"><Users size={36} /></div>
                      <h4 className="empty-state__title">No users found</h4>
                    </div>
                  </td></tr>
                ) : filtered.map(u => (
                  <tr key={u.id}>
                    <td>
                      <div className="user-info">
                        <div className="user-info__avatar">{u.name.charAt(0)}</div>
                        <div className="user-info__details"><div className="user-info__name">{u.name}</div></div>
                      </div>
                    </td>
                    <td className="text-sm">{u.email}</td>
                    <td><RoleBadge role={u.role} /></td>
                    <td className="timestamp">{fmt(u.createdAt)}</td>
                    <td>{reqCounts[u.id] || 0}</td>
                    <td>
                      <button className={`btn btn--sm ${u.role === 'USER' ? 'btn--make-admin' : 'btn--remove-admin'}`} onClick={() => { setSelected(u); setModal(true); }} disabled={u.id === me?.id}
                        title={u.id === me?.id ? 'Cannot change own role' : ''}>
                        {u.role === 'USER' ? <><ShieldCheck size={14} /> Make Admin</> : <><Shield size={14} /> Remove Admin</>}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <Modal isOpen={modal} onClose={() => setModal(false)} title="Change Role"
        footer={<><button className="btn btn--secondary" onClick={() => setModal(false)}>Cancel</button><button className="btn btn--primary" onClick={toggle}>Confirm</button></>}>
        <p>Change <strong>{selected?.name}</strong> from <RoleBadge role={selected?.role || 'USER'} /> to <RoleBadge role={newRole} />?</p>
      </Modal>
    </>
  );
}

export default UserManagement;
