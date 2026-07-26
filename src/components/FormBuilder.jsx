import React, { useState } from 'react';

const DEPARTMENTS = ['All Departments', 'CSE', 'IT', 'ECE', 'EEE', 'MECH', 'CIVIL'];

const QUESTION_TYPES = [
  { value: 'text_short', label: 'Short Answer' },
  { value: 'text_para', label: 'Paragraph' },
  { value: 'choice', label: 'Multiple Choice' },
  { value: 'checkbox', label: 'Checkboxes' },
  { value: 'dropdown', label: 'Dropdown' },
  { value: 'scale', label: 'Linear Scale (Rating)' }
];

function FormBuilder({ onCreateForm, onCancel }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [targetDept, setTargetDept] = useState('All Departments');
  const [questions, setQuestions] = useState([
    {
      id: 'q-init-1',
      type: 'scale',
      title: 'Rate the quality of course materials and syllabus coverage.',
      required: true,
      scaleMin: 1,
      scaleMax: 5,
      minLabel: 'Poor',
      maxLabel: 'Excellent',
      options: ['Option 1'] // unused for scale
    }
  ]);
  const [activeQuestionId, setActiveQuestionId] = useState('q-init-1');
  const [errorMsg, setErrorMsg] = useState('');

  const handleAddQuestion = () => {
    const newId = `q-${Date.now()}`;
    const newQuestion = {
      id: newId,
      type: 'choice',
      title: '',
      required: false,
      options: ['Option 1', 'Option 2'],
      scaleMin: 1,
      scaleMax: 5,
      minLabel: 'Needs Improvement',
      maxLabel: 'Outstanding'
    };
    setQuestions(prev => [...prev, newQuestion]);
    setActiveQuestionId(newId);
  };

  const handleDeleteQuestion = (qId) => {
    if (questions.length === 1) {
      alert("A feedback form must contain at least one question.");
      return;
    }
    setQuestions(prev => prev.filter(q => q.id !== qId));
    // If deleted active question, shift active focus
    if (activeQuestionId === qId) {
      const remaining = questions.filter(q => q.id !== qId);
      setActiveQuestionId(remaining[remaining.length - 1].id);
    }
  };

  const handleUpdateQuestion = (qId, fieldsToUpdate) => {
    setQuestions(prev => prev.map(q => {
      if (q.id === qId) {
        return { ...q, ...fieldsToUpdate };
      }
      return q;
    }));
  };

  const handleAddOption = (qId) => {
    setQuestions(prev => prev.map(q => {
      if (q.id === qId) {
        const nextOptNum = q.options.length + 1;
        return {
          ...q,
          options: [...q.options, `Option ${nextOptNum}`]
        };
      }
      return q;
    }));
  };

  const handleUpdateOption = (qId, optionIdx, value) => {
    setQuestions(prev => prev.map(q => {
      if (q.id === qId) {
        const newOpts = [...q.options];
        newOpts[optionIdx] = value;
        return { ...q, options: newOpts };
      }
      return q;
    }));
  };

  const handleRemoveOption = (qId, optionIdx) => {
    setQuestions(prev => prev.map(q => {
      if (q.id === qId) {
        if (q.options.length <= 1) {
          alert('A question must have at least one option.');
          return q;
        }
        return {
          ...q,
          options: q.options.filter((_, idx) => idx !== optionIdx)
        };
      }
      return q;
    }));
  };

  const handlePublish = (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!title.trim()) {
      setErrorMsg('Please enter a feedback form title.');
      return;
    }

    // Validate questions
    for (let i = 0; i < questions.length; i++) {
      const q = questions[i];
      if (!q.title.trim()) {
        setErrorMsg(`Question ${i + 1} has an empty question statement.`);
        setActiveQuestionId(q.id);
        return;
      }
      // Options validation for choice/checkbox/dropdown
      if (['choice', 'checkbox', 'dropdown'].includes(q.type)) {
        if (q.options.some(opt => !opt.trim())) {
          setErrorMsg(`Question ${i + 1} contains empty options. Please fill or remove them.`);
          setActiveQuestionId(q.id);
          return;
        }
      }
    }

    // Call submit handler
    onCreateForm({
      title: title.trim(),
      description: description.trim(),
      dept: targetDept,
      questions
    });
  };

  return (
    <div style={{ maxWidth: '760px', margin: '0 auto', paddingBottom: '60px' }} className="animate-slide-up">
      <div className="d-flex justify-between align-center" style={{ marginBottom: '24px' }}>
        <h3>Create New Feedback Form</h3>
        <button className="btn btn-secondary btn-sm" onClick={onCancel}>
          Cancel Builder
        </button>
      </div>

      {errorMsg && (
        <div className="badge badge-danger w-full animate-scale-in" style={{ padding: '12px', borderRadius: '8px', marginBottom: '16px', textTransform: 'none', display: 'block', textAlign: 'center' }}>
          <strong>Error:</strong> {errorMsg}
        </div>
      )}

      {/* Header Cards (Google Forms Styling) */}
      <div className="builder-header-card shadow-md" style={{ padding: '24px' }}>
        <div className="form-group">
          <input 
            type="text" 
            className="form-control" 
            style={{ fontSize: '1.8rem', fontWeight: 700, border: 'none', borderBottom: '2px solid var(--border-color)', borderRadius: 0, padding: '4px 0' }}
            placeholder="Feedback Form Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
        </div>
        <div className="form-group" style={{ marginBottom: '20px' }}>
          <textarea 
            className="form-control" 
            style={{ border: 'none', borderBottom: '1px solid var(--border-color)', borderRadius: 0, padding: '4px 0', minHeight: '60px' }}
            placeholder="Form Description (Instructions for students)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>

        {/* Target Department Filter */}
        <div className="form-group" style={{ padding: '16px 0 0 0', borderTop: '1px dashed var(--border-color)' }}>
          <label className="form-label">Target Audience Department</label>
          <div className="dept-chips-container">
            {DEPARTMENTS.map(d => (
              <button 
                key={d} 
                type="button" 
                className={`dept-chip ${targetDept === d ? 'active' : ''}`}
                onClick={() => setTargetDept(d)}
              >
                {d}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Questions Stack */}
      <div className="d-flex flex-column gap-4">
        {questions.map((q, idx) => {
          const isActive = activeQuestionId === q.id;
          return (
            <div 
              key={q.id} 
              className={`builder-question-card card ${isActive ? 'active' : ''}`}
              onClick={() => setActiveQuestionId(q.id)}
            >
              {/* Question Row Header: Question Text & Type Selector */}
              <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                <div style={{ flex: 1, minWidth: '280px' }} className="form-group">
                  <input 
                    type="text" 
                    className="form-control" 
                    style={{ fontWeight: 600, fontSize: '1.05rem', background: isActive ? 'var(--bg-tertiary)' : 'transparent' }}
                    placeholder={`Question ${idx + 1} Statement`}
                    value={q.title}
                    onChange={(e) => handleUpdateQuestion(q.id, { title: e.target.value })}
                  />
                </div>
                
                {/* Only display selectors/details if active to replicate Google Forms cleanliness */}
                {isActive && (
                  <div className="form-group" style={{ minWidth: '160px' }}>
                    <select 
                      className="form-control" 
                      value={q.type} 
                      onChange={(e) => handleUpdateQuestion(q.id, { type: e.target.value })}
                      style={{ fontWeight: 600 }}
                    >
                      {QUESTION_TYPES.map(t => (
                        <option key={t.value} value={t.value}>{t.label}</option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              {/* Options Section based on active type */}
              <div style={{ marginTop: '12px' }}>
                {/* A. TEXT / PARAGRAPH (Mock Display) */}
                {(q.type === 'text_short' || q.type === 'text_para') && (
                  <div style={{ color: 'var(--text-muted)', borderBottom: '1px dashed var(--border-color)', padding: '8px 0', fontSize: '0.9rem' }}>
                    {q.type === 'text_short' ? 'Short answer text placeholder' : 'Long answer paragraph text placeholder'}
                  </div>
                )}

                {/* B. CHOICE, CHECKBOX, DROPDOWN (Edit list of options) */}
                {['choice', 'checkbox', 'dropdown'].includes(q.type) && (
                  <div className="options-list">
                    {q.options.map((opt, oIdx) => (
                      <div key={oIdx} className="question-option-row">
                        {q.type === 'choice' && <span style={{ color: 'var(--text-muted)' }}>○</span>}
                        {q.type === 'checkbox' && <span style={{ color: 'var(--text-muted)' }}>□</span>}
                        {q.type === 'dropdown' && <span style={{ color: 'var(--text-muted)' }}>{oIdx + 1}.</span>}
                        
                        <input 
                          type="text" 
                          className="form-control" 
                          style={{ flex: 1, padding: '4px 8px', fontSize: '0.9rem', border: 'none', borderBottom: '1px solid var(--border-color)', borderRadius: 0 }}
                          value={opt}
                          onChange={(e) => handleUpdateOption(q.id, oIdx, e.target.value)}
                          disabled={!isActive}
                        />
                        {isActive && (
                          <button 
                            type="button" 
                            className="btn btn-secondary btn-sm" 
                            style={{ padding: '2px 6px', color: 'var(--danger)', borderColor: 'transparent' }}
                            onClick={() => handleRemoveOption(q.id, oIdx)}
                          >
                            ✕
                          </button>
                        )}
                      </div>
                    ))}

                    {isActive && (
                      <button 
                        type="button" 
                        className="btn btn-secondary btn-sm" 
                        style={{ marginTop: '8px', borderStyle: 'dashed' }}
                        onClick={() => handleAddOption(q.id)}
                      >
                        + Add Option
                      </button>
                    )}
                  </div>
                )}

                {/* C. RATING SCALE (Linear scale customization) */}
                {q.type === 'scale' && (
                  <div style={{ marginTop: '8px', padding: '12px', background: 'var(--bg-tertiary)', borderRadius: '8px' }}>
                    <div className="d-flex align-center gap-4" style={{ marginBottom: '12px', flexWrap: 'wrap' }}>
                      <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>Scale Range:</span>
                      <select 
                        className="form-control" 
                        value={q.scaleMin} 
                        onChange={(e) => handleUpdateQuestion(q.id, { scaleMin: Number(e.target.value) })}
                        style={{ width: '80px', padding: '4px' }}
                        disabled={!isActive}
                      >
                        <option value="0">0</option>
                        <option value="1">1</option>
                      </select>
                      <span style={{ fontSize: '0.85rem' }}>to</span>
                      <select 
                        className="form-control" 
                        value={q.scaleMax} 
                        onChange={(e) => handleUpdateQuestion(q.id, { scaleMax: Number(e.target.value) })}
                        style={{ width: '80px', padding: '4px' }}
                        disabled={!isActive}
                      >
                        <option value="5">5</option>
                        <option value="10">10</option>
                      </select>
                    </div>

                    {isActive && (
                      <div className="d-flex flex-column gap-2" style={{ marginTop: '8px' }}>
                        <div className="d-flex align-center gap-2">
                          <span style={{ fontSize: '0.8rem', width: '60px', color: 'var(--text-secondary)' }}>Label ({q.scaleMin}):</span>
                          <input 
                            type="text" 
                            className="form-control" 
                            placeholder="e.g. Poor (Optional)"
                            value={q.minLabel || ''} 
                            onChange={(e) => handleUpdateQuestion(q.id, { minLabel: e.target.value })}
                            style={{ padding: '4px 8px', fontSize: '0.85rem' }}
                          />
                        </div>
                        <div className="d-flex align-center gap-2">
                          <span style={{ fontSize: '0.8rem', width: '60px', color: 'var(--text-secondary)' }}>Label ({q.scaleMax}):</span>
                          <input 
                            type="text" 
                            className="form-control" 
                            placeholder="e.g. Excellent (Optional)"
                            value={q.maxLabel || ''} 
                            onChange={(e) => handleUpdateQuestion(q.id, { maxLabel: e.target.value })}
                            style={{ padding: '4px 8px', fontSize: '0.85rem' }}
                          />
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Action Controls for the Active Question */}
              {isActive && (
                <div className="builder-action-bar">
                  <div className="builder-controls">
                    {/* Required toggle */}
                    <label className="checkbox-label" style={{ padding: '4px 8px', fontSize: '0.85rem' }}>
                      <input 
                        type="checkbox" 
                        className="checkbox-input"
                        style={{ width: '16px', height: '16px', marginTop: '1px' }}
                        checked={q.required}
                        onChange={(e) => handleUpdateQuestion(q.id, { required: e.target.checked })}
                      />
                      <span>Required</span>
                    </label>
                    
                    <span style={{ color: 'var(--border-color)', margin: '0 8px' }}>|</span>

                    {/* Delete Icon */}
                    <button 
                      type="button" 
                      className="btn btn-danger btn-sm"
                      style={{ padding: '6px 10px', background: 'transparent', color: 'var(--danger)', borderColor: 'var(--danger)' }}
                      onClick={() => handleDeleteQuestion(q.id)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Floating control / bottom panel to add more items */}
      <div className="d-flex justify-between align-center" style={{ marginTop: '24px' }}>
        <button 
          type="button" 
          className="btn btn-secondary"
          onClick={handleAddQuestion}
          style={{ borderStyle: 'dashed' }}
        >
          + Add Question Element
        </button>

        <button 
          type="button" 
          className="btn btn-primary"
          onClick={handlePublish}
        >
          Publish Feedback Form
        </button>
      </div>

    </div>
  );
}

export default FormBuilder;
