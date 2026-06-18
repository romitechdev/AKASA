import { useState } from 'react';
import { ArrowRight, Server, Shield } from 'lucide-react';
import { Link } from 'react-router-dom';
import { FileText, Clock, CheckCircle, XCircle, Users, Server as ServerIcon } from 'lucide-react';
import { mockUsers, mockRequests } from '../../data/mockData';
import { useAuth } from '../../contexts/AuthContext';
import StatusBadge from '../../components/StatusBadge';
import Modal from '../../components/Modal';
import TypingEffect from '../../components/effect';

const fmt = (d) =>
  new Date(d).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });

function AdminDashboard() {
  const { user } = useAuth();
  const [requests, setRequests] = useState(mockRequests);
  const [modalType, setModalType] = useState(null);
  const [selected, setSelected] = useState(null);
  const [denyNote, setDenyNote] = useState('');

  const pending = requests.filter(r => r.status === 'PENDING');

  const stats = [
    { label: 'Total Requests', value: requests.length, icon: FileText, v: 'primary' },
    { label: 'Pending', value: pending.length, icon: Clock, v: 'warning' },
    { label: 'Approved', value: requests.filter(r => r.status === 'APPROVED').length, icon: CheckCircle, v: 'success' },
    { label: 'Denied', value: requests.filter(r => r.status === 'DENIED').length, icon: XCircle, v: 'danger' },
    { label: 'Users', value: mockUsers.length, icon: Users, v: 'users' },
  ];

  const close = () => { setModalType(null); setSelected(null); setDenyNote(''); };

  const approve = () => {
    setRequests(prev => prev.map(r => r.id === selected.id ? { ...r, status: 'APPROVED', reviewedBy: user.id, reviewedAt: new Date().toISOString() } : r));
    close();
  };

  const deny = () => {
    setRequests(prev => prev.map(r => r.id === selected.id ? { ...r, status: 'DENIED', adminNote: denyNote, reviewedBy: user.id, reviewedAt: new Date().toISOString() } : r));
    close();
  };

  const [hoverViewAll, setHoverViewAll] = useState(false);

  return (
    <>
      <div className="page-header">
        <div className="page-header__content">
          <h1 className="page-header__title">Admin Dashboard</h1>
          <p className="page-header__description m-0">
            <TypingEffect text="Overview of requests and users" speed={40} />
          </p>
        </div>
      </div>

      <div className="stat-cards stat-cards--5">
        {stats.map(s => (
          <div className="stat-card" key={s.label}>
            <div className={`stat-card__icon stat-card__icon--${s.v}`}><s.icon size={18} /></div>
            <div className="stat-card__info">
              <div className="stat-card__label">{s.label}</div>
              <div className="stat-card__value">{s.value}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="card">
        <div className="card__header">
          <span className="card__title">Pending Requests</span>
          <Link to="/admin/requests"
            className="btn btn--link fs-6 d-inline-flex align-items-center text-decoration-none"
            onMouseEnter={() => setHoverViewAll(true)}
            onMouseLeave={() => setHoverViewAll(false)}>
            View all
            <ArrowRight
              size={12}
              className="d-inline-block align-middle"
              style={{
                transition: 'transform 0.2s ease-in-out',
                transform: hoverViewAll ? 'translateX(3px)' : 'translateX(0)'
              }}
            />
          </Link>
        </div>

        <div className="card__body--flush">
          <div className="data-table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>User</th>
                  <th>Type</th>
                  <th>Reason</th>
                  <th>Submitted</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {pending.length === 0 ? (
                  <tr><td colSpan={6}><div className="data-table__empty"><CheckCircle size={32} style={{ color: 'var(--pf-t--global--color--status--success)', marginBottom: 8 }} /><br />All caught up — no pending requests.</div></td></tr>
                ) : (
                  pending.map(req => (
                    <tr key={req.id}>
                      <td>
                        <Link to={`/admin/requests/${req.id}`} style={{ color: 'var(--kb-blue)', textDecoration: 'none' }}>
                          <code className="text-mono text-sm" style={{ color: 'var(--kb-blue)' }}>{req.id}</code>
                        </Link>
                      </td>
                      <td>
                        <div className="user-info">
                          <div className="user-info__avatar">{req.user.name.charAt(0)}</div>
                          <div className="user-info__details">
                            <div className="user-info__name">{req.user.name}</div>
                            <div className="user-info__email">{req.user.email}</div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className={`badge badge--${req.type.toLowerCase()}`}>
                          {req.type === 'VPN' ? <Shield size={12} /> : <Server size={12} />}
                          {' '}{req.type}
                        </span>
                      </td>
                      <td className="data-table__reason"><div className="data-table__reason-text">{req.reason}</div></td>
                      <td className="timestamp">{fmt(req.createdAt)}</td>
                      <td>
                        <div className="data-table__actions">
                          <button className="btn btn--approve btn--sm" onClick={() => { setSelected(req); setModalType('approve'); }}>
                            <CheckCircle size={14} /> Approve
                          </button>
                          <button className="btn btn--deny btn--sm" onClick={() => { setSelected(req); setDenyNote(''); setModalType('deny'); }}>
                            <XCircle size={14} /> Deny
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <Modal isOpen={modalType === 'approve'} onClose={close} title="Approve Request"
        footer={<><button className="btn btn--secondary" onClick={close}>Cancel</button><button className="btn btn--primary" onClick={approve}><CheckCircle size={14} /> Approve</button></>}>
        <p>Approve {selected?.type} request from <strong>{selected?.user.name}</strong>?</p>
      </Modal>

      <Modal isOpen={modalType === 'deny'} onClose={close} title="Deny Request"
        footer={<><button className="btn btn--secondary" onClick={close}>Cancel</button><button className="btn btn--danger" onClick={deny}><XCircle size={14} /> Deny</button></>}>
        <p>Deny request from <strong>{selected?.user.name}</strong>?</p>
        <div className="form-group mt-md">
          <label className="form-label">Reason</label>
          <textarea className="form-textarea" placeholder="Reason for denial…" value={denyNote} onChange={e => setDenyNote(e.target.value)} rows={3} />
        </div>
      </Modal>
    </>
  );
}

export default AdminDashboard;
