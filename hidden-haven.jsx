import { useState, useRef, useCallback, useEffect } from "react";

// ─── MOCK DATA ────────────────────────────────────────────────────────────────
const USERS = [
  { username: "admin", password: "haven2024", name: "Park Manager" },
  { username: "manager", password: "haven2024", name: "Assistant Manager" },
];

const STATUS_COLORS = {
  Occupied: { bg: "bg-teal-50", text: "text-teal-700", dot: "bg-teal-500", border: "border-teal-200" },
  Vacant: { bg: "bg-slate-50", text: "text-slate-500", dot: "bg-slate-300", border: "border-slate-200" },
};

function generateSpaces() {
  const names = [
    "Margaret Sullivan", "Robert Chen", "Diana Flores", "James Whitfield",
    "Priya Nair", "Tom Barnett", "Elena Kovacs", "David Okonkwo",
    "Sandra Pierce", "Marcus Webb", "Lucia Moreno", "Anthony Deluca",
    "Helen Park", "Kevin Russo", "Fatima Al-Hassan", "Gregory Stone",
    "Nora Kim", "William Carter", "Rosa Medina", "Patrick Hayes",
    "Yuki Tanaka", "Benjamin Owens", "Claire Dupont", "Samuel Johnson",
    "Amara Diallo", "Frank Kowalski", "Irene Santos", "Charles Brown",
    "Mei-Ling Wu", "Jordan Blake",
  ];

  const phones = () =>
    `(${Math.floor(Math.random() * 900 + 100)}) ${Math.floor(Math.random() * 900 + 100)}-${Math.floor(Math.random() * 9000 + 1000)}`;
  const emails = (name) =>
    `${name.split(" ")[0].toLowerCase()}${Math.floor(Math.random() * 99 + 1)}@email.com`;
  const randomDate = () => {
    const d = new Date(Date.now() - Math.random() * 1e10);
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  };

  const vacantSpaces = new Set([7, 14, 23, 31, 45, 52, 61, 68]);

  return Array.from({ length: 74 }, (_, i) => {
    const num = i + 1;
    const isVacant = vacantSpaces.has(num);
    const nameIdx = (num - 1) % names.length;
    const tenantName = isVacant ? "" : names[nameIdx];
    return {
      id: num,
      label: `Space ${String(num).padStart(2, "0")}`,
      status: isVacant ? "Vacant" : "Occupied",
      tenantName,
      phone: isVacant ? "" : phones(),
      email: isVacant ? "" : emails(names[nameIdx]),
      lastUpload: isVacant ? null : randomDate(),
      notes: "",
      folders: {
        "Lease Agreement": [],
        "ID Documents": [],
        "Background Check": [],
        "Payment Documents": [],
        "Maintenance Records": [],
        "Other Files": [],
      },
    };
  });
}

const initialSpaces = generateSpaces();

// ─── ICONS ────────────────────────────────────────────────────────────────────
const Icon = {
  folder: (cls = "") => (
    <svg className={cls} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 7a2 2 0 012-2h4l2 2h8a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V7z" />
    </svg>
  ),
  file: (cls = "") => (
    <svg className={cls} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
    </svg>
  ),
  pdf: (cls = "") => (
    <svg className={cls} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 21h10a2 2 0 002-2V9l-6-6H7a2 2 0 00-2 2v16a2 2 0 002 2z" />
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 3v6h6" />
      <text x="7" y="19" fontSize="5" fill="currentColor" strokeWidth="0" fontWeight="bold">PDF</text>
    </svg>
  ),
  search: (cls = "") => (
    <svg className={cls} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-4.35-4.35M17 11A6 6 0 115 11a6 6 0 0112 0z" />
    </svg>
  ),
  upload: (cls = "") => (
    <svg className={cls} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2M16 12l-4-4-4 4M12 8v8" />
    </svg>
  ),
  back: (cls = "") => (
    <svg className={cls} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
    </svg>
  ),
  trash: (cls = "") => (
    <svg className={cls} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
    </svg>
  ),
  edit: (cls = "") => (
    <svg className={cls} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
    </svg>
  ),
  grid: (cls = "") => (
    <svg className={cls} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
    </svg>
  ),
  list: (cls = "") => (
    <svg className={cls} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
    </svg>
  ),
  user: (cls = "") => (
    <svg className={cls} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
    </svg>
  ),
  logout: (cls = "") => (
    <svg className={cls} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
    </svg>
  ),
  plus: (cls = "") => (
    <svg className={cls} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
    </svg>
  ),
  x: (cls = "") => (
    <svg className={cls} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
    </svg>
  ),
  check: (cls = "") => (
    <svg className={cls} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
    </svg>
  ),
  home: (cls = "") => (
    <svg className={cls} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
    </svg>
  ),
  image: (cls = "") => (
    <svg className={cls} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
    </svg>
  ),
  doc: (cls = "") => (
    <svg className={cls} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
    </svg>
  ),
  sort: (cls = "") => (
    <svg className={cls} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4h13M3 8h9m-9 4h9m5-4v12m0 0l-4-4m4 4l4-4" />
    </svg>
  ),
  activity: (cls = "") => (
    <svg className={cls} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
    </svg>
  ),
};

