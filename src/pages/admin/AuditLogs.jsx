
import { useState } from 'react';
import TypingEffect from '../../components/effect';

const MOCK_AUDIT_LOGS = [
  {
    id: 1,
    timestamp: '07 Jun 2026 19:10',
    actor: 'Muhammad Istiqlal',
    actionType: 'APPROVE_VM',
    target: 'req-008 (User: Muhromin)',
    details: 'Provisioned Ubuntu 24.04 (Medium Package)',
  },
  {
    id: 2,
    timestamp: '07 Jun 2026 19:11',
    actor: 'SYSTEM',
    actionType: 'EMAIL_NOTIF',
    target: 'muhromin@unesa.ac.id',
    details: 'Dispatched VM access credentials successfully',
  },
  {
    id: 3,
    timestamp: '06 Jun 2026 09:00',
    actor: 'SYSTEM',
    actionType: 'AUTO_SUSPEND',
    target: 'vm-old-test',
    details: 'Instance stopped due to 0 days lease remaining',
  },
  {
    id: 4,
    timestamp: '05 Jun 2026 14:32',
    actor: 'Muhammad Istiqlal',
    actionType: 'RESTART_VM',
    target: 'vm-prod-db-01',
    details: 'Manual restart initiated for maintenance window',
  },
  {
    id: 5,
    timestamp: '04 Jun 2026 11:20',
    actor: 'Siti Nurhaliza',
    actionType: 'EXTEND_VM',
    target: 'vm-dev-study-03',
    details: 'Extension approved: +14 days (Academic project deadline)',
  },
  {
    id: 6,
    timestamp: '03 Jun 2026 08:45',
    actor: 'SYSTEM',
    actionType: 'AUTO_SUSPEND',
    target: 'vm-test-expired',
    details: 'Instance suspended - lease expired 3 days ago',
  },
  {
    id: 7,
    timestamp: '02 Jun 2026 16:10',
    actor: 'Muhammad Istiqlal',
    actionType: 'DENY_VM',
    target: 'req-012 (User: Ahmad Fauzi)',
    details: 'Insufficient justification provided for Large package',
  },
  {
    id: 8,
    timestamp: '01 Jun 2026 10:00',
    actor: 'SYSTEM',
    actionType: 'EMAIL_NOTIF',
    target: 'istiqlal@unesa.ac.id',
    details: 'Weekly VM utilization report dispatched',
  },
];

const ACTION_TYPE_BADGE = {
  APPROVE_VM: 'badge--approved',
  DENY_VM: 'badge--denied',
  EXTEND_VM: 'badge--info',
  RESTART_VM: 'badge--pending',
  AUTO_SUSPEND: 'badge--denied',
  EMAIL_NOTIF: 'badge--info',
};

function AuditLogs() {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredLogs = MOCK_AUDIT_LOGS.filter(log =>
    log.actor.toLowerCase().includes(searchTerm.toLowerCase()) ||
    log.actionType.toLowerCase().includes(searchTerm.toLowerCase()) ||
    log.target.toLowerCase().includes(searchTerm.toLowerCase()) ||
    log.details.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <>
      <div className="page-header">
        <div className="page-header__content">
          <h1 className="page-header__title">Audit Logs</h1>
          <p className="page-header__description">
             <p className="page-header__description m-0">
                <TypingEffect text= "System-wide activity trail for all VM operations" speed={40} />
              </p>
          </p>
        </div>
     

      <div className="toolbar">
        <input
          className="form-input toolbar__search"
          placeholder="Search logs..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>
      </div>

      <div className="card">
        <div className="card__header">
          <span className="card__title">System Activity</span>
          <span className="timestamp">{MOCK_AUDIT_LOGS.length} entries</span>
        </div>
        <div className="card__body--flush">
          <div className="data-table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Timestamp</th>
                  <th>Actor</th>
                  <th>Action Type</th>
                  <th>Target</th>
                  <th>Details</th>
                </tr>
              </thead>
              <tbody>
                {filteredLogs.length === 0 ? (
                  <tr>
                    <td colSpan={5}>
                      <div className="data-table__empty">No matching logs</div>
                    </td>
                  </tr>
                ) : (
                  filteredLogs.map(log => (
                    <tr key={log.id}>
                      <td className="timestamp">{log.timestamp}</td>
                      <td>
                        <span
                          className="text-mono text-sm"
                          style={{
                            color: log.actor === 'SYSTEM' ? 'var(--kb-text-muted)' : 'var(--kb-text-primary)',
                            fontWeight: log.actor === 'SYSTEM' ? 400 : 500,
                          }}
                        >
                          {log.actor}
                        </span>
                      </td>
                      <td>
                        <span className={`badge ${ACTION_TYPE_BADGE[log.actionType] || 'badge--info'}`}>
                          {log.actionType}
                        </span>
                      </td>
                      <td>
                        <code className="text-mono text-sm">{log.target}</code>
                      </td>
                      <td className="data-table__reason">
                        <div className="data-table__reason-text">{log.details}</div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  );
}

export default AuditLogs;
