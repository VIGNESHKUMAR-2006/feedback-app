import React, { useState } from 'react';
import FormBuilder from './FormBuilder';
import AnalyticsView from './AnalyticsView';

function FacultyDashboard({ currentUser, forms, submissions, onCreateForm, onDeleteForm }) {
  const [view, setView] = useState('list'); // 'list', 'create', 'analytics'
  const [selectedForm, setSelectedForm] = useState(null);

  const handleOpenAnalytics = (form) => {
    setSelectedForm(form);
    setView('analytics');
  };

  const handleCreateFormSuccess = (newForm) => {
    onCreateForm(newForm);
    setView('list');
  };

  const handleDeleteFormConfirm = (formId, formTitle) => {
    if (window.confirm(`Are you sure you want to delete the feedback form: "${formTitle}"? This will delete all student submissions received so far.`)) {
      onDeleteForm(formId);
    }
  };

  // 1. Render CREATE FORM view (FormBuilder)
  if (view === 'create') {
    return (
      <div className="container animate-fade-in" style={{ padding: '24px 0' }}>
        <FormBuilder 
          onCreateForm={handleCreateFormSuccess} 
          onCancel={() => setView('list')} 
        />
      </div>
    );
  }

  // 2. Render ANALYTICS view (AnalyticsView)
  if (view === 'analytics' && selectedForm) {
    return (
      <div className="container animate-fade-in" style={{ padding: '24px 0' }}>
        <AnalyticsView 
          form={selectedForm} 
          submissions={submissions} 
          onBack={() => { setView('list'); setSelectedForm(null); }} 
        />
      </div>
    );
  }

  // Calculate General Overview Stats
  const totalSubmissions = submissions.length;
  
  return (
    <div className="container animate-fade-in" style={{ padding: '24px 0' }}>
      
      {/* Hero Header Banner */}
      <div className="dashboard-hero" style={{ background: 'linear-gradient(135deg, #5c0016, var(--primary))' }}>
        <h2 className="dashboard-hero-title">Faculty Control Panel</h2>
        <p className="dashboard-hero-subtitle">
          Manage feedback forms, review course/facilities evaluations, and inspect real-time visual summaries. Seeding results from student departments.
        </p>
      </div>

      {/* Analytics Overview Cards */}
      <div className="analytics-stats-grid">
        <div className="stat-card" style={{ borderTop: '4px solid var(--primary)' }}>
          <span className="stat-number">{forms.length}</span>
          <span className="stat-title">Feedback Forms Published</span>
        </div>
        <div className="stat-card" style={{ borderTop: '4px solid var(--accent)' }}>
          <span className="stat-number">{totalSubmissions}</span>
          <span className="stat-title">Total Submissions Received</span>
        </div>
        <div className="stat-card" style={{ borderTop: '4px solid var(--info)' }}>
          <span className="stat-number">
            {forms.length > 0 ? (totalSubmissions / forms.length).toFixed(1) : 0}
          </span>
          <span className="stat-title">Average Responses Per Form</span>
        </div>
      </div>

      {/* Forms Table Container */}
      <div className="card">
        <div className="d-flex justify-between align-center" style={{ marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
          <div>
            <h3 style={{ color: 'var(--primary-dark)' }}>Published Evaluation Forms</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Active surveys listed in student portals</p>
          </div>
          <button className="btn btn-primary" onClick={() => setView('create')}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '6px' }}>
              <line x1="12" y1="5" x2="12" y2="19"></line>
              <line x1="5" y1="12" x2="19" y2="12"></line>
            </svg>
            Create Feedback Form
          </button>
        </div>

        {forms.length === 0 ? (
          <div className="empty-state" style={{ borderStyle: 'dashed' }}>
            <div className="empty-state-icon">📝</div>
            <h4>No Active Forms</h4>
            <p style={{ fontSize: '0.9rem', marginTop: '4px' }}>Get started by creating your first academic or infrastructure feedback questionnaire.</p>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '600px' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid var(--border-color)', color: 'var(--text-secondary)', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  <th style={{ padding: '12px 8px' }}>Form Title</th>
                  <th style={{ padding: '12px 8px' }}>Target Department</th>
                  <th style={{ padding: '12px 8px' }}>Created Date</th>
                  <th style={{ padding: '12px 8px', textAlign: 'center' }}>Responses</th>
                  <th style={{ padding: '12px 8px', textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {forms.map(form => {
                  const responseCount = submissions.filter(s => s.formId === form.id).length;
                  return (
                    <tr key={form.id} className="animate-slide-up" style={{ borderBottom: '1px solid var(--border-color)', transition: 'background-color 0.2s' }}>
                      <td style={{ padding: '16px 8px', fontWeight: 600, color: 'var(--primary-dark)' }}>
                        {form.title}
                      </td>
                      <td style={{ padding: '16px 8px' }}>
                        <span className={`badge ${form.dept === 'All Departments' ? 'badge-accent' : 'badge-primary'}`}>
                          {form.dept}
                        </span>
                      </td>
                      <td style={{ padding: '16px 8px', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                        {new Date(form.createdAt).toLocaleDateString()}
                      </td>
                      <td style={{ padding: '16px 8px', textAlign: 'center' }}>
                        <span className="badge badge-success" style={{ fontWeight: 'bold' }}>
                          {responseCount}
                        </span>
                      </td>
                      <td style={{ padding: '16px 8px', textAlign: 'right' }}>
                        <div className="d-flex justify-end gap-2">
                          <button 
                            className="btn btn-secondary btn-sm"
                            onClick={() => handleOpenAnalytics(form)}
                          >
                            View Analytics
                          </button>
                          <button 
                            className="btn btn-danger btn-sm"
                            style={{ background: 'transparent', color: 'var(--danger)', borderColor: 'var(--danger)' }}
                            onClick={() => handleDeleteFormConfirm(form.id, form.title)}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

    </div>
  );
}

export default FacultyDashboard;
