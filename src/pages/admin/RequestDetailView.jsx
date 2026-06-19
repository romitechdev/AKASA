import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Shield, Server, Clock, User, Info, Lock, Check, X, Key, HardDrive, Pencil, Mail, Hash, Calendar, FileText, Building, Briefcase, Tag, Eye, Terminal, Network, Globe, Monitor } from 'lucide-react';

import { mockRequests } from '../../data/mockData';
import { useAuth } from '../../contexts/AuthContext';
import Modal from '../../components/Modal';
import RoleBadge from '../../components/RoleBadge';

const fmt = (d) =>
  new Date(d).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });

const PKG_SPECS = {
  SMALL: '1 vCPU / 1 GB RAM / 10 GB SSD',
  MEDIUM: '2 vCPU / 4 GB RAM / 20 GB SSD',
  LARGE: '4 vCPU / 8 GB RAM / 40 GB SSD',
};

const OS_OPTIONS = ['Ubuntu 24.04 LTS', 'Ubuntu 22.04 LTS', 'Debian 12', 'Debian 11', 'Alpine Linux', 'CentOS Stream 9'];

function generateToken() {
  const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
  let result = 'nb-';
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 4; j++) result += chars[Math.floor(Math.random() * chars.length)];
  }
  return result;
}

function generateVmParams() {
  return {
    ip: `10.0.${Math.floor(Math.random() * 254) + 1}.${Math.floor(Math.random() * 254) + 1}`,
    username: 'sysadmin',
  };
}

