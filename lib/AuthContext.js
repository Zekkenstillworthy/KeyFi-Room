// lib/AuthContext.js

"use client";

import { 
  createContext, 
  useContext, 
  useEffect, 
  useState 
} from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth, database } from './firebase'; // <-- 1. Import database
import { ref, get } from 'firebase/database'; // <-- 2. Import 'ref' and 'get'

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null); // Firebase Auth user
  const [userProfile, setUserProfile] = useState(null); // <-- NEW: Our database profile (with role)
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        // User is signed in
        setUser(user);
        
        // --- NEW: Fetch User Profile ---
        const userRef = ref(database, `Borrowers/${user.uid}`);
        const snapshot = await get(userRef);
        if (snapshot.exists()) {
          setUserProfile(snapshot.val()); // Save the profile (fullName, role, etc.)
        } else {
          // User exists in Auth, but not in our DB?
          setUserProfile(null); 
        }
        // --- END NEW ---

      } else {
        // User is signed out
        setUser(null);
        setUserProfile(null); // <-- NEW: Clear profile
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const value = {
    user,
    userProfile, // <-- NEW: Provide profile to the app
    loading
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  return useContext(AuthContext);
};