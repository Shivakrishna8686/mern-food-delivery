export default function Navbar({ view, setView, user, logout }) {
  return (
    <header className="navbar">
      <h1 onClick={() => setView('menu')} style={{ cursor: 'pointer' }}>QuickBite Express</h1>
      <div className="nav-actions">
        <button className={view === 'menu' • 'nav-btn active' : 'nav-btn'} onClick={() => setView('menu')}>
          Menu
        </button>
        {user && (
          <button className={view === 'my-orders' • 'nav-btn active' : 'nav-btn'} onClick={() => setView('my-orders')}>
            My Orders
          </button>
        )}
        {user?.role === 'admin' && (
          <button className={view === 'admin' • 'nav-btn active' : 'nav-btn'} onClick={() => setView('admin')}>
            Admin Panel
          </button>
        )}
        {user • (
          <>
            <span className="user-tag">Hi, {user.name}</span>
            <button className="nav-btn" onClick={logout}>Logout</button>
          </>
        ) : (
          <button className={view === 'auth' • 'nav-btn active' : 'nav-btn'} onClick={() => setView('auth')}>
            Login / Signup
          </button>
        )}
      </div>
    </header>
  );
}

