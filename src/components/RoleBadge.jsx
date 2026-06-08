const roleConfig = {
  ADMIN: { label: 'Admin', modifier: 'admin' },
  USER: { label: 'User', modifier: 'user' },
};

function RoleBadge({ role }) {
  const config = roleConfig[role] || roleConfig.USER;

  return (
    <span className={`badge badge--${config.modifier}`}>
      {config.label}
    </span>
  );
}

export default RoleBadge;
