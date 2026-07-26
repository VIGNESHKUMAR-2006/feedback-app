import React, { useState } from 'react';

function AnalyticsView({ form, submissions, onBack }) {
  const [activeTab, setActiveTab] = useState('summary'); // 'summary' or 'individual'
  const [individualIndex, setIndividualIndex] = useState(0); // index in formSubmissions

  // Filter submissions for this form
  const formSubmissions = submissions.filter(s => s.formId === form.id);

  if (formSubmissions.length === 0) {
    return (
      <div className="card text-center animate-fade-in" style={{ padding: '48px 24px' }}>
        <button className="btn btn-secondary btn-sm" onClick={onBack} style={{ marginBottom: '24px', float: 'left' }}>
          ← Back to Forms
        </button>
        <div style={{ clear: 'both' }}></div>
        <div style={{ fontSize: '3rem', color: 'var(--text-muted)', marginBottom: '16px' }}>📭</div>
        <h3>No Responses Received</h3>
        <p style={{ color: 'var(--text-secondary)', marginTop: '8px', maxWidth: '400px', margin: '0 auto' }}>
          This form targeting <strong>{form.dept}</strong> has not received any academic submissions from students yet.
        </p>
      </div>
    );
  }

  // Calculate statistics for each question (used in Summary view)
  const getQuestionStats = (q) => {
    const total = formSubmissions.length;
    
    if (q.type === 'scale') {
      let sum = 0;
      let count = 0;
      const distributions = {};
      
      // Initialize distribution map
      for (let i = q.scaleMin; i <= q.scaleMax; i++) {
        distributions[i] = 0;
      }

      formSubmissions.forEach(sub => {
        const val = sub.answers[q.id];
        if (val !== undefined && val !== null) {
          sum += Number(val);
          count++;
          distributions[val] = (distributions[val] || 0) + 1;
        }
      });

      const average = count > 0 ? (sum / count).toFixed(1) : 0;
      return { average, distributions, totalCount: count };
    }

    if (['choice', 'dropdown'].includes(q.type)) {
      const counts = {};
      q.options.forEach(opt => { counts[opt] = 0; });

      formSubmissions.forEach(sub => {
        const val = sub.answers[q.id];
        if (val) {
          counts[val] = (counts[val] || 0) + 1;
        }
      });

      return { counts };
    }

    if (q.type === 'checkbox') {
      const counts = {};
      q.options.forEach(opt => { counts[opt] = 0; });

      formSubmissions.forEach(sub => {
        const list = sub.answers[q.id] || [];
        list.forEach(val => {
          if (counts[val] !== undefined) {
            counts[val] += 1;
          }
        });
      });

      return { counts };
    }

    if (['text_short', 'text_para'].includes(q.type)) {
      const texts = formSubmissions
        .map(sub => ({
          studentName: sub.studentName,
          studentRollNo: sub.studentRollNo,
          studentDept: sub.studentDept,
          text: sub.answers[q.id]
        }))
        .filter(item => item.text && item.text.trim() !== '');

      return { texts };
    }

    return null;
  };

  const handleNextIndividual = () => {
    if (individualIndex < formSubmissions.length - 1) {
      setIndividualIndex(prev => prev + 1);
    }
  };

  const handlePrevIndividual = () => {
    if (individualIndex > 0) {
      setIndividualIndex(prev => prev - 1);
    }
  };

  const currentIndividualSub = formSubmissions[individualIndex];

  return (
    <div className="animate-slide-up" style={{ paddingBottom: '60px' }}>
      
      {/* Header Panel */}
      <div className="card card-premium" style={{ marginBottom: '24px' }}>
        <div className="d-flex justify-between align-center" style={{ flexWrap: 'wrap', gap: '12px' }}>
          <div>
            <button className="btn btn-secondary btn-sm" onClick={onBack} style={{ marginBottom: '12px' }}>
              ← Back to Dashboard
            </button>
            <h2 style={{ color: 'var(--primary-dark)', fontSize: '1.6rem' }}>{form.title}</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginTop: '4px' }}>
              Target Department: <span className="badge badge-primary">{form.dept}</span> • Created on {new Date(form.createdAt).toLocaleDateString()}
            </p>
          </div>
          
          {/* Quick Counter */}
          <div className="stat-card" style={{ padding: '12px 20px', minWidth: '150px', alignSelf: 'flex-end', borderTop: '4px solid var(--accent)' }}>
            <span className="stat-number" style={{ fontSize: '1.8rem', lineHeight: '1.1' }}>{formSubmissions.length}</span>
            <span className="stat-title" style={{ fontSize: '0.7rem' }}>Total Responses</span>
          </div>
        </div>
      </div>

      {/* Tabs Menu */}
      <div className="tabs-container">
        <button 
          className={`tab-btn ${activeTab === 'summary' ? 'active' : ''}`}
          onClick={() => setActiveTab('summary')}
        >
          Responses Summary
        </button>
        <button 
          className={`tab-btn ${activeTab === 'individual' ? 'active' : ''}`}
          onClick={() => setActiveTab('individual')}
        >
          Individual Responses ({formSubmissions.length})
        </button>
      </div>

      {/* TAB A: SUMMARY VIEW */}
      {activeTab === 'summary' && (
        <div className="d-flex flex-column gap-6">
          {form.questions.map((q, idx) => {
            const stats = getQuestionStats(q);
            return (
              <div key={q.id} className="card">
                <h4 style={{ color: 'var(--text-primary)', marginBottom: '20px', fontSize: '1.05rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '10px' }}>
                  {idx + 1}. {q.title}
                </h4>

                {/* Render Stats according to type */}
                <div>
                  {/* 1. Scale statistics */}
                  {q.type === 'scale' && stats && (
                    <div>
                      <div className="average-rating-container">
                        <div className="average-rating-big">{stats.average}</div>
                        <div className="average-rating-details">
                          <div className="average-rating-stars">
                            {'★'.repeat(Math.round(stats.average))}{'☆'.repeat(5 - Math.round(stats.average))}
                          </div>
                          <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 600 }}>
                            Average rating out of {q.scaleMax} ({stats.totalCount} ratings)
                          </span>
                        </div>
                      </div>

                      <div style={{ marginTop: '16px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        {Object.entries(stats.distributions).reverse().map(([rating, count]) => {
                          const percent = stats.totalCount > 0 ? (count / stats.totalCount) * 100 : 0;
                          return (
                            <div key={rating} className="chart-bar-container">
                              <div className="chart-bar-info">
                                <span>Rating {rating}</span>
                                <span style={{ color: 'var(--text-secondary)' }}>{count} ({Math.round(percent)}%)</span>
                              </div>
                              <div className="chart-bar-outer">
                                <div className="chart-bar-inner" style={{ width: `${percent}%` }}></div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* 2. Choices and Dropdown statistics */}
                  {['choice', 'dropdown'].includes(q.type) && stats && (
                    <div style={{ display: 'flex', flexData: 'column', flexDirection: 'column', gap: '8px' }}>
                      {Object.entries(stats.counts).map(([option, count]) => {
                        const percent = formSubmissions.length > 0 ? (count / formSubmissions.length) * 100 : 0;
                        return (
                          <div key={option} className="chart-bar-container">
                            <div className="chart-bar-info">
                              <span>{option}</span>
                              <span style={{ color: 'var(--text-secondary)' }}>{count} ({Math.round(percent)}%)</span>
                            </div>
                            <div className="chart-bar-outer">
                              <div className="chart-bar-inner chart-bar-accent" style={{ width: `${percent}%` }}></div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* 3. Checkbox statistics */}
                  {q.type === 'checkbox' && stats && (
                    <div style={{ display: 'flex', flexData: 'column', flexDirection: 'column', gap: '8px' }}>
                      {Object.entries(stats.counts).map(([option, count]) => {
                        const percent = formSubmissions.length > 0 ? (count / formSubmissions.length) * 100 : 0;
                        return (
                          <div key={option} className="chart-bar-container">
                            <div className="chart-bar-info">
                              <span>{option}</span>
                              <span style={{ color: 'var(--text-secondary)' }}>{count} ({Math.round(percent)}%)</span>
                            </div>
                            <div className="chart-bar-outer">
                              <div className="chart-bar-inner" style={{ width: `${percent}%`, backgroundColor: 'var(--info)' }}></div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* 4. Text response statistics */}
                  {['text_short', 'text_para'].includes(q.type) && stats && (
                    <div>
                      {stats.texts.length === 0 ? (
                        <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem', fontStyle: 'italic' }}>
                          No text responses recorded for this question.
                        </div>
                      ) : (
                        <div className="submissions-list">
                          {stats.texts.map((item, itemIdx) => (
                            <div key={itemIdx} className="submission-item" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: '6px' }}>
                              <div className="response-block-text w-full" style={{ background: '#ffffff' }}>
                                "{item.text}"
                              </div>
                              <div style={{ alignSelf: 'flex-end', fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
                                — {item.studentName} ({item.studentRollNo}, {item.studentDept})
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* TAB B: INDIVIDUAL RESPONSES VIEW */}
      {activeTab === 'individual' && currentIndividualSub && (
        <div className="animate-fade-in">
          {/* Navigator Bar */}
          <div className="card d-flex justify-between align-center" style={{ marginBottom: '24px', padding: '16px 24px' }}>
            <button 
              className="btn btn-secondary btn-sm" 
              onClick={handlePrevIndividual}
              disabled={individualIndex === 0}
            >
              ◀ Previous
            </button>
            <div style={{ fontWeight: 600, fontSize: '0.95rem' }}>
              Submission {individualIndex + 1} of {formSubmissions.length}
            </div>
            <button 
              className="btn btn-secondary btn-sm" 
              onClick={handleNextIndividual}
              disabled={individualIndex === formSubmissions.length - 1}
            >
              Next ▶
            </button>
          </div>

          {/* Student Submitting Bio Card */}
          <div className="card card-premium" style={{ marginBottom: '24px', borderLeft: '4px solid var(--accent)' }}>
            <h3 style={{ color: 'var(--primary)', marginBottom: '8px' }}>Student Profile</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', fontSize: '0.9rem' }}>
              <div>
                <span style={{ color: 'var(--text-muted)' }}>Name:</span> <strong style={{ color: 'var(--text-primary)' }}>{currentIndividualSub.studentName}</strong>
              </div>
              <div>
                <span style={{ color: 'var(--text-muted)' }}>Roll Number:</span> <strong style={{ color: 'var(--text-primary)' }}>{currentIndividualSub.studentRollNo}</strong>
              </div>
              <div>
                <span style={{ color: 'var(--text-muted)' }}>Department:</span> <strong style={{ color: 'var(--text-primary)' }}>{currentIndividualSub.studentDept}</strong>
              </div>
              <div>
                <span style={{ color: 'var(--text-muted)' }}>Submitted:</span> <strong style={{ color: 'var(--text-primary)' }}>{new Date(currentIndividualSub.submittedAt).toLocaleString()}</strong>
              </div>
            </div>
          </div>

          {/* Questionnaire responses */}
          <div className="d-flex flex-column gap-4">
            {form.questions.map((q, idx) => {
              const answer = currentIndividualSub.answers[q.id];
              return (
                <div key={q.id} className="card" style={{ background: '#ffffff' }}>
                  <div style={{ fontWeight: 600, fontSize: '1rem', marginBottom: '12px' }}>
                    {idx + 1}. {q.title}
                  </div>
                  
                  <div style={{ paddingLeft: '12px' }}>
                    {q.type === 'scale' && (
                      <div className="d-flex align-center gap-4">
                        <span className="badge badge-primary" style={{ fontSize: '1rem', padding: '6px 12px' }}>{answer}</span>
                        <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                          Rating scale ({q.minLabel || '1'} to {q.maxLabel || '5'})
                        </span>
                      </div>
                    )}

                    {(q.type === 'choice' || q.type === 'dropdown' || q.type === 'text_short' || q.type === 'text_para') && (
                      <div className="response-block-text" style={{ background: 'var(--bg-tertiary)' }}>
                        {answer || <em style={{ color: 'var(--text-muted)' }}>No response entered</em>}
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
      )}

    </div>
  );
}

export default AnalyticsView;
