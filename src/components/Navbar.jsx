import React from 'react';

function Navbar({ currentUser, currentRole, onLogout }) {
  return (
    <header className="navbar">
      <div className="container d-flex justify-between align-center">
        {/* TCE Brand Logo & Name */}
        <div className="navbar-brand">
          <svg className="navbar-logo" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
            {/* Custom Academical Shield Logo */}
            <path d="M50 5L15 20V50C15 71.5 30 90.5 50 95C70 90.5 85 71.5 85 50V20L50 5Z" fill="#800020" stroke="#D4AF37" strokeWidth="4" />
            <path d="M50 15L25 26V50C25 66.5 35.5 81 50 85C64.5 81 75 66.5 75 50V26L50 15Z" fill="#5c0016" />
            {/* Inner Gold Star/Symbol */}
            <path d="M50 30L55 42H68L57 50L61 63L50 55L39 63L43 50L32 42H45L50 30Z" fill="#D4AF37" />
            <path d="M15 50H85" stroke="#D4AF37" strokeWidth="2" strokeDasharray="4 4" />
          </svg>
          <div className="d-flex flex-column">
            <span style={{ fontSize: '1.1rem', fontWeight: 800, color: '#FFFFFF', lineHeight: 1.1 }}>
              THIAGARAJAR COLLEGE OF ENGINEERING
            </span>
            <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--accent)', letterSpacing: '1.5px' }}>
              ACADEMIC FEEDBACK PORTAL
            </span>
          </div>
        </div>

        {/* User Info & Actions */}
        {currentUser ? (
          <div className="navbar-user-info">
            <div className="user-tag">
              <span className="user-name" style={{ color: '#FFFFFF' }}>
                {currentRole === 'student' ? currentUser.name : 'Faculty Member'}
              </span>
              <span className="user-role">
                {currentRole === 'student' 
                  ? `${currentUser.rollNo} (${currentUser.dept})` 
                  : currentUser.email}
              </span>
            </div>
            <button className="btn btn-accent btn-sm" onClick={onLogout}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '4px' }}>
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
                <polyline points="16 17 21 12 16 7"></polyline>
                <line x1="21" y1="12" x2="9" y2="12"></line>
              </svg>
              Logout
            </button>
          </div>
        ) : (
          <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'rgba(255,255,255,0.7)', border: '1px solid rgba(255,255,255,0.2)', padding: '6px 12px', borderRadius: '20px' }}>
            Secure Gateway
          </span>
        )}
      </div>
    </header>
  );
}

export default Navbar;
