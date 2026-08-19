import React, { useState, useEffect } from "react";
import { supabase } from "./supabaseClient";
import { Flame, Calendar, MapPin, Star } from "lucide-react";

function getResult(scoreA, scoreB) {
  if (!scoreA || !scoreB) return null;
  const a = parseInt(scoreA, 10);
  const b = parseInt(scoreB, 10);
  if (isNaN(a) || isNaN(b)) return null;
  if (a > b) return "WIN";
  if (a < b) return "LOSE";
  return "DRAW";
}

function ReadOnlyCard({ entry }) {
  const result = getResult(entry.score_a, entry.score_b);
  const tags = entry.tags || [];

  return (
    <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
      {entry.photo && (
        <div className="aspect-video w-full bg-gray-100 overflow-hidden">
          <img src={entry.photo} alt={entry.title} className="w-full h-full object-cover" />
        </div>
      )}
      <div className="p-4 flex justify-between items-start">
        <div className="space-y-1.5 flex-1 pr-2">
          <h4 className="font-bold text-sm text-[#111827] leading-snug">{entry.title}</h4>
          <div className="flex items-center space-x-3 text-xs text-gray-500">
            <span className="flex items-center space-x-1">
              <Calendar className="w-3.5 h-3.5 text-gray-400" />
              <span>{(entry.date || "").replace(/-/g, ".")}</span>
            </span>
            {entry.venue && (
              <span className="flex items-center space-x-1 truncate max-w-[150px]">
                <MapPin className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                <span className="truncate">{entry.venue}</span>
              </span>
            )}
          </div>
          {tags.length > 0 && (
            <div className="flex flex-wrap gap-1 pt-1">
              {tags.map((t) => (
                <span key={t} className="text-[10px] bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded">
                  #{t}
                </span>
              ))}
            </div>
          )}
        </div>
        <div className="flex flex-col items-end space-y-1.5 shrink-0">
          {entry.score_a && entry.score_b && result ? (
            <div className="flex flex-col items-end">
              <span className="text-base font-black text-[#111827]">
                {entry.score_a} - {entry.score_b}
              </span>
              <span className={`text-[10px] font-black px-1.5 py-0.5 rounded ${result === "WIN" ? "bg-[#FEF3C7] text-[#92400E]" : result === "LOSE" ? "bg-gray-100 text-gray-600" : "bg-gray-200 text-gray-700"}`}>{result}</span>
            </div>
          ) : entry.rating > 0 ? (
            <div className="flex text-[#F59E0B]">
              {Array.from({ length: entry.rating }).map((_, i) => (
                <Star key={i} className="w-3 h-3 fill-[#F59E0B]" />
              ))}
            </div>
          ) : null}
        </div>
      </div>
      {entry.notes && (
        <div className="border-t border-gray-100 bg-gray-50/50 px-4 py-2 text-xs text-gray-600">
          <p className="italic line-clamp-2">"{entry.notes}"</p>
        </div>
      )}
    </div>
  );
}

export default function ShareView({ token }) {
  const [entries, setEntries] = useState([]);
  const [displayName, setDisplayName] = useState("");
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    (async () => {
      const { data: entriesData, error: entriesErr } = await supabase.rpc("get_shared_entries", { token });
      const { data: profileData } = await supabase.rpc("get_shared_profile", { token });

      if (entriesErr || !entriesData || entriesData.length === 0) {
        // データが0件の場合も正常(共有オフ or 未記録)なので、プロフィールが引けるかで判定
        if (!profileData || profileData.length === 0) {
          setNotFound(true);
        }
      }
      setEntries(entriesData || []);
      if (profileData && profileData[0]?.display_name) {
        setDisplayName(profileData[0].display_name);
      }
      setLoading(false);
    })();
  }, [token]);

  return (
    <div className="min-h-screen bg-[#F9FAFB] text-[#111827] font-sans pb-10" style={{ fontFamily: "'Noto Sans JP', sans-serif" }}>
      <header className="sticky top-0 z-30 bg-[#111827] text-white px-4 py-3.5 shadow-md flex items-center justify-between">
        <div className="flex items-center space-x-2.5">
          <div className="w-8 h-8 rounded-lg bg-[#F59E0B]/20 flex items-center justify-center border border-[#F59E0B]/40">
            <Flame className="w-5 h-5 text-[#F59E0B]" />
          </div>
          <h1 className="font-extrabold text-base tracking-wide">ArenaLog</h1>
        </div>
        <span className="text-xs text-gray-400">共有ビュー(閲覧専用)</span>
      </header>

      <main className="flex-1 max-w-lg w-full mx-auto p-4">
        {loading ? (
          <div className="text-center text-gray-400 text-xs py-16">読み込み中...</div>
        ) : notFound ? (
          <div className="bg-white border border-gray-200 rounded-2xl p-8 text-center">
            <p className="text-sm text-gray-600 font-bold mb-1">このリンクは無効です</p>
            <p className="text-xs text-gray-400">共有が停止されたか、リンクが間違っている可能性があります。</p>
          </div>
        ) : (
          <>
            <div className="bg-[#111827] text-white rounded-2xl p-5 shadow-sm border border-gray-800 mb-4">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-xl bg-[#F59E0B]/20 flex items-center justify-center">
                  <Flame className="w-6 h-6 text-[#F59E0B]" />
                </div>
                <div>
                  <h2 className="font-bold text-sm">{displayName ? `${displayName}の観戦レコード` : "バスケ観戦レコード"}</h2>
                  <p className="text-xs text-gray-400">{entries.length}試合の観戦記録</p>
                </div>
              </div>
            </div>

            {entries.length === 0 ? (
              <div className="bg-white border border-gray-200 rounded-2xl p-8 text-center">
                <p className="text-xs text-gray-500">まだ観戦記録がありません。</p>
              </div>
            ) : (
              <div className="space-y-3">
                {entries.map((entry) => (
                  <ReadOnlyCard key={entry.id} entry={entry} />
                ))}
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
