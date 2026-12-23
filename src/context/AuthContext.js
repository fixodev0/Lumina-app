import React, { createContext, useContext, useEffect, useState } from 'react';
import * as fb from 'firebase/auth';
import { auth } from '../firebase';

const Ctx = createContext(null);
export const useAuth = () => useContext(Ctx);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);
  const [guest, setGuest] = useState(false);

  useEffect(() => fb.onAuthStateChanged(auth, (u) => { setUser(u); setReady(true); }), []);

  const value = {
    user, ready, guest,
    signIn: (e, p) => fb.signInWithEmailAndPassword(auth, e, p),
    signUp: (e, p) => fb.createUserWithEmailAndPassword(auth, e, p),
    reset: (e) => fb.sendPasswordResetEmail(auth, e),
    continueAsGuest: () => setGuest(true),
    signOut: async () => { setGuest(false); await fb.signOut(auth); },
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
