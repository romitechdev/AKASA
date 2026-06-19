import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Server, PowerOff, ShieldAlert, Clock } from 'lucide-react';
import { mockVmInstances, mockRequests } from '../../data/mockData';
import TypingEffect from '../../components/effect';
import { useAuth } from '../../contexts/AuthContext';

function VmRequestPage() {
  const { user, isAdmin } = useAuth();
  const [vmInstances, setVmInstances] = useState(mockVmInstances);
  const [checkCount, setCheckCount] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCheckCount((c) => c + 1);
    }, 10000);
    return () => clearInterval(interval);
  }, []);

  const vmRequests = mockRequests.filter(r => r.type === 'VM');

  const approvedVmRequests = isAdmin
    ? vmRequests.filter(r => r.status === 'APPROVED')
    : vmRequests.filter(r => r.status === 'APPROVED' && r.userId === user?.id);

  const vmInstanceMap = {};
  vmInstances.forEach(vm => {
    if (vm.requestRef) vmInstanceMap[vm.requestRef] = vm;
  });

  useEffect(() => {
    vmInstances.forEach(vm => {
      if (vm.status === 'RUNNING' && vm.expiresAt && !vm.finished) {
        const daysLeft = Math.ceil((new Date(vm.expiresAt) - new Date()) / (1000 * 60 * 60 * 24));
        if (daysLeft < 0) {
          setVmInstances((prev) =>
            prev.map((v) => (v.id === vm.id ? { ...v, status: 'SUSPENDED' } : v))
          );
        }
      }
    });
  }, [checkCount]);

  const totalDaysLeft = (expiresAt) => {
    if (!expiresAt) return null;
    const diff = Math.ceil((new Date(expiresAt) - new Date()) / (1000 * 60 * 60 * 24));
    return diff;
  };

  const getVm = (reqId) => vmInstanceMap[reqId];

  return (
    <>
      <div className="page-header">
        <div className="page-header__content">
          <h1 className="page-header__title">Virtual Machines</h1>
          <p className="page-header__description m-0">
            <TypingEffect text="Manage and monitor your provisioned compute instances" speed={40} />
          </p>
        </div>
        <Link to="/vm/new" className="btn btn--primary btn-hover-invert d-inline-flex align-items-center gap-2">
          <Server size={16} /> New Request
        </Link>
      </div>

      {/* Stats */}
      <div className="stat-cards stat-cards--3">
        <div className="stat-card">
          <div className="stat-card__icon stat-card__icon--primary"><Server size={18} /></div>
          <div className="stat-card__info">
            <div className="stat-card__label">Total Approved</div>
            <div className="stat-card__value">{approvedVmRequests.length}</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-card__icon stat-card__icon--success"><PowerOff size={18} /></div>
          <div className="stat-card__info">
            <div className="stat-card__label">Running</div>
            <div className="stat-card__value">
              {approvedVmRequests.filter(r => {
                const vm = getVm(r.id);
                return vm && vm.status === 'RUNNING' && !vm.finished;
              }).length}
            </div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-card__icon stat-card__icon--warning"><ShieldAlert size={18} /></div>
          <div className="stat-card__info">
            <div className="stat-card__label">Finished</div>
            <div className="stat-card__value">
              {approvedVmRequests.filter(r => {
                const vm = getVm(r.id);
                return vm && vm.finished;
              }).length}
            </div>
          </div>
        </div>
      </div>

      {/* VM List */}
      <div className="card">
        <div className="card__header">
          <span className="card__title">Approved VM Instances</span>
          <span className="badge badge--info">{approvedVmRequests.length}</span>
        </div>
        <div className="card__body--flush">
          {approvedVmRequests.length === 0 ? (
            <div className="data-table__empty">No approved VM instances found. Submit a new request to get started.</div>
          ) : (
            <div className="data-table-wrapper">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    {!isAdmin && <th>User</th>}
                    <th>OS</th>
                    <th>Package</th>
                    <th>SSH User</th>
                    <th>VM Status</th>
                    <th>Expires</th>
                    <th>User Status</th>
                  </tr>
                </thead>
                <tbody>
                  {approvedVmRequests.map(req => {
                    const vm = getVm(req.id);
                    const days = vm ? totalDaysLeft(vm.expiresAt) : null;
                    const isExpired = days !== null && days < 0;
                    const isUrgent = days !== null && days < 7 && days >= 0;
                    const isFinished = vm?.finished;
                    const isRunning = vm?.status === 'RUNNING';

                    return (
                      <tr key={req.id}>
                        <td>
                          <Link to={`/vm/${vm?.id || req.id}`}>
                            <code className="text-mono text-sm">{vm?.id || req.id}</code>
                          </Link>
                        </td>
                        {!isAdmin && (
                          <td>
                            <div className="user-info">
                              <div className="user-info__avatar">{req.user.name.charAt(0)}</div>
                              <div className="user-info__details">
                                <div className="user-info__name">{req.user.name}</div>
                              </div>
                            </div>
                          </td>
                        )}
                        <td>
                          <span className="text-mono text-sm">{vm?.os || '—'}</span>
                        </td>
                        <td>
                          <span className="badge badge--info">{vm?.spec || '—'}</span>
                        </td>
                        <td>
                          <code className="text-mono text-sm">{vm?.sshUsername || '—'}</code>
                        </td>
                        <td>
                          {isExpired ? (
                            <span className="badge badge--denied">[ EXPIRED ]</span>
                          ) : isRunning && !isFinished ? (
                            <span className="badge badge--approved">[ RUNNING ]</span>
                          ) : isFinished ? (
                            <span className="badge badge--info">[ SUSPENDED ]</span>
                          ) : (
                            <span className="badge badge--pending">[ SUSPENDED ]</span>
                          )}
                        </td>
                        <td>
                          {vm ? (
                            <div style={{ textAlign: 'right' }}>
                              <span
                                className="text-mono text-sm"
                                style={{ color: isExpired ? 'var(--kb-error)' : isUrgent ? 'var(--kb-warning)' : 'inherit' }}
                              >
                                {isExpired ? 'EXPIRED' : `${days}d left`}
                              </span>
                              {days !== null && !isExpired && days < 30 && (
                                <div>
                                  <Link
                                    to={`/vm/extend/${vm.id}`}
                                    onClick={(e) => e.stopPropagation()}
                                    className="row-link-extend"
                                  >
                                    Extend
                                  </Link>
                                </div>
                              )}
                            </div>
                          ) : (
                            <span className="text-mono text-sm">—</span>
                          )}
                        </td>
                        <td>
                          {isFinished ? (
                            <span className="badge badge--info">[ FINISHED ]</span>
                          ) : (
                            <span className="badge badge--approved">[ ACTIVE ]</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

export default VmRequestPage;
