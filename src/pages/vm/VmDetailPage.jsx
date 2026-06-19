import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Server, HardDrive, User, Info, CheckCircle, XCircle, Clock, ShieldAlert, Shield, PowerOff, BookOpen, AlertTriangle, Wifi, FileText, Play, Square, RotateCcw, Lock, Trash2, Download, Power, Edit3, Trash } from 'lucide-react';
import { mockVmInstances, mockRequests } from '../../data/mockData';
import { useAuth } from '../../contexts/AuthContext';

const fmt = (d) =>
  new Date(d).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });

const PKG_SPECS = {
  SMALL: '1 vCPU / 1 GB RAM / 10 GB SSD',
  MEDIUM: '2 vCPU / 4 GB RAM / 20 GB SSD',
  LARGE: '4 vCPU / 8 GB RAM / 40 GB SSD',
};

const SSH_COMMAND = (username, ip) => `ssh ${username}@${ip}`;

const USAGE_STEPS = [
  { icon: Play, title: 'Verify VM Status', desc: 'Ensure VM status shows [ RUNNING ] before attempting connection. If status is [ SUSPENDED ], the VM is powered off and you must contact admin.' },
  { icon: Wifi, title: 'Connect to Network', desc: 'Make sure you are connected to the institution network (campus WiFi or VPN) before attempting SSH connection.' },
  { icon: User, title: 'SSH Login', desc: 'Open terminal or PowerShell and run the SSH command shown below. When prompted, enter the password you set during request submission.' },
  { icon: FileText, title: 'First Login Setup', desc: 'On first login, consider changing your password with the `passwd` command. Update SSH host keys if prompted.' },
  { icon: Download, title: 'Install Required Tools', desc: 'Install any software you need for your project. Use package managers like `apt`, `yum`, or `apk` depending on your OS.' },
  { icon: RotateCcw, title: 'Maintenance & Backups', desc: 'Regularly backup your important data. VM storage may be wiped when the instance is suspended or expired.' },
];

const WARNINGS = [
  { icon: Clock, title: 'Expiration Policy', desc: 'Your VM will automatically suspend when the expiration date passes. Data on the VM is NOT recoverable after suspension.', type: 'warning' },
  { icon: Lock, title: 'Security Notice', desc: 'Do not share your SSH credentials with anyone. Unauthorized access attempts may result in account suspension.', type: 'error' },
  { icon: AlertTriangle, title: 'Usage Policy', desc: 'VMs are for academic/project use only. Do not use for cryptocurrency mining, hosting public services, or illegal activities.', type: 'warning' },
  { icon: Trash2, title: 'Data Loss Warning', desc: 'All data on the VM will be lost when the instance is suspended. Please backup important files before expiration.', type: 'error' },
];

