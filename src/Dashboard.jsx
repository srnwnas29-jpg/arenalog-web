import React, { useState, useEffect, useMemo } from "react";
import {
  Trophy,
  MapPin,
  Calendar,
  Search,
  Plus,
  Edit3,
  Trash2,
  X,
  Star,
  Camera,
  Bookmark,
  BookmarkCheck,
  Flame,
  LayoutDashboard,
  ListOrdered,
  Activity,
  Compass,
  ExternalLink,
  Navigation,
  LogOut,
  ZoomIn,
  ZoomOut,
  Check,
  RotateCcw,
  Share2,
  Copy,
} from "lucide-react";
import { supabase } from "./supabaseClient";

// アリーナ名から都道府県・地域・地図上の相対座標(0.0〜1.0)を自動判定
function detectArenaLocation(venueName) {
  const lower = (venueName || "").toLowerCase();
  if (lower.includes("北海") || lower.includes("きたえーる") || lower.includes("札幌")) {
    return { prefecture: "北海道", region: "北海道", mapX: 0.78, mapY: 0.16 };
  }
  if (lower.includes("仙台") || lower.includes("ゼビオ") || lower.includes("宮城") || lower.includes("秋田") || lower.includes("青森") || lower.includes("岩手") || lower.includes("山形") || lower.includes("福島")) {
    return { prefecture: "東北", region: "東北", mapX: 0.74, mapY: 0.35 };
  }
  if (lower.includes("宇都宮") || lower.includes("ブレックス") || lower.includes("日環") || lower.includes("栃木")) {
    return { prefecture: "栃木", region: "関東", mapX: 0.68, mapY: 0.5 };
  }
  if (lower.includes("群馬") || lower.includes("オープンハウス") || lower.includes("太田")) {
    return { prefecture: "群馬", region: "関東", mapX: 0.64, mapY: 0.49 };
  }
  if (lower.includes("茨城") || lower.includes("アダストリア") || lower.includes("水戸")) {
    return { prefecture: "茨城", region: "関東", mapX: 0.72, mapY: 0.52 };
  }
  if (lower.includes("千葉") || lower.includes("lala") || lower.includes("船橋") || lower.includes("ポートアリーナ")) {
    return { prefecture: "千葉", region: "関東", mapX: 0.7, mapY: 0.57 };
  }
  if (lower.includes("有明") || lower.includes("代々木") || lower.includes("東京") || lower.includes("大田区") || lower.includes("立川")) {
    return { prefecture: "東京", region: "関東", mapX: 0.66, mapY: 0.56 };
  }
  if (lower.includes("横浜") || lower.includes("川崎") || lower.includes("とどろき") || lower.includes("神奈川")) {
    return { prefecture: "神奈川", region: "関東", mapX: 0.65, mapY: 0.6 };
  }
  if (lower.includes("埼玉") || lower.includes("越谷")) {
    return { prefecture: "埼玉", region: "関東", mapX: 0.66, mapY: 0.52 };
  }
  if (lower.includes("富山") || lower.includes("石川") || lower.includes("金沢") || lower.includes("福井") || lower.includes("新潟")) {
    return { prefecture: "北陸", region: "中部", mapX: 0.56, mapY: 0.48 };
  }
  if (lower.includes("愛知") || lower.includes("名古屋") || lower.includes("ドルフィンズ") || lower.includes("三河") || lower.includes("三遠") || lower.includes("静岡")) {
    return { prefecture: "東海", region: "中部", mapX: 0.55, mapY: 0.62 };
  }
  if (lower.includes("滋賀") || lower.includes("ダイハツ")) {
    return { prefecture: "滋賀", region: "関西", mapX: 0.5, mapY: 0.6 };
  }
  if (lower.includes("京都") || lower.includes("ハンナリーズ")) {
    return { prefecture: "京都", region: "関西", mapX: 0.47, mapY: 0.61 };
  }
  if (lower.includes("おおきに") || lower.includes("舞洲") || lower.includes("大阪") || lower.includes("エヴェッサ")) {
    return { prefecture: "大阪", region: "関西", mapX: 0.45, mapY: 0.65 };
  }
  if (lower.includes("兵庫") || lower.includes("神戸") || lower.includes("西宮") || lower.includes("ストークス")) {
    return { prefecture: "兵庫", region: "関西", mapX: 0.42, mapY: 0.63 };
  }
  if (lower.includes("島根") || lower.includes("広島") || lower.includes("ドラゴンフライズ") || lower.includes("香川") || lower.includes("徳島") || lower.includes("愛媛")) {
    return { prefecture: "中国・四国", region: "中四国", mapX: 0.32, mapY: 0.67 };
  }
  if (lower.includes("福岡") || lower.includes("佐賀") || lower.includes("saga") || lower.includes("長崎") || lower.includes("熊本") || lower.includes("鹿児島")) {
    return { prefecture: "九州", region: "九州", mapX: 0.2, mapY: 0.72 };
  }
  if (lower.includes("沖縄") || lower.includes("キングス") || lower.includes("コザ")) {
    return { prefecture: "沖縄", region: "沖縄", mapX: 0.18, mapY: 0.88 };
  }
  return { prefecture: "全国", region: "日本", mapX: 0.55, mapY: 0.55 };
}

