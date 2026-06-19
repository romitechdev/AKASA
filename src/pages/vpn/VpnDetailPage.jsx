import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Shield, Server, Clock, User, Info, Lock, Check, X, Key, HardDrive, Pencil, Mail, Hash, Calendar, FileText, Tag, Eye, Terminal, Network, Globe, Monitor } from 'lucide-react';
import { mockRequests } from '../../data/mockData';
import { useAuth } from '../../contexts/AuthContext';
import Modal from '../../components/Modal';
import RoleBadge from '../../components/RoleBadge';
import StatusBadge from '../../components/StatusBadge';

const fmt = (d) =>
  new Date(d).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });

function generateToken() {
  const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
  let result = 'nb-';
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 4; j++) result += chars[Math.floor(Math.random() * chars.length)];
  }
  return result;
}

function VpnDetailPage() {
  const { id } = useParams();
  const { user, isAdmin } = useAuth();
  const [requests, setRequests] = useState(mockRequests);
  const [modalType, setModalType] = useState(null);
  const [denyNote, setDenyNote] = useState('');
  const [generatedData, setGeneratedData] = useState(null);
  const [alert, setAlert] = useState(null);
  const [copiedField, setCopiedField] = useState(null);

  const request = requests.find((r) => r.id === id);

  const copyToClipboard = (text, field) => {
    navigator.clipboard.writeText(text);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const flash = (msg, type = 'success') => {
    setAlert({ msg, type });
    setTimeout(() => setAlert(null), 3000);
  };

  const handleApprove = () => {
    if (!request) return;
    const newStatus = 'APPROVED';
    const now = new Date().toISOString();
    const token = generateToken();
    setGeneratedData({ token, inviteLink: `https://vpn.syntesa.net/invite?token=${token}` });

    setRequests((prev) =>
      prev.map((r) =>
        r.id === request.id
          ? { ...r, status: newStatus, reviewedBy: user.id, reviewedAt: now, vpnInvitation: { id: `inv-${Date.now()}`, inviteToken: token, inviteLink: `https://vpn.syntesa.net/invite?token=${token}`, expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), createdAt: now, blocked: false } }
          : r
      )
    );
    setModalType(null);
    flash(`VPN request from ${request.user.name} approved.`);
  };

  const handleDeny = () => {
    if (!request) return;
    const now = new Date().toISOString();
    setRequests((prev) =>
      prev.map((r) =>
        r.id === request.id
          ? { ...r, status: 'DENIED', adminNote: denyNote, reviewedBy: user.id, reviewedAt: now }
          : r
      )
    );
    setModalType(null);
    setDenyNote('');
    flash('VPN request from ' + request.user.name + ' denied.', 'warning');
  };

  const handleDelete = () => {
    setRequests(prev => prev.filter(r => r.id !== request.id));
    setModalType(null);
    flash('VPN request from ' + request.user.name + ' deleted.', 'danger');
  };

  const toggleBlock = () => {
    setRequests(prev =>
      prev.map(r =>
        r.id === request.id
          ? {
              ...r,
              vpnInvitation: r.vpnInvitation
                ? { ...r.vpnInvitation, blocked: !r.vpnInvitation.blocked }
                : null,
            }
          : r
      )
    );
    setModalType(null);
    const newStatus = !isBlocked ? 'blocked' : 'unblocked';
    flash('VPN request ' + newStatus + ' for ' + request.user.name + '.', isBlocked ? 'success' : 'warning');
  };

  const statusBadgeClass = (status) => {
    switch (status) {
      case 'PENDING': return 'badge--pending';
      case 'APPROVED': return 'badge--approved';
      case 'DENIED': return 'badge--denied';
      default: return 'badge--info';
    }
  };

  const StatusBadgeCustom = ({ status, size = 12 }) => {
    const icons = {
      PENDING: <Clock size={size} />,
      APPROVED: <Check size={size} />,
      DENIED: <X size={size} />,
    };
    return (
      <span className={`badge ${statusBadgeClass(status)}`}>
        {icons[status]}
        {status}
      </span>
    );
  };

  const TypeBadge = ({ type, size = 12 }) => {
    const icons = {
      VPN: <Shield size={size} />,
      VM: <Server size={size} />,
    };
    return (
      <span className="badge badge--info">
        {icons[type]}
        {type}
      </span>
    );
  };

  const CopyableField = ({ label, value, field }) => (
    <div className="c-row">
      <div className="c-row__label">
        {label}
      </div>
      <div className="c-row__value" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <code className="text-mono text-sm" style={{ flex: 1 }}>{value}</code>
        <button
          className="btn btn--sm"
          style={{ padding: '4px 8px', fontSize: '0.65rem', minWidth: 'auto' }}
          onClick={() => copyToClipboard(value, field)}
          title="Copy"
        >
          {copiedField === field ? <Check size={12} /> : <Eye size={12} />}
        </button>
      </div>
    </div>
  );

  const isLocked = !isAdmin;
  const isPending = request?.status === 'PENDING';
  const isApproved = request?.status === 'APPROVED';
  const isDenied = request?.status === 'DENIED';
  const vpn = request?.vpnInvitation;
  const isBlocked = vpn?.blocked || false;

  const renderVpnApprovedDetails = () => {
    if (!vpn) return null;
    return (
      <>
        <div className="detail-section__title"><Network size={12} /> VPN CONFIGURATION</div>
        <div className="c-row">
          <div className="c-row__label"><Shield size={12} /> Target System</div>
          <div className="c-row__value">
            <span className="badge badge--info">Netbird VPN</span>
          </div>
        </div>
        <div className="c-row">
          <div className="c-row__label"><Key size={12} /> Invite Token</div>
          <div className="c-row__value">
            <code className="text-mono text-sm">{vpn.inviteToken}</code>
          </div>
        </div>
        <div className="c-row">
          <div className="c-row__label"><Globe size={12} /> Invite Link</div>
          <div className="c-row__value">
            <code className="text-mono text-sm" style={{ wordBreak: 'break-all' }}>{vpn.inviteLink}</code>
          </div>
        </div>
        {vpn.expiresAt && (
          <div className="c-row">
            <div className="c-row__label"><Clock size={12} /> Token Expires</div>
            <div className="c-row__value">
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem' }}>{fmt(vpn.expiresAt)}</span>
            </div>
          </div>
        )}
      </>
    );
  };

  const renderVpnPendingDetails = () => (
    <>
      <div className="c-row">
        <div className="c-row__label">
          <Shield size={12} />
          Target System
        </div>
        <div className="c-row__value">
          <span className="badge badge--info">Netbird VPN</span>
        </div>
      </div>
      <div className="c-row">
        <div className="c-row__label">
          <Network size={12} />
          Protocol
        </div>
        <div className="c-row__value">
          <span className="text-mono text-sm">WireGuard-based</span>
        </div>
      </div>
      <div className="c-row">
        <div className="c-row__label">
          <Monitor size={12} />
          Access Type
        </div>
        <div className="c-row__value">
          <span className="text-mono text-sm">Full network access via VPN tunnel</span>
        </div>
      </div>
    </>
  );

  if (!request) {
    return (
      <div className="card">
        <div className="card__body" style={{ textAlign: 'center', padding: '80px 24px' }}>
          <h3 style={{ marginBottom: '8px' }}>VPN Request Not Found</h3>
          <p style={{ color: 'var(--kb-text-secondary)' }}>No VPN request with ID <code className="text-mono">{id}</code> exists.</p>
          <Link to="/vpn" className="btn btn--secondary mt-md">
            <ArrowLeft size={14} /> Back to VPN
          </Link>
        </div>
      </div>
    );
  }

  return (
    <>
      {alert && (
        <div className={`alert alert--${alert.type}`}>
          <div className="alert__icon">
            {alert.type === 'success' ? <Check size={16} /> : <X size={16} />}
          </div>
          <div className="alert__content">{alert.msg}</div>
        </div>
      )}

      <div className="detail-split">
        {/* LEFT COLUMN: Requester & Justification */}
        <div className="detail-split__left">
          {/* Requester Profile */}
          <div className="detail-panel">
            <div className="detail-panel__header">
              <User size={12} />
              Requester Information
            </div>
            <div className="requester-details">
              <div className="user-info" style={{ marginBottom: '12px' }}>
                <div className="user-info__avatar">{request.user.name.charAt(0)}</div>
                <div className="user-info__details">
                  <div className="user-info__name">{request.user.name}</div>
                  <div className="user-info__email">{request.user.email}</div>
                </div>
              </div>
              <div className="requester-details__row">
                <span className="requester-details__label"><Hash size={12} /> User ID</span>
                <span className="requester-details__value"><code className="text-mono text-sm">{request.userId}</code></span>
              </div>
              <div className="requester-details__row">
                <span className="requester-details__label"><Mail size={12} /> Email</span>
                <span className="requester-details__value"><code className="text-mono text-sm">{request.user.email}</code></span>
              </div>
              <div className="requester-details__row">
                <span className="requester-details__label"><Tag size={12} /> Role</span>
                <span className="requester-details__value"><RoleBadge userId={request.userId} /></span>
              </div>
              <div className="requester-details__row">
                <span className="requester-details__label"><Calendar size={12} /> Registered</span>
                <span className="requester-details__value" style={{ fontFamily: 'var(--font-mono)', fontSize: '0.75rem' }}>{fmt(request.user.createdAt)}</span>
              </div>
            </div>
          </div>

          {/* Request Summary */}
          <div className="detail-panel">
            <div className="detail-panel__header">
              <Info size={12} />
              Request Summary
            </div>
            <div className="requester-details">
              <div className="requester-details__row">
                <span className="requester-details__label"><FileText size={12} /> Request ID</span>
                <span className="requester-details__value"><code className="text-mono text-sm">{request.id}</code></span>
              </div>
              <div className="requester-details__row">
                <span className="requester-details__label"><Tag size={12} /> Type</span>
                <span className="requester-details__value"><TypeBadge type={request.type} size={10} /></span>
              </div>
              <div className="requester-details__row">
                <span className="requester-details__label"><Eye size={12} /> Status</span>
                <span className="requester-details__value"><StatusBadgeCustom status={request.status} size={10} /></span>
              </div>
              <div className="requester-details__row">
                <span className="requester-details__label"><Calendar size={12} /> Submitted</span>
                <span className="requester-details__value" style={{ fontFamily: 'var(--font-mono)', fontSize: '0.75rem' }}>{fmt(request.createdAt)}</span>
              </div>
            </div>
          </div>

          {/* Justification */}
          <div className="detail-panel">
            <div className="detail-panel__header">
              <Info size={12} />
              Justification / Purpose
            </div>
            <div className="detail-panel__body" style={{ padding: '10px 14px', fontSize: '0.82rem', lineHeight: '1.5', color: 'var(--kb-text-primary)' }}>
              {request.reason}
            </div>
          </div>

          {/* Submitted Time */}
          <div className="detail-panel">
            <div className="detail-panel__header">
              <Clock size={12} />
              Submitted
            </div>
            <div className="detail-panel__body" style={{ padding: '10px 14px', fontFamily: 'var(--font-mono)', fontSize: '0.8rem', color: 'var(--kb-text-muted)' }}>
              {fmt(request.createdAt)}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Technical Specs */}
        <div className="detail-split__right">
          {request.type === 'VPN' && (
            <div className="detail-panel">
              <div className="detail-panel__header">
                <Shield size={12} />
                VPN Configuration & Network Access
              </div>
              <div className="detail-panel__body">
                {isApproved ? renderVpnApprovedDetails() : renderVpnPendingDetails()}
              </div>
              {isApproved && vpn && (
                <div className="requester-details" style={{ padding: '10px 14px' }}>
                  <div className="requester-details__row">
                    <span className="requester-details__label">Blocked User</span>
                    <span className="requester-details__value">
                      <span className={`badge ${isBlocked ? 'badge--denied' : 'badge--approved'}`}>
                        {isBlocked ? 'Yes' : 'No'}
                      </span>
                    </span>
                  </div>
                  <div className="requester-details__row">
                    <span className="requester-details__label">Last Login</span>
                    <span className="requester-details__value" style={{ fontFamily: 'var(--font-mono)', fontSize: '0.75rem' }}>
                      {vpn?.lastLogin ? fmt(vpn.lastLogin) : 'Never'}
                    </span>
                  </div>
                  <div className="requester-details__row">
                    <span className="requester-details__label">Status</span>
                    <span className="requester-details__value">
                      <span className={`badge ${isBlocked ? 'badge--denied' : 'badge--approved'}`}>
                        {isBlocked ? 'Blocked' : 'Active'}
                      </span>
                    </span>
                  </div>
                </div>
              )}
              {isPending && !isLocked && (
                <div className="detail-actions__buttons">
                  <button
                    className="btn btn--approve-detail"
                    onClick={() => { setModalType('approve'); setGeneratedData(null); }}
                  >
                    <Check size={14} /> Approve
                  </button>
                  <button
                    className="btn btn--deny-detail"
                    onClick={() => { setModalType('deny'); setDenyNote(''); }}
                  >
                    <X size={14} /> Deny
                  </button>
                </div>
              )}
              {isApproved && !isLocked && (
                <>
                  <div className="detail-actions__buttons">
                    <button
                      className={`btn ${isBlocked ? 'btn--success' : 'btn--warning'}`}
                      style={{ width: '100%', justifyContent: 'center' }}
                      onClick={() => { setModalType('block'); }}
                    >
                      {isBlocked ? <><Check size={14} /> Unblock User</> : <><X size={14} /> Block User</>}
                    </button>
                    <button
                      className="btn btn--danger"
                      style={{ width: '100%', justifyContent: 'center' }}
                      onClick={() => { setModalType('delete'); }}
                    >
                      <X size={14} /> Delete Request
                    </button>
                  </div>
                  <div className="action-banner action-banner--approved">
                    <Check size={14} />
                    <span>Request has been approved</span>
                  </div>
                </>
              )}
              {isDenied && !isLocked && (
                <>
                  <div className="detail-actions__buttons">
                    <button
                      className="btn btn--danger"
                      style={{ width: '100%', justifyContent: 'center' }}
                      onClick={() => { setModalType('delete'); }}
                    >
                      <X size={14} /> Delete Request
                    </button>
                  </div>
                  <div className="action-banner action-banner--denied">
                    <X size={14} />
                    <span>Request has been denied</span>
                  </div>
                </>
              )}
            </div>
          )}

          {/* Review metadata */}
          {request.status !== 'PENDING' && request.reviewedBy && (
            <div className="detail-panel">
              <div className="detail-panel__header">
                <Lock size={12} />
                Review Information
              </div>
              <div className="requester-details">
                <div className="requester-details__row">
                  <span className="requester-details__label"><User size={12} /> Reviewed By</span>
                  <span className="requester-details__value"><code className="text-mono text-sm">{request.reviewedBy === user?.id ? 'me' : 'admin-' + request.reviewedBy}</code></span>
                </div>
                <div className="requester-details__row">
                  <span className="requester-details__label"><Clock size={12} /> Reviewed At</span>
                  <span className="requester-details__value" style={{ fontFamily: 'var(--font-mono)', fontSize: '0.75rem' }}>{request.reviewedAt ? fmt(request.reviewedAt) : '\u2014'}</span>
                </div>
              </div>
            </div>
          )}

          {request.status === 'DENIED' && request.adminNote && (
            <div className="detail-panel">
              <div className="detail-panel__header" style={{ color: 'var(--kb-error)' }}>
                <X size={12} />
                Admin Note
              </div>
              <div className="detail-panel__body" style={{ padding: '10px 14px', color: 'var(--kb-error)', fontStyle: 'italic', fontSize: '0.82rem' }}>
                {request.adminNote}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ACTION CONTROL ROW */}
      <div className="detail-actions">
        {isLocked && (
          <div className="detail-actions__locked">
            <Lock size={14} />
            <span className="detail-actions__locked-label">READ-ONLY: ADDITIONAL PRIVILEGES REQUIRED</span>
            <span className="detail-actions__locked-desc">Only administrators can approve or deny requests.</span>
          </div>
        )}
      </div>

      {/* Approve Modal */}
      <Modal isOpen={modalType === 'approve'} onClose={() => setModalType(null)} title="Approve VPN Request"
        footer={
          <>
            <button className="btn btn--secondary" onClick={() => setModalType(null)}>Cancel</button>
            <button className="btn btn--primary" onClick={handleApprove}>
              <Check size={14} /> Approve
            </button>
          </>
        }
      >
        <p>Approve VPN request from <strong>{request.user.name}</strong>?</p>
        <div className="alert alert--info mt-md">
          <span className="alert__icon"><Key size={16} /></span>
          <div className="alert__content">A new Netbird invite token will be generated and made available to the requester.</div>
        </div>
      </Modal>

      {/* Deny Modal */}
      <Modal isOpen={modalType === 'deny'} onClose={() => setModalType(null)} title="Deny VPN Request"
        footer={
          <>
            <button className="btn btn--secondary" onClick={() => setModalType(null)}>Cancel</button>
            <button className="btn btn--danger" onClick={handleDeny}>
              <X size={14} /> Deny
            </button>
          </>
        }
      >
        <p>Deny VPN request from <strong>{request.user.name}</strong>?</p>
        <div className="form-group mt-md">
          <label className="form-label">Reason</label>
          <textarea className="form-textarea" placeholder="Reason for denial\u2026" value={denyNote} onChange={e => setDenyNote(e.target.value)} rows={3} />
        </div>
      </Modal>

      {/* Block/Unblock Modal */}
      {isApproved && (
        <Modal isOpen={modalType === 'block'} onClose={() => setModalType(null)} title={isBlocked ? 'Unblock User' : 'Block User'}
          footer={
            <>
              <button className="btn btn--secondary" onClick={() => setModalType(null)}>Cancel</button>
              <button className={`btn ${isBlocked ? 'btn--success' : 'btn--danger'}`} onClick={toggleBlock}>
                {isBlocked ? <><Check size={14} /> Unblock</> : <><X size={14} /> Block</>}
              </button>
            </>
          }
        >
          <p>
            {isBlocked
              ? `Are you sure you want to unblock <strong>${request.user.name}</strong>'s VPN access?`
              : `Are you sure you want to block <strong>${request.user.name}</strong>'s VPN access?`
            }
          </p>
          <div className="alert alert--info mt-md">
            <span className="alert__icon"><Shield size={16} /></span>
            <div className="alert__content">
              {isBlocked
                ? 'The user will be able to connect to the VPN again after unblocking.'
                : 'The user will not be able to connect to the VPN after blocking.'
              }
            </div>
          </div>
        </Modal>
      )}

      {/* Delete Modal */}
      <Modal isOpen={modalType === 'delete'} onClose={() => setModalType(null)} title="Delete VPN Request"
        footer={
          <>
            <button className="btn btn--secondary" onClick={() => setModalType(null)}>Cancel</button>
            <button className="btn btn--danger" onClick={handleDelete}>
              <X size={14} /> Delete
            </button>
          </>
        }
      >
        <p>Are you sure you want to delete VPN request from <strong>{request.user.name}</strong>? <code className="text-mono text-sm">{request.id}</code></p>
        <div className="alert alert--danger mt-md">
          <span className="alert__icon"><X size={16} /></span>
          <div className="alert__content">This action cannot be undone. All associated data (including VPN invitation tokens) will be permanently removed.</div>
        </div>
      </Modal>
    </>
  );
}

export default VpnDetailPage;
