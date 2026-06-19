import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, X, Clock, Inbox, Shield, Server } from 'lucide-react';

import { mockRequests } from '../../data/mockData';
import { useAuth } from '../../contexts/AuthContext';
import Modal from '../../components/Modal';
import TypingEffect from '../../components/effect';

const fmt = (d) =>
  new Date(d).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });

function PendingRequests() {
  const { user } = useAuth();
  const [requests, setRequests] = useState(mockRequests);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [modalType, setModalType] = useState(null);
  const [selected, setSelected] = useState(null);
  const [denyNote, setDenyNote] = useState('');
  const [alert, setAlert] = useState(null);

  const pending = requests.filter(r => {
    if (r.status !== 'PENDING') return false;
    if (typeFilter !== 'ALL' && r.type !== typeFilter) return false;
    if (search) {
      const q = search.toLowerCase();
      return r.user.name.toLowerCase().includes(q) || r.user.email.toLowerCase().includes(q);
    }
    return true;
  });

  const totalPending = requests.filter(r => r.status === 'PENDING').length;
  const close = () => { setModalType(null); setSelected(null); setDenyNote(''); };
  const flash = (msg, type = 'success') => { setAlert({ msg, type }); setTimeout(() => setAlert(null), 3000); };

  const approve = () => {
    const name = selected.user.name;
    setRequests(prev => prev.map(r => r.id === selected.id ? { ...r, status: 'APPROVED', reviewedBy: user.id, reviewedAt: new Date().toISOString() } : r));
    close(); flash(`Request from ${name} approved.`);
  };

  const deny = () => {
    const name = selected.user.name;
    setRequests(prev => prev.map(r => r.id === selected.id ? { ...r, status: 'DENIED', adminNote: denyNote, reviewedBy: user.id, reviewedAt: new Date().toISOString() } : r));
    close(); flash(`Request from ${name} denied.`, 'warning');
  };

  return (
    <>
      <div className="page-header">
        <div className="page-header__content">
          <h1 className="page-header__title">Pending Requests <span className="text-muted text-sm" style={{ fontWeight: 400 }}>({totalPending})</span></h1>
           <p className="page-header__description m-0">
                  <TypingEffect text= "Review and manage incoming access requests" speed={40} />
            </p>
        </div>
      

      {alert && (
        <div className={`alert alert--${alert.type}`}>
          <div className="alert__icon">{alert.type === 'success' ? <Check size={16} /> : <Clock size={16} />}</div>
          <div className="alert__content">{alert.msg}</div>
        </div>
      )}

      <div className="toolbar">
        <div className="toolbar__search">
          <input type="text" className="form-input" placeholder="Search by name or email…" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <div className="toolbar__filter">
          <select className="form-select" value={typeFilter} onChange={e => setTypeFilter(e.target.value)}>
            <option value="ALL">All types</option>
            <option value="VPN">VPN</option>
            <option value="VM">VM</option>
          </select>
        </div>
      </div>
      </div>

      <div className="card">
        <div className="card__body--flush">
          <div className="data-table-wrapper">
            <table className="data-table">
              <thead>
                <tr><th>ID</th><th>User</th><th>Type</th><th>Reason</th><th>Submitted</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {pending.length === 0 ? (
                  <tr><td colSpan={6}>
                    <div className="empty-state">
                      <div className="empty-state__icon"><Inbox size={36} /></div>
                      <h4 className="empty-state__title">No pending requests</h4>
                      <p className="empty-state__description">{search || typeFilter !== 'ALL' ? 'No requests match your filters.' : 'All requests have been reviewed.'}</p>
                    </div>
                  </td></tr>
                ) : pending.map(req => (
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
                      <button className="btn btn--approve btn--sm" onClick={() => { setSelected(req); setModalType('approve'); }}> <Check size={14} /> Approve </button>
                          <button className="btn btn--deny btn--sm" onClick={() => { setSelected(req); setDenyNote(''); setModalType('deny'); }}> <X size={14} /> Deny </button>
                    </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <Modal isOpen={modalType === 'approve'} onClose={close} title="Approve Request"
        footer={<><button className="btn btn--secondary" onClick={close}>Cancel</button><button className="btn btn--success" onClick={approve}><Check size={14} /> Approve</button></>}>
        <p>Approve {selected?.type} request from <strong>{selected?.user.name}</strong>?</p>
      </Modal>

      <Modal isOpen={modalType === 'deny'} onClose={close} title="Deny Request"
        footer={<><button className="btn btn--secondary" onClick={close}>Cancel</button><button className="btn btn--danger" onClick={deny}><X size={14} /> Deny</button></>}>
        <p>Deny request from <strong>{selected?.user.name}</strong>?</p>
        <div className="form-group mt-md">
          <label className="form-label">Reason</label>
          <textarea className="form-textarea" placeholder="Reason for denial…" value={denyNote} onChange={e => setDenyNote(e.target.value)} rows={3} />
        </div>
      </Modal>
    </>
  );
}

export default PendingRequests;
