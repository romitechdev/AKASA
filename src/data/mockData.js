// Mock users
export const mockUsers = [
  { id: '1', name: 'Muhammad Istiqlal', email: 'muhammadistiqlal.22064@mhs.unesa.ac.id', avatar: null, role: 'ADMIN', createdAt: '2025-01-15T08:00:00Z' },
  { id: '2', name: 'Azhar Dyaulhaq', email: 'azhar@mhs.unesa.ac.id', avatar: null, role: 'USER', createdAt: '2025-02-20T10:30:00Z' },
  { id: '3', name: 'Yunus Dhanky', email: 'yunus@mhs.unesa.ac.id', avatar: null, role: 'USER', createdAt: '2025-03-10T14:15:00Z' },
  { id: '4', name: 'Candra Bagus', email: 'candra@mhs.unesa.ac.id', avatar: null, role: 'USER', createdAt: '2025-03-25T09:45:00Z' },
  { id: '5', name: 'Helmy Lukmanulhakim', email: 'helmy@mhs.unesa.ac.id', avatar: null, role: 'USER', createdAt: '2025-04-05T11:00:00Z' },
];

// Mock VM instances
export const mockVmInstances = [
  {
    id: 'vm-001',
    os: 'Ubuntu 24.04 LTS',
    ip: '10.0.1.42',
    spec: 'MEDIUM',
    status: 'RUNNING',
    expiresAt: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'vm-002',
    os: 'Debian 12',
    ip: '10.0.2.17',
    spec: 'SMALL',
    status: 'RUNNING',
    expiresAt: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'vm-003',
    os: 'Ubuntu 24.04 LTS',
    ip: '10.0.3.88',
    spec: 'LARGE',
    status: 'SUSPENDED',
    expiresAt: new Date(Date.now() + 22 * 24 * 60 * 60 * 1000).toISOString(),
  },
];

// Mock requests
export const mockRequests = [
  { id: 'req-001', userId: '2', user: mockUsers[1], type: 'VPN', status: 'APPROVED', reason: 'I need access to the internal lab server for my final project which requires datasets on the NAS.', adminNote: 'Approved for final project.', reviewedBy: '1', reviewedAt: '2026-05-27T08:30:00Z', createdAt: '2025-05-25T14:30:00Z', vpnInvitation: { id: 'inv-004', inviteToken: 'nb-inv-9k8f2a1p4z7x3m', inviteLink: 'https://vpn.syntesa.net/invite?token=nb-inv-9k8f2a1p4z7x3m', expiresAt: '2026-06-03T08:30:00Z', createdAt: '2026-05-27T08:30:00Z' } },
  { id: 'req-006', userId: '1', user: mockUsers[0], type: 'VPN', status: 'APPROVED', reason: 'Administrator access to backend infrastructure for Netbird integration testing.', adminNote: 'Self-approved for testing', reviewedBy: '1', reviewedAt: '2026-05-27T08:00:00Z', createdAt: '2026-05-27T07:45:00Z', vpnInvitation: { id: 'inv-003', inviteToken: 'nb-inv-v4q1r8t6y2u9w5', inviteLink: 'https://vpn.syntesa.net/invite?token=nb-inv-v4q1r8t6y2u9w5', expiresAt: '2026-06-03T08:00:00Z', createdAt: '2026-05-27T08:00:00Z' } },
  { id: 'req-002', userId: '3', user: mockUsers[2], type: 'VPN', status: 'APPROVED', reason: 'Need VPN for remote access to the development VM provided by the lab.', adminNote: 'Approved - active lab member', reviewedBy: '1', reviewedAt: '2025-05-20T10:00:00Z', createdAt: '2025-05-19T09:15:00Z', vpnInvitation: { id: 'inv-001', inviteToken: 'nb-inv-d7h3j9k1l5p8n2', inviteLink: 'https://vpn.syntesa.net/invite?token=nb-inv-d7h3j9k1l5p8n2', expiresAt: '2025-05-28T10:00:00Z', createdAt: '2025-05-20T10:00:00Z' } },
  { id: 'req-003', userId: '4', user: mockUsers[3], type: 'VPN', status: 'DENIED', reason: 'Want internal network access for browsing.', adminNote: 'Reason is not specific enough. Please resubmit with clear requirements.', reviewedBy: '1', reviewedAt: '2025-05-18T16:30:00Z', createdAt: '2025-05-17T13:45:00Z', vpnInvitation: null },
  { id: 'req-004', userId: '5', user: mockUsers[4], type: 'VPN', status: 'PENDING', reason: 'Access to internal GitLab and CI/CD pipelines for Software Engineering course project.', adminNote: null, reviewedBy: null, reviewedAt: null, createdAt: '2025-05-26T08:20:00Z', vpnInvitation: null },
  { id: 'req-005', userId: '3', user: mockUsers[2], type: 'VPN', status: 'APPROVED', reason: 'VPN access renewal, previous token expired.', adminNote: 'Renewed', reviewedBy: '1', reviewedAt: '2025-05-22T11:30:00Z', createdAt: '2025-05-21T15:00:00Z', vpnInvitation: { id: 'inv-002', inviteToken: 'nb-inv-p2z5x8m9q1r4t7', inviteLink: 'https://vpn.syntesa.net/invite?token=nb-inv-p2z5x8m9q1r4t7', expiresAt: '2025-05-29T11:30:00Z', createdAt: '2025-05-22T11:30:00Z' } },

  // VM requests
  { id: 'req-006', userId: '2', user: mockUsers[1], type: 'VM', status: 'PENDING', reason: 'Need a VM for the Distributed Systems course project. Will run microservices and a PostgreSQL database.', adminNote: null, reviewedBy: null, reviewedAt: null, createdAt: '2025-05-25T09:00:00Z', sshUsername: 'azhar', spec: 'MEDIUM', os: 'Ubuntu 24.04 LTS' },
  { id: 'req-007', userId: '4', user: mockUsers[3], type: 'VM', status: 'PENDING', reason: 'Required for Machine Learning course — training small NLP models and running inference experiments.', adminNote: null, reviewedBy: null, reviewedAt: null, createdAt: '2025-05-26T14:30:00Z', sshUsername: 'candra', spec: 'LARGE', os: 'Debian 12' },
  { id: 'req-008', userId: '3', user: mockUsers[2], type: 'VM', status: 'APPROVED', reason: 'Simple Python scripting environment for data analysis coursework.', adminNote: 'Approved.', reviewedBy: '1', reviewedAt: '2025-05-20T10:00:00Z', createdAt: '2025-05-19T08:00:00Z', sshUsername: 'yunus', spec: 'SMALL', os: 'Alpine Linux' },
];