function getFileIcon(name) {
  const ext = name.split(".").pop()?.toLowerCase();
  if (["pdf"].includes(ext)) return { icon: Icon.pdf, color: "text-red-500" };
  if (["jpg", "jpeg", "png", "gif", "webp"].includes(ext)) return { icon: Icon.image, color: "text-blue-500" };
  if (["doc", "docx"].includes(ext)) return { icon: Icon.doc, color: "text-blue-700" };
  return { icon: Icon.file, color: "text-slate-500" };
}

// ─── LOGIN PAGE ───────────────────────────────────────────────────────────────
function LoginPage({ onLogin }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setTimeout(() => {
      const user = USERS.find((u) => u.username === username && u.password === password);
      if (user) {
        onLogin(user);
      } else {
        setError("Invalid credentials. Please try again.");
      }
      setLoading(false);
    }, 600);
  };

  return (
    <div className="min-h-screen flex items-center justify-center" style={{ background: "linear-gradient(135deg, #0f4c5c 0%, #1a7a8a 40%, #0d3d4a 100%)" }}>
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl mb-4" style={{ background: "rgba(255,255,255,0.15)", backdropFilter: "blur(10px)" }}>
            <svg className="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Hidden Haven</h1>
          <p className="text-teal-200 text-sm mt-1">Mobile Home Park · Management Portal</p>
        </div>

        {/* Card */}
        <div className="bg-white rounded-2xl shadow-2xl p-8">
          <h2 className="text-lg font-semibold text-slate-800 mb-6">Sign in to continue</h2>
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1.5 uppercase tracking-wide">Username</label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all"
                placeholder="Enter username"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1.5 uppercase tracking-wide">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all"
                placeholder="Enter password"
                required
              />
            </div>
            {error && (
              <div className="text-red-600 text-xs bg-red-50 rounded-lg px-3 py-2 border border-red-100">{error}</div>
            )}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-xl text-white text-sm font-semibold transition-all disabled:opacity-70"
              style={{ background: "linear-gradient(135deg, #0f8c9c, #0d6b7a)" }}
            >
              {loading ? "Signing in…" : "Sign In"}
            </button>
          </form>
          <p className="text-xs text-slate-400 text-center mt-5">Authorized personnel only · Hidden Haven MHP</p>
        </div>
      </div>
    </div>
  );
}

// ─── SPACE CARD ───────────────────────────────────────────────────────────────
function SpaceCard({ space, onClick, view }) {
  const st = STATUS_COLORS[space.status];
  if (view === "list") {
    return (
      <div
        onClick={() => onClick(space)}
        className="flex items-center gap-4 px-5 py-3.5 bg-white rounded-xl border border-slate-100 hover:border-teal-200 hover:shadow-md cursor-pointer transition-all group"
      >
        <div className="w-12 h-12 rounded-xl flex items-center justify-center text-teal-700 font-bold text-sm flex-shrink-0" style={{ background: "linear-gradient(135deg, #e6f7f8, #d0f0f4)" }}>
          {space.id}
        </div>
        <div className="flex-1 min-w-0">
          <div className="font-semibold text-slate-800 text-sm truncate">{space.tenantName || "Vacant"}</div>
          {space.email && <div className="text-xs text-slate-400 truncate">{space.email}</div>}
        </div>
        <div className="hidden md:block text-xs text-slate-400 w-32 flex-shrink-0">{space.phone || "—"}</div>
        <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium flex-shrink-0 ${st.bg} ${st.text}`}>
          <div className={`w-1.5 h-1.5 rounded-full ${st.dot}`} />
          {space.status}
        </div>
        <div className="hidden lg:block text-xs text-slate-400 w-28 flex-shrink-0 text-right">{space.lastUpload || "—"}</div>
      </div>
    );
  }

  return (
    <div
      onClick={() => onClick(space)}
      className={`relative bg-white rounded-2xl border cursor-pointer transition-all duration-200 hover:shadow-lg hover:-translate-y-0.5 group overflow-hidden ${st.border}`}
    >
      <div className="absolute top-0 left-0 right-0 h-1 rounded-t-2xl" style={space.status === "Occupied" ? { background: "linear-gradient(90deg, #0f8c9c, #14b8c4)" } : { background: "#e2e8f0" }} />
      <div className="p-5 pt-6">
        <div className="flex items-start justify-between mb-3">
          <div>
            <div className="text-2xl font-bold text-slate-800 leading-none">{space.id}</div>
            <div className="text-xs text-slate-400 mt-0.5">Space</div>
          </div>
          <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${st.bg} ${st.text}`}>
            <div className={`w-1.5 h-1.5 rounded-full ${st.dot}`} />
            {space.status}
          </div>
        </div>

        {space.tenantName ? (
          <>
            <div className="font-semibold text-slate-800 text-sm truncate mb-1">{space.tenantName}</div>
            <div className="text-xs text-slate-400 truncate mb-0.5">{space.phone}</div>
            <div className="text-xs text-slate-400 truncate">{space.email}</div>
          </>
        ) : (
          <div className="text-sm text-slate-400 italic mt-2">No tenant assigned</div>
        )}

        <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
          <div className="text-xs text-slate-400">
            {space.lastUpload ? `Updated ${space.lastUpload}` : "No files yet"}
          </div>
          {Icon.folder("w-4 h-4 text-slate-300 group-hover:text-teal-400 transition-colors")}
        </div>
      </div>
    </div>
  );
}

