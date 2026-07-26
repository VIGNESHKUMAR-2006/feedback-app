import React, { useState } from 'react';
import { isFirebaseConfigured } from '../firebase';

const DEPARTMENTS = ['CSE', 'IT', 'ECE', 'EEE', 'MECH', 'CIVIL'];

function Auth({ onLogin, onRegister }) {
  const [activePortal, setActivePortal] = useState('student'); // 'student' or 'faculty'
  const [isRegisterMode, setIsRegisterMode] = useState(false); // only for student
  
  // Student Form States
  const [studentEmail, setStudentEmail] = useState('');
  const [studentRoll, setStudentRoll] = useState('');
  const [studentName, setStudentName] = useState('');
  const [studentDept, setStudentDept] = useState('CSE');
  const [studentPassword, setStudentPassword] = useState('');
  const [studentConfirmPassword, setStudentConfirmPassword] = useState('');

  // Faculty Form States
  const [facultyEmail, setFacultyEmail] = useState('');
  const [facultyPassword, setFacultyPassword] = useState('');

  // UI Feedback States
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const clearMessages = () => {
    setErrorMsg('');
    setSuccessMsg('');
  };

  const handlePortalSwitch = (portal) => {
    setActivePortal(portal);
    setIsRegisterMode(false);
    clearMessages();
  };

  const handleStudentSubmit = async (e) => {
    e.preventDefault();
    clearMessages();

    if (isRegisterMode) {
      // Register validation
      if (!studentName.trim() || !studentRoll.trim() || !studentEmail.trim() || !studentPassword.trim()) {
        setErrorMsg('Please fill in all the required fields.');
        return;
      }
      if (studentPassword !== studentConfirmPassword) {
        setErrorMsg('Passwords do not match.');
        return;
      }
      if (studentPassword.length < 6) {
        setErrorMsg('Password should be at least 6 characters.');
        return;
      }

      setIsLoading(true);
      try {
        const res = await onRegister({
          email: studentEmail.toLowerCase().trim(),
          rollNo: studentRoll.toUpperCase().trim(),
          name: studentName.trim(),
          dept: studentDept,
          password: studentPassword
        });

        if (res.success) {
          setSuccessMsg(res.message);
          setIsRegisterMode(false);
          // Clean fields
          setStudentName('');
          setStudentRoll('');
          setStudentEmail('');
          setStudentPassword('');
          setStudentConfirmPassword('');
        } else {
          setErrorMsg(res.message);
        }
      } catch (err) {
        setErrorMsg(err.message || 'An error occurred during registration.');
      } finally {
        setIsLoading(false);
      }
    } else {
      // Login validation
      if (!studentEmail.trim() || !studentPassword.trim()) {
        setErrorMsg('Please fill in all fields.');
        return;
      }
      
      setIsLoading(true);
      try {
        const res = await onLogin(studentEmail.toLowerCase().trim(), studentPassword, 'student');
        if (!res.success) {
          setErrorMsg(res.message);
        }
      } catch (err) {
        setErrorMsg(err.message || 'An error occurred during login.');
      } finally {
        setIsLoading(false);
      }
    }
  };

  const handleFacultySubmit = async (e) => {
    e.preventDefault();
    clearMessages();

    const emailInput = facultyEmail.toLowerCase().trim();

    if (!emailInput || !facultyPassword.trim()) {
      setErrorMsg('Please fill in all fields.');
      return;
    }

    if (!emailInput.endsWith('@student.tce.edu')) {
      setErrorMsg('Faculty email address MUST end with @student.tce.edu');
      return;
    }

    setIsLoading(true);
    try {
      const res = await onLogin(emailInput, facultyPassword, 'faculty');
      if (!res.success) {
        setErrorMsg(res.message);
      }
    } catch (err) {
      setErrorMsg(err.message || 'An error occurred during authentication.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="auth-container animate-fade-in">
      <div className="card card-premium auth-card shadow-lg">
        
        {/* Academic crest title */}
        <div style={{ textAlign: 'center', marginBottom: '24px' }}>
          <h2 style={{ color: 'var(--primary)', fontWeight: 800 }}>TCE FEEDBACK SYSTEM</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '4px' }}>
            Thiagarajar College of Engineering Portal Gateway
          </p>
        </div>

        {/* Tab switch between student and faculty */}
        <div className="tabs-container">
          <button 
            className={`tab-btn w-full ${activePortal === 'student' ? 'active' : ''}`}
            onClick={() => handlePortalSwitch('student')}
            style={{ flex: 1, textAlign: 'center' }}
            disabled={isLoading}
          >
            Student Portal
          </button>
          <button 
            className={`tab-btn w-full ${activePortal === 'faculty' ? 'active' : ''}`}
            onClick={() => handlePortalSwitch('faculty')}
            style={{ flex: 1, textAlign: 'center' }}
            disabled={isLoading}
          >
            Faculty Portal
          </button>
        </div>

        {/* Firebase Config Notice */}
        {!isFirebaseConfigured && (
          <div className="badge badge-danger w-full animate-scale-in" style={{ padding: '12px', borderRadius: '8px', marginBottom: '16px', textTransform: 'none', display: 'block', textAlign: 'center', lineHeight: '1.4' }}>
            <strong>Firebase config is missing!</strong><br />
            Configure your keys in the <code>.env</code> file, then restart the development server.
          </div>
        )}

        {/* Alert Notifications */}
        {errorMsg && (
          <div className="badge badge-danger w-full animate-scale-in" style={{ padding: '12px', borderRadius: '8px', marginBottom: '16px', textTransform: 'none', display: 'block', textAlign: 'center' }}>
            {errorMsg}
          </div>
        )}
        {successMsg && (
          <div className="badge badge-success w-full animate-scale-in" style={{ padding: '12px', borderRadius: '8px', marginBottom: '16px', textTransform: 'none', display: 'block', textAlign: 'center' }}>
            {successMsg}
          </div>
        )}

        {/* STUDENT PORTAL FORM */}
        {activePortal === 'student' && (
          <form onSubmit={handleStudentSubmit} className="animate-slide-up">
            <h3 style={{ marginBottom: '16px', fontSize: '1.2rem', textAlign: 'center' }}>
              {isRegisterMode ? 'Student Registration' : 'Student Login'}
            </h3>

            {isRegisterMode && (
              <div className="form-group">
                <label className="form-label">Full Name<span className="required">*</span></label>
                <input 
                  type="text" 
                  className="form-control" 
                  value={studentName} 
                  onChange={(e) => setStudentName(e.target.value)} 
                  placeholder="e.g. Sarvesh Kumar"
                  disabled={isLoading}
                  required 
                />
              </div>
            )}

            {isRegisterMode && (
              <div className="form-group">
                <label className="form-label">Roll Number<span className="required">*</span></label>
                <input 
                  type="text" 
                  className="form-control" 
                  value={studentRoll} 
                  onChange={(e) => setStudentRoll(e.target.value)} 
                  placeholder="e.g. 21CS001"
                  disabled={isLoading}
                  required 
                />
              </div>
            )}

            {isRegisterMode && (
              <div className="form-group">
                <label className="form-label">Department<span className="required">*</span></label>
                <select 
                  className="form-control" 
                  value={studentDept} 
                  onChange={(e) => setStudentDept(e.target.value)}
                  disabled={isLoading}
                >
                  {DEPARTMENTS.map(d => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>
            )}

            <div className="form-group">
              <label className="form-label">Email Address<span className="required">*</span></label>
              <input 
                type="email" 
                className="form-control" 
                value={studentEmail} 
                onChange={(e) => setStudentEmail(e.target.value)} 
                placeholder="e.g. sarvesh@example.com"
                disabled={isLoading}
                required 
              />
            </div>

            <div className="form-group">
              <label className="form-label">Password<span className="required">*</span></label>
              <input 
                type="password" 
                className="form-control" 
                value={studentPassword} 
                onChange={(e) => setStudentPassword(e.target.value)} 
                placeholder="••••••"
                disabled={isLoading}
                required 
              />
            </div>

            {isRegisterMode && (
              <div className="form-group">
                <label className="form-label">Confirm Password<span className="required">*</span></label>
                <input 
                  type="password" 
                  className="form-control" 
                  value={studentConfirmPassword} 
                  onChange={(e) => setStudentConfirmPassword(e.target.value)} 
                  placeholder="••••••"
                  disabled={isLoading}
                  required 
                />
              </div>
            )}

            <button type="submit" className="btn btn-primary w-full" style={{ marginTop: '12px' }} disabled={isLoading || !isFirebaseConfigured}>
              {isLoading ? (isRegisterMode ? 'Creating Account...' : 'Logging In...') : (isRegisterMode ? 'Register Student' : 'Log In')}
            </button>

            <div style={{ textAlign: 'center', marginTop: '16px', fontSize: '0.85rem' }}>
              {isRegisterMode ? (
                <span>
                  Already registered?{' '}
                  <a href="#" onClick={(e) => { e.preventDefault(); if (!isLoading) { setIsRegisterMode(false); clearMessages(); } }}>
                    Login here
                  </a>
                </span>
              ) : (
                <span>
                  New student?{' '}
                  <a href="#" onClick={(e) => { e.preventDefault(); if (!isLoading) { setIsRegisterMode(true); clearMessages(); } }}>
                    Register now
                  </a>
                </span>
              )}
            </div>
            
            {/* Quick Helper for Student Credentials */}
            {!isRegisterMode && (
              <div style={{ marginTop: '20px', padding: '12px', background: 'var(--bg-tertiary)', borderRadius: '8px', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                <strong>Student Access:</strong> You can register any email ID. Once registered, log in using your email and password.
              </div>
            )}
          </form>
        )}

        {/* FACULTY PORTAL FORM */}
        {activePortal === 'faculty' && (
          <form onSubmit={handleFacultySubmit} className="animate-slide-up">
            <h3 style={{ marginBottom: '16px', fontSize: '1.2rem', textAlign: 'center' }}>
              Faculty Login
            </h3>

            <div className="form-group">
              <label className="form-label">Email Address<span className="required">*</span></label>
              <input 
                type="email" 
                className="form-control" 
                value={facultyEmail} 
                onChange={(e) => setFacultyEmail(e.target.value)} 
                placeholder="username@student.tce.edu"
                disabled={isLoading}
                required 
              />
            </div>

            <div className="form-group">
              <label className="form-label">Password<span className="required">*</span></label>
              <input 
                type="password" 
                className="form-control" 
                value={facultyPassword} 
                onChange={(e) => setFacultyPassword(e.target.value)} 
                placeholder="••••••"
                disabled={isLoading}
                required 
              />
            </div>

            <button type="submit" className="btn btn-primary w-full" style={{ marginTop: '12px' }} disabled={isLoading || !isFirebaseConfigured}>
              {isLoading ? 'Authenticating...' : 'Faculty Authentication'}
            </button>

            {/* Helper credentials for Faculty */}
            <div style={{ marginTop: '24px', padding: '12px', background: 'var(--bg-tertiary)', borderRadius: '8px', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
              <strong>Faculty Access:</strong><br />
              Email must end with <code>@student.tce.edu</code>. If logging in for the first time, an account will be automatically created.
              <br /><br />
              <strong>Testing Credentials:</strong><br />
              Email: <code>faculty@student.tce.edu</code><br />
              Password: <code>admin123</code>
            </div>
          </form>
        )}

      </div>
    </div>
  );
}

export default Auth;