const SSH_TIPS = [
  { title: 'Windows Users', desc: 'Use PowerShell, Command Prompt, or Windows Subsystem for Linux (WSL). OpenSSH is pre-installed on Windows 10/11.' },
  { title: 'macOS / Linux Users', desc: 'Open Terminal and run the SSH command directly. No additional setup required.' },
  { title: 'Connection Refused', desc: 'If you get "Connection refused", verify the VM is RUNNING and you are on the correct network. Contact admin if issue persists.' }
];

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

  const handleUndoFinish = () => {
    setVmInstances((prev) =>
      prev.map((v) => (v.id === id ? { ...v, finished: false, finishedAt: null } : v))
    );
    flash('Completion confirmation cancelled. VM status restored to active.', 'success');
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

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    flash('Copied to clipboard');
  };

  const daysLeft = Math.ceil((new Date(vm.expiresAt) - new Date()) / (1000 * 60 * 60 * 24));
  const isUrgent = daysLeft < 7 && daysLeft >= 0;
  const isExpired = daysLeft < 0;
  const isFinished = vm.finished;
  const userFinished = vm.finished && vm.finishedAt !== null;
  const isVmReady = vm.status === 'RUNNING' && vm.approvalStatus === 'APPROVED' && !vm.finished && !isExpired;
  const isAutoSuspended = isExpired && vm.status === 'SUSPENDED' && !isFinished;
  const [showUsageGuide, setShowUsageGuide] = useState(false);
  const [showSshGuide, setShowSshGuide] = useState(false);
  const [showWarnings, setShowWarnings] = useState(false);

  // Admin state
  const [modalType, setModalType] = useState(null);
  const [newSpec, setNewSpec] = useState('');
  const [newOs, setNewOs] = useState('');
  const [newSshUsername, setNewSshUsername] = useState('');
  const request = mockRequests.find((r) => r.id === vm.requestRef);

  const handlePowerChange = (action) => {
    setVmInstances((prev) =>
      prev.map((v) =>
        v.id === id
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
    setModalType(null);
    flash(`VM ${action === 'power-off' ? 'suspended' : 'started'}.`);
  };

  const handleRestart = () => {
    setVmInstances((prev) =>
      prev.map((v) => (v.id === id ? { ...v, status: 'SUSPENDED' } : v))
    );
    setTimeout(() => {
      setVmInstances((prev) =>
        prev.map((v) => (v.id === id ? { ...v, status: 'RUNNING' } : v))
      );
    }, 1500);
    flash('VM restarting...');
  };

  const handleSaveSpec = () => {
    if (!newSpec) return;
    setVmInstances((prev) =>
      prev.map((v) =>
        v.id === id
          ? {
              ...v,
              spec: newSpec,
              os: newOs || v.os,
              sshUsername: newSshUsername || v.sshUsername,
            }
          : v
      )
    );
    setModalType(null);
    flash('VM specifications updated.');
  };

  const handleDelete = () => {
    setVmInstances((prev) => prev.filter((v) => v.id !== id));
    flash('VM instance deleted.', 'success');
    setTimeout(() => {
      setModalType(null);
      window.location.href = '/vm';
    }, 1500);
  };

  const handleToggleFinished = () => {
    const newFinished = !isFinished;
    const now = new Date().toISOString();
    setVmInstances((prev) =>
      prev.map((v) => (v.id === id ? { ...v, finished: newFinished, finishedAt: newFinished ? now : null } : v))
    );
    flash(newFinished ? 'VM usage marked as completed.' : 'VM usage reactivated.');
  };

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

          {/* Admin control panels */}
          {isAdmin && (
            <>
              {/* Requester Info */}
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

              {/* Usage Status */}
              <div className="detail-panel">
                <div className="detail-panel__header">
                  {isFinished ? <CheckCircle size={12} /> : <Clock size={12} />}
                  Usage Status
                </div>
                <div className="detail-panel__body">
                  {isFinished ? (
                    <>
                      <span className="badge" style={{ backgroundColor: 'var(--kb-text-muted)', color: 'var(--kb-bg)', fontSize: '0.85rem' }}>[ COMPLETED ]</span>
                      {vm.finishedAt && (
                        <div style={{ fontSize: '0.82rem', color: 'var(--kb-text-secondary)', marginTop: '8px' }}>
                          Marked as completed at: <code className="text-mono text-sm">{fmt(vm.finishedAt)}</code>
                        </div>
                      )}
                      <button className="btn btn--secondary" onClick={handleToggleFinished} style={{ marginTop: '8px' }}>
                        <RotateCcw size={14} /> REACTIVATE
                      </button>
                    </>
                  ) : (
                    <>
                      <span className="badge badge--approved" style={{ fontSize: '0.85rem' }}>[ ACTIVE ]</span>
                      <button className="btn btn--secondary" onClick={handleToggleFinished} style={{ marginTop: '8px' }}>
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
                        <button className="btn btn--secondary" onClick={handleRestart} disabled={isFinished || isAutoSuspended}>
                          <RotateCcw size={14} /> Restart
                        </button>
                        <button className="btn btn--danger" onClick={() => setModalType('power-off')} disabled={isFinished || isAutoSuspended}>
                          <Power size={14} /> Power Off
                        </button>
                      </>
                    ) : (
                      <button className="btn btn--primary" onClick={() => setModalType('power-on')} disabled={isFinished || isAutoSuspended}>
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
                  <Edit3 size={12} />
                  Edit Specifications
                </div>
                <div className="detail-panel__body">
                  <button className="btn btn--secondary" onClick={() => {
                    setNewSpec(vm.spec);
                    setNewOs(vm.os);
                    setNewSshUsername(vm.sshUsername || '');
                    setModalType('edit-spec');
                  }} disabled={isFinished || isAutoSuspended}>
                    <Edit3 size={14} /> Edit Specifications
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
                  <Trash size={12} />
                  Delete VM
                </div>
                <div className="detail-panel__body">
                  <button className="btn btn--danger" onClick={() => setModalType('delete')}>
                    <Trash size={14} /> Delete VM Instance
                  </button>
                  <div style={{ fontSize: '0.8rem', color: 'var(--kb-error)', marginTop: '8px' }}>
                    <AlertTriangle size={12} style={{ display: 'inline', verticalAlign: 'middle', marginRight: '4px' }} />
                    This action cannot be undone.
                  </div>
                </div>
              </div>
            </>
          )}
        </div>

        {/* RIGHT COLUMN */}
        <div className="detail-split__right">
          {/* VM Ready Confirmation */}
          {isVmReady && (
            <div className="detail-panel">
              <div className="detail-panel__header" style={{ color: 'var(--kb-success)' }}>
                <CheckCircle size={12} />
                VM Instance Ready
              </div>
              <div className="detail-panel__body" style={{ fontSize: '0.82rem', lineHeight: '1.6' }}>
                <div className="action-banner action-banner--approved" style={{ justifyContent: 'flex-start', gap: '10px', marginBottom: '12px' }}>
                  <CheckCircle size={16} />
                  <span>Your VM instance has been provisioned and is ready to use.</span>
                </div>
                <div style={{ background: 'var(--kb-bg-elevated)', padding: '12px 14px', fontFamily: 'var(--font-mono)', fontSize: '0.82rem', marginBottom: '12px' }}>
                  ssh {vm.sshUsername}@{vm.ip}
                  <button
                    className="btn btn--link"
                    onClick={() => copyToClipboard(SSH_COMMAND(vm.sshUsername, vm.ip))}
                    style={{ float: 'right', padding: '2px 6px', fontSize: '0.75rem', color: 'var(--kb-text-secondary)' }}
                  >
                    COPY
                  </button>
                </div>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  <button className="btn btn--secondary" style={{ fontSize: '0.75rem', padding: '6px 12px' }} onClick={() => setShowUsageGuide(!showUsageGuide)}>
                    <BookOpen size={12} /> Usage Guide
                  </button>
                  <button className="btn btn--secondary" style={{ fontSize: '0.75rem', padding: '6px 12px' }} onClick={() => setShowSshGuide(!showSshGuide)}>
                    <User size={12} /> SSH Guide
                  </button>
                  <button className="btn btn--secondary" style={{ fontSize: '0.75rem', padding: '6px 12px' }} onClick={() => setShowWarnings(!showWarnings)}>
                    <AlertTriangle size={12} /> Warnings
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Usage Guide Expandable */}
          {showUsageGuide && (
            <div className="detail-panel">
              <div className="detail-panel__header">
                <BookOpen size={12} />
                Step-by-Step Usage Guide
              </div>
              <div className="detail-panel__body">
                {USAGE_STEPS.map((step, i) => (
                  <div key={i} style={{ marginBottom: '16px', paddingBottom: '16px', borderBottom: i < USAGE_STEPS.length - 1 ? '1px solid var(--kb-border)' : 'none' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                      <step.icon size={14} style={{ color: 'var(--kb-success)' }} />
                      <strong style={{ fontSize: '0.82rem' }}>Step {i + 1}: {step.title}</strong>
                    </div>
                    <p style={{ margin: 0, fontSize: '0.82rem', color: 'var(--kb-text-secondary)' }}>{step.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SSH Guide Expandable */}
          {showSshGuide && (
            <div className="detail-panel">
              <div className="detail-panel__header">
                <User size={12} />
                SSH Connection Guide
              </div>
              <div className="detail-panel__body" style={{ fontSize: '0.82rem', lineHeight: '1.6' }}>
                <div style={{ background: 'var(--kb-bg-elevated)', padding: '12px 14px', fontFamily: 'var(--font-mono)', fontSize: '0.82rem', marginBottom: '16px' }}>
                  ssh {vm.sshUsername}@{vm.ip}
                </div>
                <ol style={{ margin: 0, paddingLeft: '20px' }}>
                  <li style={{ marginBottom: '8px' }}>Open a terminal (Linux/macOS) or PowerShell/WSL (Windows)</li>
                  <li style={{ marginBottom: '8px' }}>Type or paste the SSH command above and press Enter</li>
                  <li style={{ marginBottom: '8px' }}>If prompted with "Are you sure you want to continue?", type <code>yes</code> and press Enter</li>
                  <li style={{ marginBottom: '8px' }}>Enter the password you set during request submission (characters will not appear as you type)</li>
                  <li style={{ marginBottom: '8px' }}>Verify you see the shell prompt (e.g., <code>username@hostname:~$</code>)</li>
                  <li style={{ marginBottom: '8px' }}>To disconnect, type <code>exit</code> and press Enter</li>
                </ol>
                <div style={{ marginTop: '16px' }}>
                  {SSH_TIPS.map((tip, i) => (
                    <div key={i} style={{ marginBottom: i < SSH_TIPS.length - 1 ? '10px' : 0 }}>
                      <strong style={{ fontSize: '0.82rem' }}>{tip.title}:</strong>
                      <p style={{ margin: 0, fontSize: '0.82rem', color: 'var(--kb-text-secondary)' }}>{tip.desc}</p>
                    </div>
                  ))}
                </div>
                {vm.status !== 'RUNNING' && (
                  <div className="alert alert--warning" style={{ marginTop: '12px' }}>
                    <div className="alert__icon"><ShieldAlert size={16} /></div>
                    <div className="alert__content">Cannot connect: VM is currently <strong>SUSPENDED</strong>. Contact admin to power on.</div>
                  </div>
                )}
                {isExpired && (
                  <div className="alert alert--warning" style={{ marginTop: '12px' }}>
                    <div className="alert__icon"><Clock size={16} /></div>
                    <div className="alert__content">Cannot connect: VM lease has expired. Please extend the lease or contact admin.</div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Warnings Expandable */}
          {showWarnings && (
            <div className="detail-panel">
              <div className="detail-panel__header" style={{ color: 'var(--kb-warning)' }}>
                <AlertTriangle size={12} />
                Important Warnings
              </div>
              <div className="detail-panel__body">
                {WARNINGS.map((warn, i) => (
                  <div key={i} style={{ marginBottom: '14px', paddingBottom: '14px', borderBottom: i < WARNINGS.length - 1 ? '1px solid var(--kb-border)' : 'none' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                      <warn.icon size={14} style={{ color: warn.type === 'error' ? 'var(--kb-error)' : 'var(--kb-warning)' }} />
                      <strong style={{ fontSize: '0.82rem' }}>{warn.title}</strong>
                    </div>
                    <p style={{ margin: 0, fontSize: '0.82rem', color: 'var(--kb-text-secondary)' }}>{warn.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Action Area */}
          <div className="detail-panel">
            <div className="detail-panel__header">
              {isFinished ? <CheckCircle size={12} /> : <Clock size={12} />}
              {isFinished ? 'Usage Completed' : 'Actions'}
            </div>
            <div className="detail-panel__body">
              {isFinished ? (
                <>
                  <div className="action-banner action-banner--approved" style={{ justifyContent: 'flex-start', gap: '10px', marginBottom: '12px' }}>
                    <CheckCircle size={16} />
                    <span>You have confirmed that usage of this VM is completed. Admin will suspend the instance.</span>
                  </div>
                  <button className="btn btn--secondary" onClick={handleUndoFinish}>
                    <RotateCcw size={14} /> UNDO COMPLETED
                  </button>
                </>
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

      {/* ── Power Off Modal ── */}
      {modalType === 'power-off' && (
        <div className="modal-overlay" onClick={() => setModalType(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal__header">
              <PowerOff size={18} />
              <h3>Power Off VM</h3>
            </div>
            <div className="modal__body">
              <p>Sure you want to power off VM <code className="text-mono text-sm">{vm.id}</code>?</p>
              <div className="alert alert--warning" style={{ marginTop: '12px' }}>
                <div className="alert__icon"><ShieldAlert size={16} /></div>
                <div className="alert__content">The VM will be suspended and the user will lose access.</div>
              </div>
            </div>
            <div className="modal__footer">
              <button className="btn btn--secondary" onClick={() => setModalType(null)}>Cancel</button>
              <button className="btn btn--danger" onClick={() => handlePowerChange('power-off')}>
                <Power size={14} /> Power Off
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Power On Modal ── */}
      {modalType === 'power-on' && (
        <div className="modal-overlay" onClick={() => setModalType(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal__header">
              <Power size={18} />
              <h3>Power On VM</h3>
            </div>
            <div className="modal__body">
              <p>Sure you want to power on VM <code className="text-mono text-sm">{vm.id}</code>?</p>
              <div className="alert alert--info" style={{ marginTop: '12px' }}>
                <div className="alert__icon"><Server size={16} /></div>
                <div className="alert__content">The VM will be started and the user can access it via SSH.</div>
              </div>
            </div>
            <div className="modal__footer">
              <button className="btn btn--secondary" onClick={() => setModalType(null)}>Cancel</button>
              <button className="btn btn--primary" onClick={() => handlePowerChange('power-on')}>
                <Power size={14} /> Power On
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Edit Spec Modal ── */}
      {modalType === 'edit-spec' && (
        <div className="modal-overlay" onClick={() => setModalType(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal__header">
              <Edit3 size={18} />
              <h3>Edit VM Specifications</h3>
            </div>
            <div className="modal__body">
              <p>Edit specifications for VM <code className="text-mono text-sm">{vm.id}</code></p>
              <div className="form-group" style={{ marginTop: '12px' }}>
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
            </div>
            <div className="modal__footer">
              <button className="btn btn--secondary" onClick={() => setModalType(null)}>Cancel</button>
              <button className="btn btn--primary" onClick={handleSaveSpec} disabled={!newSpec}>
                <CheckCircle size={14} /> Save
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Delete Modal ── */}
      {modalType === 'delete' && (
        <div className="modal-overlay" onClick={() => setModalType(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal__header">
              <Trash size={18} />
              <h3>Delete VM Instance</h3>
            </div>
            <div className="modal__body">
              <div className="alert alert--warning" style={{ marginTop: '12px' }}>
                <div className="alert__icon"><AlertTriangle size={16} /></div>
                <div className="alert__content">
                  <strong>Warning:</strong> VM instance <code className="text-mono text-sm">{vm.id}</code> will be permanently deleted. Data inside the VM will be lost and cannot be recovered.
                </div>
              </div>
            </div>
            <div className="modal__footer">
              <button className="btn btn--secondary" onClick={() => setModalType(null)}>Cancel</button>
              <button className="btn btn--danger" onClick={handleDelete}>
                <Trash size={14} /> Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default VmDetailPage;
