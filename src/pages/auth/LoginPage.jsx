import { useNavigate } from 'react-router-dom';
import { Cloud, Shield, Server, ClipboardList } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
      <path fill="#FBBC05" d="M10.53 28.59a14.5 14.5 0 0 1 0-9.18l-7.98-6.19a24.0 24.0 0 0 0 0 21.56l7.98-6.19z" />
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
    </svg>
  );
}

function LoginPage() {
  const navigate = useNavigate();
  const { login, loginAsUser } = useAuth();

  const handleGoogleLogin = () => {
    login();
    navigate('/dashboard');
  };

  const loginAsAdmin = () => {
    login();
    navigate('/dashboard');
  };

  return (
    <div className="login-page">
      <div className="login-page__left" style={{
        backgroundImage: 'url("https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=2072&auto=format&fit=crop")',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        position: 'relative'
      }}>
        <div style={{
          position: 'absolute',
          inset: 0,
          background: 'linear-gradient(to right, rgba(0,0,0,0.4), rgba(27, 26, 25, 1))'
        }} />
      </div>

      <div className="login-page__right">
        <div className="login-card">
          <div className="login-card__logo">
            <Cloud size={28} />
          </div>
          <h2 className="login-card__title">Sign in</h2>
          <p className="login-card__subtitle">Syntesa Cloud</p>

          <button className="btn-google" onClick={handleGoogleLogin}>
            <GoogleIcon />
            Continue with Google
          </button>
          
          <div className="login-card__divider">or</div>

          <div className="login-card__demo-buttons">
            <button className="btn btn--secondary btn--full-width" onClick={loginAsUser}>
              Demo as User
            </button>
            <button className="btn btn--secondary btn--full-width" onClick={loginAsAdmin}>
              Demo as Admin
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default LoginPage;
