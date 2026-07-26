import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Auth from './components/Auth';
import StudentDashboard from './components/StudentDashboard';
import FacultyDashboard from './components/FacultyDashboard';

// Firebase Services & Config
import { 
  isFirebaseConfigured, 
  auth, 
  db, 
  registerStudent, 
  loginStudent, 
  loginFaculty, 
  logoutUser 
} from './firebase';

import { onAuthStateChanged } from 'firebase/auth';
import { 
  collection, 
  doc, 
  getDoc, 
  addDoc, 
  deleteDoc, 
  query, 
  where, 
  onSnapshot, 
  getDocs, 
  writeBatch 
} from 'firebase/firestore';

// Mock Seed Data (used as fallback when Firebase is not configured)
const DEFAULT_STUDENTS = [
  { rollNo: '21CS001', name: 'Sarvesh Kumar', dept: 'CSE', password: 'password', email: 'sarvesh@example.com' },
  { rollNo: '21IT002', name: 'Ananya R', dept: 'IT', password: 'password', email: 'ananya@example.com' },
  { rollNo: '21EC003', name: 'Ravi Teja', dept: 'ECE', password: 'password', email: 'ravi@example.com' }
];

const DEFAULT_FORMS = [
  {
    id: 'form-1',
    title: 'TCE CSE Course Feedback - Odd Sem 2026',
    description: 'Please provide your genuine feedback on the Course Structure and Curriculum for Computer Science Engineering.',
    dept: 'CSE',
    createdBy: 'faculty@student.tce.edu',
    createdAt: '2026-07-25T10:00:00.000Z',
    questions: [
      {
        id: 'q1',
        type: 'scale',
        title: 'Rate the teaching methodology of your course instructors.',
        required: true,
        scaleMin: 1,
        scaleMax: 5,
        minLabel: 'Poor',
        maxLabel: 'Excellent'
      },
      {
        id: 'q2',
        type: 'choice',
        title: 'Which course did you find most challenging?',
        required: true,
        options: ['Data Structures', 'Operating Systems', 'Computer Networks', 'Theory of Computation']
      },
      {
        id: 'q3',
        type: 'checkbox',
        title: 'Are the lab facilities sufficient for your practical sessions? (Select all that apply)',
        required: false,
        options: ['Yes, fully', 'No, slow systems', 'Lack of software licenses', 'Need more laboratory hours']
      },
      {
        id: 'q4',
        type: 'text_para',
        title: 'Any suggestions to improve the curriculum?',
        required: false
      }
    ]
  },
  {
    id: 'form-2',
    title: 'TCE Campus Infrastructure & Amenities Feedback',
    description: 'General feedback regarding college canteen, library, and transportation facilities.',
    dept: 'All Departments',
    createdBy: 'faculty@student.tce.edu',
    createdAt: '2026-07-26T08:30:00.000Z',
    questions: [
      {
        id: 'q2-1',
        type: 'scale',
        title: 'Rate the cleanliness and hygiene of the college campus.',
        required: true,
        scaleMin: 1,
        scaleMax: 5,
        minLabel: 'Needs Improvement',
        maxLabel: 'Outstanding'
      },
      {
        id: 'q2-2',
        type: 'checkbox',
        title: 'Select the amenities you regularly use.',
        required: true,
        options: ['Central Library', 'Main Canteen', 'Hostel Mess', 'College Bus Transport']
      },
      {
        id: 'q2-3',
        type: 'text_para',
        title: 'Any additional suggestions about college facilities?',
        required: false
      }
    ]
  }
];

const DEFAULT_SUBMISSIONS = [
  {
    id: 'sub-1',
    formId: 'form-1',
    studentRollNo: '21CS001',
    studentName: 'Sarvesh Kumar',
    studentDept: 'CSE',
    submittedAt: '2026-07-26T11:00:00.000Z',
    answers: {
      q1: 4,
      q2: 'Theory of Computation',
      q3: ['Yes, fully'],
      q4: 'Need more practical coding exercises in compilers.'
    }
  },
  {
    id: 'sub-2',
    formId: 'form-2',
    studentRollNo: '21IT002',
    studentName: 'Ananya R',
    studentDept: 'IT',
    submittedAt: '2026-07-26T12:00:00.000Z',
    answers: {
      'q2-1': 5,
      'q2-2': ['Central Library', 'Main Canteen'],
      'q2-3': 'Canteen menu could have more healthy options.'
    }
  }
];

