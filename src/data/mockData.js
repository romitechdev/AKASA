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
  // 1. RUNNING + AKTIF (normal, masih ada waktu)
  {
    id: 'vm-001',
    os: 'Ubuntu 24.04 LTS',
    ip: '10.0.1.42',
    spec: 'MEDIUM',
    status: 'RUNNING',
    approvalStatus: 'APPROVED',
    userId: '2',
    requestRef: 'req-vm-001',
    expiresAt: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
    sshUsername: 'azhar',
    finished: false,
    finishedAt: null,
    usageGuide: null,
  },

  // 2. RUNNING + AKTIF + EXPIRED (masih running tapi sudah lewat deadline)
  {
    id: 'vm-002',
    os: 'Debian 12',
    ip: '10.0.2.17',
    spec: 'SMALL',
    status: 'RUNNING',
    approvalStatus: 'APPROVED',
    userId: '3',
    requestRef: 'req-vm-002',
    expiresAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    sshUsername: 'yunus',
    finished: false,
    finishedAt: null,
    usageGuide: null,
  },

  // 3. RUNNING + AKTIF + URGENT (kurang dari 7 hari)
  {
    id: 'vm-003',
    os: 'Ubuntu 24.04 LTS',
    ip: '10.0.3.88',
    spec: 'LARGE',
    status: 'RUNNING',
    approvalStatus: 'APPROVED',
    userId: '4',
    requestRef: 'req-vm-003',
    expiresAt: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
    sshUsername: 'candra',
    finished: false,
    finishedAt: null,
    usageGuide: null,
  },

  // 4. SUSPENDED + AKTIF (mati, tapi belum selesai)
  {
    id: 'vm-004',
    os: 'Ubuntu 22.04 LTS',
    ip: '10.0.4.55',
    spec: 'MEDIUM',
    status: 'SUSPENDED',
    approvalStatus: 'APPROVED',
    userId: '5',
    requestRef: 'req-vm-004',
    expiresAt: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000).toISOString(),
    sshUsername: 'helmy',
    finished: false,
    finishedAt: null,
    usageGuide: null,
  },

  // 5. RUNNING + SELESAI (user klik selesai)
  {
    id: 'vm-005',
    os: 'Alpine Linux',
    ip: '10.0.5.100',
    spec: 'SMALL',
    status: 'RUNNING',
    approvalStatus: 'APPROVED',
    userId: '2',
    requestRef: 'req-vm-005',
    expiresAt: new Date(Date.now() + 25 * 24 * 60 * 60 * 1000).toISOString(),
    sshUsername: 'istiqlal',
    finished: true,
    finishedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    usageGuide: null,
  },

  // 6. SUSPENDED + SELESAI (mati + selesai)
  {
    id: 'vm-006',
    os: 'CentOS Stream 9',
    ip: '10.0.6.200',
    spec: 'LARGE',
    status: 'SUSPENDED',
    approvalStatus: 'APPROVED',
    userId: '3',
    requestRef: 'req-vm-006',
    expiresAt: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString(),
    sshUsername: 'azhar',
    finished: true,
    finishedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    usageGuide: null,
  },

  // 7. RUNNING + AKTIF + 1 hari tersisa (sangat urgent)
  {
    id: 'vm-007',
    os: 'Debian 11',
    ip: '10.0.7.33',
    spec: 'SMALL',
    status: 'RUNNING',
    approvalStatus: 'APPROVED',
    userId: '4',
    requestRef: 'req-vm-007',
    expiresAt: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000).toISOString(),
    sshUsername: 'yunus',
    finished: false,
    finishedAt: null,
    usageGuide: null,
  },

  // 8. PENDING — belum approved (tidak ada VM instance)
  {
    id: 'vm-008',
    os: 'Ubuntu 24.04 LTS',
    ip: '10.0.8.15',
    spec: 'MEDIUM',
    status: 'RUNNING',
    approvalStatus: 'APPROVED',
    userId: '5',
    requestRef: 'req-vm-008',
    expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
    sshUsername: 'helmy',
    finished: false,
    finishedAt: null,
    usageGuide: null,
  },
];

