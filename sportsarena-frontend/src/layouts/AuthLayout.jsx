import { Outlet } from 'react-router-dom';
import Logo from '../components/Logo';
import SportArt from '../components/SportArt';

export default function AuthLayout() {
  return (
    <div className="auth-page">
      <aside className="auth-aside" aria-hidden="true">
        <SportArt sportType="football" />
        <div className="auth-aside-copy">
          <Logo />
          <h2>The pitch is waiting. Lock in your hour.</h2>
          <p>One account to book arenas and register your team for tournaments.</p>
        </div>
      </aside>
      <main className="auth-main" id="main">
        <div className="auth-card">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
