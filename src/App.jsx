import React, { useState, useEffect } from "react";
import { supabase } from "./supabaseClient";
import AuthGate from "./AuthGate";
import Dashboard from "./Dashboard";

export default function App() {
  const [session, setSession] = useState(undefined); // undefined = loading, null = signed out

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data: listener } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  if (session === undefined) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50" style={{ fontFamily: "'Noto Sans JP', sans-serif" }}>
        <span className="text-gray-400 text-sm">読み込み中...</span>
      </div>
    );
  }

  if (!session) {
    return <AuthGate />;
  }

  return <Dashboard user={session.user} onSignOut={() => supabase.auth.signOut()} />;
}
