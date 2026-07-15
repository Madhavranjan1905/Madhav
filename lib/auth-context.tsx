'use client';

import { createContext, useContext, useState, useEffect } from 'react';
import { auth, db } from '@/lib/firebase';
import { onAuthStateChanged, User } from 'firebase/auth';
import { doc, getDoc, setDoc, onSnapshot } from 'firebase/firestore';

type Role = 'fan' | 'organizer' | 'volunteer';

interface AuthContextType {
  user: User | null;
  role: Role | null;
  loading: boolean;
  setRole: (role: Role) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [role, setRoleState] = useState<Role | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let unsubscribeRole: (() => void) | null = null;

    const unsubscribeAuth = onAuthStateChanged(auth, (user) => {
      setUser(user);
      
      // Clear previous role subscription
      if (unsubscribeRole) {
        unsubscribeRole();
        unsubscribeRole = null;
      }

      if (user) {
        // Use onSnapshot instead of getDoc for better offline/online handling
        unsubscribeRole = onSnapshot(doc(db, 'users', user.uid), (userDoc) => {
          if (userDoc.exists()) {
            setRoleState(userDoc.data().role as Role);
          }
        }, (error) => {
          console.error("Error watching user doc:", error);
        });
      } else {
        setRoleState(null);
      }
      setLoading(false);
    });

    return () => {
      unsubscribeAuth();
      if (unsubscribeRole) unsubscribeRole();
    };
  }, []);

  const setRole = async (newRole: Role) => {
    if (user) {
      await setDoc(doc(db, 'users', user.uid), {
        email: user.email,
        role: newRole,
        displayName: user.displayName || 'User',
      }, { merge: true });
      setRoleState(newRole);
    }
  };

  return (
    <AuthContext.Provider value={{ user, role, loading, setRole }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
