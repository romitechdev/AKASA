import { useState } from 'react'; 
import { Link } from 'react-router-dom';
import { FileText, CheckCircle, Clock, XCircle, Shield, Server, ArrowRight } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { mockRequests } from '../../data/mockData';
import StatusBadge from '../../components/StatusBadge';
import TypingEffect from '../../components/effect';

export default function Dashboard() {
  const { user, isAdmin } = useAuth();
  const [hoverViewAll, setHoverViewAll] = useState(false);

  const userRequests = isAdmin
    ? mockRequests
    : mockRequests.filter((r) => r.userId === user?.id);

  const stats = [
    { label: 'Total Requests', value: userRequests.length, icon: FileText, variant: 'primary' },
    { label: 'Approved', value: userRequests.filter(r => r.status === 'APPROVED').length, icon: CheckCircle, variant: 'success' },
    { label: 'Pending', value: userRequests.filter(r => r.status === 'PENDING').length, icon: Clock, variant: 'warning' },
    { label: 'Denied', value: userRequests.filter(r => r.status === 'DENIED').length, icon: XCircle, variant: 'danger' },
  ];

  const recentRequests = [...userRequests]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 5);

  const formatDate = (d) =>
    new Date(d).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });

  return (
    <>
      <div className="page-header mb-4 pb-2 border-bottom">
        <div className="page-header__content">
          <h1 className="page-header__title fs-1 fw-bold text-dark mb-1">Dashboard</h1>
          <p className="page-header__description text-secondary m-0">
            <TypingEffect text={`Welcome back, ${user?.name || 'User'}`} speed={40} />
          </p> 
        </div>
      </div>

      <div className="stat-cards stat-cards--4">
        {stats.map(s => {
          const Icon = s.icon;
          return (
            <div className="stat-card" key={s.label}>
              <div className={`stat-card__icon stat-card__icon--${s.variant}`}><Icon size={18} /></div>
              <div className="stat-card__info">
                <div className="stat-card__label">{s.label}</div>
                <div className="stat-card__value">{s.value}</div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="action-cards">
        <Link to="/vpn/new" className="action-card">
          <div className="action-card__icon action-card__icon--primary"><Shield size={20} /></div>
          <div>
            <div className="action-card__title">Request VPN Access</div>
            <div className="action-card__desc">Get a Netbird VPN invitation for internal access</div>
          </div>
          <ArrowRight className="action-card__arrow" size={18} style={{ alignSelf: 'center', margin: '0 0 0 auto'}} />
        </Link>
        <Link to="/vm/new" className="action-card">
          <div className="action-card__icon action-card__icon--primary"><Server size={20} /></div>
          <div>
            <div className="action-card__title">Request Virtual Machine</div>
            <div className="action-card__desc">Provision a VM on Syntesa Cloud infrastructure</div>
          </div>
          <ArrowRight className="action-card__arrow" size={18} style={{ alignSelf: 'center', margin: '0 0 0 auto'}} />
        </Link>
      </div>

      <div className="card">
        <div className="card__header">
          <span className="card__title">Recent Requests</span>
          <Link to="/vpn" 
            className="btn btn--link fs-6 d-inline-flex align-items-center text-decoration-none"
            onMouseEnter={() => setHoverViewAll(true)}
            onMouseLeave={() => setHoverViewAll(false)}>  View all 
         <ArrowRight  
            size={12} 
            className="d-inline-block align-middle" 
            style={{
            transition: 'transform 0.2s ease-in-out',
            transform: hoverViewAll ? 'translateX(3px)' : 'translateX(0)'
             }}
          />  
          </Link>
        </div>
        <div className="card__body--flush">
          <div className="data-table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Type</th>
                  <th>Status</th>
                  <th>Reason</th>
                  <th>Submitted</th>
                </tr>
              </thead>
              <tbody>
                {recentRequests.length === 0 ? (
                  <tr>
                    <td colSpan={5}>
                      <div className="data-table__empty">No requests yet</div>
                    </td>
                  </tr>
                ) : (
                  recentRequests.map(req => (
                    <tr key={req.id}>
                      <td><code className="text-mono text-sm">{req.id}</code></td>
                      <td><span className={`badge badge--${req.type.toLowerCase()}`}>{req.type}</span></td>
                      <td><StatusBadge status={req.status} /></td>
                      <td className="data-table__reason"><div className="data-table__reason-text">{req.reason}</div></td>
                      <td className="timestamp">{formatDate(req.createdAt)}</td>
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