import React, { useState } from 'react';

function FormFiller({ form, onSubmit, onCancel }) {
  const [answers, setAnswers] = useState({});
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showCelebration, setShowCelebration] = useState(false);

  const handleTextChange = (qId, value) => {
    setAnswers(prev => ({ ...prev, [qId]: value }));
    if (errors[qId]) {
      setErrors(prev => ({ ...prev, [qId]: null }));
    }
  };

  const handleRadioChange = (qId, value) => {
    setAnswers(prev => ({ ...prev, [qId]: value }));
    if (errors[qId]) {
      setErrors(prev => ({ ...prev, [qId]: null }));
    }
  };

  const handleCheckboxChange = (qId, option, checked) => {
    const currentList = answers[qId] || [];
    let updatedList;
    if (checked) {
      updatedList = [...currentList, option];
    } else {
      updatedList = currentList.filter(o => o !== option);
    }
    setAnswers(prev => ({ ...prev, [qId]: updatedList }));
    if (errors[qId]) {
      setErrors(prev => ({ ...prev, [qId]: null }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const newErrors = {};

    // Validate required questions
    form.questions.forEach(q => {
      if (q.required) {
        const ans = answers[q.id];
        if (q.type === 'checkbox') {
          if (!ans || !Array.isArray(ans) || ans.length === 0) {
            newErrors[q.id] = 'This question requires at least one checked option.';
          }
        } else if (q.type === 'scale') {
          if (ans === undefined || ans === null) {
            newErrors[q.id] = 'Please select a rating on the scale.';
          }
        } else {
          if (!ans || !ans.trim()) {
            newErrors[q.id] = 'This is a required question.';
          }
        }
      }
    });

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      // Scroll to the first error card
      const firstErrorId = Object.keys(newErrors)[0];
      const element = document.getElementById(`card-${firstErrorId}`);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      return;
    }

    // Success flow with custom celebration
    setIsSubmitting(true);
    setShowCelebration(true);
    
    // Mimic API delay and submit
    setTimeout(() => {
      onSubmit(answers);
    }, 2000);
  };

  if (showCelebration) {
    return (
      <div className="card text-center animate-fade-in" style={{ padding: '60px 24px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '20px' }}>
        <div style={{
          width: '80px',
          height: '80px',
          borderRadius: '50%',
          backgroundColor: 'var(--success-bg)',
          border: '3px solid var(--success)',
          display: 'grid',
          placeContent: 'center',
          fontSize: '3rem',
          color: 'var(--success)',
          animation: 'pulse-gold 1.5s infinite'
        }}>
          ✓
        </div>
        <h2 style={{ color: 'var(--primary-dark)' }}>Feedback Submitted!</h2>
        <p style={{ color: 'var(--text-secondary)', maxWidth: '400px', margin: '0 auto' }}>
          Thank you for providing your feedback. Your submission has been securely recorded in the TCE Database for faculty review.
        </p>
        <span className="badge badge-success animate-scale-in">Syncing Dashboard...</span>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="animate-slide-up" style={{ maxWidth: '720px', margin: '0 auto', paddingBottom: '40px' }}>
      
      {/* Header Card (TCE Emblem banner) */}
      <div className="builder-header-card shadow-md">
        <div className="form-header-tce">
          <h2 style={{ color: '#FFFFFF', fontWeight: 800 }}>{form.title}</h2>
          <p style={{ fontSize: '0.95rem' }}>{form.description}</p>
        </div>
        <div style={{ padding: '16px 24px', fontSize: '0.8rem', color: 'var(--text-secondary)', background: 'var(--bg-tertiary)', borderBottomLeftRadius: 'var(--border-radius-sm)', borderBottomRightRadius: 'var(--border-radius-sm)' }}>
          <span style={{ color: 'var(--danger)', fontWeight: 'bold' }}>* Indicates required question</span>
        </div>
      </div>

      {/* Dynamic Question List */}
      <div className="d-flex flex-column gap-4">
        {form.questions.map((q, idx) => {
          const hasError = !!errors[q.id];
          return (
            <div 
              key={q.id} 
              id={`card-${q.id}`} 
              className={`card ${hasError ? 'animate-scale-in' : ''}`}
              style={{ 
                borderLeft: hasError ? '5px solid var(--danger)' : '1px solid var(--border-color)',
                borderColor: hasError ? 'var(--danger)' : 'var(--border-color)'
              }}
            >
              {/* Question Title */}
              <div className="form-label" style={{ fontSize: '1.05rem', fontWeight: 600, display: 'flex', alignItems: 'flex-start', flexWrap: 'wrap', gap: '4px', marginBottom: '16px' }}>
                <span>{idx + 1}. {q.title}</span>
                {q.required && <span className="required">*</span>}
              </div>

              {/* Dynamic Answer Fields */}
              <div>
                
                {/* 1. Short Answer */}
                {q.type === 'text_short' && (
                  <input 
                    type="text" 
                    className="form-control" 
                    placeholder="Your answer"
                    value={answers[q.id] || ''}
                    onChange={(e) => handleTextChange(q.id, e.target.value)}
                  />
                )}

                {/* 2. Paragraph */}
                {q.type === 'text_para' && (
                  <textarea 
                    className="form-control" 
                    placeholder="Your detailed feedback response"
                    value={answers[q.id] || ''}
                    onChange={(e) => handleTextChange(q.id, e.target.value)}
                    rows={4}
                  />
                )}

                {/* 3. Multiple Choice */}
                {q.type === 'choice' && (
                  <div className="d-flex flex-column gap-2">
                    {q.options.map((opt, oIdx) => (
                      <label key={oIdx} className="radio-label">
                        <input 
                          type="radio" 
                          className="radio-input"
                          name={`q-${q.id}`}
                          value={opt}
                          checked={answers[q.id] === opt}
                          onChange={() => handleRadioChange(q.id, opt)}
                        />
                        <span>{opt}</span>
                      </label>
                    ))}
                  </div>
                )}

                {/* 4. Checkboxes */}
                {q.type === 'checkbox' && (
                  <div className="d-flex flex-column gap-2">
                    {q.options.map((opt, oIdx) => {
                      const isChecked = (answers[q.id] || []).includes(opt);
                      return (
                        <label key={oIdx} className="checkbox-label">
                          <input 
                            type="checkbox" 
                            className="checkbox-input"
                            checked={isChecked}
                            onChange={(e) => handleCheckboxChange(q.id, opt, e.target.checked)}
                          />
                          <span>{opt}</span>
                        </label>
                      );
                    })}
                  </div>
                )}

                {/* 5. Dropdown */}
                {q.type === 'dropdown' && (
                  <select 
                    className="form-control"
                    value={answers[q.id] || ''}
                    onChange={(e) => handleRadioChange(q.id, e.target.value)}
                  >
                    <option value="" disabled>Choose option</option>
                    {q.options.map((opt, oIdx) => (
                      <option key={oIdx} value={opt}>{opt}</option>
                    ))}
                  </select>
                )}

                {/* 6. Linear Scale / Ratings */}
                {q.type === 'scale' && (
                  <div className="flex-column">
                    <div className="rating-scale-container">
                      <span className="rating-scale-label">{q.minLabel || '1'}</span>
                      <div className="rating-scale-options">
                        {Array.from({ length: (q.scaleMax - q.scaleMin + 1) }, (_, i) => q.scaleMin + i).map(num => (
                          <div key={num} className="rating-scale-option">
                            <button
                              type="button"
                              className={`rating-circle-btn ${answers[q.id] === num ? 'selected' : ''}`}
                              onClick={() => handleRadioChange(q.id, num)}
                            >
                              {num}
                            </button>
                          </div>
                        ))}
                      </div>
                      <span className="rating-scale-label" style={{ textAlign: 'right' }}>{q.maxLabel || '5'}</span>
                    </div>
                  </div>
                )}

              </div>

              {/* Specific Field Error Message */}
              {hasError && (
                <div style={{ color: 'var(--danger)', fontSize: '0.8rem', fontWeight: 600, marginTop: '12px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="10"></circle>
                    <line x1="12" y1="8" x2="12" y2="12"></line>
                    <line x1="12" y1="16" x2="12.01" y2="16"></line>
                  </svg>
                  {errors[q.id]}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Form Submission Actions */}
      <div className="d-flex justify-between align-center" style={{ marginTop: '24px' }}>
        <button type="button" className="btn btn-secondary" onClick={onCancel} disabled={isSubmitting}>
          Discard Draft
        </button>
        <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
          {isSubmitting ? 'Recording Submissions...' : 'Submit Academic Feedback'}
        </button>
      </div>

    </form>
  );
}

export default FormFiller;
