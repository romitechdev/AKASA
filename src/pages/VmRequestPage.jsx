import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Server, PowerOff, RotateCw, ShieldAlert } from 'lucide-react';
import { mockVmInstances } from '../data/mockData';
import TypingEffect from '../components/effect';

function VmRequestPage() {
  const [vmInstances, setVmInstances] = useState(mockVmInstances);

  const totalDaysLeft = (expiresAt) => {
    const now = new Date();
    const exp = new Date(expiresAt);
    const diff = Math.ceil((exp - now) / (1000 * 60 * 60 * 24));
    return diff;
  };

  const handlePowerOff = (id) => {
    setVmInstances(prev =>
      prev.map(vm => vm.id === id ? { ...vm, status: 'SUSPENDED' } : vm)
    );
  };

  const handleRestart = (id) => {
    setVmInstances(prev =>
      prev.map(vm => vm.id === id ? { ...vm, status: 'RUNNING' } : vm)
    );
  };

  const statusBadge = (status) => {
    const cls = status === 'RUNNING' ? 'badge--approved' : 'badge--pending';
    return <span className={`badge ${cls}`}>{status === 'RUNNING' ? '[ RUNNING ]' : '[ SUSPENDED ]'}</span>;
  };

  return (
    <>
      <div className="page-header">
        <div className="page-header__content">
          <h1 className="page-header__title">Virtual Machines</h1>
          <p className="page-header__description m-0">
                <TypingEffect text= "Manage and monitor your provisioned compute instances" speed={40} />
            </p>
        </div>
         <Link to="/vm/new" className="btn btn--primary btn-hover-invert d-inline-flex align-items-center gap-2">
            <Server size={16} /> <span>New Request</span>
        </Link>
      </div>

      <div className="stat-cards stat-cards--3">
        <div className="stat-card">
          <div className="stat-card__icon stat-card__icon--primary">
            <Server size={18} />
          </div>
          <div className="stat-card__info">
            <div className="stat-card__label">Total Instances</div>
            <div className="stat-card__value">{vmInstances.length}</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-card__icon stat-card__icon--success">
            <PowerOff size={18} />
          </div>
          <div className="stat-card__info">
            <div className="stat-card__label">Running</div>
            <div className="stat-card__value">{vmInstances.filter(v => v.status === 'RUNNING').length}</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-card__icon stat-card__icon--warning">
            <ShieldAlert size={18} />
          </div>
          <div className="stat-card__info">
            <div className="stat-card__label">Suspended</div>
            <div className="stat-card__value">{vmInstances.filter(v => v.status === 'SUSPENDED').length}</div>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card__header">
          <span className="card__title">Your Compute Instances</span>
        </div>
        <div className="card__body--flush">
          <div className="data-table-wrapper">
            <table className="data-table">
              <colgroup>
                <col style={{ width: '160px' }} />
                <col style={{ width: '180px' }} />
                <col style={{ width: '140px' }} />
                <col style={{ width: '100px' }} />
                <col style={{ width: '180px' }} />
                <col style={{ width: '130px' }} />
                <col style={{ width: '160px' }} />
              </colgroup>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>OS / Image</th>
                  <th>IP Address</th>
                  <th>Specification</th>
                  <th>Time Remaining</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {vmInstances.length === 0 ? (
                  <tr>
                    <td colSpan={7}>
                      <div className="data-table__empty">No instances found</div>
                    </td>
                  </tr>
                ) : (
                  vmInstances.map(vm => {
                    const daysLeft = totalDaysLeft(vm.expiresAt);
                    const isUrgent = daysLeft < 7 && daysLeft >= 0;
                    const isExpired = daysLeft < 0;

                    return (
                      <tr key={vm.id}>
                        <td><code className="text-mono text-sm">{vm.id}</code></td>
                        <td className="cell-os"><span className="text-mono text-sm">{vm.os}</span></td>
                        <td><code className="text-mono text-sm">{vm.ip}</code></td>
                        <td><span className="text-mono text-sm">{vm.spec}</span></td>
                        <td className="cell-time-remaining">
                          <span
                            className="cell-time-remaining__value"
                            style={{ color: isExpired ? 'var(--kb-error)' : isUrgent ? 'var(--kb-warning)' : 'inherit' }}
                          >
                            {isExpired ? 'EXPIRED' : `${daysLeft} DAY${daysLeft !== 1 ? 'S' : ''} LEFT`}
                          </span>
                          {!isExpired && daysLeft < 30 && (
                            <Link
                              to={`/vm/extend/${vm.id}`}
                              className="cell-time-remaining__extension"
                            >
                              [ REQUEST EXTENSION ]
                            </Link>
                          )}
                        </td>
                        <td className="cell-status">{statusBadge(vm.status)}</td>
                        <td>
                          <div className="data-table__actions ">
                            {vm.status === 'RUNNING' && (
                              <button
                                className="action-btn "
                                onClick={() => handlePowerOff(vm.id)}
                                title="Power Off"
                              >
                                <PowerOff size={14} />
                                POWER OFF
                              </button>
                            )}
                            
                            <button
                              className="action-btn "
                              onClick={() => handleRestart(vm.id)}
                              title="Restart"
                            >
                              <RotateCw size={14} />
                              RESTART
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  );
}

export default VmRequestPage;
