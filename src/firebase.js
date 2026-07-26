import { initializeApp } from 'firebase/app';
import { 
  getAuth, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut
} from 'firebase/auth';
import { 
  getFirestore, 
  doc, 
  getDoc, 
  setDoc
} from 'firebase/firestore';


const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID
};

// Check if Firebase configuration environment variables are loaded
export const isFirebaseConfigured = !!(
  firebaseConfig.apiKey && 
  firebaseConfig.projectId && 
  firebaseConfig.apiKey.trim() !== ''
);

let app;
let auth;
let db;

if (isFirebaseConfigured) {
  app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);
} else {
  console.warn(
    "Firebase config is missing or incomplete. " +
    "Please check your .env file and set the VITE_FIREBASE_* environment variables."
  );
}

export { auth, db };

/**
 * Register a new student using email & password
 */
export async function registerStudent(email, password, rollNo, name, dept) {
  if (!isFirebaseConfigured) {
    throw new Error("Firebase is not configured. Please supply API keys in your .env file.");
  }
  
  // Create user credentials in Firebase Auth
  const userCredential = await createUserWithEmailAndPassword(auth, email, password);
  const user = userCredential.user;
  
  // Create profile metadata document in Firestore users collection
  await setDoc(doc(db, 'users', user.uid), {
    uid: user.uid,
    email,
    rollNo: rollNo.toUpperCase().trim(),
    name: name.trim(),
    dept,
    role: 'student',
    createdAt: new Date().toISOString()
  });
  
  return user;
}

/**
 * Log in a student and verify they possess the student role
 */
export async function loginStudent(email, password) {
  if (!isFirebaseConfigured) {
    throw new Error("Firebase is not configured. Please supply API keys in your .env file.");
  }

  const userCredential = await signInWithEmailAndPassword(auth, email, password);
  const user = userCredential.user;
  
  // Fetch details from Firestore to verify role
  const userDocRef = doc(db, 'users', user.uid);
  const userDoc = await getDoc(userDocRef);
  
  if (userDoc.exists()) {
    const data = userDoc.data();
    if (data.role !== 'student') {
      await signOut(auth);
      throw new Error('This account is registered as faculty. Please log in through the Faculty Portal.');
    }
    return { user, profile: data };
  } else {
    // Clean up session if profile not found
    await signOut(auth);
    throw new Error('Student profile not found in database. Please register.');
  }
}

/**
 * Log in a faculty member (domain ends with @student.tce.edu)
 * If the account does not exist yet, automatically signs it up to replicate a pre-seeded account flow.
 */
export async function loginFaculty(email, password) {
  if (!isFirebaseConfigured) {
    throw new Error("Firebase is not configured. Please supply API keys in your .env file.");
  }

  const formattedEmail = email.toLowerCase().trim();

  if (!formattedEmail.endsWith('@student.tce.edu')) {
    throw new Error('Faculty email must end with @student.tce.edu');
  }

  try {
    const userCredential = await signInWithEmailAndPassword(auth, formattedEmail, password);
    const user = userCredential.user;
    
    // Check if the user document exists in Firestore and verify role
    const userDocRef = doc(db, 'users', user.uid);
    const userDoc = await getDoc(userDocRef);
    
    if (userDoc.exists() && userDoc.data().role !== 'faculty') {
      await signOut(auth);
      throw new Error('This account is registered as a student. Please log in through the Student Portal.');
    }
    
    return { user, profile: { email: formattedEmail, role: 'faculty' } };
  } catch (error) {
    // If user is not found or credential invalid, try auto-signing them up
    if (error.code === 'auth/invalid-credential' || error.code === 'auth/user-not-found') {
      try {
        const userCredential = await createUserWithEmailAndPassword(auth, formattedEmail, password);
        const user = userCredential.user;
        
        // Save faculty info to Firestore
        const profile = {
          uid: user.uid,
          email: formattedEmail,
          role: 'faculty',
          createdAt: new Date().toISOString()
        };
        await setDoc(doc(db, 'users', user.uid), profile);
        
        return { user, profile };
      } catch (signUpError) {
        // If registration fails because email is in use, the initial signin failed because of wrong password
        if (signUpError.code === 'auth/email-already-in-use') {
          throw new Error('Invalid Faculty Email or Password.');
        }
        throw signUpError;
      }
    }
    throw error;
  }
}

/**
 * Log out the current user
 */
export async function logoutUser() {
  if (isFirebaseConfigured) {
    await signOut(auth);
  }
}
