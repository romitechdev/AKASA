import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { CheckCircle, AlertCircle } from 'lucide-react';
import { mockVmInstances } from '../../data/mockData';

function VmExtendRequest() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [days, setDays] = useState('7');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const vmInstance = mockVmInstances.find(v => v.id === id);

  const handleSubmit = (e) => {
    e.preventDefault();
    const daysNum = parseInt(days);
    if (!vmInstance) {
      setError('Instance not found');
      return;
    }
    if (daysNum < 1 || daysNum > 90) {
      setError('Extension must be between 1 and 90 days');
      return;
    }
    setSubmitting(true);
    setTimeout(() => {
      const currentExp = new Date(vmInstance.expiresAt);
      currentExp.setDate(currentExp.getDate() + daysNum);
      vmInstance.expiresAt = currentExp.toISOString();
      setSubmitting(false);
      setSubmitted(true);
    }, 600);
  };

  return (
    <div style={{ maxWidth: '600px' }}>
      <button
        className="btn btn--link"
        onClick={() => navigate(-1)}
        style={{ marginBottom: '16px', fontSize: '0.85rem' }}
      >
        [ &larr; BACK TO VIRTUAL MACHINES ]
      </button>

      <div className="page-header">
        <div className="page-header__content">
          <h1 className="page-header__title" style={{ textTransform: 'uppercase', letterSpacing: '0.1em', fontSize: '1.25rem' }}>
            REQUEST INSTANCE EXTENSION
          </h1>
          <p className="page-header__description">
            Extend lease time for <code className="text-mono text-sm">{id}</code>
          </p>
        </div>
      </div>

      {submitted ? (
        <div className="card">
          <div className="card__body" style={{ textAlign: 'center', padding: '64px 24px' }}>
            <CheckCircle size={56} style={{ color: 'var(--kb-success)', marginBottom: '16px' }} />
            <h3 style={{ fontFamily: 'var(--font-mono)', fontSize: '0.9rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '8px' }}>
              Extension Approved
            </h3>
            <p style={{ color: 'var(--kb-text-secondary)', fontSize: '0.9rem' }}>
              Instance lease has been extended. Redirecting...
            </p>
          </div>
        </div>
      ) : (
        <div className="card">
          {error && (
            <div className="alert alert--danger" style={{ margin: '16px 24px 0 24px' }}>
              <AlertCircle size={18} />
              <div className="alert__content">
                <div className="alert__title">{error}</div>
              </div>
            </div>
          )}
          <form onSubmit={handleSubmit}>
            <div className="card__body">
              <div className="form-group">
                <label className="kb-label" style={{ marginBottom: '6px', display: 'block' }}>
                  EXTENSION DURATION
                </label>
                <input
                  className="form-input"
                  type="number"
                  min="1"
                  max="90"
                  value={days}
                  onChange={(e) => {
                    setDays(e.target.value);
                    setError('');
                  }}
                  style={{ fontFamily: 'var(--font-mono)', maxWidth: '200px' }}
                />
                <div className="form-helper">Maximum 90 days per extension request</div>
              </div>

              {vmInstance && (
                <div style={{
                  border: '1px solid var(--kb-border)',
                  padding: '16px',
                  marginTop: '16px',
                }}>
                  <div className="kb-label" style={{ marginBottom: '8px' }}>INSTANCE DETAILS</div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', fontSize: '0.85rem' }}>
                    <div><span style={{ color: 'var(--kb-text-muted)' }}>OS:</span> <span className="text-mono text-sm">{vmInstance.os}</span></div>
                    <div><span style={{ color: 'var(--kb-text-muted)' }}>IP:</span> <code className="text-mono text-sm">{vmInstance.ip}</code></div>
                    <div><span style={{ color: 'var(--kb-text-muted)' }}>Spec:</span> <span className="text-mono text-sm">{vmInstance.spec}</span></div>
                    <div><span style={{ color: 'var(--kb-text-muted)' }}>Expires:</span> <span className="text-mono text-sm">{new Date(vmInstance.expiresAt).toLocaleDateString('id-ID')}</span></div>
                  </div>
                </div>
              )}
            </div>

            <div className="card__footer">
              <button
                type="button"
                className="btn btn--secondary"
                onClick={() => navigate(-1)}
              >
                [ CANCEL ]
              </button>
              <button type="submit" className="btn btn--primary" disabled={submitting}>
                {submitting ? 'PROCESSING...' : '[ SUBMIT EXTENSION ]'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

export default VmExtendRequest;