function App() {
  // 1. Data states (Forms & Submissions)
  const [forms, setForms] = useState(() => {
    if (isFirebaseConfigured) return [];
    const local = localStorage.getItem('tce_forms');
    return local ? JSON.parse(local) : DEFAULT_FORMS;
  });

  const [submissions, setSubmissions] = useState(() => {
    if (isFirebaseConfigured) return [];
    const local = localStorage.getItem('tce_submissions');
    return local ? JSON.parse(local) : DEFAULT_SUBMISSIONS;
  });

  // Fallback state for student registry (Only used in mock mode)
  const [students, setStudents] = useState(() => {
    if (isFirebaseConfigured) return [];
    const local = localStorage.getItem('tce_students');
    return local ? JSON.parse(local) : DEFAULT_STUDENTS;
  });

  // Current session states
  const [currentUser, setCurrentUser] = useState(() => {
    if (isFirebaseConfigured) return null;
    const local = localStorage.getItem('tce_current_user');
    return local ? JSON.parse(local) : null;
  });

  const [currentRole, setCurrentRole] = useState(() => {
    if (isFirebaseConfigured) return null;
    return localStorage.getItem('tce_current_role') || null;
  });

  // ==========================================
  // FIREBASE REALTIME SUBSCRIPTION EFFECT
  // ==========================================
  useEffect(() => {
    if (!isFirebaseConfigured) return;

    let unsubForms = null;
    let unsubSubmissions = null;

    const unsubAuth = onAuthStateChanged(auth, async (firebaseUser) => {
      // Clear active listeners on auth change
      if (unsubForms) {
        unsubForms();
        unsubForms = null;
      }
      if (unsubSubmissions) {
        unsubSubmissions();
        unsubSubmissions = null;
      }

      if (firebaseUser) {
        try {
          // Resolve current user profile from Firestore
          const userDocRef = doc(db, 'users', firebaseUser.uid);
          const userDoc = await getDoc(userDocRef);
          
          if (userDoc.exists()) {
            const profile = userDoc.data();
            setCurrentUser(profile);
            setCurrentRole(profile.role);

            // Subscribe to all Forms
            unsubForms = onSnapshot(collection(db, 'forms'), (snapshot) => {
              const formsList = snapshot.docs.map(dDoc => ({
                id: dDoc.id,
                ...dDoc.data()
              }));
              // Sort by creation date descending
              formsList.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
              setForms(formsList);
            }, (error) => {
              console.error("Firestore forms subscription error:", error);
            });

            // Subscribe to Submissions based on role
            if (profile.role === 'faculty') {
              // Faculty sees all student feedback submissions
              unsubSubmissions = onSnapshot(collection(db, 'submissions'), (snapshot) => {
                const subsList = snapshot.docs.map(dDoc => ({
                  id: dDoc.id,
                  ...dDoc.data()
                }));
                setSubmissions(subsList);
              }, (error) => {
                console.error("Firestore submissions subscription error (faculty):", error);
              });
            } else if (profile.role === 'student') {
              // Student only syncs their own feedback history (Privacy preservation)
              const q = query(
                collection(db, 'submissions'), 
                where('studentRollNo', '==', profile.rollNo)
              );
              unsubSubmissions = onSnapshot(q, (snapshot) => {
                const subsList = snapshot.docs.map(dDoc => ({
                  id: dDoc.id,
                  ...dDoc.data()
                }));
                setSubmissions(subsList);
              }, (error) => {
                console.error("Firestore submissions subscription error (student):", error);
              });
            }
          } else {
            console.error("User profile document not found in Firestore for UID:", firebaseUser.uid);
            setCurrentUser(null);
            setCurrentRole(null);
          }
        } catch (error) {
          console.error("Error fetching user profile metadata:", error);
          setCurrentUser(null);
          setCurrentRole(null);
        }
      } else {
        // Reset state on logout
        setCurrentUser(null);
        setCurrentRole(null);
        setForms([]);
        setSubmissions([]);
      }
    });

    return () => {
      unsubAuth();
      if (unsubForms) unsubForms();
      if (unsubSubmissions) unsubSubmissions();
    };
  }, []);

  // ==========================================
  // MOCK STORAGE SYNC EFFECTS
  // ==========================================
  useEffect(() => {
    if (isFirebaseConfigured) return;
    localStorage.setItem('tce_students', JSON.stringify(students));
  }, [students]);

  useEffect(() => {
    if (isFirebaseConfigured) return;
    localStorage.setItem('tce_forms', JSON.stringify(forms));
  }, [forms]);

  useEffect(() => {
    if (isFirebaseConfigured) return;
    localStorage.setItem('tce_submissions', JSON.stringify(submissions));
  }, [submissions]);

  useEffect(() => {
    if (isFirebaseConfigured) return;
    if (currentUser) {
      localStorage.setItem('tce_current_user', JSON.stringify(currentUser));
    } else {
      localStorage.removeItem('tce_current_user');
    }
  }, [currentUser]);

  useEffect(() => {
    if (isFirebaseConfigured) return;
    if (currentRole) {
      localStorage.setItem('tce_current_role', currentRole);
    } else {
      localStorage.removeItem('tce_current_role');
    }
  }, [currentRole]);

  // ==========================================
  // CALL BACK AUTHENTICATION ACTIONS
  // ==========================================
  const handleRegisterStudent = async (newStudent) => {
    if (isFirebaseConfigured) {
      try {
        await registerStudent(
          newStudent.email,
          newStudent.password,
          newStudent.rollNo,
          newStudent.name,
          newStudent.dept
        );
        return { success: true, message: 'Registration successful! You can now log in.' };
      } catch (error) {
        console.error("Firebase registration failure:", error);
        let message = 'Registration failed. Please try again.';
        if (error.code === 'auth/email-already-in-use') {
          message = 'Student with this Email Address is already registered.';
        } else if (error.message) {
          message = error.message;
        }
        return { success: false, message };
      }
    } else {
      // Local Mock Fallback
      if (students.some(s => s.rollNo.toUpperCase() === newStudent.rollNo.toUpperCase())) {
        return { success: false, message: 'Student with this Roll Number is already registered.' };
      }
      if (students.some(s => s.email.toLowerCase() === newStudent.email.toLowerCase())) {
        return { success: false, message: 'Student with this Email Address is already registered.' };
      }
      setStudents(prev => [...prev, newStudent]);
      return { success: true, message: 'Registration successful! You can now log in.' };
    }
  };

  const handleLogin = async (identifier, password, role) => {
    if (isFirebaseConfigured) {
      try {
        if (role === 'student') {
          await loginStudent(identifier, password);
          return { success: true };
        } else if (role === 'faculty') {
          await loginFaculty(identifier, password);
          return { success: true };
        }
        return { success: false, message: 'Invalid role selection.' };
      } catch (error) {
        console.error("Firebase login failure:", error);
        let message = 'Authentication failed. Please verify credentials.';
        if (error.code === 'auth/invalid-credential' || error.code === 'auth/user-not-found') {
          message = role === 'student' ? 'Invalid Student Email or Password.' : 'Invalid Faculty Email or Password.';
        } else if (error.message) {
          message = error.message;
        }
        return { success: false, message };
      }
    } else {
      // Local Mock Fallback
      if (role === 'student') {
        const found = students.find(
          s => s.email.toLowerCase() === identifier.toLowerCase() && s.password === password
        );
        if (found) {
          setCurrentUser(found);
          setCurrentRole('student');
          return { success: true };
        }
        return { success: false, message: 'Invalid Email or Password.' };
      } else if (role === 'faculty') {
        if (identifier.toLowerCase() === 'faculty@student.tce.edu' && password === 'admin123') {
          setCurrentUser({ email: identifier, role: 'faculty' });
          setCurrentRole('faculty');
          return { success: true };
        }
        return { success: false, message: 'Invalid Faculty Email or Password.' };
      }
      return { success: false, message: 'Invalid role selection.' };
    }
  };

  const handleLogout = async () => {
    if (isFirebaseConfigured) {
      try {
        await logoutUser();
      } catch (error) {
        console.error("Firebase logout error:", error);
      }
    } else {
      setCurrentUser(null);
      setCurrentRole(null);
    }
  };

  // ==========================================
  // STUDENT PORTAL ACTIONS
  // ==========================================
  const handleSubmitFeedback = async (formId, answers) => {
    if (isFirebaseConfigured) {
      try {
        const newSubmission = {
          formId,
          studentRollNo: currentUser.rollNo,
          studentName: currentUser.name,
          studentDept: currentUser.dept,
          submittedAt: new Date().toISOString(),
          answers
        };
        await addDoc(collection(db, 'submissions'), newSubmission);
      } catch (error) {
        console.error("Error writing submission to Firestore:", error);
        alert("Failed to submit feedback to database. Check internet connectivity.");
      }
    } else {
      // Local Mock Fallback
      const newSubmission = {
        id: `sub-${Date.now()}`,
        formId,
        studentRollNo: currentUser.rollNo,
        studentName: currentUser.name,
        studentDept: currentUser.dept,
        submittedAt: new Date().toISOString(),
        answers
      };
      setSubmissions(prev => [...prev, newSubmission]);
    }
  };

  // ==========================================
  // FACULTY PORTAL ACTIONS
  // ==========================================
  const handleCreateForm = async (newForm) => {
    if (isFirebaseConfigured) {
      try {
        const formWithMeta = {
          ...newForm,
          createdBy: currentUser.email,
          createdAt: new Date().toISOString()
        };
        await addDoc(collection(db, 'forms'), formWithMeta);
      } catch (error) {
        console.error("Error adding form doc to Firestore:", error);
        alert("Failed to publish feedback form. Please retry.");
      }
    } else {
      // Local Mock Fallback
      const formWithMeta = {
        ...newForm,
        id: `form-${Date.now()}`,
        createdBy: currentUser.email,
        createdAt: new Date().toISOString()
      };
      setForms(prev => [formWithMeta, ...prev]);
    }
  };

  const handleDeleteForm = async (formId) => {
    if (isFirebaseConfigured) {
      try {
        // Delete form from forms collection
        await deleteDoc(doc(db, 'forms', formId));
        
        // Query and batch-delete all responses submitted for this form
        const q = query(collection(db, 'submissions'), where('formId', '==', formId));
        const querySnapshot = await getDocs(q);
        
        const batch = writeBatch(db);
        querySnapshot.forEach((dDoc) => {
          batch.delete(dDoc.ref);
        });
        await batch.commit();
      } catch (error) {
        console.error("Error deleting form or submissions from Firestore:", error);
        alert("Unable to fully delete form. Some answers might remain.");
      }
    } else {
      // Local Mock Fallback
      setForms(prev => prev.filter(f => f.id !== formId));
      setSubmissions(prev => prev.filter(s => s.formId !== formId));
    }
  };

  return (
    <div className="d-flex flex-column" style={{ minHeight: '100vh' }}>
      <Navbar currentUser={currentUser} currentRole={currentRole} onLogout={handleLogout} />
      
      <main style={{ flex: 1 }}>
        {!currentUser ? (
          <Auth 
            onLogin={handleLogin} 
            onRegister={handleRegisterStudent} 
          />
        ) : currentRole === 'student' ? (
          <StudentDashboard 
            currentUser={currentUser} 
            forms={forms} 
            submissions={submissions}
            onSubmitFeedback={handleSubmitFeedback}
          />
        ) : (
          <FacultyDashboard 
            currentUser={currentUser} 
            forms={forms} 
            submissions={submissions}
            onCreateForm={handleCreateForm}
            onDeleteForm={handleDeleteForm}
          />
        )}
      </main>

      <footer className="app-footer">
        <div className="container">
          <p>© {new Date().getFullYear()} <a href="https://www.tce.edu/" target="_blank" rel="noopener noreferrer">Thiagarajar College of Engineering</a>, Madurai. All Rights Reserved.</p>
          <p style={{ fontSize: '0.75rem', marginTop: '6px', color: 'var(--text-muted)' }}>Developed for Faculty & Student Academic Evaluation.</p>
        </div>
      </footer>
    </div>
  );
}

export default App;