// ─── FILE EXPLORER ────────────────────────────────────────────────────────────
function FileExplorer({ space, onBack, onUpdate, activityLog, setActivityLog }) {
  const [currentFolder, setCurrentFolder] = useState(null);
  const [folders, setFolders] = useState(space.folders || {});
  const [viewMode, setViewMode] = useState("grid");
  const [sortBy, setSortBy] = useState("name");
  const [dragOver, setDragOver] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [editingTenant, setEditingTenant] = useState(false);
  const [tenantInfo, setTenantInfo] = useState({
    tenantName: space.tenantName,
    phone: space.phone,
    email: space.email,
    notes: space.notes,
  });
  const [newFolderMode, setNewFolderMode] = useState(false);
  const [newFolderName, setNewFolderName] = useState("");
  const [previewFile, setPreviewFile] = useState(null);
  const [renamingFile, setRenamingFile] = useState(null);
  const [renameValue, setRenameValue] = useState("");
  const fileInputRef = useRef();

  const logActivity = useCallback((msg) => {
    setActivityLog((prev) => [
      { id: Date.now(), msg, time: new Date().toLocaleTimeString(), space: space.label },
      ...prev.slice(0, 49),
    ]);
  }, [space.label, setActivityLog]);

  const simulateUpload = (files, folderName) => {
    setUploading(true);
    setUploadProgress(0);
    const interval = setInterval(() => {
      setUploadProgress((p) => {
        if (p >= 100) {
          clearInterval(interval);
          setUploading(false);
          const newFiles = files.map((f) => ({
            id: Date.now() + Math.random(),
            name: f.name || f,
            size: f.size ? `${(f.size / 1024).toFixed(1)} KB` : "—",
            uploaded: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
            type: (f.name || f).split(".").pop()?.toLowerCase() || "file",
          }));
          const updatedFolders = { ...folders, [folderName]: [...(folders[folderName] || []), ...newFiles] };
          setFolders(updatedFolders);
          onUpdate({ folders: updatedFolders, lastUpload: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) });
          files.forEach((f) => logActivity(`Uploaded "${f.name || f}" to ${space.label} / ${folderName}`));
          return 100;
        }
        return p + 10;
      });
    }, 80);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    if (!currentFolder) return;
    const files = Array.from(e.dataTransfer.files);
    if (files.length) simulateUpload(files, currentFolder);
  };

  const handleFileInput = (e) => {
    const files = Array.from(e.target.files);
    if (files.length && currentFolder) simulateUpload(files, currentFolder);
    e.target.value = "";
  };

  const deleteFile = (folderName, fileId) => {
    const file = folders[folderName].find((f) => f.id === fileId);
    const updatedFolders = { ...folders, [folderName]: folders[folderName].filter((f) => f.id !== fileId) };
    setFolders(updatedFolders);
    onUpdate({ folders: updatedFolders });
    logActivity(`Deleted "${file?.name}" from ${space.label} / ${folderName}`);
  };

  const renameFile = (folderName, fileId) => {
    const updatedFolders = {
      ...folders,
      [folderName]: folders[folderName].map((f) => f.id === fileId ? { ...f, name: renameValue } : f),
    };
    setFolders(updatedFolders);
    onUpdate({ folders: updatedFolders });
    logActivity(`Renamed file to "${renameValue}" in ${space.label} / ${folderName}`);
    setRenamingFile(null);
    setRenameValue("");
  };

  const createFolder = () => {
    if (!newFolderName.trim() || folders[newFolderName]) return;
    const updatedFolders = { ...folders, [newFolderName.trim()]: [] };
    setFolders(updatedFolders);
    onUpdate({ folders: updatedFolders });
    logActivity(`Created folder "${newFolderName}" in ${space.label}`);
    setNewFolderMode(false);
    setNewFolderName("");
  };

  const saveTenantInfo = () => {
    onUpdate(tenantInfo);
    logActivity(`Updated tenant info for ${space.label}`);
    setEditingTenant(false);
  };

  const sortedFiles = (files) => {
    return [...files].sort((a, b) => {
      if (sortBy === "name") return a.name.localeCompare(b.name);
      if (sortBy === "date") return new Date(b.uploaded) - new Date(a.uploaded);
      if (sortBy === "type") return a.type.localeCompare(b.type);
      return 0;
    });
  };

  const totalFiles = Object.values(folders).reduce((s, f) => s + f.length, 0);

  return (
    <div className="flex flex-col h-screen bg-slate-50">
      {/* Header */}
      <div className="bg-white border-b border-slate-200 px-6 py-4 flex-shrink-0">
        <div className="flex items-center gap-4">
          <button onClick={currentFolder ? () => setCurrentFolder(null) : onBack} className="p-2 rounded-lg hover:bg-slate-100 transition-colors text-slate-500">
            {Icon.back("w-4 h-4")}
          </button>
          {/* Breadcrumb */}
          <div className="flex items-center gap-1 text-sm flex-1">
            <button onClick={onBack} className="text-slate-400 hover:text-teal-600 flex items-center gap-1 transition-colors">
              {Icon.home("w-3.5 h-3.5")} <span>Spaces</span>
            </button>
            <span className="text-slate-300 mx-1">/</span>
            <button onClick={() => setCurrentFolder(null)} className={`transition-colors ${currentFolder ? "text-slate-400 hover:text-teal-600" : "text-slate-800 font-semibold"}`}>
              {space.label}
            </button>
            {currentFolder && (
              <>
                <span className="text-slate-300 mx-1">/</span>
                <span className="text-slate-800 font-semibold">{currentFolder}</span>
              </>
            )}
          </div>

          {/* Controls */}
          <div className="flex items-center gap-2">
            {currentFolder && (
              <>
                <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="text-xs border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-600 focus:outline-none focus:ring-2 focus:ring-teal-500">
                  <option value="name">Name</option>
                  <option value="date">Date</option>
                  <option value="type">Type</option>
                </select>
                <button onClick={() => fileInputRef.current?.click()} className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white rounded-lg transition-all" style={{ background: "linear-gradient(135deg, #0f8c9c, #0d6b7a)" }}>
                  {Icon.upload("w-3.5 h-3.5")} Upload
                </button>
                <input ref={fileInputRef} type="file" multiple className="hidden" onChange={handleFileInput} />
              </>
            )}
            <div className="flex bg-slate-100 rounded-lg p-0.5">
              <button onClick={() => setViewMode("grid")} className={`p-1.5 rounded-md transition-colors ${viewMode === "grid" ? "bg-white shadow-sm text-teal-600" : "text-slate-400"}`}>
                {Icon.grid("w-3.5 h-3.5")}
              </button>
              <button onClick={() => setViewMode("list")} className={`p-1.5 rounded-md transition-colors ${viewMode === "list" ? "bg-white shadow-sm text-teal-600" : "text-slate-400"}`}>
                {Icon.list("w-3.5 h-3.5")}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Upload progress */}
      {uploading && (
        <div className="bg-teal-50 px-6 py-2 flex items-center gap-3 flex-shrink-0">
          <span className="text-xs text-teal-700">Uploading…</span>
          <div className="flex-1 h-1.5 bg-teal-100 rounded-full overflow-hidden">
            <div className="h-full bg-teal-500 rounded-full transition-all duration-200" style={{ width: `${uploadProgress}%` }} />
          </div>
          <span className="text-xs text-teal-600 font-medium">{uploadProgress}%</span>
        </div>
      )}

      <div className="flex-1 overflow-auto">
        {!currentFolder ? (
          // Space root view
          <div className="p-6 max-w-6xl mx-auto">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Tenant Info */}
              <div className="lg:col-span-1">
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                  <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
                    <h3 className="font-semibold text-slate-800 text-sm">Tenant Information</h3>
                    <button onClick={() => editingTenant ? saveTenantInfo() : setEditingTenant(true)} className="p-1.5 rounded-lg hover:bg-slate-100 transition-colors text-slate-400">
                      {editingTenant ? Icon.check("w-4 h-4 text-teal-600") : Icon.edit("w-4 h-4")}
                    </button>
                  </div>
                  <div className="p-5 space-y-3">
                    {["tenantName", "phone", "email"].map((field) => (
                      <div key={field}>
                        <div className="text-xs text-slate-400 uppercase tracking-wide mb-1">{field === "tenantName" ? "Name" : field}</div>
                        {editingTenant ? (
                          <input
                            className="w-full text-sm text-slate-800 border border-slate-200 rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-teal-500"
                            value={tenantInfo[field]}
                            onChange={(e) => setTenantInfo({ ...tenantInfo, [field]: e.target.value })}
                          />
                        ) : (
                          <div className="text-sm text-slate-800">{tenantInfo[field] || <span className="text-slate-400 italic">Not set</span>}</div>
                        )}
                      </div>
                    ))}
                    <div>
                      <div className="text-xs text-slate-400 uppercase tracking-wide mb-1">Notes</div>
                      {editingTenant ? (
                        <textarea
                          className="w-full text-sm text-slate-800 border border-slate-200 rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-teal-500 resize-none"
                          rows={3}
                          value={tenantInfo.notes}
                          onChange={(e) => setTenantInfo({ ...tenantInfo, notes: e.target.value })}
                          placeholder="Add notes…"
                        />
                      ) : (
                        <div className="text-sm text-slate-800">{tenantInfo.notes || <span className="text-slate-400 italic">None</span>}</div>
                      )}
                    </div>
                    {editingTenant && (
                      <div className="flex gap-2 pt-1">
                        <button onClick={saveTenantInfo} className="flex-1 py-2 rounded-xl text-white text-xs font-semibold" style={{ background: "linear-gradient(135deg, #0f8c9c, #0d6b7a)" }}>Save</button>
                        <button onClick={() => setEditingTenant(false)} className="flex-1 py-2 rounded-xl bg-slate-100 text-slate-600 text-xs font-semibold">Cancel</button>
                      </div>
                    )}
                  </div>
                  <div className="px-5 py-3 bg-slate-50 border-t border-slate-100">
                    <div className="flex justify-between text-xs text-slate-500">
                      <span>Total files</span>
                      <span className="font-semibold text-slate-700">{totalFiles}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Folders */}
              <div className="lg:col-span-2">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold text-slate-800">Document Folders</h3>
                  <button onClick={() => setNewFolderMode(true)} className="flex items-center gap-1.5 text-xs text-teal-600 hover:text-teal-700 font-medium">
                    {Icon.plus("w-3.5 h-3.5")} New Folder
                  </button>
                </div>

                {newFolderMode && (
                  <div className="flex gap-2 mb-4">
                    <input
                      autoFocus
                      className="flex-1 text-sm border border-teal-300 rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-teal-500"
                      placeholder="Folder name…"
                      value={newFolderName}
                      onChange={(e) => setNewFolderName(e.target.value)}
                      onKeyDown={(e) => { if (e.key === "Enter") createFolder(); if (e.key === "Escape") setNewFolderMode(false); }}
                    />
                    <button onClick={createFolder} className="px-3 py-2 rounded-xl text-white text-sm" style={{ background: "#0f8c9c" }}>{Icon.check("w-4 h-4")}</button>
                    <button onClick={() => setNewFolderMode(false)} className="px-3 py-2 rounded-xl bg-slate-100 text-slate-500 text-sm">{Icon.x("w-4 h-4")}</button>
                  </div>
                )}

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {Object.entries(folders).map(([folderName, files]) => (
                    <button
                      key={folderName}
                      onClick={() => setCurrentFolder(folderName)}
                      className="flex flex-col items-center gap-2 p-4 bg-white rounded-2xl border border-slate-200 hover:border-teal-300 hover:shadow-md transition-all group text-left"
                    >
                      <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: "linear-gradient(135deg, #fef3c7, #fde68a)" }}>
                        {Icon.folder("w-6 h-6 text-amber-500")}
                      </div>
                      <div className="text-center">
                        <div className="text-xs font-semibold text-slate-700 group-hover:text-teal-700 transition-colors leading-tight">{folderName}</div>
                        <div className="text-xs text-slate-400 mt-0.5">{files.length} file{files.length !== 1 ? "s" : ""}</div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ) : (
          // Folder contents
          <div
            className={`p-6 h-full ${dragOver ? "bg-teal-50 border-2 border-dashed border-teal-400 rounded-xl m-4" : ""}`}
            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleDrop}
          >
            {dragOver && (
              <div className="text-center text-teal-600 font-medium py-8">Drop files to upload</div>
            )}

            {!dragOver && (
              <>
                {folders[currentFolder]?.length === 0 ? (
                  <div className="text-center py-20">
                    <div className="w-16 h-16 rounded-2xl mx-auto mb-4 flex items-center justify-center" style={{ background: "#e6f7f8" }}>
                      {Icon.upload("w-8 h-8 text-teal-400")}
                    </div>
                    <div className="text-slate-500 font-medium">No files yet</div>
                    <div className="text-slate-400 text-sm mt-1">Drag & drop files or click Upload</div>
                  </div>
                ) : viewMode === "grid" ? (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
                    {sortedFiles(folders[currentFolder]).map((file) => {
                      const { icon: FileIconComp, color } = getFileIcon(file.name);
                      return (
                        <div
                          key={file.id}
                          className="group relative bg-white rounded-2xl border border-slate-200 p-4 hover:border-teal-300 hover:shadow-md transition-all cursor-pointer"
                          onClick={() => setPreviewFile({ ...file, folder: currentFolder })}
                        >
                          <div className={`w-10 h-10 mx-auto mb-2 ${color}`}>{FileIconComp("w-10 h-10")}</div>
                          {renamingFile === file.id ? (
                            <input
                              autoFocus
                              className="w-full text-xs border border-teal-300 rounded px-1 py-0.5 text-center"
                              value={renameValue}
                              onChange={(e) => setRenameValue(e.target.value)}
                              onClick={(e) => e.stopPropagation()}
                              onKeyDown={(e) => { if (e.key === "Enter") renameFile(currentFolder, file.id); if (e.key === "Escape") setRenamingFile(null); }}
                            />
                          ) : (
                            <div className="text-xs text-center text-slate-700 font-medium truncate">{file.name}</div>
                          )}
                          <div className="text-xs text-center text-slate-400 mt-0.5">{file.uploaded}</div>
                          <div className="absolute top-2 right-2 hidden group-hover:flex gap-1">
                            <button onClick={(e) => { e.stopPropagation(); setRenamingFile(file.id); setRenameValue(file.name); }} className="p-1 bg-white rounded-lg shadow-sm border border-slate-200 text-slate-400 hover:text-teal-600">
                              {Icon.edit("w-3 h-3")}
                            </button>
                            <button onClick={(e) => { e.stopPropagation(); deleteFile(currentFolder, file.id); }} className="p-1 bg-white rounded-lg shadow-sm border border-slate-200 text-slate-400 hover:text-red-500">
                              {Icon.trash("w-3 h-3")}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="space-y-1 max-w-3xl">
                    {sortedFiles(folders[currentFolder]).map((file) => {
                      const { icon: FileIconComp, color } = getFileIcon(file.name);
                      return (
                        <div key={file.id} className="group flex items-center gap-3 px-4 py-3 bg-white rounded-xl border border-slate-100 hover:border-teal-200 hover:shadow-sm transition-all cursor-pointer" onClick={() => setPreviewFile({ ...file, folder: currentFolder })}>
                          <div className={`w-8 h-8 flex-shrink-0 ${color}`}>{FileIconComp("w-8 h-8")}</div>
                          {renamingFile === file.id ? (
                            <input autoFocus className="flex-1 text-sm border border-teal-300 rounded px-2 py-0.5" value={renameValue} onChange={(e) => setRenameValue(e.target.value)} onClick={(e) => e.stopPropagation()} onKeyDown={(e) => { if (e.key === "Enter") renameFile(currentFolder, file.id); if (e.key === "Escape") setRenamingFile(null); }} />
                          ) : (
                            <div className="flex-1 text-sm font-medium text-slate-700 truncate">{file.name}</div>
                          )}
                          <div className="text-xs text-slate-400 w-20 text-right">{file.size}</div>
                          <div className="text-xs text-slate-400 w-28 text-right">{file.uploaded}</div>
                          <div className="hidden group-hover:flex gap-1">
                            <button onClick={(e) => { e.stopPropagation(); setRenamingFile(file.id); setRenameValue(file.name); }} className="p-1.5 rounded-lg bg-slate-100 text-slate-400 hover:text-teal-600">{Icon.edit("w-3.5 h-3.5")}</button>
                            <button onClick={(e) => { e.stopPropagation(); deleteFile(currentFolder, file.id); }} className="p-1.5 rounded-lg bg-slate-100 text-slate-400 hover:text-red-500">{Icon.trash("w-3.5 h-3.5")}</button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </>
            )}
          </div>
        )}
      </div>

      {/* File Preview Modal */}
      {previewFile && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-6" onClick={() => setPreviewFile(null)}>
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[80vh] flex flex-col overflow-hidden" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
              <div>
                <div className="font-semibold text-slate-800 text-sm">{previewFile.name}</div>
                <div className="text-xs text-slate-400">{previewFile.folder} · {previewFile.size} · {previewFile.uploaded}</div>
              </div>
              <button onClick={() => setPreviewFile(null)} className="p-2 rounded-lg hover:bg-slate-100 text-slate-400">{Icon.x("w-4 h-4")}</button>
            </div>
            <div className="flex-1 flex items-center justify-center p-12 bg-slate-50">
              <div className="text-center">
                <div className="w-20 h-20 mx-auto mb-4 text-slate-300">
                  {getFileIcon(previewFile.name).icon("w-20 h-20")}
                </div>
                <div className="text-slate-500 text-sm font-medium">{previewFile.name}</div>
                <div className="text-slate-400 text-xs mt-1">Preview not available in demo mode</div>
                <div className="text-slate-400 text-xs">In production, PDFs and images render inline</div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── ACTIVITY LOG ─────────────────────────────────────────────────────────────
function ActivityLog({ log, onClose }) {
  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-end z-50" onClick={onClose}>
      <div className="bg-white h-full w-full max-w-sm shadow-2xl flex flex-col" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
          <h3 className="font-semibold text-slate-800 flex items-center gap-2">{Icon.activity("w-4 h-4 text-teal-600")} Activity Log</h3>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400">{Icon.x("w-4 h-4")}</button>
        </div>
        <div className="flex-1 overflow-auto p-4 space-y-2">
          {log.length === 0 ? (
            <div className="text-center text-slate-400 text-sm py-8">No activity yet</div>
          ) : log.map((entry) => (
            <div key={entry.id} className="bg-slate-50 rounded-xl p-3">
              <div className="text-xs font-medium text-slate-700">{entry.msg}</div>
              <div className="text-xs text-slate-400 mt-0.5 flex gap-2">
                <span>{entry.space}</span>
                <span>·</span>
                <span>{entry.time}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── MAIN APP ─────────────────────────────────────────────────────────────────
export default function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [spaces, setSpaces] = useState(initialSpaces);
  const [selectedSpace, setSelectedSpace] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState("grid");
  const [filterStatus, setFilterStatus] = useState("All");
  const [showActivity, setShowActivity] = useState(false);
  const [activityLog, setActivityLog] = useState([]);

  const handleLogin = (user) => setCurrentUser(user);
  const handleLogout = () => { setCurrentUser(null); setSelectedSpace(null); };

  const updateSpace = (spaceId, updates) => {
    setSpaces((prev) => prev.map((s) => s.id === spaceId ? { ...s, ...updates } : s));
    if (selectedSpace?.id === spaceId) setSelectedSpace((s) => ({ ...s, ...updates }));
  };

  const filteredSpaces = spaces.filter((s) => {
    const q = searchQuery.toLowerCase();
    const matchesSearch = !q || s.id.toString().includes(q) || s.tenantName.toLowerCase().includes(q) || s.label.toLowerCase().includes(q);
    const matchesFilter = filterStatus === "All" || s.status === filterStatus;
    return matchesSearch && matchesFilter;
  });

  const occupiedCount = spaces.filter((s) => s.status === "Occupied").length;
  const vacantCount = spaces.filter((s) => s.status === "Vacant").length;

  if (!currentUser) return <LoginPage onLogin={handleLogin} />;

  if (selectedSpace) {
    return (
      <FileExplorer
        space={selectedSpace}
        onBack={() => setSelectedSpace(null)}
        onUpdate={(updates) => updateSpace(selectedSpace.id, updates)}
        activityLog={activityLog}
        setActivityLog={setActivityLog}
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Topbar */}
      <div className="bg-white border-b border-slate-200 px-6 py-3 flex items-center gap-4 flex-shrink-0 shadow-sm">
        <div className="flex items-center gap-2.5 mr-4">
          <div className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ background: "linear-gradient(135deg, #0f8c9c, #0d6b7a)" }}>
            {Icon.home("w-4 h-4 text-white")}
          </div>
          <div>
            <div className="text-sm font-bold text-slate-800 leading-none">Hidden Haven</div>
            <div className="text-xs text-slate-400 leading-none mt-0.5">MHP Management</div>
          </div>
        </div>

        {/* Search */}
        <div className="flex-1 max-w-md relative">
          <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">{Icon.search("w-4 h-4")}</div>
          <input
            type="text"
            placeholder="Search spaces, tenants, files…"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-sm bg-slate-100 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:bg-white transition-all"
          />
        </div>

        <div className="flex items-center gap-2 ml-auto">
          <button onClick={() => setShowActivity(true)} className="flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-600 bg-slate-100 rounded-xl hover:bg-slate-200 transition-colors relative">
            {Icon.activity("w-3.5 h-3.5")}
            <span>Activity</span>
            {activityLog.length > 0 && <span className="absolute -top-1 -right-1 w-4 h-4 bg-teal-500 text-white text-xs rounded-full flex items-center justify-center leading-none">{Math.min(activityLog.length, 9)}</span>}
          </button>
          <div className="flex items-center gap-2 pl-3 border-l border-slate-200">
            <div className="w-7 h-7 rounded-full bg-teal-100 flex items-center justify-center text-teal-700">{Icon.user("w-4 h-4")}</div>
            <span className="text-xs font-medium text-slate-700 hidden sm:block">{currentUser.name}</span>
            <button onClick={handleLogout} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 transition-colors" title="Sign out">
              {Icon.logout("w-4 h-4")}
            </button>
          </div>
        </div>
      </div>

      {/* Stats bar */}
      <div className="bg-white border-b border-slate-100 px-6 py-3">
        <div className="flex items-center gap-6 text-sm">
          <div className="flex items-center gap-4">
            <button onClick={() => setFilterStatus("All")} className={`text-xs font-medium px-3 py-1.5 rounded-lg transition-all ${filterStatus === "All" ? "bg-slate-800 text-white" : "text-slate-500 hover:bg-slate-100"}`}>
              All Spaces <span className="ml-1 opacity-70">74</span>
            </button>
            <button onClick={() => setFilterStatus("Occupied")} className={`text-xs font-medium px-3 py-1.5 rounded-lg transition-all ${filterStatus === "Occupied" ? "bg-teal-600 text-white" : "text-slate-500 hover:bg-slate-100"}`}>
              Occupied <span className="ml-1 opacity-70">{occupiedCount}</span>
            </button>
            <button onClick={() => setFilterStatus("Vacant")} className={`text-xs font-medium px-3 py-1.5 rounded-lg transition-all ${filterStatus === "Vacant" ? "bg-slate-500 text-white" : "text-slate-500 hover:bg-slate-100"}`}>
              Vacant <span className="ml-1 opacity-70">{vacantCount}</span>
            </button>
          </div>
          <div className="ml-auto flex items-center gap-2">
            {searchQuery && (
              <span className="text-xs text-slate-500">{filteredSpaces.length} result{filteredSpaces.length !== 1 ? "s" : ""}</span>
            )}
            <div className="flex bg-slate-100 rounded-lg p-0.5">
              <button onClick={() => setViewMode("grid")} className={`p-1.5 rounded-md transition-colors ${viewMode === "grid" ? "bg-white shadow-sm text-teal-600" : "text-slate-400"}`}>
                {Icon.grid("w-3.5 h-3.5")}
              </button>
              <button onClick={() => setViewMode("list")} className={`p-1.5 rounded-md transition-colors ${viewMode === "list" ? "bg-white shadow-sm text-teal-600" : "text-slate-400"}`}>
                {Icon.list("w-3.5 h-3.5")}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Space Grid */}
      <div className="flex-1 p-6 overflow-auto">
        {filteredSpaces.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-slate-400 font-medium">No spaces match your search</div>
          </div>
        ) : viewMode === "grid" ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
            {filteredSpaces.map((space) => (
              <SpaceCard key={space.id} space={space} onClick={setSelectedSpace} view="grid" />
            ))}
          </div>
        ) : (
          <div className="space-y-2 max-w-4xl mx-auto">
            <div className="flex items-center gap-4 px-5 py-2 text-xs font-medium text-slate-400 uppercase tracking-wide">
              <div className="w-12 flex-shrink-0">Space</div>
              <div className="flex-1">Tenant</div>
              <div className="hidden md:block w-32 flex-shrink-0">Phone</div>
              <div className="w-24 flex-shrink-0">Status</div>
              <div className="hidden lg:block w-28 flex-shrink-0 text-right">Last Upload</div>
            </div>
            {filteredSpaces.map((space) => (
              <SpaceCard key={space.id} space={space} onClick={setSelectedSpace} view="list" />
            ))}
          </div>
        )}
      </div>

      {showActivity && <ActivityLog log={activityLog} onClose={() => setShowActivity(false)} />}
    </div>
  );
}
