import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Shield, Info, CheckCircle } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import TypingEffect from '../../components/effect';

function VpnNewRequest() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!reason.trim()) return;
    setSubmitting(true);
    setTimeout(() => {
      setSubmitting(false);
      setSubmitted(true);
      setTimeout(() => navigate('/vpn'), 2000);
    }, 800);
  };

  return (
    <>
      {submitted && (
        <div className="alert alert--success">
          <span className="alert__icon"><CheckCircle size={16} /></span>
          <div className="alert__content">
            <div className="alert__title">Request submitted</div>
            Your VPN access request is now pending admin review. Redirecting…
          </div>
        </div>
      )}

      <div className="page-header">
        <div className="page-header__content">
          <h1 className="page-header__title">New VPN Request</h1>
           <p className="page-header__description">
              <TypingEffect text="Request Netbird VPN access to Syntesa Cloud internal network" speed={40} />
           </p>
        </div>
      </div>

      <div style={{ maxWidth: 600 }}>
        <div className="card">
          <div className="card__header">
            <span className="card__title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Shield size={16} style={{ color: 'var(--pf-t--global--color--brand)' }} />
              VPN Access Request
            </span>
          </div>
          <form onSubmit={handleSubmit}>
            <div className="card__body">
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label" htmlFor="email">Email</label>
                  <input id="email" type="email" className="form-input" value={user?.email || ''} disabled />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="name">Name</label>
                  <input id="name" type="text" className="form-input" value={user?.name || ''} disabled />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label form-label--required" htmlFor="reason">Reason for VPN Access</label>
                <textarea
                  id="reason" className="form-textarea" value={reason}
                  onChange={e => setReason(e.target.value)}
                  placeholder="Explain why you need VPN access…"
                  required disabled={submitting || submitted} rows={4}
                />
                <div className="form-helper">
                  Include project name, resources needed (e.g. NAS, GitLab, CI/CD), and estimated duration.
                </div>
              </div>

              <div className="alert alert--info ">
                <span className="alert__icon"><Info size={16} /></span>
                <div className="alert__content fw-medium" >
                   Request will be reviewed by Syntesa Cloud admins. Once approved, your Netbird invitation link will appear in the VPN Access page.
                </div>
              </div>
            </div>

            <div className="card__footer">
              <Link to="/vpn" className="btn btn--secondary">Cancel</Link>
              <button type="submit" className="btn btn--primary btn-hover-invert d-inline-flex align-items-center gap-2" disabled={submitting || submitted || !reason.trim()}>
                {submitting ? 'Submitting…' : 'Submit Request'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}

export default VpnNewRequest;
