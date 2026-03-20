import { useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { doc, onSnapshot } from "firebase/firestore";
import { auth, db } from "../firebase";

export function useAuthUser() {
  const [user, setUser] = useState(null);
  const [role, setRole] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let unsubscribeDoc = null;

    const unsubAuth = onAuthStateChanged(auth, (u) => {
      setUser(u);
      
      if (u) {
        // Listen to the document in real time
        unsubscribeDoc = onSnapshot(
          doc(db, "users", u.uid),
          (docSnap) => {
            if (docSnap.exists()) {
              setRole(docSnap.data().role);
            } else {
              setRole(null);
            }
            setLoading(false);
          },
          (err) => {
            console.error("Error listening to role:", err);
            setRole(null);
            setLoading(false);
          }
        );
      } else {
        setRole(null);
        setLoading(false);
        if (unsubscribeDoc) unsubscribeDoc();
      }
    });

    return () => {
      unsubAuth();
      if (unsubscribeDoc) unsubscribeDoc();
    };
  }, []);

  return { user, role, loading };
}