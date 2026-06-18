import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Server, HardDrive, User, Info, CheckCircle, XCircle, Clock, ShieldAlert, Shield, PowerOff } from 'lucide-react';
import { mockVmInstances } from '../data/mockData';
import { useAuth } from '../contexts/AuthContext';

const fmt = (d) =>
  new Date(d).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });

const PKG_SPECS = {
  SMALL: '1 vCPU / 1 GB RAM / 10 GB SSD',
  MEDIUM: '2 vCPU / 4 GB RAM / 20 GB SSD',
  LARGE: '4 vCPU / 8 GB RAM / 40 GB SSD',
};

function VmDetailPage() {
  const { id } = useParams();
  const { user, isAdmin } = useAuth();
  const [vmInstances, setVmInstances] = useState(mockVmInstances);
  const [alert, setAlert] = useState(null);
  const [checkCount, setCheckCount] = useState(0);

  // Force re-check expired VMs every 10 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setCheckCount((c) => c + 1);
    }, 10000);
    return () => clearInterval(interval);
  }, []);

  const vm = vmInstances.find((v) => v.id === id);

  // Auto-power-off when expired
  useEffect(() => {
    if (!vm || vm.status === 'SUSPENDED' || !vm.expiresAt) return;
    const daysLeft = Math.ceil((new Date(vm.expiresAt) - new Date()) / (1000 * 60 * 60 * 24));
    if (daysLeft < 0) {
      setVmInstances((prev) =>
        prev.map((v) => (v.id === id ? { ...v, status: 'SUSPENDED' } : v))
      );
      setAlert({ msg: 'VM automatically suspended: lease expired.', type: 'warning' });
      setTimeout(() => setAlert(null), 4000);
    }
  }, [vm, checkCount, id]);

  const flash = (msg, type = 'success') => {
    setAlert({ msg, type });
    setTimeout(() => setAlert(null), 4000);
  };

  const handleFinish = () => {
    const now = new Date().toISOString();
    setVmInstances((prev) =>
      prev.map((v) => (v.id === id ? { ...v, finished: true, finishedAt: now } : v))
    );
    flash('VM usage confirmed as completed. Admin will suspend the instance.');
  };

  if (!vm) {
    return (
      <div className="card">
        <div className="card__body" style={{ textAlign: 'center', padding: '80px 24px' }}>
          <XCircle size={32} style={{ color: 'var(--kb-error)', marginBottom: '16px' }} />
          <h3 style={{ marginBottom: '8px' }}>VM Not Found</h3>
          <p style={{ color: 'var(--kb-text-secondary)', marginBottom: '24px' }}>No instance with ID <code className="text-mono">{id}</code> exists.</p>
          <Link to="/vm" className="btn btn--secondary">
            <ArrowLeft size={14} /> Back to VM List
          </Link>
        </div>
      </div>
    );
  }

  const daysLeft = Math.ceil((new Date(vm.expiresAt) - new Date()) / (1000 * 60 * 60 * 24));
  const isUrgent = daysLeft < 7 && daysLeft >= 0;
  const isExpired = daysLeft < 0;
  const isFinished = vm.finished;
  const userFinished = vm.finished && vm.finishedAt !== null;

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

      {/* Header */}
      <div className="page-header">
        <div className="page-header__content">
          <Link to="/vm" className="btn btn--link" style={{ padding: 0, marginBottom: '8px', display: 'inline-flex', alignItems: 'center', gap: '6px', color: 'var(--kb-text-secondary)' }}>
            <ArrowLeft size={14} /> Back
          </Link>
          <h1 className="page-header__title">VM Details</h1>
        </div>
        <div className="d-inline-flex gap-2">
          {isFinished ? (
            <span className="badge" style={{ backgroundColor: 'var(--kb-text-muted)', color: 'var(--kb-bg)' }}>[ COMPLETED ]</span>
          ) : vm.approvalStatus === 'APPROVED' ? (
            <span className="badge badge--approved">[ APPROVED ]</span>
          ) : vm.approvalStatus === 'DENIED' ? (
            <span className="badge" style={{ backgroundColor: 'var(--kb-error)', color: 'white' }}>[ DENIED ]</span>
          ) : (
            <span className="badge badge--pending">[ PENDING ]</span>
          )}
        </div>
      </div>

      <div className="detail-split">
        {/* LEFT COLUMN */}
        <div className="detail-split__left">
          {/* Instance Info */}
          <div className="detail-panel">
            <div className="detail-panel__header">
              <Server size={12} />
              Instance Information
            </div>
            <div className="detail-panel__body">
              <div className="c-row">
                <div className="c-row__label">
                  <Server size={12} />
                  VM ID
                </div>
                <div className="c-row__value">
                  <code className="text-mono text-sm">{vm.id}</code>
                </div>
              </div>
              <div className="c-row">
                <div className="c-row__label">
                  <HardDrive size={12} />
                  Operating System
                </div>
                <div className="c-row__value">
                  <span className="text-mono text-sm">{vm.os}</span>
                </div>
              </div>
              <div className="c-row">
                <div className="c-row__label">
                  <Info size={12} />
                  IP Address
                </div>
                <div className="c-row__value">
                  <code className="text-mono text-sm">{vm.ip}</code>
                </div>
              </div>
              <div className="c-row">
                <div className="c-row__label">
                  <HardDrive size={12} />
                  Package
                </div>
                <div className="c-row__value">
                  <div className="pkg-badge">
                    <span className="badge badge--info">{vm.spec}</span>
                    <span className="pkg-badge__sub">{PKG_SPECS[vm.spec] || '\u2014'}</span>
                  </div>
                </div>
              </div>
              <div className="c-row">
                <div className="c-row__label">
                  <User size={12} />
                  SSH Username
                </div>
                <div className="c-row__value">
                  <code className="text-mono text-sm">{vm.sshUsername || '\u2014'}</code>
                </div>
              </div>
              <div className="c-row">
                <div className="c-row__label">
                  <Clock size={12} />
                  Expiration
                </div>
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
                <div className="c-row__label">
                  <ShieldAlert size={12} />
                  VM Status
                </div>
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

          {/* Admin-only control notice */}
          {isAdmin && (
            <div className="detail-panel">
              <div className="detail-panel__header" style={{ color: 'var(--kb-warning)' }}>
                <ShieldAlert size={12} />
                Admin VM Control
              </div>
              <div className="detail-panel__body" style={{ fontSize: '0.82rem', lineHeight: '1.5' }}>
                <p style={{ margin: 0, marginBottom: '10px' }}>
                  As an administrator, you can manage this VM: power management, edit specifications, and toggle usage status.
                </p>
                <Link to={`/admin/vm/${vm.id}`} className="btn btn--secondary" style={{ fontSize: '0.82rem' }}>
                  <Shield size={14} /> Open Admin Control Panel
                </Link>
              </div>
            </div>
          )}
          {!isAdmin && (
            <div className="detail-panel">
              <div className="detail-panel__header" style={{ color: 'var(--kb-warning)' }}>
                <ShieldAlert size={12} />
                Admin Control Only
              </div>
              <div className="detail-panel__body" style={{ fontSize: '0.82rem', lineHeight: '1.5' }}>
                <p style={{ margin: 0 }}>
                  Power off and restart actions can only be performed by an administrator. If you need changes to the VM, please contact the admin.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* RIGHT COLUMN */}
        <div className="detail-split__right">
          {/* SSH Connection */}
          <div className="detail-panel">
            <div className="detail-panel__header">
              <User size={12} />
              SSH Connection
            </div>
            <div className="detail-panel__body" style={{ fontSize: '0.82rem', lineHeight: '1.6' }}>
              <div style={{ background: 'var(--kb-bg-elevated)', padding: '12px 14px', fontFamily: 'var(--font-mono)', fontSize: '0.82rem', marginBottom: '12px' }}>
                ssh {vm.sshUsername || 'user'}@{vm.ip}
              </div>
              <ol style={{ margin: 0, paddingLeft: '20px' }}>
                <li style={{ marginBottom: '6px' }}>Open a terminal or command prompt</li>
                <li style={{ marginBottom: '6px' }}>Run the SSH command above</li>
                <li style={{ marginBottom: '6px' }}>Enter the password provided by admin</li>
                <li style={{ marginBottom: '6px' }}>Ensure connection to the institution network is active</li>
              </ol>
            </div>
          </div>

          {/* Action Area */}
          <div className="detail-panel">
            <div className="detail-panel__header">
              {isFinished ? <CheckCircle size={12} /> : <Clock size={12} />}
              {isFinished ? 'Usage Completed' : 'Actions'}
            </div>
            <div className="detail-panel__body">
              {isFinished ? (
                <div className="action-banner action-banner--approved" style={{ justifyContent: 'flex-start', gap: '10px' }}>
                  <CheckCircle size={16} />
                  <span>You have confirmed that usage of this VM is completed. Admin will suspend the instance.</span>
                </div>
              ) : (
                <>
                  <p style={{ fontSize: '0.82rem', marginBottom: '14px', color: 'var(--kb-text-secondary)' }}>
                    If you have finished using this VM, confirm to the admin so the instance can be suspended.
                  </p>
                  <button className="btn btn--primary" onClick={handleFinish}>
                    <CheckCircle size={14} /> CONFIRM COMPLETED
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Usage Status */}
          {userFinished && (
            <div className="detail-panel">
              <div className="detail-panel__header">
                <Clock size={12} />
                Usage Status
              </div>
              <div className="detail-panel__body">
                <div className="action-banner action-banner--approved" style={{ justifyContent: 'flex-start', gap: '10px', marginBottom: '8px' }}>
                  <CheckCircle size={16} />
                  <span>Marked as completed by you</span>
                </div>
                <div style={{ fontSize: '0.82rem', color: 'var(--kb-text-secondary)' }}>
                  Completed at: <code className="text-mono text-sm">{fmt(vm.finishedAt)}</code>
                </div>
              </div>
            </div>
          )}

          {/* Request Reference */}
          <div className="detail-panel">
            <div className="detail-panel__header">
              <Info size={12} />
              Request Reference
            </div>
            <div className="detail-panel__body">
              <div className="c-row">
                <div className="c-row__label">Request ID</div>
                <div className="c-row__value">
                  <code className="text-mono text-sm">{vm.requestRef || '\u2014'}</code>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default VmDetailPage;
