import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle } from 'lucide-react';
import { mockVmInstances, mockRequests } from '../../data/mockData';
import TypingEffect from '../../components/effect';

const PACKAGE_OPTIONS = [
  {
    id: 'small',
    title: 'SMALL',
    details: '1 vCPU / 1 GB RAM / 10 GB SSD',
    note: 'Best for basic scripting and low-resource tasks.',
  },
  {
    id: 'medium',
    title: 'MEDIUM',
    details: '2 vCPU / 4 GB RAM / 20 GB SSD',
    note: 'Recommended for Full-Stack Web Apps and Databases.',
    defaultSelected: true,
  },
  {
    id: 'large',
    title: 'LARGE',
    details: '4 vCPU / 8 GB RAM / 40 GB SSD',
    note: 'Reserved for Advanced Data Engineering or AI tools.',
  },
];

const OS_OPTIONS = [
  'Ubuntu 24.04 LTS',
  'Debian 12',
  'Alpine Linux',
];

function VmNewRequest() {
  const navigate = useNavigate();
  const [selectedPackage, setSelectedPackage] = useState('medium');
  const [sshUsername, setSshUsername] = useState('');
  const [os, setOs] = useState('Ubuntu 24.04 LTS');
  const [justification, setJustification] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitting(true);
    setTimeout(() => {
      const pkg = PACKAGE_OPTIONS.find(p => p.id === selectedPackage);
      const newReqId = `req-vm-${Date.now().toString().slice(-6)}`;
      const newVm = {
        id: `vm-${Date.now().toString().slice(-6)}`,
        os,
        sshUsername,
        password,
        ip: `10.0.${Math.floor(Math.random() * 254) + 1}.${Math.floor(Math.random() * 254) + 1}`,
        spec: pkg.title,
        status: 'RUNNING',
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
        finished: false,
        finishedAt: null,
        requestRef: newReqId,
        usageGuide: null,
      };
      mockVmInstances.push(newVm);
      mockRequests.push({
        id: newReqId,
        userId: '2',
        user: { id: '2', name: 'Azhar Dyaulhaq', email: 'azhar@mhs.unesa.ac.id' },
        type: 'VM',
        status: 'PENDING',
        reason: justification,
        adminNote: null,
        reviewedBy: null,
        reviewedAt: null,
        createdAt: new Date().toISOString(),
        sshUsername,
        password,
        spec: pkg.title,
        os,
      });
      setSubmitting(false);
      setSubmitted(true);
      setTimeout(() => {
        navigate('/vm');
      }, 2000);
    }, 800);
  };

  return (
    <div style={{ maxWidth: '800px' }}>
      <div className="page-header">
        <div className="page-header__content">
          <h1 className="page-header__title">
            Request New Compute Instance
          </h1>
          <p className="page-header__description">
            <TypingEffect text="Fill out the form below to provision a virtual machine on Syntesa Cloud infrastructure" speed={40} />
          </p>
        </div>
      </div>

      {submitted ? (
        <div className="card">
          <div className="card__body">
            <CheckCircle size={56} style={{ color: 'var(--kb-success)', marginBottom: '16px' }} />
            <h3>
              Request Submitted Successfully
            </h3>
            <p style={{ color: 'var(--kb-text-secondary)', fontSize: '0.9rem' }}>
              Your instance request has been submitted. Please wait for admin approval. Redirecting to your VM dashboard...
            </p>
          </div>
        </div>
      ) : (
        <div className="card">
          <form onSubmit={handleSubmit}>
            <div className="card__body">
              
              <div className="form-group">
                <label className="form-label" htmlFor="sshUsername">
                  Desired SSH Username (System User)
                </label>
                <input
                  className="form-input"
                  type="text"
                  placeholder="e.g., romi"
                  value={sshUsername}
                  onChange={(e) => setSshUsername(e.target.value.toLowerCase().replace(/[^a-z0-9]/g, ''))}
                  style={{ fontFamily: 'var(--font-mono)', textTransform: 'lowercase' }}
                />
                <div className="form-helper">
                  This username will be used for direct server access (e.g., ssh username@ip_address). Use lowercase alphanumeric characters only, no spaces.
                </div>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="password">
                  Password
                </label>
                <input
                  id="password"
                  className="form-input"
                  type="password"
                  placeholder="Enter a password for the VM"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <div className="form-helper">
                  This password will be used for SSH authentication. Keep it secure.
                </div>
              </div>

              <div style={{ marginBottom: '24px' }}>
                <div className="form-label">Select Resource Package</div>
                <div className="vm-package-grid">
                  {PACKAGE_OPTIONS.map(pkg => {
                    const isSelected = selectedPackage === pkg.id;
                    const isDefault = pkg.defaultSelected;
                    return (
                      <div
                        key={pkg.id}
                        className={`vm-package-card ${isSelected ? 'vm-package-card--selected' : ''} ${isDefault && !isSelected ? 'vm-package-card--default' : ''}`}
                        onClick={() => setSelectedPackage(pkg.id)}
                        role="radio"
                        aria-checked={isSelected}
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            setSelectedPackage(pkg.id);
                          }
                        }}
                      >
                        <div className="vm-package-card__header">
                          <div className="vm-package-card__title">{pkg.title}</div>
                          {isSelected && <CheckCircle size={16} style={{ color: 'var(--kb-success)' }} />}
                          {isDefault && !isSelected && (
                            <span className="vm-package-card__default-badge">DEFAULT</span>
                          )}
                        </div>
                        <div className="vm-package-card__details">{pkg.details}</div>
                        <div className="vm-package-card__note">{pkg.note}</div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">
                  Operating System / OS Image
                </label>
                <select
                  className="form-select"
                  value={os}
                  onChange={(e) => setOs(e.target.value)}
                >
                  {OS_OPTIONS.map(opt => (
                    <option key={opt} value={opt}>{opt}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">
                  Justification / Purpose
                </label>
                <textarea
                  className="form-textarea"
                  rows={3}
                  placeholder="Describe your project or course requirements..."
                  value={justification}
                  onChange={(e) => setJustification(e.target.value)}
                />
              </div>
            </div>

            <div className="card__footer">
              <button
                type="button"
                className="btn btn--secondary"
                onClick={() => navigate(-1)}
              >
                CANCEL
              </button>
              <button type="submit" className="btn btn--primary btn-hover-invert" disabled={submitting || !sshUsername.trim() || !justification.trim() || !password.trim()}>
                {submitting ? 'SUBMITTING...' : 'SUBMIT REQUEST'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

export default VmNewRequest;
