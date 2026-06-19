import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Shield, Plus, Copy, Check, ExternalLink, Clock, CheckCircle, XCircle, Key } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { mockRequests } from '../../data/mockData';
import StatusBadge from '../../components/StatusBadge';
import TypingEffect from '../../components/effect';

function VpnRequestsPage() {
  const { user, isAdmin } = useAuth();
  const [copiedId, setCopiedId] = useState(null);

  const requests = (isAdmin
    ? mockRequests
    : mockRequests.filter(r => r.userId === user?.id)
  ).filter(r => r.type === 'VPN')
   .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  const count = (s) => requests.filter(r => r.status === s).length;
  const approved = requests.filter(r => r.status === 'APPROVED' && r.vpnInvitation);

  const fmt = (d) =>
    new Date(d).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });

  const copy = async (text, id) => {
    try { await navigator.clipboard.writeText(text); setCopiedId(id); setTimeout(() => setCopiedId(null), 2000); } catch {}
  };

  return (
    <>
      <div className="page-header">
        <div className="page-header__content">
          <h1 className="page-header__title">VPN Access</h1>
          <p className="page-header__description m-0">
            <TypingEffect text= "Manage your Netbird VPN access requests" speed={40} />
            </p>
        </div>
        <Link to="/vpn/new" className="btn btn--primary btn-hover-invert d-inline-flex align-items-center gap-2">
            <Plus size={16} /> <span>New Request</span>
        </Link>
      </div>

      {isAdmin && (
        <div className="stat-cards stat-cards--4">
          {[
            { label: 'Total', value: requests.length, icon: Shield, v: 'primary' },
            { label: 'Approved', value: count('APPROVED'), icon: CheckCircle, v: 'success' },
            { label: 'Pending', value: count('PENDING'), icon: Clock, v: 'warning' },
            { label: 'Denied', value: count('DENIED'), icon: XCircle, v: 'danger' },
          ].map(s => (
            <div className="stat-card" key={s.label}>
              <div className={`stat-card__icon stat-card__icon--${s.v}`}><s.icon size={18} /></div>
              <div className="stat-card__info">
                <div className="stat-card__label">{s.label}</div>
                <div className="stat-card__value">{s.value}</div>
              </div>
            </div>
          ))}
        </div>
      )}

      {approved.length > 0 && (
        <div className="card card--featured mb-lg">
          <div className="card__header"><span className="card__title">Active Invitations</span></div>
          <div className="card__body">
            {approved.map(req => (
              <div key={req.id} className="invite-item">
                <div className="invite-item__header">
                  <div className="invite-item__title">
                    <span>Setup Key / Invitation Link</span>
                  </div>
                  <div className="invite-item__meta">
                    <StatusBadge status="APPROVED" />
                    <span className="text-muted text-sm">Expires: {fmt(req.vpnInvitation.expiresAt)}</span>
                  </div>
                </div>
                <div className="invite-link-box">
                  <input 
                    type="text" 
                    readOnly 
                    className="invite-link-box__input" 
                    value={req.vpnInvitation.inviteLink} 
                  />
                  <button 
                    className="invite-link-box__copy" 
                    onClick={() => copy(req.vpnInvitation.inviteLink, req.id)}
                  >
                    {copiedId === req.id ? <><Check size={14} /> Copied</> : <><Copy size={14} /> Copy</>}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {approved.length > 0 && (
        <div className="card mb-lg">
          <div className="card__header">
            <span className="card__title">How to Connect</span>
          </div>
          <div className="card__body">
            <div className="steps">
              <div className="step">
                <div className="step__indicator">1</div>
                <div className="step__content">
                  <div className="step__title">Download Netbird</div>
                  <div className="step__description">
                    Install the Netbird client for your operating system from <a href="https://netbird.io/docs/getting-started/installation" target="_blank" rel="noopener noreferrer" style={{ color: '#2563eb' }}>netbird.io/download</a>.
                  </div>
                </div>
              </div>

              <div className="step">
                <div className="step__indicator">2</div>
                <div className="step__content">
                  <div className="step__title">Run the Client</div>
                  <div className="step__description">
                    Open your terminal or command prompt and run <code style={{ color: '#2563eb' }}>netbird up</code>.
                  </div>
                </div>
              </div>

              <div className="step">
                <div className="step__indicator">3</div>
                <div className="step__content">
                  <div className="step__title">Authenticate</div>
                  <div className="step__description">
                    When prompted to log in, you will be redirected to the browser. If you prefer using a setup key, you can extract it from the invitation link above.
                  </div>
                </div>
              </div>

              <div className="step">
                <div className="step__indicator">4</div>
                <div className="step__content">
                  <div className="step__title">Verify Connection</div>
                  <div className="step__description">
                    Run <code style={{ color: '#2563eb' }}>netbird status</code> to confirm you are connected to the Syntesa Cloud network.
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="card">
        <div className="card__header">
          <span className="card__title">All Requests</span>
          <span className="text-sm text-muted">{requests.length}</span>
        </div>
        <div className="card__body--flush">
          {requests.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state__icon"><Shield size={44} /></div>
              <h3 className="empty-state__title">No VPN requests</h3>
              <p className="empty-state__description">Submit a request to get a Netbird VPN invitation link.</p>
              <Link to="/vpn/new" className="btn btn--primary"><Plus size={16} /> New Request</Link>
            </div>
          ) : (
            <div className="data-table-wrapper">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Status</th>
                    <th>Reason</th>
                    <th>Submitted</th>
                    {isAdmin && <th>Requester</th>}
                    <th>Admin Note</th>
                  </tr>
                </thead>
                <tbody>
                  {requests.map(req => (
                    <tr key={req.id}>
                      <td>
                        <Link to={`/vpn/${req.id}`} style={{ color: 'inherit', textDecoration: 'none' }}>
                          <code className="text-mono text-sm" style={{ cursor: 'pointer' }}>{req.id}</code>
                        </Link>
                      </td>
                      <td><StatusBadge status={req.status} /></td>
                      <td className="data-table__reason"><div className="data-table__reason-text">{req.reason}</div></td>
                      <td className="timestamp">{fmt(req.createdAt)}</td>
                      {isAdmin && (
                        <td>
                          <div className="user-info">
                            <div className="user-info__avatar">{req.user.name.charAt(0)}</div>
                            <div className="user-info__details">
                              <div className="user-info__name">{req.user.name}</div>
                              <div className="user-info__email">{req.user.email}</div>
                            </div>
                          </div>
                        </td>
                      )}
                      <td className="text-sm">{req.adminNote || <span className="text-muted">—</span>}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

export default VpnRequestsPage;
