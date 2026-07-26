import React, { useState } from 'react';
import FormFiller from './FormFiller';

function StudentDashboard({ currentUser, forms, submissions, onSubmitFeedback }) {
  const [activeFillingForm, setActiveFillingForm] = useState(null);
  const [viewingHistorySub, setViewingHistorySub] = useState(null); // to view submitted responses

  // 1. Filter forms targetted to this student's department
  const eligibleForms = forms.filter(form => 
    form.dept === 'All Departments' || form.dept === currentUser.dept
  );

  // 2. Separate into Pending and Submitted
  const studentSubmissions = submissions.filter(sub => sub.studentRollNo === currentUser.rollNo);

  const submittedFormIds = studentSubmissions.map(sub => sub.formId);

  const pendingForms = eligibleForms.filter(form => !submittedFormIds.includes(form.id));
  const submittedForms = eligibleForms.filter(form => submittedFormIds.includes(form.id));

  const handleOpenFiller = (form) => {
    setActiveFillingForm(form);
    setViewingHistorySub(null);
  };

  const handleOpenHistory = (form) => {
    const sub = studentSubmissions.find(s => s.formId === form.id);
    setViewingHistorySub({ form, submission: sub });
    setActiveFillingForm(null);
  };

  const handleFinishSubmission = (answers) => {
    onSubmitFeedback(activeFillingForm.id, answers);
    setActiveFillingForm(null);
  };

  // If student is currently filling out a form, show the FormFiller
  if (activeFillingForm) {
    return (
      <div className="container animate-fade-in" style={{ padding: '24px 0' }}>
        <button 
          className="btn btn-secondary btn-sm" 
          onClick={() => setActiveFillingForm(null)}
          style={{ marginBottom: '16px' }}
        >
          ← Back to Dashboard
        </button>
        <FormFiller 
          form={activeFillingForm} 
          onSubmit={handleFinishSubmission} 
          onCancel={() => setActiveFillingForm(null)} 
        />
      </div>
    );
  }

  // If student is viewing a submitted form, show responses in read-only mode
  if (viewingHistorySub) {
    const { form, submission } = viewingHistorySub;
    return (
      <div className="container animate-fade-in" style={{ padding: '24px 0' }}>
        <button 
          className="btn btn-secondary btn-sm" 
          onClick={() => setViewingHistorySub(null)}
          style={{ marginBottom: '16px' }}
        >
          ← Back to Dashboard
        </button>
        
        <div className="card card-premium">
          <div className="form-header-tce" style={{ background: 'linear-gradient(135deg, var(--primary-dark), #4d0010)' }}>
            <h2>{form.title}</h2>
            <p>{form.description}</p>
            <div style={{ marginTop: '12px' }}>
              <span className="badge badge-success">Submitted on {new Date(submission.submittedAt).toLocaleDateString()}</span>
            </div>
          </div>
          
          <div style={{ marginTop: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {form.questions.map((q, idx) => {
              const answer = submission.answers[q.id];
              return (
                <div key={q.id} className="card" style={{ padding: '18px', background: 'var(--bg-primary)' }}>
                  <div style={{ fontWeight: 600, marginBottom: '10px' }}>
                    {idx + 1}. {q.title}
                  </div>
                  
                  {/* Render answers based on type */}
                  <div style={{ color: 'var(--text-secondary)', paddingLeft: '8px' }}>
                    {q.type === 'scale' && (
                      <div className="d-flex align-center gap-4">
                        <span className="badge badge-primary" style={{ fontSize: '1rem', padding: '6px 12px' }}>{answer}</span>
                        <span style={{ fontSize: '0.85rem' }}>({q.minLabel || '1'} to {q.maxLabel || '5'})</span>
                      </div>
                    )}
                    
                    {(q.type === 'choice' || q.type === 'text_para' || q.type === 'text_short') && (
                      <div className="response-block-text" style={{ background: '#ffffff', color: '#1e293b' }}>
                        {answer || <em style={{ color: 'var(--text-muted)' }}>No answer provided</em>}
                      </div>
                    )}
                    
                    {q.type === 'checkbox' && (
                      <div className="d-flex flex-column gap-2">
                        {Array.isArray(answer) && answer.length > 0 ? (
                          answer.map((opt, i) => (
                            <div key={i} className="d-flex align-center gap-2">
                              <span style={{ color: 'var(--success)', fontWeight: 'bold' }}>✓</span>
                              <span>{opt}</span>
                            </div>
                          ))
                        ) : (
                          <em style={{ color: 'var(--text-muted)' }}>No choices selected</em>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container animate-fade-in" style={{ padding: '24px 0' }}>
      
      {/* Student Profile Hero Header */}
      <div className="dashboard-hero">
        <h2 className="dashboard-hero-title">Welcome back, {currentUser.name}!</h2>
        <p className="dashboard-hero-subtitle">
          Academic Feedback Portal — {currentUser.dept} Department. Your feedback plays a vital role in shapes the quality of education at Thiagarajar College of Engineering.
        </p>
      </div>

      {/* Two Portal Layout: Pending vs Submitted */}
      <div className="student-grid">
        
        {/* Left Side: Live Feedback Forms (Pending) */}
        <div>
          <div className="d-flex align-center justify-between" style={{ marginBottom: '16px' }}>
            <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span className="badge badge-primary" style={{ height: '24px', width: '24px', borderRadius: '50%', padding: '0', display: 'grid', placeContent: 'center' }}>
                {pendingForms.length}
              </span>
              Live Academic Forms
            </h3>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Requires Action</span>
          </div>

          {pendingForms.length === 0 ? (
            <div className="card empty-state" style={{ borderStyle: 'dashed' }}>
              <div className="empty-state-icon">✓</div>
              <h4>All Caught Up!</h4>
              <p style={{ fontSize: '0.9rem', marginTop: '4px' }}>There are no active feedback forms for your department at this moment.</p>
            </div>
          ) : (
            <div className="d-flex flex-column gap-4">
              {pendingForms.map(form => (
                <div key={form.id} className="card card-premium animate-slide-up">
                  <div className="d-flex justify-between align-center" style={{ marginBottom: '8px' }}>
                    <span className="badge badge-accent">Pending</span>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      Published: {new Date(form.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <h4 style={{ color: 'var(--primary)', marginBottom: '8px' }}>{form.title}</h4>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '16px', display: '-webkit-box', WebkitLineClamp: '2', WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                    {form.description}
                  </p>
                  <div className="d-flex justify-between align-center">
                    <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
                      By: {form.createdBy}
                    </span>
                    <button className="btn btn-primary btn-sm" onClick={() => handleOpenFiller(form)}>
                      Fill Feedback Form
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right Side: Submitted Forms (History) */}
        <div>
          <div className="d-flex align-center justify-between" style={{ marginBottom: '16px' }}>
            <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span className="badge badge-success" style={{ height: '24px', width: '24px', borderRadius: '50%', padding: '0', display: 'grid', placeContent: 'center', backgroundColor: 'var(--success-bg)', color: 'var(--success)' }}>
                {submittedForms.length}
              </span>
              Submitted History
            </h3>
          </div>

          {submittedForms.length === 0 ? (
            <div className="card empty-state" style={{ background: 'transparent', borderStyle: 'dashed' }}>
              <h4>No Submissions Yet</h4>
              <p style={{ fontSize: '0.85rem', marginTop: '4px' }}>Once you complete dynamic feedback surveys, your copies will appear here for review.</p>
            </div>
          ) : (
            <div className="d-flex flex-column gap-4">
              {submittedForms.map(form => (
                <div key={form.id} className="card animate-slide-up" style={{ padding: '16px', borderLeft: '4px solid var(--success)' }}>
                  <h4 style={{ fontSize: '1rem', marginBottom: '4px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {form.title}
                  </h4>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '12px' }}>
                    Target Department: <strong>{form.dept}</strong>
                  </p>
                  <button className="btn btn-secondary btn-sm w-full" onClick={() => handleOpenHistory(form)}>
                    View Submitted Responses
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>

    </div>
  );
}

export default StudentDashboard;
