import { Server, ArrowRight } from 'lucide-react';

function VmPlaceholder() {
  return (
    <>
      <div className="page-header">
        <div className="page-header__content">
          <h1 className="page-header__title">Virtual Machines</h1>
          <p className="page-header__description">
            Request and manage virtual machines on Syntesa Cloud infrastructure
          </p>
        </div>
      </div>

      <div className="card">
        <div className="card__body">
          <div className="empty-state">
            <div className="empty-state__icon">
              <Server size={56} />
            </div>
            <h3 className="empty-state__title">Coming Soon</h3>
            <p className="empty-state__description">
              Virtual machine provisioning is currently under development. Soon you'll be able to
              request VMs with custom CPU, memory, and storage configurations powered by Incus.
            </p>
            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', justifyContent: 'center' }}>
              <div className="badge badge--info" style={{ fontSize: '0.8rem', padding: '6px 14px' }}>
                <Server size={14} /> Custom Configurations
              </div>
              <div className="badge badge--info" style={{ fontSize: '0.8rem', padding: '6px 14px' }}>
                <ArrowRight size={14} /> Powered by Incus
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default VmPlaceholder;