// Mock requests
export const mockRequests = [
  { id: 'req-001', userId: '2', user: mockUsers[1], type: 'VPN', status: 'APPROVED', reason: 'I need access to the internal lab server for my final project which requires datasets on the NAS.', adminNote: 'Approved for final project.', reviewedBy: '1', reviewedAt: '2026-05-27T08:30:00Z', createdAt: '2025-05-25T14:30:00Z', vpnInvitation: { id: 'inv-004', inviteToken: 'nb-inv-9k8f2a1p4z7x3m', inviteLink: 'https://vpn.syntesa.net/invite?token=nb-inv-9k8f2a1p4z7x3m', expiresAt: '2026-06-03T08:30:00Z', createdAt: '2026-05-27T08:30:00Z' } },
  { id: 'req-002', userId: '3', user: mockUsers[2], type: 'VPN', status: 'APPROVED', reason: 'Need VPN for remote access to the development VM provided by the lab.', adminNote: 'Approved - active lab member', reviewedBy: '1', reviewedAt: '2025-05-20T10:00:00Z', createdAt: '2025-05-19T09:15:00Z', vpnInvitation: { id: 'inv-001', inviteToken: 'nb-inv-d7h3j9k1l5p8n2', inviteLink: 'https://vpn.syntesa.net/invite?token=nb-inv-d7h3j9k1l5p8n2', expiresAt: '2025-05-28T10:00:00Z', createdAt: '2025-05-20T10:00:00Z' } },
  { id: 'req-003', userId: '4', user: mockUsers[3], type: 'VPN', status: 'DENIED', reason: 'Want internal network access for browsing.', adminNote: 'Reason is not specific enough. Please resubmit with clear requirements.', reviewedBy: '1', reviewedAt: '2025-05-18T16:30:00Z', createdAt: '2025-05-17T13:45:00Z', vpnInvitation: null },
  { id: 'req-004', userId: '5', user: mockUsers[4], type: 'VPN', status: 'PENDING', reason: 'Access to internal GitLab and CI/CD pipelines for Software Engineering course project.', adminNote: null, reviewedBy: null, reviewedAt: null, createdAt: '2025-05-26T08:20:00Z', vpnInvitation: null },
  { id: 'req-005', userId: '3', user: mockUsers[2], type: 'VPN', status: 'APPROVED', reason: 'VPN access renewal, previous token expired.', adminNote: 'Renewed', reviewedBy: '1', reviewedAt: '2025-05-22T11:30:00Z', createdAt: '2025-05-21T15:00:00Z', vpnInvitation: { id: 'inv-002', inviteToken: 'nb-inv-p2z5x8m9q1r4t7', inviteLink: 'https://vpn.syntesa.net/invite?token=nb-inv-p2z5x8m9q1r4t7', expiresAt: '2025-05-29T11:30:00Z', createdAt: '2025-05-22T11:30:00Z' } },

  // VM requests
  { id: 'req-vm-001', userId: '2', user: mockUsers[1], type: 'VM', status: 'APPROVED', reason: 'Need a VM for the Distributed Systems course project. Will run microservices and a PostgreSQL database.', adminNote: 'Approved.', reviewedBy: '1', reviewedAt: '2025-05-25T09:00:00Z', createdAt: '2025-05-25T08:00:00Z', sshUsername: 'azhar', spec: 'MEDIUM', os: 'Ubuntu 24.04 LTS' },
  { id: 'req-vm-002', userId: '3', user: mockUsers[2], type: 'VM', status: 'APPROVED', reason: 'Simple Python scripting environment for data analysis coursework.', adminNote: 'Approved.', reviewedBy: '1', reviewedAt: '2025-05-20T10:00:00Z', createdAt: '2025-05-19T08:00:00Z', sshUsername: 'yunus', spec: 'SMALL', os: 'Debian 12' },
  { id: 'req-vm-003', userId: '4', user: mockUsers[3], type: 'VM', status: 'APPROVED', reason: 'Required for Machine Learning course — training small NLP models and running inference experiments.', adminNote: 'Approved.', reviewedBy: '1', reviewedAt: '2025-05-26T14:30:00Z', createdAt: '2025-05-26T13:00:00Z', sshUsername: 'candra', spec: 'LARGE', os: 'Ubuntu 24.04 LTS' },
  { id: 'req-vm-004', userId: '5', user: mockUsers[4], type: 'VM', status: 'APPROVED', reason: 'Web development lab for hosting student projects.', adminNote: 'Approved.', reviewedBy: '1', reviewedAt: '2025-05-28T10:00:00Z', createdAt: '2025-05-28T09:00:00Z', sshUsername: 'helmy', spec: 'MEDIUM', os: 'Ubuntu 22.04 LTS' },
  { id: 'req-vm-005', userId: '2', user: mockUsers[1], type: 'VM', status: 'APPROVED', reason: 'Testing lightweight container-based workflows.', adminNote: 'Approved.', reviewedBy: '1', reviewedAt: '2025-06-01T10:00:00Z', createdAt: '2025-06-01T08:00:00Z', sshUsername: 'istiqlal', spec: 'SMALL', os: 'Alpine Linux' },
  { id: 'req-vm-006', userId: '3', user: mockUsers[2], type: 'VM', status: 'APPROVED', reason: 'Data pipeline testing with large datasets.', adminNote: 'Approved.', reviewedBy: '1', reviewedAt: '2025-06-03T10:00:00Z', createdAt: '2025-06-03T09:00:00Z', sshUsername: 'azhar', spec: 'LARGE', os: 'CentOS Stream 9' },
  { id: 'req-vm-007', userId: '4', user: mockUsers[3], type: 'VM', status: 'APPROVED', reason: 'Basic scripting and automation tasks.', adminNote: 'Approved.', reviewedBy: '1', reviewedAt: '2025-06-05T10:00:00Z', createdAt: '2025-06-05T09:00:00Z', sshUsername: 'yunus', spec: 'SMALL', os: 'Debian 11' },
  { id: 'req-vm-008', userId: '5', user: mockUsers[4], type: 'VM', status: 'PENDING', reason: 'Need a VM for the Embedded Systems course project.', adminNote: null, reviewedBy: null, reviewedAt: null, createdAt: '2025-06-10T09:00:00Z', sshUsername: 'helmy', spec: 'MEDIUM', os: 'Ubuntu 24.04 LTS' },
];
