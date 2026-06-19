import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Server, Power, PowerOff, RotateCcw, HardDrive, User, Info, ShieldAlert, CheckCircle, Clock, Eye, Trash2, XCircle, AlertTriangle } from 'lucide-react';
import { mockVmInstances, mockRequests } from '../../data/mockData';
import { useAuth } from '../../contexts/AuthContext';
import Modal from '../../components/Modal';

const fmt = (d) =>
  new Date(d).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });

const PKG_SPECS = {
  SMALL: '1 vCPU / 1 GB RAM / 10 GB SSD',
  MEDIUM: '2 vCPU / 4 GB RAM / 20 GB SSD',
  LARGE: '4 vCPU / 8 GB RAM / 40 GB SSD',
};

function AdminVmControlPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const [vmInstances, setVmInstances] = useState(mockVmInstances);
  const [requests, setRequests] = useState(mockRequests);
  const [alert, setAlert] = useState(null);
  const [modalType, setModalType] = useState(null);
  const [newSpec, setNewSpec] = useState('');
  const [newOs, setNewOs] = useState('');
  const [newSshUsername, setNewSshUsername] = useState('');
  const [checkCount, setCheckCount] = useState(0);

  // Force re-check expired VMs every 10 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setCheckCount((c) => c + 1);
    }, 10000);
    return () => clearInterval(interval);
  }, []);

  const request = requests.find((r) => r.id === id);
  const vm = vmInstances.find((v) => v.requestRef === id);

  // Auto-power-off when expired
  useEffect(() => {
    if (!vm || vm.status === 'SUSPENDED' || !vm.expiresAt || vm.finished) return;
    const daysLeft = Math.ceil((new Date(vm.expiresAt) - new Date()) / (1000 * 60 * 60 * 24));
    if (daysLeft < 0) {
      setVmInstances((prev) =>
        prev.map((v) => (v.id === vm.id ? { ...v, status: 'SUSPENDED' } : v))
      );
      setAlert({ msg: `VM ${vm.id} automatically suspended: lease expired.`, type: 'warning' });
      setTimeout(() => setAlert(null), 4000);
    }
  }, [vm, checkCount]);

  const flash = (msg, type = 'success') => {
    setAlert({ msg, type });
    setTimeout(() => setAlert(null), 4000);
  };

  const daysLeft = vm
    ? Math.ceil((new Date(vm.expiresAt) - new Date()) / (1000 * 60 * 60 * 24))
    : null;
  const isUrgent = daysLeft !== null && daysLeft < 7 && daysLeft >= 0;
  const isExpired = daysLeft !== null && daysLeft < 0;
  const isFinished = vm?.finished;
  const userFinished = vm?.finished && vm.finishedAt !== null;

  const handlePowerChange = (action) => {
    if (!vm) return;
    setVmInstances((prev) =>
      prev.map((v) =>
        v.id === vm.id
          ? {
              ...v,
              status:
                action === 'power-off'
                  ? 'SUSPENDED'
                  : action === 'power-on'
                    ? 'RUNNING'
                    : v.status,
            }
          : v
      )
    );
    flash(`VM ${action === 'power-off' ? 'suspended' : 'started'}.`);
  };

  const handleRestart = () => {
    if (!vm) return;
    setVmInstances((prev) =>
      prev.map((v) => (v.id === vm.id ? { ...v, status: 'SUSPENDED' } : v))
    );
    setTimeout(() => {
      setVmInstances((prev) =>
        prev.map((v) => (v.id === vm.id ? { ...v, status: 'RUNNING' } : v))
      );
    }, 1500);
    flash('VM restarting...');
  };

  const handleSaveSpec = () => {
    if (!vm || !newSpec) return;
    setVmInstances((prev) =>
      prev.map((v) =>
        v.id === vm.id
          ? {
              ...v,
              spec: newSpec,
              os: newOs || v.os,
              sshUsername: newSshUsername || v.sshUsername,
            }
          : v
      )
    );
    setRequests((prev) =>
      prev.map((r) =>
        r.id === id
          ? {
              ...r,
              spec: newSpec,
              os: newOs || r.os,
              sshUsername: newSshUsername || r.sshUsername,
            }
          : r
      )
    );
    setModalType(null);
    flash('VM specifications updated.');
  };

  const handleDelete = () => {
    setVmInstances((prev) => prev.filter((v) => v.id !== vm.id));
    flash('VM instance deleted.', 'success');
    setTimeout(() => {
      setModalType(null);
      window.location.href = '/vm';
    }, 1500);
  };

  const handleToggleFinished = () => {
    if (!vm) return;
    const newFinished = !vm.finished;
    const now = new Date().toISOString();
    setVmInstances((prev) =>
      prev.map((v) => (v.id === vm.id ? { ...v, finished: newFinished, finishedAt: newFinished ? now : null } : v))
    );
    flash(newFinished ? 'VM usage marked as completed.' : 'VM usage reactivated.');
  };

  const formatFinishTime = () => {
    return vm?.finishedAt ? fmt(vm.finishedAt) : null;
  };

  // Auto-suspended state (expired)
  const isAutoSuspended = isExpired && vm?.status === 'SUSPENDED' && !isFinished;

  if (!vm) {
    return (
      <div className="card">
        <div className="card__body" style={{ textAlign: 'center', padding: '80px 24px' }}>
          <Server size={32} style={{ color: 'var(--kb-text-muted)', marginBottom: '16px' }} />
          <h3 style={{ marginBottom: '8px' }}>VM Not Found</h3>
          <p style={{ color: 'var(--kb-text-secondary)', marginBottom: '24px' }}>No VM instance for request <code className="text-mono">{id}</code>.</p>
          <Link to="/vm" className="btn btn--secondary">
            <ArrowLeft size={14} /> Back to VM List
          </Link>
        </div>
      </div>
    );
  }

  return (
    <>
      {alert && (
        <div className={`alert alert--${alert.type === 'success' ? 'success' : 'warning'}`}>
          <div className="alert__icon">
            {alert.type === 'success' ? <CheckCircle size={16} /> : <Clock size={16} />}
          </div>
          <div className="alert__content">{alert.msg}</div>
        </div>
      )}

      <div className="page-header">
        <div className="page-header__content">
          <Link to="/vm" className="btn btn--link" style={{ padding: 0, marginBottom: '8px', display: 'inline-flex', alignItems: 'center', gap: '6px', color: 'var(--kb-text-secondary)' }}>
            <ArrowLeft size={14} /> Back
          </Link>
          <h1 className="page-header__title">Admin VM Control</h1>
        </div>
        <div className="d-inline-flex gap-2 align-items-center">
          <span className="text-mono text-sm" style={{ color: 'var(--kb-text-muted)' }}>{id}</span>
          <span className="badge badge--info">{vm.id}</span>
          {isFinished ? (
            <span className="badge" style={{ backgroundColor: 'var(--kb-text-muted)', color: 'var(--kb-bg)' }}>[ COMPLETED ]</span>
          ) : isAutoSuspended ? (
            <span className="badge" style={{ backgroundColor: 'var(--kb-error)', color: 'white' }}>[ AUTO-SUSPENDED ]</span>
          ) : (
            <span className="badge badge--approved">[ APPROVED ]</span>
          )}
        </div>
      </div>

      <div className="detail-split">
        {/* LEFT COLUMN */}
        <div className="detail-split__left">
          {/* Owner & Request Info */}
          <div className="detail-panel">
            <div className="detail-panel__header">
              <User size={12} />
              Requester
            </div>
            <div className="detail-panel__body">
              <div className="user-info">
                <div className="user-info__avatar">{request?.user?.name?.charAt(0) || '?'}</div>
                <div className="user-info__details">
                  <div className="user-info__name">{request?.user?.name || 'Unknown'}</div>
                  <div className="user-info__email">{request?.user?.email || ''}</div>
                </div>
              </div>
              {request?.reason && (
                <div style={{ marginTop: '12px', fontSize: '0.82rem', lineHeight: '1.5', color: 'var(--kb-text-secondary)' }}>
                  <strong style={{ color: 'var(--kb-text-muted)' }}>Purpose:</strong> {request.reason}
                </div>
              )}
            </div>
          </div>

          {/* Instance Details */}
          <div className="detail-panel">
            <div className="detail-panel__header">
              <Server size={12} />
              VM Details
            </div>
            <div className="detail-panel__body">
              <div className="c-row">
                <div className="c-row__label">VM ID</div>
                <div className="c-row__value"><code className="text-mono text-sm">{vm.id}</code></div>
              </div>
              <div className="c-row">
                <div className="c-row__label">IP Address</div>
                <div className="c-row__value"><code className="text-mono text-sm">{vm.ip}</code></div>
              </div>
              <div className="c-row">
                <div className="c-row__label">SSH User</div>
                <div className="c-row__value"><code className="text-mono text-sm">{vm.sshUsername || '\u2014'}</code></div>
              </div>
              <div className="c-row">
                <div className="c-row__label">Package</div>
                <div className="c-row__value">
                  <div className="pkg-badge">
                    <span className="badge badge--info">{vm.spec}</span>
                    <span className="pkg-badge__sub">{PKG_SPECS[vm.spec] || '\u2014'}</span>
                  </div>
                </div>
              </div>
              <div className="c-row">
                <div className="c-row__label">Operating System</div>
                <div className="c-row__value"><span className="text-mono text-sm">{vm.os}</span></div>
              </div>
              <div className="c-row">
                <div className="c-row__label">Expiration</div>
                <div className="c-row__value">
                  <span
                    className="text-mono text-sm"
                    style={{ color: isExpired ? 'var(--kb-error)' : isUrgent ? 'var(--kb-warning)' : 'inherit' }}
                  >
                    {isExpired ? 'EXPIRED' : `${daysLeft} days remaining`}
                  </span>
                  <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--kb-text-muted)', marginTop: '2px' }}>
                    {fmt(vm.expiresAt)}
                  </span>
                </div>
              </div>
              <div className="c-row">
                <div className="c-row__label">VM Status</div>
                <div className="c-row__value">
                  {vm.status === 'RUNNING' ? (
                    <span className="badge badge--approved">[ RUNNING ]</span>
                  ) : (
                    <span className="badge badge--pending">[ SUSPENDED ]</span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Usage Status */}
          <div className="detail-panel">
            <div className="detail-panel__header">
              {isFinished ? <CheckCircle size={12} /> : userFinished ? <AlertTriangle size={12} /> : <Clock size={12} />}
              Usage Status
            </div>
            <div className="detail-panel__body">
              {isFinished ? (
                <>
                  <span className="badge" style={{ backgroundColor: 'var(--kb-text-muted)', color: 'var(--kb-bg)', fontSize: '0.85rem' }}>[ COMPLETED ]</span>
                  {formatFinishTime() && (
                    <div style={{ fontSize: '0.82rem', color: 'var(--kb-text-secondary)', marginTop: '8px' }}>
                      Marked as completed at: <code className="text-mono text-sm">{formatFinishTime()}</code>
                    </div>
                  )}
                  {request?.userId && (
                    <div style={{ fontSize: '0.82rem', color: 'var(--kb-text-secondary)', marginTop: '4px' }}>
                      Completed by: <strong>{request.user.name}</strong>
                    </div>
                  )}
                  <button
                    className="btn btn--secondary"
                    onClick={handleToggleFinished}
                    style={{ marginTop: '8px' }}
                  >
                    <RotateCcw size={14} /> REACTIVATE
                  </button>
                </>
              ) : (
                <>
                  <span className="badge badge--approved" style={{ fontSize: '0.85rem' }}>[ ACTIVE ]</span>
                  <button
                    className="btn btn--secondary"
                    onClick={handleToggleFinished}
                    style={{ marginTop: '8px' }}
                  >
                    <CheckCircle size={14} /> MARK AS COMPLETED
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Auto-suspended notice */}
          {isAutoSuspended && (
            <div className="detail-panel">
              <div className="detail-panel__header" style={{ color: 'var(--kb-error)' }}>
                <PowerOff size={12} />
                Auto-Suspended
              </div>
              <div className="detail-panel__body" style={{ fontSize: '0.82rem', lineHeight: '1.5', color: 'var(--kb-error)' }}>
                This VM was automatically suspended because the lease expired.
              </div>
            </div>
          )}
        </div>

        {/* RIGHT COLUMN: Actions */}
        <div className="detail-split__right">
          {/* Power Management */}
          <div className="detail-panel">
            <div className="detail-panel__header">
              <Power size={12} />
              Power Management
            </div>
            <div className="detail-panel__body">
              <div className="d-flex flex-wrap gap-2">
                {vm.status === 'RUNNING' ? (
                  <>
                    <button
                      className="btn btn--secondary"
                      onClick={handleRestart}
                      disabled={isFinished || isAutoSuspended}
                    >
                      <RotateCcw size={14} /> Restart
                    </button>
                    <button
                      className="btn btn--danger"
                      onClick={() => setModalType('power-off')}
                      disabled={isFinished || isAutoSuspended}
                    >
                      <Power size={14} /> Power Off
                    </button>
                  </>
                ) : (
                  <button
                    className="btn btn--primary"
                    onClick={() => setModalType('power-on')}
                    disabled={isFinished || isAutoSuspended}
                  >
                    <Power size={14} /> Power On
                  </button>
                )}
              </div>
              {(isFinished || isAutoSuspended) && (
                <div style={{ fontSize: '0.8rem', color: 'var(--kb-warning)', marginTop: '8px' }}>
                  Actions disabled — VM is {isFinished ? 'completed' : 'auto-suspended due to expiration'}.
                </div>
              )}
            </div>
          </div>

          {/* Edit Specifications */}
          <div className="detail-panel">
            <div className="detail-panel__header">
              <HardDrive size={12} />
              Edit Specifications
            </div>
            <div className="detail-panel__body">
              <button
                className="btn btn--secondary"
                onClick={() => {
                  setNewSpec(vm.spec);
                  setNewOs(vm.os);
                  setNewSshUsername(vm.sshUsername || '');
                  setModalType('edit-spec');
                }}
                disabled={isFinished || isAutoSuspended}
              >
                <EditIcon size={14} /> Edit Specifications
              </button>
              {(isFinished || isAutoSuspended) && (
                <div style={{ fontSize: '0.8rem', color: 'var(--kb-warning)', marginTop: '8px' }}>
                  Editing disabled — VM is {isFinished ? 'completed' : 'auto-suspended due to expiration'}.
                </div>
              )}
            </div>
          </div>

          {/* Delete VM */}
          <div className="detail-panel">
            <div className="detail-panel__header" style={{ color: 'var(--kb-error)' }}>
              <Trash2 size={12} />
              Delete VM
            </div>
            <div className="detail-panel__body">
              <button
                className="btn btn--danger"
                onClick={() => setModalType('delete')}
              >
                <Trash2 size={14} /> Delete VM Instance
              </button>
              <div style={{ fontSize: '0.8rem', color: 'var(--kb-error)', marginTop: '8px' }}>
                <AlertTriangle size={12} style={{ display: 'inline', verticalAlign: 'middle', marginRight: '4px' }} />
                This action cannot be undone.
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Power Off Modal ── */}
      <Modal isOpen={modalType === 'power-off'} onClose={() => setModalType(null)} title="Power Off VM"
        footer={
          <>
            <button className="btn btn--secondary" onClick={() => setModalType(null)}>Cancel</button>
            <button className="btn btn--danger" onClick={() => handlePowerChange('power-off')}>
              <Power size={14} /> Power Off
            </button>
          </>
        }
      >
        <p>Sure you want to power off VM <code className="text-mono text-sm">{vm.id}</code>?</p>
        <div className="alert alert--warning mt-md">
          <span className="alert__icon"><ShieldAlert size={16} /></span>
          <div className="alert__content">
            The VM will be suspended and the user will lose access.
          </div>
        </div>
      </Modal>

      {/* ── Power On Modal ── */}
      <Modal isOpen={modalType === 'power-on'} onClose={() => setModalType(null)} title="Power On VM"
        footer={
          <>
            <button className="btn btn--secondary" onClick={() => setModalType(null)}>Cancel</button>
            <button className="btn btn--primary" onClick={() => handlePowerChange('power-on')}>
              <Power size={14} /> Power On
            </button>
          </>
        }
      >
        <p>Sure you want to power on VM <code className="text-mono text-sm">{vm.id}</code>?</p>
        <div className="alert alert--info mt-md">
          <span className="alert__icon"><Server size={16} /></span>
          <div className="alert__content">
            The VM will be started and the user can access it via SSH.
          </div>
        </div>
      </Modal>

      {/* ── Edit Spec Modal ── */}
      <Modal isOpen={modalType === 'edit-spec'} onClose={() => setModalType(null)} title="Edit VM Specifications"
        footer={
          <>
            <button className="btn btn--secondary" onClick={() => setModalType(null)}>Cancel</button>
            <button className="btn btn--primary" onClick={handleSaveSpec} disabled={!newSpec}>
              <CheckCircle size={14} /> Save
            </button>
          </>
        }
      >
        <p>Edit specifications for VM <code className="text-mono text-sm">{vm.id}</code></p>
        <div className="form-group mt-md">
          <label className="form-label">Package / Specification</label>
          <select className="form-select" value={newSpec} onChange={(e) => setNewSpec(e.target.value)}>
            <option value="">Select specification...</option>
            <option value="SMALL">SMALL - 1 vCPU / 1 GB RAM / 10 GB SSD</option>
            <option value="MEDIUM">MEDIUM - 2 vCPU / 4 GB RAM / 20 GB SSD</option>
            <option value="LARGE">LARGE - 4 vCPU / 8 GB RAM / 40 GB SSD</option>
          </select>
        </div>
        <div className="form-group">
          <label className="form-label">OS / Image</label>
          <select className="form-select" value={newOs} onChange={(e) => setNewOs(e.target.value)}>
            <option value="">Keep current</option>
            {['Ubuntu 24.04 LTS', 'Ubuntu 22.04 LTS', 'Debian 12', 'Debian 11', 'Alpine Linux', 'CentOS Stream 9'].map(os => (
              <option key={os} value={os}>{os}</option>
            ))}
          </select>
        </div>
        <div className="form-group">
          <label className="form-label">SSH Username</label>
          <input className="form-input" value={newSshUsername} onChange={(e) => setNewSshUsername(e.target.value)} placeholder="Leave empty to keep current" />
        </div>
      </Modal>

      {/* ── Delete Modal ── */}
      <Modal isOpen={modalType === 'delete'} onClose={() => setModalType(null)} title="Delete VM Instance"
        footer={
          <>
            <button className="btn btn--secondary" onClick={() => setModalType(null)}>Cancel</button>
            <button className="btn btn--danger" onClick={handleDelete}>
              <Trash2 size={14} /> Delete
            </button>
          </>
        }
      >
        <div className="alert alert--danger mt-md">
          <span className="alert__icon"><XCircle size={16} /></span>
          <div className="alert__content">
            <strong>Warning:</strong> VM instance <code className="text-mono text-sm">{vm.id}</code> will be permanently deleted. Data inside the VM will be lost and cannot be recovered.
          </div>
        </div>
      </Modal>
    </>
  );
}

function EditIcon(props) {
  return (
    <svg {...props} width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
    </svg>
  );
}

export default AdminVmControlPage;