function RequestDetailView() {
  const { id } = useParams();
  const { user, isAdmin } = useAuth();
  const [requests, setRequests] = useState(mockRequests);
  const [modalType, setModalType] = useState(null);
  const [denyNote, setDenyNote] = useState('');
  const [revisiNote, setRevisiNote] = useState('');
  const [generatedData, setGeneratedData] = useState(null);
  const [alert, setAlert] = useState(null);
  const [reviseData, setReviseData] = useState({ spec: '', os: '', sshUsername: '' });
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

    if (request.type === 'VPN') {
      const token = generateToken();
      setGeneratedData({ token, inviteLink: `https://vpn.syntesa.net/invite?token=${token}` });
    } else if (request.type === 'VM') {
      const params = generateVmParams();
      setGeneratedData(params);
    }

    setRequests((prev) =>
      prev.map((r) =>
        r.id === request.id
          ? { ...r, status: newStatus, reviewedBy: user.id, reviewedAt: now } : r
      )
    );
    setModalType(null);
    flash(`${request.type} request from ${request.user.name} approved.`);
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
    flash(`${request.type} request from ${request.user.name} denied.`, 'warning');
  };

  const handleRevise = () => {
    if (!request || !reviseData.spec) return;
    const now = new Date().toISOString();
    const params = generateVmParams();
    setGeneratedData(params);
    setRequests((prev) =>
      prev.map((r) =>
        r.id === request.id
          ? {
              ...r,
              status: 'APPROVED',
              spec: reviseData.spec,
              os: reviseData.os || r.os,
              sshUsername: reviseData.sshUsername || r.sshUsername,
              adminNote: `Revised: Spec changed to ${reviseData.spec}${reviseData.os ? ` / OS: ${reviseData.os}` : ''}${reviseData.sshUsername ? ` / SSH: ${reviseData.sshUsername}` : ''}. ${revisiNote ? `\nNote: ${revisiNote}` : ''}`,
              reviewedAt: now,
              reviewedBy: user.id,
            }
          : r
      )
    );
    setModalType(null);
    setReviseData({ spec: '', os: '', sshUsername: '' });
    setRevisiNote('');
    flash('Request revised and auto-approved.', 'success');
  };

  if (!request) {
    return (
      <div className="card">
        <div className="card__body" style={{ textAlign: 'center', padding: '80px 24px' }}>
          <h3 style={{ marginBottom: '8px' }}>Request Not Found</h3>
          <p style={{ color: 'var(--kb-text-secondary)' }}>No request with ID <code className="text-mono">{id}</code> exists.</p>
          <Link to="/admin/requests" className="btn btn--secondary mt-md">
            <ArrowLeft size={14} /> Back to Pending Requests
          </Link>
        </div>
      </div>
    );
  }

  const isLocked = !isAdmin;
  const isPending = request.status === 'PENDING';
  const isApproved = request.status === 'APPROVED';
  const isDenied = request.status === 'DENIED';

  const statusBadgeClass = (status) => {
    switch (status) {
      case 'PENDING': return 'badge--pending';
      case 'APPROVED': return 'badge--approved';
      case 'DENIED': return 'badge--denied';
      default: return 'badge--info';
    }
  };

  const StatusBadge = ({ status, size = 12 }) => {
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

  /* VPN approved: show invitation details */
  const renderVpnApprovedDetails = () => {
    if (!request.vpnInvitation) return null;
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
            <code className="text-mono text-sm">{request.vpnInvitation.inviteToken}</code>
          </div>
        </div>
        <div className="c-row">
          <div className="c-row__label"><Globe size={12} /> Invite Link</div>
          <div className="c-row__value">
            <code className="text-mono text-sm" style={{ wordBreak: 'break-all' }}>{request.vpnInvitation.inviteLink}</code>
          </div>
        </div>
        {request.vpnInvitation.expiresAt && (
          <div className="c-row">
            <div className="c-row__label"><Clock size={12} /> Token Expires</div>
            <div className="c-row__value">
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem' }}>{fmt(request.vpnInvitation.expiresAt)}</span>
            </div>
          </div>
        )}
      </>
    );
  };

  /* VPN pending: show target system */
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

  /* VM specs (pending / approved) */
  const renderVmSpecs = () => {
    if (request.status === 'APPROVED' && generatedData) {
      return (
        <>
          <div className="detail-section__title"><Terminal size={12} /> SSH & ACCESS</div>
          <CopyableField label="SSH Username" value={request.sshUsername} field="ssh-username" />
          <CopyableField label="Instance IP" value={generatedData.ip} field="instance-ip" />
          <CopyableField label="System User" value={generatedData.username} field="system-user" />
          <div className="c-row">
            <div className="c-row__label">SSH Command</div>
            <div className="c-row__value">
              <code className="text-mono text-sm" style={{ wordBreak: 'break-all' }}>ssh {generatedData.username}@{generatedData.ip}</code>
            </div>
          </div>
          <div className="detail-section__title"><HardDrive size={12} /> HARDWARE SPECS</div>
          <div className="c-row">
            <div className="c-row__label">Package</div>
            <div className="c-row__value">
              <div className="pkg-badge">
                <span className="badge badge--info">{request.spec}</span>
                <span className="pkg-badge__sub">{PKG_SPECS[request.spec] || '\u2014'}</span>
              </div>
            </div>
          </div>
          <div className="c-row">
            <div className="c-row__label">Operating System</div>
            <div className="c-row__value">
              <span className="text-mono text-sm">{request.os || '\u2014'}</span>
            </div>
          </div>
        </>
      );
    }
    if (request.status === 'APPROVED') {
      return (
        <>
          <div className="detail-section__title"><Terminal size={12} /> SSH & ACCESS</div>
          <CopyableField label="SSH Username" value={request.sshUsername} field="ssh-username" />
          <div className="detail-section__title"><HardDrive size={12} /> HARDWARE SPECS</div>
          <div className="c-row">
            <div className="c-row__label">Package</div>
            <div className="c-row__value">
              <div className="pkg-badge">
                <span className="badge badge--info">{request.spec}</span>
                <span className="pkg-badge__sub">{PKG_SPECS[request.spec] || '\u2014'}</span>
              </div>
            </div>
          </div>
          <div className="c-row">
            <div className="c-row__label">Operating System</div>
            <div className="c-row__value">
              <span className="text-mono text-sm">{request.os || '\u2014'}</span>
            </div>
          </div>
        </>
      );
    }
    return (
      <>
        <div className="detail-section__title"><Terminal size={12} /> SSH & ACCESS</div>
        <CopyableField label="SSH Username" value={request.sshUsername || '\u2014'} field="ssh-username" />
        <div className="detail-section__title"><HardDrive size={12} /> HARDWARE SPECS</div>
        <div className="c-row">
          <div className="c-row__label">Package</div>
          <div className="c-row__value">
            <div className="pkg-badge">
              <span className="badge badge--info">{request.spec}</span>
              <span className="pkg-badge__sub">{PKG_SPECS[request.spec] || '\u2014'}</span>
            </div>
          </div>
        </div>
        <div className="c-row">
          <div className="c-row__label">Operating System</div>
          <div className="c-row__value">
            <span className="text-mono text-sm">{request.os || '\u2014'}</span>
          </div>
        </div>
      </>
    );
  };

  return (
    <>
      {alert && (
        <div className={`alert alert--${alert.type}`}>
          <div className="alert__icon">
            {alert.type === 'success' ? <Check size={16} /> : <Clock size={16} />}
          </div>
          <div className="alert__content">{alert.msg}</div>
        </div>
      )}

      <div className="detail-split">
        {/* LEFT COLUMN: Requester & Justification */}
        <div className="detail-split__left">
          {/* Requester Profile - Expanded */}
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
                <span className="requester-details__value"><StatusBadge status={request.status} size={10} /></span>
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
                <div className="action-banner action-banner--approved">
                  <Check size={14} />
                  <span>Request has been approved</span>
                </div>
              )}
              {isDenied && !isLocked && (
                <div className="action-banner action-banner--denied">
                  <X size={14} />
                  <span>Request has been denied</span>
                </div>
              )}
            </div>
          )}

          {request.type === 'VM' && (
            <div className="detail-panel">
              <div className="detail-panel__header">
                <Server size={12} />
                Hardware Specifications
              </div>
              <div className="detail-panel__body">
                {renderVmSpecs()}
              </div>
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
                  <button
                    className="btn btn--deny-detail"
                    style={{ backgroundColor: 'var(--kb-warning-bg)', color: 'var(--kb-warning)', borderColor: 'var(--kb-warning-border)' }}
                    onClick={() => {
                      setReviseData({ spec: request.spec || '', os: request.os || '', sshUsername: request.sshUsername || '' });
                      setRevisiNote('');
                      setModalType('revise');
                    }}
                  >
                    <Pencil size={14} /> Revise
                  </button>
                </div>
              )}
              {isApproved && !isLocked && (
                <div className="action-banner action-banner--approved">
                  <Check size={14} />
                  <span>Request has been approved</span>
                </div>
              )}
              {isDenied && !isLocked && (
                <div className="action-banner action-banner--denied">
                  <X size={14} />
                  <span>Request has been denied</span>
                </div>
              )}
            </div>
          )}

          {/* Review metadata - Enhanced */}
          {request.status !== 'PENDING' && request.reviewedBy && (
            <div className="detail-panel">
              <div className="detail-panel__header">
                <Lock size={12} />
                Review Information
              </div>
              <div className="requester-details">
                <div className="requester-details__row">
                  <span className="requester-details__label"><User size={12} /> Reviewed By</span>
                  <span className="requester-details__value"><code className="text-mono text-sm">{request.reviewedBy === user?.id ? 'me' : `admin-${request.reviewedBy}`}</code></span>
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

      {/* ACTION CONTROL ROW - Only for non-VM/non-VPN or locked state */}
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
      <Modal isOpen={modalType === 'approve'} onClose={() => setModalType(null)} title="Approve Request"
        footer={
          <>
            <button className="btn btn--secondary" onClick={() => setModalType(null)}>Cancel</button>
            <button className="btn btn--primary" onClick={handleApprove}>
              <Check size={14} /> Approve
            </button>
          </>
        }
      >
        <p>Approve {request.type} request from <strong>{request.user.name}</strong>?</p>
        {request.type === 'VPN' && (
          <div className="alert alert--info mt-md">
            <span className="alert__icon"><Key size={16} /></span>
            <div className="alert__content">A new Netbird invite token will be generated and made available to the requester.</div>
          </div>
        )}
        {request.type === 'VM' && (
          <div className="alert alert--info mt-md">
            <span className="alert__icon"><HardDrive size={16} /></span>
            <div className="alert__content">The VM instance will be provisioned with the requested parameters.</div>
          </div>
        )}
      </Modal>

      {/* Deny Modal */}
      <Modal isOpen={modalType === 'deny'} onClose={() => setModalType(null)} title="Deny Request"
        footer={
          <>
            <button className="btn btn--secondary" onClick={() => setModalType(null)}>Cancel</button>
            <button className="btn btn--danger" onClick={handleDeny}>
              <X size={14} /> Deny
            </button>
          </>
        }
      >
        <p>Deny request from <strong>{request.user.name}</strong>?</p>
        <div className="form-group mt-md">
          <label className="form-label">Reason</label>
          <textarea className="form-textarea" placeholder="Reason for denial\u2026" value={denyNote} onChange={e => setDenyNote(e.target.value)} rows={3} />
        </div>
      </Modal>

      {/* Revise Modal */}
      <Modal isOpen={modalType === 'revise'} onClose={() => setModalType(null)} title="Revise VM Request" className="modal--revise"
        footer={
          <>
            <button className="btn btn--secondary" onClick={() => setModalType(null)}>Cancel</button>
            <button className="btn btn--primary" onClick={handleRevise}>
              <Pencil size={14} /> Save Changes
            </button>
          </>
        }
      >
        <p>Change specifications for request from <strong>{request.user.name}</strong> (<code className="text-mono text-sm">{request.id}</code>)</p>
        <div className="form-group mt-md">
          <label className="form-label">Package / Specification</label>
          <select className="form-select" value={reviseData.spec} onChange={e => setReviseData(prev => ({ ...prev, spec: e.target.value }))}>
            <option value="">Select specification...</option>
            <option value="SMALL">SMALL - 1 vCPU / 1 GB RAM / 10 GB SSD</option>
            <option value="MEDIUM">MEDIUM - 2 vCPU / 4 GB RAM / 20 GB SSD</option>
            <option value="LARGE">LARGE - 4 vCPU / 8 GB RAM / 40 GB SSD</option>
          </select>
        </div>
        <div className="form-group">
          <label className="form-label">OS / Image</label>
          <select className="form-select" value={reviseData.os} onChange={e => setReviseData(prev => ({ ...prev, os: e.target.value }))}>
            <option value="">Keep current ({request.os || 'None'})</option>
            {OS_OPTIONS.map(os => (
              <option key={os} value={os}>{os}</option>
            ))}
          </select>
        </div>
        <div className="form-group">
          <label className="form-label">SSH Username</label>
          <input className="form-input" value={reviseData.sshUsername} onChange={e => setReviseData(prev => ({ ...prev, sshUsername: e.target.value }))} placeholder="Leave empty to keep current" />
        </div>
        <div className="form-group">
          <label className="form-label">Revision Note (optional)</label>
          <textarea className="form-textarea" placeholder="Example: User requested LARGE but only for a simple college assignment, revised to MEDIUM" value={revisiNote} onChange={e => setRevisiNote(e.target.value)} rows={3} />
        </div>
        <div className="alert alert--info mt-md" style={{ borderLeftColor: 'var(--kb-blue)' }}>
          <span className="alert__icon" style={{ color: 'var(--kb-blue)' }}><Info size={16} /></span>
          <div className="alert__content">
            <strong>Revision will auto-approve this request.</strong> After revision, the request status changes to APPROVED and the user receives the new specifications.
          </div>
        </div>
      </Modal>
    </>
  );
}

export default RequestDetailView;
