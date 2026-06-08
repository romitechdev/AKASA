import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Shield, Server, Clock, User, Info, Lock, Check, X, Key, HardDrive } from 'lucide-react';
import { mockRequests } from '../../data/mockData';
import { useAuth } from '../../contexts/AuthContext';
import Modal from '../../components/Modal';

const fmt = (d) =>
  new Date(d).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });

const PKG_SPECS = {
  SMALL: '1 vCPU / 1 GB RAM / 10 GB SSD',
  MEDIUM: '2 vCPU / 4 GB RAM / 20 GB SSD',
  LARGE: '4 vCPU / 8 GB RAM / 40 GB SSD',
};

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
  const [generatedData, setGeneratedData] = useState(null);
  const [alert, setAlert] = useState(null);

  const request = requests.find((r) => r.id === id);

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
          ? { ...r, status: newStatus, reviewedBy: user.id, reviewedAt: now }
          : r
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

  /* ── VPN approved: show invitation details ── */
  const renderVpnApprovedDetails = () => {
    if (!request.vpnInvitation) return null;
    return (
      <>
        <div className="c-row">
          <div className="c-row__label">
            <Key size={12} />
            Invite Token
          </div>
          <div className="c-row__value">
            <code className="text-mono text-sm">{request.vpnInvitation.inviteToken}</code>
          </div>
        </div>
        <div className="c-row">
          <div className="c-row__label">
            <Info size={12} />
            Invite Link
          </div>
          <div className="c-row__value">
            <code className="text-mono text-sm" style={{ wordBreak: 'break-all' }}>{request.vpnInvitation.inviteLink}</code>
          </div>
        </div>
      </>
    );
  };

  /* ── VPN pending: show target system ── */
  const renderVpnPendingDetails = () => (
    <div className="c-row">
      <div className="c-row__label">
        <Shield size={12} />
        Target System
      </div>
      <div className="c-row__value">
        <span className="badge badge--info">Netbird VPN</span>
      </div>
    </div>
  );

  /* ── VM specs (pending / approved) ── */
  const renderVmSpecs = () => {
    if (request.status === 'APPROVED' && generatedData) {
      return (
        <>
          <div className="c-row">
            <div className="c-row__label">
              <User size={12} />
              SSH USERNAME
            </div>
            <div className="c-row__value">
              <code className="text-mono text-sm">{request.sshUsername}</code>
            </div>
          </div>
          <div className="c-row">
            <div className="c-row__label">
              <HardDrive size={12} />
              Instance IP
            </div>
            <div className="c-row__value">
              <code className="text-mono text-sm">{generatedData.ip}</code>
            </div>
          </div>
          <div className="c-row">
            <div className="c-row__label">
              <User size={12} />
              System User
            </div>
            <div className="c-row__value">
              <code className="text-mono text-sm">{generatedData.username}</code>
            </div>
          </div>
        </>
      );
    }
    if (request.status === 'APPROVED') {
      return (
        <div className="c-row">
          <div className="c-row__label">
            <User size={12} />
            SSH USERNAME
          </div>
          <div className="c-row__value">
            <code className="text-mono text-sm">{request.sshUsername}</code>
          </div>
        </div>
      );
    }
    return (
      <>
        <div className="c-row">
          <div className="c-row__label">
            <User size={12} />
            SSH USERNAME
          </div>
          <div className="c-row__value">
            <code className="text-mono text-sm">{request.sshUsername || '\u2014'}</code>
          </div>
        </div>
        <div className="c-row">
          <div className="c-row__label">
            <HardDrive size={12} />
            COMPUTE PACKAGE
          </div>
          <div className="c-row__value">
            <div className="pkg-badge">
              <span className="badge badge--info">{request.spec}</span>
              <span className="pkg-badge__sub">{PKG_SPECS[request.spec] || '\u2014'}</span>
            </div>
          </div>
        </div>
        <div className="c-row">
          <div className="c-row__label">
            <Info size={12} />
            TARGET OS / IMAGE
          </div>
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

      {/* ── Compact Split-Panel Layout ── */}
      <div className="detail-split">

        {/* ── LEFT COLUMN: Requester & Justification ── */}
        <div className="detail-split__left">
          {/* Requester Profile */}
          <div className="detail-panel">
            <div className="detail-panel__body" style={{ padding: '10px 14px' }}>
              <div className="user-info">
                <div className="user-info__avatar">{request.user.name.charAt(0)}</div>
                <div className="user-info__details">
                  <div className="user-info__name">{request.user.name}</div>
                  <div className="user-info__email">{request.user.email}</div>
                </div>
              </div>
            </div>
          </div>

          {/* Justification */}
          <div className="detail-panel">
            <div className="detail-panel__header">
              <Info size={12} />
              Justification / Purpose
            </div>
            <div className="detail-panel__body" style={{ padding: '10px 14px', fontSize: '0.82rem', lineHeight: '1.45' }}>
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

        {/* ── RIGHT COLUMN: Technical Specs ── */}
        <div className="detail-split__right">
          {request.type === 'VPN' && (
            <>
              <div className="detail-panel">
                <div className="detail-panel__header">
                  <Shield size={12} />
                  VPN Configuration
                </div>
                <div className="detail-panel__body">
                  {isApproved ? renderVpnApprovedDetails() : renderVpnPendingDetails()}
                </div>
              </div>
            </>
          )}

          {request.type === 'VM' && (
            <>
              <div className="detail-panel">
                <div className="detail-panel__header">
                  <Server size={12} />
                  Hardware Specifications
                </div>
                <div className="detail-panel__body">
                  {renderVmSpecs()}
                </div>
              </div>
            </>
          )}

          {/* Review metadata */}
          {request.status !== 'PENDING' && request.reviewedBy && (
            <div className="detail-panel">
              <div className="detail-panel__header">
                <Lock size={12} />
                Review
              </div>
              <div className="detail-panel__body" style={{ padding: '10px 14px', fontFamily: 'var(--font-mono)', fontSize: '0.8rem', color: 'var(--kb-text-muted)' }}>
                {request.reviewedBy === user?.id ? 'Reviewed by: me' : `Reviewed by: admin (${request.reviewedBy})`}
                {' · '}{request.reviewedAt ? fmt(request.reviewedAt) : '\u2014'}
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

      {/* ── ACTION CONTROL ROW ── */}
      <div className="detail-actions">
        {isLocked && (
          <div className="detail-actions__locked">
            <Lock size={14} />
            <span className="detail-actions__locked-label">READ-ONLY: ADDITIONAL PRIVILEGES REQUIRED</span>
            <span className="detail-actions__locked-desc">Only administrators can approve or deny requests.</span>
          </div>
        )}

        {!isLocked && isPending && (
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

        {!isLocked && isApproved && (
          <div className="action-banner action-banner--approved">
            <Check size={14} />
            <span>Request has been approved</span>
          </div>
        )}

        {!isLocked && isDenied && (
          <div className="action-banner action-banner--denied">
            <X size={14} />
            <span>Request has been denied</span>
          </div>
        )}
      </div>

      {/* ── Approve Modal ── */}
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

      {/* ── Deny Modal ── */}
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
    </>
  );
}

export default RequestDetailView;
