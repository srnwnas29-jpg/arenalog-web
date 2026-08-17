import React, { useState } from "react";
import { supabase } from "./supabaseClient";
import { Mail, CheckCircle2 } from "lucide-react";

export default function AuthGate() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setBusy(true);
    setError(null);
    const { error: err } = await supabase.auth.signInWithOtp({
      email: email.trim(),
      options: { emailRedirectTo: window.location.origin },
    });
    setBusy(false);
    if (err) {
      setError("送信に失敗しました。メールアドレスを確認してください。");
      return;
    }
    setSent(true);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4" style={{ fontFamily: "'Noto Sans JP', sans-serif" }}>
      <div className="w-full max-w-sm bg-white border border-gray-100 rounded-2xl shadow-sm p-8">
        <h1 className="text-xl font-bold text-black mb-1">観戦ログ</h1>
        <p className="text-sm text-gray-400 mb-6">メールアドレスでログイン</p>

        {sent ? (
          <div className="flex flex-col items-center text-center gap-3 py-6">
            <CheckCircle2 size={32} className="text-black" />
            <p className="text-sm text-black font-bold">メールを送信しました</p>
            <p className="text-xs text-gray-400 leading-relaxed">
              {email} 宛にログイン用のリンクを送りました。メール内のリンクをタップすると自動的にログインします。
            </p>
          </div>
        ) : (
          <form onSubmit={submit} className="flex flex-col gap-3">
            <div className="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-2.5">
              <Mail size={15} className="text-gray-400" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full text-sm text-black outline-none"
                style={{ background: "none", border: "none" }}
              />
            </div>
            {error && <div className="text-red-500 text-xs">{error}</div>}
            <button
              type="submit"
              disabled={busy}
              className="bg-black text-white rounded-xl py-3 font-bold text-sm"
              style={{ border: "none" }}
            >
              {busy ? "送信中..." : "ログインリンクを送信"}
            </button>
            <p className="text-xs text-gray-400 leading-relaxed mt-1">
              パスワードは不要です。初めての方は入力したメールアドレスで自動的にアカウントが作成されます。
            </p>
          </form>
        )}
      </div>
    </div>
  );
}