function resizeImage(file, maxDim = 900, quality = 0.75) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("読み込みに失敗しました"));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("画像の処理に失敗しました"));
      img.onload = () => {
        let { width, height } = img;
        if (width > height && width > maxDim) {
          height = Math.round((height * maxDim) / width);
          width = maxDim;
        } else if (height > maxDim) {
          width = Math.round((width * maxDim) / height);
          height = maxDim;
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

const CROP_OUTPUT_W = 900;
const CROP_OUTPUT_H = 506; // 16:9

// 写真のドラッグ移動・ズームでトリミングするエディタ
function CropEditor({ file, onCancel, onConfirm }) {
  const containerRef = React.useRef(null);
  const imgRef = React.useRef(null);
  const [imgUrl, setImgUrl] = useState(null);
  const [natural, setNatural] = useState({ w: 0, h: 0 });
  const [containerSize, setContainerSize] = useState({ w: 0, h: 0 });
  const [userScale, setUserScale] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const dragRef = React.useRef(null);

  useEffect(() => {
    const url = URL.createObjectURL(file);
    setImgUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  useEffect(() => {
    if (containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      setContainerSize({ w: rect.width, h: rect.height });
    }
  }, [imgUrl]);

  const baseScale = useMemo(() => {
    if (!natural.w || !containerSize.w) return 1;
    return Math.max(containerSize.w / natural.w, containerSize.h / natural.h);
  }, [natural, containerSize]);

  const effectiveScale = baseScale * userScale;
  const scaledW = natural.w * effectiveScale;
  const scaledH = natural.h * effectiveScale;

  const clampOffset = (x, y, scale = effectiveScale) => {
    const sw = natural.w * scale;
    const sh = natural.h * scale;
    const maxX = Math.max(0, (sw - containerSize.w) / 2);
    const maxY = Math.max(0, (sh - containerSize.h) / 2);
    return { x: Math.min(maxX, Math.max(-maxX, x)), y: Math.min(maxY, Math.max(-maxY, y)) };
  };

  const handlePointerDown = (e) => {
    dragRef.current = { startX: e.clientX, startY: e.clientY, offX: offset.x, offY: offset.y };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const handlePointerMove = (e) => {
    if (!dragRef.current) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    setOffset(clampOffset(dragRef.current.offX + dx, dragRef.current.offY + dy));
  };
  const handlePointerUp = () => {
    dragRef.current = null;
  };

  const handleZoomChange = (val) => {
    const next = Number(val);
    setUserScale(next);
    setOffset((prev) => clampOffset(prev.x, prev.y, baseScale * next));
  };

  const handleReset = () => {
    setUserScale(1);
    setOffset({ x: 0, y: 0 });
  };

  const handleConfirm = () => {
    const canvas = document.createElement("canvas");
    canvas.width = CROP_OUTPUT_W;
    canvas.height = CROP_OUTPUT_H;
    const ctx = canvas.getContext("2d");
    const ratio = CROP_OUTPUT_W / containerSize.w;
    const imgLeft = containerSize.w / 2 - scaledW / 2 + offset.x;
    const imgTop = containerSize.h / 2 - scaledH / 2 + offset.y;
    ctx.drawImage(imgRef.current, 0, 0, natural.w, natural.h, imgLeft * ratio, imgTop * ratio, scaledW * ratio, scaledH * ratio);
    onConfirm(canvas.toDataURL("image/jpeg", 0.82));
  };

  return (
    <div className="space-y-3">
      <div
        ref={containerRef}
        className="relative w-full rounded-xl overflow-hidden bg-gray-900 touch-none select-none"
        style={{ aspectRatio: "16/9", cursor: "grab" }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
      >
        {imgUrl && (
          <img
            ref={imgRef}
            src={imgUrl}
            alt="トリミング対象"
            draggable={false}
            onLoad={(e) => setNatural({ w: e.target.naturalWidth, h: e.target.naturalHeight })}
            style={{
              position: "absolute",
              left: "50%",
              top: "50%",
              width: natural.w,
              height: natural.h,
              transform: `translate(-50%, -50%) translate(${offset.x}px, ${offset.y}px) scale(${effectiveScale})`,
              transformOrigin: "center",
              maxWidth: "none",
            }}
          />
        )}
      </div>

      <div className="flex items-center gap-2">
        <ZoomOut className="w-4 h-4 text-gray-400 flex-shrink-0" />
        <input
          type="range"
          min="1"
          max="3"
          step="0.01"
          value={userScale}
          onChange={(e) => handleZoomChange(e.target.value)}
          className="w-full"
        />
        <ZoomIn className="w-4 h-4 text-gray-400 flex-shrink-0" />
      </div>

      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={handleReset}
          className="flex items-center gap-1 text-xs text-gray-500 px-2 py-1.5"
          style={{ background: "none", border: "none" }}
        >
          <RotateCcw className="w-3.5 h-3.5" /> リセット
        </button>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="text-xs font-bold text-gray-500 px-3 py-2 rounded-lg bg-gray-100"
            style={{ border: "none" }}
          >
            キャンセル
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            className="flex items-center gap-1 text-xs font-bold text-white px-3 py-2 rounded-lg bg-[#111827]"
            style={{ border: "none" }}
          >
            <Check className="w-3.5 h-3.5" /> この位置で使用
          </button>
        </div>
      </div>
      <p className="text-[10px] text-gray-400 text-center">ドラッグで位置調整、スライダーで拡大・縮小できます</p>
    </div>
  );
}

const FAVORITES_KEY = "arenalog-favorites";

function loadFavorites(kind) {
  try {
    const raw = localStorage.getItem(FAVORITES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed[kind]) ? parsed[kind] : [];
  } catch (e) {
    return [];
  }
}

function saveFavorites(kind, list) {
  try {
    const raw = localStorage.getItem(FAVORITES_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    parsed[kind] = list;
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(parsed));
  } catch (e) {
    // non-critical
  }
}

// DB(snake_case, tags=配列) <-> JS(camelCase, tags=カンマ区切り文字列)の変換
function fromDb(row) {
  return {
    id: row.id,
    title: row.title,
    scoreA: row.score_a || "",
    scoreB: row.score_b || "",
    date: row.date,
    venue: row.venue || "",
    seat: row.seat || "",
    ticketPrice: row.ticket_price || "",
    tripCost: row.trip_cost || "",
    rating: row.rating || 0,
    notes: row.notes || "",
    tags: Array.isArray(row.tags) ? row.tags.join(", ") : row.tags || "",
    photoUri: row.photo || undefined,
    createdAt: row.created_at ? new Date(row.created_at).getTime() : Date.now(),
  };
}

function toDb(entry, userId) {
  return {
    user_id: userId,
    category: "basket",
    title: entry.title,
    score_a: entry.scoreA || null,
    score_b: entry.scoreB || null,
    date: entry.date,
    venue: entry.venue || null,
    seat: entry.seat || null,
    ticket_price: entry.ticketPrice || null,
    trip_cost: entry.tripCost || null,
    rating: entry.rating || 0,
    notes: entry.notes || null,
    tags: entry.tags
      ? entry.tags.split(",").map((t) => t.trim()).filter(Boolean)
      : [],
    photo: entry.photoUri || null,
  };
}

// "¥5,000" や "5000円" のような文字列から数値だけを取り出す
function parseAmount(str) {
  if (!str) return 0;
  const digits = String(str).replace(/[^0-9]/g, "");
  if (!digits) return 0;
  return parseInt(digits, 10);
}

function formatYen(n) {
  return `¥${n.toLocaleString("ja-JP")}`;
}

function getResult(scoreA, scoreB) {
  if (!scoreA || !scoreB) return null;
  const a = parseInt(scoreA, 10);
  const b = parseInt(scoreB, 10);
  if (isNaN(a) || isNaN(b)) return null;
  if (a > b) return "WIN";
  if (a < b) return "LOSE";
  return "DRAW";
}

export default function Dashboard({ user, onSignOut }) {
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedTab, setSelectedTab] = useState("dashboard");
  const [searchQuery, setSearchQuery] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [profile, setProfile] = useState(null);
  const [profileLoading, setProfileLoading] = useState(false);
  const [editingEntry, setEditingEntry] = useState(null);
  const [selectedVenue, setSelectedVenue] = useState(null);
  const [error, setError] = useState(null);

  const [favVenues, setFavVenues] = useState([]);
  const [favTitles, setFavTitles] = useState([]);

  const [formTitle, setFormTitle] = useState("");
  const [formScoreA, setFormScoreA] = useState("");
  const [formScoreB, setFormScoreB] = useState("");
  const [formDate, setFormDate] = useState("");
  const [formVenue, setFormVenue] = useState("");
  const [formSeat, setFormSeat] = useState("");
  const [formPrice, setFormPrice] = useState("");
  const [formTripCost, setFormTripCost] = useState("");
  const [formRating, setFormRating] = useState(0);
  const [formNotes, setFormNotes] = useState("");
  const [formTags, setFormTags] = useState("");
  const [formPhoto, setFormPhoto] = useState(undefined);
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const loadEntries = async () => {
    setLoading(true);
    const { data, error: err } = await supabase
      .from("entries")
      .select("*")
      .eq("user_id", user.id)
      .order("date", { ascending: false });
    if (err) {
      setError("データの読み込みに失敗しました。");
    } else {
      const loaded = (data || []).map(fromDb);
      setEntries(loaded);
      if (loaded.length > 0 && loaded[0].venue) {
        setSelectedVenue(loaded[0].venue);
      }
      setError(null);
    }
    setLoading(false);
  };

  const loadProfile = async () => {
    const { data, error: err } = await supabase.from("profiles").select("*").eq("user_id", user.id).maybeSingle();
    if (!err && data) {
      setProfile(data);
    } else if (!err && !data) {
      // まだプロフィール行がない場合は作成しておく
      const { data: created } = await supabase
        .from("profiles")
        .insert([{ user_id: user.id, share_enabled: false }])
        .select()
        .maybeSingle();
      if (created) setProfile(created);
    }
  };

  const toggleSharing = async () => {
    if (!profile) return;
    setProfileLoading(true);
    const next = !profile.share_enabled;
    const { data, error: err } = await supabase
      .from("profiles")
      .update({ share_enabled: next })
      .eq("user_id", user.id)
      .select()
      .maybeSingle();
    if (!err && data) setProfile(data);
    setProfileLoading(false);
  };

  useEffect(() => {
    loadEntries();
    loadProfile();
    setFavVenues(loadFavorites("venues"));
    setFavTitles(loadFavorites("titles"));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSaveEntry = async (e) => {
    e.preventDefault();
    if (!formTitle.trim()) {
      setFormError("対戦カードを入力してください");
      return;
    }
    setSubmitting(true);

    const payload = {
      title: formTitle.trim(),
      scoreA: formScoreA.trim(),
      scoreB: formScoreB.trim(),
      date: formDate || new Date().toISOString().split("T")[0],
      venue: formVenue.trim(),
      seat: formSeat.trim(),
      ticketPrice: formPrice.trim(),
      tripCost: formTripCost.trim(),
      rating: formRating,
      notes: formNotes.trim(),
      tags: formTags.trim(),
      photoUri: formPhoto,
    };

    if (editingEntry) {
      const { error: err } = await supabase
        .from("entries")
        .update(toDb(payload, user.id))
        .eq("id", editingEntry.id)
        .eq("user_id", user.id);
      if (err) {
        setFormError("保存に失敗しました。写真が大きすぎる可能性があります。");
        setSubmitting(false);
        return;
      }
    } else {
      const { error: err } = await supabase.from("entries").insert([toDb(payload, user.id)]);
      if (err) {
        setFormError("保存に失敗しました。写真が大きすぎる可能性があります。");
        setSubmitting(false);
        return;
      }
    }

    setSubmitting(false);
    await loadEntries();
    closeModal();
  };

  const handleDeleteEntry = async (id) => {
    if (!window.confirm("この観戦記録を削除してもよろしいですか?")) return;
    const { error: err } = await supabase.from("entries").delete().eq("id", id).eq("user_id", user.id);
    if (err) {
      setError("削除に失敗しました。");
      return;
    }
    setEntries((prev) => prev.filter((e) => e.id !== id));
  };

  const openAddModal = () => {
    setEditingEntry(null);
    setFormTitle("");
    setFormScoreA("");
    setFormScoreB("");
    setFormDate(new Date().toISOString().split("T")[0]);
    setFormVenue("");
    setFormSeat("");
    setFormPrice("");
    setFormTripCost("");
    setFormRating(0);
    setFormNotes("");
    setFormTags("");
    setFormPhoto(undefined);
    setCropFile(null);
    setFormError("");
    setIsModalOpen(true);
  };

  const openEditModal = (entry) => {
    setEditingEntry(entry);
    setFormTitle(entry.title);
    setFormScoreA(entry.scoreA || "");
    setFormScoreB(entry.scoreB || "");
    setFormDate(entry.date);
    setFormVenue(entry.venue);
    setFormSeat(entry.seat);
    setFormPrice(entry.ticketPrice);
    setFormTripCost(entry.tripCost || "");
    setFormRating(entry.rating);
    setFormNotes(entry.notes);
    setFormTags(entry.tags);
    setFormPhoto(entry.photoUri);
    setCropFile(null);
    setFormError("");
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingEntry(null);
    setCropFile(null);
  };

  const [cropFile, setCropFile] = useState(null);

  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCropFile(file);
    e.target.value = "";
  };

  const toggleFavorite = (kind, val) => {
    if (!val.trim()) return;
    const list = kind === "venues" ? favVenues : favTitles;
    const exists = list.includes(val);
    const updated = exists ? list.filter((v) => v !== val) : [...list, val];
    if (kind === "venues") setFavVenues(updated);
    else setFavTitles(updated);
    saveFavorites(kind, updated);
  };

  const filteredEntries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return entries;
    return entries.filter(
      (e) =>
        e.title.toLowerCase().includes(q) ||
        e.venue.toLowerCase().includes(q) ||
        e.notes.toLowerCase().includes(q) ||
        e.tags.toLowerCase().includes(q) ||
        e.seat.toLowerCase().includes(q)
    );
  }, [entries, searchQuery]);

  const stats = useMemo(() => {
    const total = entries.length;
    let wins = 0;
    let losses = 0;
    let draws = 0;
    let totalTicketCost = 0;
    let totalTripCost = 0;

    const venueMap = {};
    const monthMap = {};

    entries.forEach((entry) => {
      const res = getResult(entry.scoreA, entry.scoreB);
      if (res === "WIN") wins++;
      if (res === "LOSE") losses++;
      if (res === "DRAW") draws++;

      totalTicketCost += parseAmount(entry.ticketPrice);
      totalTripCost += parseAmount(entry.tripCost);

      if (entry.venue) {
        venueMap[entry.venue] = (venueMap[entry.venue] || 0) + 1;
      }
      if (entry.date && entry.date.length >= 7) {
        const ym = entry.date.substring(0, 7);
        monthMap[ym] = (monthMap[ym] || 0) + 1;
      }
    });

    const totalDecided = wins + losses;
    const winRate = totalDecided > 0 ? Math.round((wins / totalDecided) * 100) : 0;
    const venuesCount = Object.keys(venueMap).length;
    const numMonths = Math.max(Object.keys(monthMap).length, 1);
    const avgAttendancePerMonth = Math.round((total / numMonths) * 10) / 10;
    const totalSpend = totalTicketCost + totalTripCost;

    const venueRankings = Object.entries(venueMap)
      .map(([venue, count]) => ({ venue, count }))
      .sort((a, b) => b.count - a.count);

    const monthlyStats = Object.entries(monthMap)
      .map(([month, count]) => ({ month, count }))
      .sort((a, b) => a.month.localeCompare(b.month));

    return {
      total,
      winRate,
      wins,
      losses,
      draws,
      venuesCount,
      avgAttendancePerMonth,
      venueRankings,
      monthlyStats,
      totalTicketCost,
      totalTripCost,
      totalSpend,
    };
  }, [entries]);

  return (
    <div className="min-h-screen bg-[#F9FAFB] text-[#111827] flex flex-col justify-between font-sans pb-24" style={{ fontFamily: "'Noto Sans JP', sans-serif" }}>
      {/* Header */}
      <header className="sticky top-0 z-30 bg-[#111827] text-white px-4 py-3.5 shadow-md flex items-center justify-between">
        <div className="flex items-center space-x-2.5">
          <div className="w-8 h-8 rounded-lg bg-[#F59E0B]/20 flex items-center justify-center border border-[#F59E0B]/40">
            <Flame className="w-5 h-5 text-[#F59E0B]" />
          </div>
          <div>
            <h1 className="font-extrabold text-base tracking-wide flex items-center space-x-1.5">
              <span>ArenaLog</span>
              <span className="text-xs font-normal text-gray-400">
                • {selectedTab === "dashboard" ? "概要" : selectedTab === "logs" ? "試合ログ" : selectedTab === "arenas" ? "アリーナ" : "戦績統計"}
              </span>
            </h1>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={openAddModal}
            className="bg-[#F59E0B] hover:bg-[#D97706] text-[#111827] font-bold text-xs px-3 py-1.5 rounded-lg flex items-center space-x-1 shadow transition-all active:scale-95"
            style={{ border: "none" }}
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            <span>観戦を記録</span>
          </button>
          <button
            onClick={() => setShowShareModal(true)}
            className="text-gray-400 hover:text-white p-1.5"
            style={{ background: "none", border: "none" }}
            aria-label="共有"
          >
            <Share2 className="w-4 h-4" />
          </button>
          <button
            onClick={onSignOut}
            className="text-gray-400 hover:text-white p-1.5"
            style={{ background: "none", border: "none" }}
            aria-label="ログアウト"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-lg w-full mx-auto p-4">
        {error && (
          <div className="mb-3 p-3 rounded-xl bg-red-50 text-red-600 text-xs font-bold border border-red-100">{error}</div>
        )}

        {loading ? (
          <div className="text-center text-gray-400 text-xs py-10">読み込み中...</div>
        ) : (
          <>
            {/* Tab 1: Dashboard */}
            {selectedTab === "dashboard" && (
              <div className="space-y-4">
                <div className="bg-[#111827] text-white rounded-2xl p-5 shadow-sm border border-gray-800">
                  <div className="flex justify-between items-center">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 rounded-xl bg-[#F59E0B]/20 flex items-center justify-center">
                        <Flame className="w-6 h-6 text-[#F59E0B]" />
                      </div>
                      <div>
                        <h2 className="font-bold text-sm">バスケ観戦レコード</h2>
                        <p className="text-xs text-gray-400">Bリーグ・日本代表・各種大会</p>
                      </div>
                    </div>
                    {stats.total > 0 && (
                      <span className="bg-[#F59E0B] text-[#111827] font-black text-xs px-2.5 py-1 rounded-full">{stats.total}試合 観戦</span>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-sm flex flex-col justify-between">
                    <div className="flex items-center justify-between text-gray-500 mb-2">
                      <span className="text-xs font-bold">総試合数</span>
                      <Flame className="w-4 h-4 text-[#F59E0B]" />
                    </div>
                    <div className="flex items-baseline space-x-1">
                      <span className="text-2xl font-black text-[#111827]">{stats.total}</span>
                      <span className="text-xs text-gray-500 font-bold">試合</span>
                    </div>
                  </div>

                  <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-sm flex flex-col justify-between">
                    <div className="flex items-center justify-between text-gray-500 mb-2">
                      <span className="text-xs font-bold">観戦勝率</span>
                      <Trophy className="w-4 h-4 text-[#F59E0B]" />
                    </div>
                    <div className="flex items-baseline space-x-1">
                      <span className="text-2xl font-black text-[#D97706]">{stats.winRate}%</span>
                      {stats.wins + stats.losses > 0 && (
                        <span className="text-[10px] text-gray-500 font-bold">
                          ({stats.wins}勝{stats.losses}敗)
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-sm flex flex-col justify-between">
                    <div className="flex items-center justify-between text-gray-500 mb-2">
                      <span className="text-xs font-bold">訪問アリーナ</span>
                      <MapPin className="w-4 h-4 text-gray-400" />
                    </div>
                    <div className="flex items-baseline space-x-1">
                      <span className="text-2xl font-black text-[#111827]">{stats.venuesCount}</span>
                      <span className="text-xs text-gray-500 font-bold">会場</span>
                    </div>
                  </div>

                  <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-sm flex flex-col justify-between">
                    <div className="flex items-center justify-between text-gray-500 mb-2">
                      <span className="text-xs font-bold">月平均観戦数</span>
                      <Calendar className="w-4 h-4 text-gray-400" />
                    </div>
                    <div className="flex items-baseline space-x-1">
                      <span className="text-2xl font-black text-[#111827]">{stats.avgAttendancePerMonth}</span>
                      <span className="text-xs text-gray-500 font-bold">試合/月</span>
                    </div>
                  </div>
                </div>

                <div className="flex justify-between items-center pt-2">
                  <h3 className="font-bold text-sm text-gray-900">最近の観戦記録</h3>
                  {entries.length > 0 && (
                    <button onClick={() => setSelectedTab("logs")} className="text-xs font-bold text-gray-500" style={{ background: "none", border: "none" }}>
                      すべて見る ({entries.length})
                    </button>
                  )}
                </div>

                {entries.length === 0 ? (
                  <div className="bg-white border border-gray-200 rounded-2xl p-8 text-center space-y-3">
                    <p className="text-xs text-gray-500">
                      まだ観戦記録がありません。
                      <br />
                      最初のバスケ観戦を記録してみましょう!
                    </p>
                    <button onClick={openAddModal} className="bg-[#111827] text-white text-xs font-bold px-4 py-2 rounded-xl shadow active:scale-95" style={{ border: "none" }}>
                      観戦記録を追加
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {entries.slice(0, 5).map((entry) => (
                      <TicketCard key={entry.id} entry={entry} onEdit={openEditModal} onDelete={handleDeleteEntry} />
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Tab 2: Logs Screen */}
            {selectedTab === "logs" && (
              <div className="space-y-4">
                <div className="relative">
                  <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
                  <input
                    type="text"
                    placeholder="対戦カード・アリーナ・メモ・タグで検索"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-9 py-2.5 bg-white border border-gray-200 rounded-xl text-xs focus:outline-none focus:border-[#111827] shadow-sm"
                  />
                  {searchQuery && (
                    <button onClick={() => setSearchQuery("")} className="absolute right-3 top-3 text-gray-400" style={{ background: "none", border: "none" }}>
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>

                {filteredEntries.length === 0 ? (
                  <div className="bg-white border border-gray-200 rounded-2xl p-8 text-center">
                    <p className="text-xs text-gray-500">{searchQuery ? "条件に一致する観戦記録が見つかりませんでした。" : "まだ観戦記録がありません。"}</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {filteredEntries.map((entry) => (
                      <TicketCard key={entry.id} entry={entry} onEdit={openEditModal} onDelete={handleDeleteEntry} />
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Tab 3: Arenas Screen with MAP */}
            {selectedTab === "arenas" && (
              <div className="space-y-4">
                <div className="bg-[#111827] text-white rounded-2xl p-5 shadow-sm flex justify-between items-center">
                  <div>
                    <p className="text-xs text-gray-400 font-bold">制覇アリーナマップ & 履歴</p>
                    <p className="text-2xl font-black mt-1">
                      {stats.venuesCount} <span className="text-sm font-bold text-[#F59E0B]">会場制覇</span>
                    </p>
                  </div>
                  <div className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center">
                    <Compass className="w-6 h-6 text-[#F59E0B]" />
                  </div>
                </div>

                <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-sm space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-bold text-[#111827] flex items-center space-x-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#F59E0B]" />
                      <span>全国アリーナ・ピンマップ</span>
                    </span>
                    <span className="text-[11px] text-gray-400">ピンをタップして選択</span>
                  </div>

                  <div className="relative w-full h-48 bg-[#1F2937] rounded-xl overflow-hidden border border-gray-800 shadow-inner">
                    <svg className="w-full h-full opacity-40" viewBox="0 0 300 200" fill="none">
                      <line x1="0" y1="40" x2="300" y2="40" stroke="#374151" strokeWidth="0.5" />
                      <line x1="0" y1="80" x2="300" y2="80" stroke="#374151" strokeWidth="0.5" />
                      <line x1="0" y1="120" x2="300" y2="120" stroke="#374151" strokeWidth="0.5" />
                      <line x1="0" y1="160" x2="300" y2="160" stroke="#374151" strokeWidth="0.5" />
                      <line x1="60" y1="0" x2="60" y2="200" stroke="#374151" strokeWidth="0.5" />
                      <line x1="120" y1="0" x2="120" y2="200" stroke="#374151" strokeWidth="0.5" />
                      <line x1="180" y1="0" x2="180" y2="200" stroke="#374151" strokeWidth="0.5" />
                      <line x1="240" y1="0" x2="240" y2="200" stroke="#374151" strokeWidth="0.5" />

                      <polygon points="220,20 260,15 270,40 230,50 215,35" fill="#4B5563" stroke="#9CA3AF" strokeWidth="1" />
                      <polygon points="230,55 235,85 220,115 195,125 150,130 90,135 90,120 155,108 205,70" fill="#4B5563" stroke="#9CA3AF" strokeWidth="1" />
                      <polygon points="110,140 135,140 130,155 105,152" fill="#4B5563" stroke="#9CA3AF" strokeWidth="1" />
                      <polygon points="70,140 85,145 80,168 55,164 50,148" fill="#4B5563" stroke="#9CA3AF" strokeWidth="1" />
                      <rect x="10" y="145" width="60" height="45" rx="4" fill="#111827" opacity="0.8" stroke="#4B5563" strokeWidth="0.8" />
                      <polygon points="25,165 45,158 50,172 30,180" fill="#4B5563" stroke="#9CA3AF" strokeWidth="1" />
                    </svg>

                    {stats.venueRankings.map((item) => {
                      const loc = detectArenaLocation(item.venue);
                      const isSelected = selectedVenue === item.venue;
                      return (
                        <button
                          key={item.venue}
                          onClick={() => setSelectedVenue(item.venue)}
                          style={{ left: `${loc.mapX * 85}%`, top: `${loc.mapY * 75}%`, border: "none" }}
                          className={`absolute transform -translate-x-1/2 -translate-y-1/2 rounded-full flex items-center justify-center font-black transition-all ${
                            isSelected
                              ? "w-6 h-6 bg-[#F59E0B] text-[#111827] text-xs ring-2 ring-white shadow-lg z-20 scale-110"
                              : "w-4.5 h-4.5 bg-[#FCD34D] text-[#111827] text-[10px] ring-1 ring-white/80 opacity-90 z-10"
                          }`}
                        >
                          {item.count}
                        </button>
                      );
                    })}

                    <div className="absolute bottom-2 right-2 bg-black/60 text-[9px] text-gray-300 font-bold px-2 py-0.5 rounded">JAPAN BASKETBALL ARENAS</div>
                  </div>

                  {selectedVenue && (
                    <div className="bg-[#FEF3C7]/40 border border-[#F59E0B]/30 rounded-xl p-3 flex justify-between items-center">
                      <div className="space-y-0.5">
                        <div className="flex items-center space-x-1.5">
                          <span className="text-[10px] bg-[#FEF3C7] text-[#92400E] font-bold px-1.5 py-0.5 rounded">{detectArenaLocation(selectedVenue).prefecture}</span>
                          <h5 className="font-bold text-xs text-[#111827]">{selectedVenue}</h5>
                        </div>
                        <p className="text-[11px] text-gray-500">観戦回数: {stats.venueRankings.find((v) => v.venue === selectedVenue)?.count || 0}回</p>
                      </div>

                      <a
                        href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(selectedVenue)}`}
                        target="_blank"
                        rel="noreferrer"
                        className="bg-[#111827] text-white text-xs font-bold px-3 py-1.5 rounded-lg flex items-center space-x-1 shadow"
                      >
                        <Navigation className="w-3 h-3" />
                        <span>地図で確認</span>
                      </a>
                    </div>
                  )}
                </div>

                <div className="flex justify-between items-center pt-2">
                  <h4 className="font-bold text-xs text-gray-900">アリーナ訪問回数ランキング</h4>
                  <span className="text-xs text-gray-400">全 {stats.venuesCount} 会場</span>
                </div>

                {stats.venueRankings.length === 0 ? (
                  <div className="bg-white border border-gray-200 rounded-2xl p-8 text-center text-xs text-gray-500">
                    まだ会場の記録がありません。
                    <br />
                    観戦記録にアリーナ名を入力するとランキングが表示されます。
                  </div>
                ) : (
                  <div className="space-y-3">
                    {stats.venueRankings.map((item, idx) => {
                      const max = stats.venueRankings[0]?.count || 1;
                      const percent = Math.round((item.count / max) * 100);
                      const loc = detectArenaLocation(item.venue);
                      const isSelected = selectedVenue === item.venue;

                      return (
                        <div
                          key={item.venue}
                          onClick={() => setSelectedVenue(item.venue)}
                          className={`bg-white p-4 rounded-2xl border transition-all shadow-sm space-y-2.5 cursor-pointer ${isSelected ? "border-[#F59E0B] ring-1 ring-[#F59E0B]" : "border-gray-200"}`}
                        >
                          <div className="flex justify-between items-center">
                            <div className="flex items-center space-x-2.5 flex-1 pr-2">
                              <span className={`w-6 h-6 rounded-full text-xs font-bold flex items-center justify-center shrink-0 ${idx === 0 ? "bg-[#F59E0B] text-white" : "bg-gray-100 text-gray-600"}`}>
                                {idx + 1}
                              </span>
                              <div className="flex items-center space-x-1.5 truncate">
                                <span className="font-bold text-sm text-[#111827] truncate">{item.venue}</span>
                                <span className="text-[10px] bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded shrink-0">{loc.prefecture}</span>
                              </div>
                            </div>

                            <div className="flex items-center space-x-2 shrink-0">
                              <span className="text-xs font-black text-[#111827]">{item.count}回</span>
                              <a
                                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(item.venue)}`}
                                target="_blank"
                                rel="noreferrer"
                                onClick={(e) => e.stopPropagation()}
                                className="p-1.5 text-gray-400 bg-gray-50 rounded-lg"
                              >
                                <ExternalLink className="w-3.5 h-3.5" />
                              </a>
                            </div>
                          </div>

                          <div className="w-full bg-gray-100 rounded-full h-2 overflow-hidden">
                            <div className={`h-2 rounded-full ${idx === 0 ? "bg-[#F59E0B]" : "bg-[#111827]"}`} style={{ width: `${percent}%` }} />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* Tab 4: Stats Screen */}
            {selectedTab === "stats" && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-sm">
                    <span className="text-xs font-bold text-gray-500">総観戦試合数</span>
                    <p className="text-2xl font-black text-[#111827] mt-1">{stats.total} 試合</p>
                  </div>
                  <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-sm">
                    <span className="text-xs font-bold text-gray-500">観戦勝率</span>
                    <p className="text-2xl font-black text-[#D97706] mt-1">{stats.winRate}%</p>
                  </div>
                  <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-sm">
                    <span className="text-xs font-bold text-gray-500">勝利数</span>
                    <p className="text-2xl font-black text-[#92400E] mt-1">{stats.wins} 勝</p>
                  </div>
                  <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-sm">
                    <span className="text-xs font-bold text-gray-500">敗戦数</span>
                    <p className="text-2xl font-black text-gray-700 mt-1">{stats.losses} 敗</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-sm">
                    <span className="text-xs font-bold text-gray-500">チケット代 合計</span>
                    <p className="text-xl font-black text-[#111827] mt-1">{formatYen(stats.totalTicketCost)}</p>
                  </div>
                  <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-sm">
                    <span className="text-xs font-bold text-gray-500">遠征費 合計</span>
                    <p className="text-xl font-black text-[#111827] mt-1">{formatYen(stats.totalTripCost)}</p>
                  </div>
                </div>

                <div className="bg-[#111827] text-white p-4 rounded-2xl shadow-sm flex items-center justify-between">
                  <span className="text-xs font-bold text-gray-400">観戦にかかった総額</span>
                  <span className="text-xl font-black text-[#F59E0B]">{formatYen(stats.totalSpend)}</span>
                </div>

                <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-sm space-y-3">
                  <h4 className="font-bold text-xs text-gray-900">戦績バランス</h4>
                  {stats.wins + stats.losses + stats.draws > 0 ? (
                    <>
                      <div className="w-full h-3 bg-gray-100 rounded-full flex overflow-hidden">
                        <div className="bg-[#F59E0B] h-full" style={{ width: `${(stats.wins / (stats.wins + stats.losses + stats.draws)) * 100}%` }} />
                        <div className="bg-[#1F2937] h-full" style={{ width: `${(stats.losses / (stats.wins + stats.losses + stats.draws)) * 100}%` }} />
                        <div className="bg-gray-300 h-full" style={{ width: `${(stats.draws / (stats.wins + stats.losses + stats.draws)) * 100}%` }} />
                      </div>
                      <div className="flex justify-between text-xs font-bold text-gray-600 pt-1">
                        <span className="flex items-center space-x-1">
                          <span className="w-2.5 h-2.5 rounded-full bg-[#F59E0B]" />
                          <span>勝利: {stats.wins}</span>
                        </span>
                        <span className="flex items-center space-x-1">
                          <span className="w-2.5 h-2.5 rounded-full bg-[#1F2937]" />
                          <span>敗戦: {stats.losses}</span>
                        </span>
                        {stats.draws > 0 && (
                          <span className="flex items-center space-x-1">
                            <span className="w-2.5 h-2.5 rounded-full bg-gray-300" />
                            <span>引分: {stats.draws}</span>
                          </span>
                        )}
                      </div>
                    </>
                  ) : (
                    <p className="text-xs text-gray-400">スコア記録付きの試合がまだありません。</p>
                  )}
                </div>

                <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-sm space-y-3">
                  <h4 className="font-bold text-xs text-gray-900">月別観戦ペース</h4>
                  {stats.monthlyStats.length === 0 ? (
                    <p className="text-xs text-gray-400">観戦記録がまだありません。</p>
                  ) : (
                    <div className="space-y-2">
                      {stats.monthlyStats.map((item) => (
                        <div key={item.month} className="flex justify-between text-xs py-1 border-b border-gray-50 last:border-0">
                          <span className="font-medium text-gray-700">{item.month.replace("-", "年")}月</span>
                          <span className="font-bold text-[#111827]">{item.count} 試合</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </>
        )}
      </main>

      {/* Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 z-30 bg-white border-t border-gray-200 px-4 py-2 pb-safe shadow-lg">
        <div className="max-w-lg mx-auto flex justify-around items-center">
          <button onClick={() => setSelectedTab("dashboard")} className={`flex flex-col items-center py-1 px-3 rounded-lg ${selectedTab === "dashboard" ? "text-[#111827] font-bold" : "text-gray-400"}`} style={{ background: "none", border: "none" }}>
            <LayoutDashboard className="w-5 h-5 mb-1" />
            <span className="text-[10px]">概要</span>
          </button>

          <button onClick={() => setSelectedTab("logs")} className={`flex flex-col items-center py-1 px-3 rounded-lg ${selectedTab === "logs" ? "text-[#111827] font-bold" : "text-gray-400"}`} style={{ background: "none", border: "none" }}>
            <ListOrdered className="w-5 h-5 mb-1" />
            <span className="text-[10px]">試合ログ</span>
          </button>

          <button onClick={() => setSelectedTab("arenas")} className={`flex flex-col items-center py-1 px-3 rounded-lg ${selectedTab === "arenas" ? "text-[#111827] font-bold" : "text-gray-400"}`} style={{ background: "none", border: "none" }}>
            <MapPin className="w-5 h-5 mb-1" />
            <span className="text-[10px]">アリーナ</span>
          </button>

          <button onClick={() => setSelectedTab("stats")} className={`flex flex-col items-center py-1 px-3 rounded-lg ${selectedTab === "stats" ? "text-[#111827] font-bold" : "text-gray-400"}`} style={{ background: "none", border: "none" }}>
            <Activity className="w-5 h-5 mb-1" />
            <span className="text-[10px]">戦績統計</span>
          </button>
        </div>
      </nav>

      {showShareModal && (
        <ShareModal profile={profile} loading={profileLoading} onToggle={toggleSharing} onClose={() => setShowShareModal(false)} />
      )}

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white w-full max-w-lg rounded-t-3xl sm:rounded-2xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
              <div className="flex items-center space-x-2">
                <div className="w-7 h-7 rounded-lg bg-[#111827] flex items-center justify-center">
                  <Flame className="w-4 h-4 text-[#F59E0B]" />
                </div>
                <h3 className="font-bold text-sm text-[#111827]">{editingEntry ? "観戦記録の編集" : "バスケ観戦記録の追加"}</h3>
              </div>
              <button onClick={closeModal} className="text-gray-400 p-1" style={{ background: "none", border: "none" }}>
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEntry} className="overflow-y-auto p-5 space-y-4 flex-1">
              {formError && <div className="p-3 rounded-xl bg-red-50 text-red-600 text-xs font-bold border border-red-100">{formError}</div>}

              {cropFile ? (
                <CropEditor
                  file={cropFile}
                  onCancel={() => setCropFile(null)}
                  onConfirm={(dataUrl) => {
                    setFormPhoto(dataUrl);
                    setCropFile(null);
                  }}
                />
              ) : formPhoto ? (
                <div className="relative aspect-video rounded-xl overflow-hidden bg-gray-100 border border-gray-200">
                  <img src={formPhoto} alt="Preview" className="w-full h-full object-cover" />
                  <div className="absolute top-2 right-2 flex gap-1.5">
                    <label
                      className="bg-black/70 text-white p-1.5 rounded-full cursor-pointer flex items-center justify-center"
                      title="写真を選び直してトリミング"
                    >
                      <RotateCcw className="w-4 h-4" />
                      <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
                    </label>
                    <button type="button" onClick={() => setFormPhoto(undefined)} className="bg-black/70 text-white p-1.5 rounded-full" style={{ border: "none" }}>
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ) : (
                <label className="border border-dashed border-gray-300 rounded-xl p-4 flex flex-col items-center justify-center cursor-pointer">
                  <Camera className="w-5 h-5 text-gray-400 mb-1" />
                  <span className="text-xs text-gray-500">アリーナや試合の写真を追加(任意)</span>
                  <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
                </label>
              )}

              <div className="space-y-1.5">
                <div className="flex justify-between items-center">
                  <label className="text-xs font-bold text-gray-600">対戦カード *必須</label>
                  {formTitle.trim() && (
                    <button type="button" onClick={() => toggleFavorite("titles", formTitle)} className="text-xs text-[#F59E0B] flex items-center space-x-0.5" style={{ background: "none", border: "none" }}>
                      {favTitles.includes(formTitle) ? <BookmarkCheck className="w-3.5 h-3.5 fill-[#F59E0B]" /> : <Bookmark className="w-3.5 h-3.5" />}
                      <span className="text-[10px]">お気に入り</span>
                    </button>
                  )}
                </div>
                <input
                  type="text"
                  placeholder="例: 千葉ジェッツ vs 琉球ゴールデンキングス"
                  value={formTitle}
                  onChange={(e) => {
                    setFormTitle(e.target.value);
                    if (formError) setFormError("");
                  }}
                  className="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-xs focus:outline-none focus:border-[#111827]"
                />
                {favTitles.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {favTitles.map((t) => (
                      <button key={t} type="button" onClick={() => setFormTitle(t)} className="text-[10px] bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full" style={{ border: "none" }}>
                        {t}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-600">自チームスコア</label>
                  <input type="number" placeholder="88" value={formScoreA} onChange={(e) => setFormScoreA(e.target.value)} className="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-xs focus:outline-none focus:border-[#111827]" />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-600">相手スコア</label>
                  <input type="number" placeholder="82" value={formScoreB} onChange={(e) => setFormScoreB(e.target.value)} className="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-xs focus:outline-none focus:border-[#111827]" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-600">試合日</label>
                  <input type="date" value={formDate} onChange={(e) => setFormDate(e.target.value)} className="w-full px-3 py-2 border border-gray-200 rounded-xl text-xs focus:outline-none focus:border-[#111827]" />
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between items-center">
                    <label className="text-xs font-bold text-gray-600">会場名</label>
                    {formVenue.trim() && (
                      <button type="button" onClick={() => toggleFavorite("venues", formVenue)} className="text-xs text-[#F59E0B]" style={{ background: "none", border: "none" }}>
                        <Bookmark className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                  <input type="text" placeholder="例: 横浜アリーナ" value={formVenue} onChange={(e) => setFormVenue(e.target.value)} className="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-xs focus:outline-none focus:border-[#111827]" />
                </div>
              </div>

              {favVenues.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {favVenues.map((v) => (
                    <button key={v} type="button" onClick={() => setFormVenue(v)} className="text-[10px] bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full" style={{ border: "none" }}>
                      {v}
                    </button>
                  ))}
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-600">座席</label>
                  <input type="text" placeholder="例: 1階 アリーナ指定席" value={formSeat} onChange={(e) => setFormSeat(e.target.value)} className="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-xs focus:outline-none focus:border-[#111827]" />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-600">チケット代</label>
                  <input type="text" placeholder="例: ¥5,000" value={formPrice} onChange={(e) => setFormPrice(e.target.value)} className="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-xs focus:outline-none focus:border-[#111827]" />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-600">遠征費(交通費・宿泊費など、任意)</label>
                <input type="text" placeholder="例: ¥15,000" value={formTripCost} onChange={(e) => setFormTripCost(e.target.value)} className="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-xs focus:outline-none focus:border-[#111827]" />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-600">満足度</label>
                <div className="flex space-x-1.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button key={star} type="button" onClick={() => setFormRating(star === formRating ? 0 : star)} className="p-1" style={{ background: "none", border: "none" }}>
                      <Star className={`w-6 h-6 ${star <= formRating ? "text-[#F59E0B] fill-[#F59E0B]" : "text-gray-300"}`} />
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-600">タグ (カンマ区切り)</label>
                <input type="text" placeholder="例: B1, 開幕戦, クラッチシュート" value={formTags} onChange={(e) => setFormTags(e.target.value)} className="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-xs focus:outline-none focus:border-[#111827]" />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-600">観戦メモ</label>
                <textarea rows={3} placeholder="試合のハイライトや印象に残ったプレーなど" value={formNotes} onChange={(e) => setFormNotes(e.target.value)} className="w-full px-3.5 py-2 border border-gray-200 rounded-xl text-xs focus:outline-none focus:border-[#111827]" />
              </div>

              <button type="submit" disabled={submitting} className="w-full bg-[#111827] hover:bg-black text-white font-bold text-xs py-3 rounded-xl shadow transition active:scale-98" style={{ border: "none" }}>
                {submitting ? "保存中..." : editingEntry ? "変更を保存する" : "観戦を記録する"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

// Subcomponent: Ticket Card
function ShareModal({ profile, loading, onToggle, onClose }) {
  const [copied, setCopied] = useState(false);
  const shareUrl = profile ? `${window.location.origin}/share/${profile.share_token}` : "";

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (e) {
      // クリップボードが使えない環境向けのフォールバック
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="bg-white w-full max-w-md rounded-t-3xl sm:rounded-2xl shadow-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
          <div className="flex items-center space-x-2">
            <div className="w-7 h-7 rounded-lg bg-[#111827] flex items-center justify-center">
              <Share2 className="w-4 h-4 text-[#F59E0B]" />
            </div>
            <h3 className="font-bold text-sm text-[#111827]">記録を共有</h3>
          </div>
          <button onClick={onClose} className="text-gray-400 p-1" style={{ background: "none", border: "none" }}>
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-bold text-[#111827]">共有リンクを有効にする</p>
              <p className="text-xs text-gray-400 mt-0.5">オンにすると、リンクを知っている人は誰でもログインなしで観戦記録を閲覧できます(編集はできません)。</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onToggle}
            disabled={loading || !profile}
            className={`w-full py-2.5 rounded-xl text-xs font-bold ${profile?.share_enabled ? "bg-[#111827] text-white" : "bg-gray-100 text-gray-600"}`}
            style={{ border: "none" }}
          >
            {loading ? "更新中..." : profile?.share_enabled ? "共有を停止する" : "共有を開始する"}
          </button>

          {profile?.share_enabled && (
            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-600">共有URL</label>
              <div className="flex items-center gap-2">
                <input
                  readOnly
                  value={shareUrl}
                  className="flex-1 px-3 py-2 border border-gray-200 rounded-xl text-[11px] text-gray-600 bg-gray-50"
                  onFocus={(e) => e.target.select()}
                />
                <button
                  type="button"
                  onClick={handleCopy}
                  className="flex items-center gap-1 text-xs font-bold text-white bg-[#111827] px-3 py-2 rounded-xl flex-shrink-0"
                  style={{ border: "none" }}
                >
                  <Copy className="w-3.5 h-3.5" />
                  {copied ? "コピー済み" : "コピー"}
                </button>
              </div>
              <p className="text-[10px] text-gray-400">このリンクを知っている人は誰でも見られます。共有を停止すると、リンクは無効になります。</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function TicketCard({ entry, onEdit, onDelete }) {
  const result = getResult(entry.scoreA, entry.scoreB);

  const tags = entry.tags
    ? entry.tags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean)
    : [];

  return (
    <div onClick={() => onEdit(entry)} className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden transition hover:border-[#F59E0B]/50 cursor-pointer">
      {entry.photoUri && (
        <div className="aspect-video w-full bg-gray-100 overflow-hidden">
          <img src={entry.photoUri} alt={entry.title} className="w-full h-full object-cover" />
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

          {(entry.seat || entry.ticketPrice || entry.tripCost) && (
            <div className="flex items-center flex-wrap gap-x-3 gap-y-0.5 text-[11px] text-gray-400">
              {entry.seat && <span>座席: {entry.seat}</span>}
              {entry.ticketPrice && <span>{entry.ticketPrice}</span>}
              {entry.tripCost && <span>遠征費: {entry.tripCost}</span>}
            </div>
          )}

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
          {entry.scoreA && entry.scoreB && result ? (
            <div className="flex flex-col items-end">
              <span className="text-base font-black text-[#111827]">
                {entry.scoreA} - {entry.scoreB}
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

          <div className="flex items-center space-x-1 pt-1" onClick={(e) => e.stopPropagation()}>
            <button onClick={() => onEdit(entry)} className="p-1.5 text-gray-400 rounded-lg" style={{ background: "none", border: "none" }}>
              <Edit3 className="w-3.5 h-3.5" />
            </button>
            <button onClick={() => onDelete(entry.id)} className="p-1.5 text-gray-400 rounded-lg" style={{ background: "none", border: "none" }}>
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {entry.notes && (
        <div className="border-t border-gray-100 bg-gray-50/50 px-4 py-2 text-xs text-gray-600 flex justify-between items-center">
          <p className="italic line-clamp-2">"{entry.notes}"</p>
          {entry.scoreA && entry.rating > 0 && (
            <div className="flex text-[#F59E0B] shrink-0 ml-2">
              {Array.from({ length: entry.rating }).map((_, i) => (
                <Star key={i} className="w-3 h-3 fill-[#F59E0B]" />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
