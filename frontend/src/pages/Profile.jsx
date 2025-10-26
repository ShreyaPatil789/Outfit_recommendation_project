import React, { useEffect, useMemo, useState } from "react";
import { useLocation } from "react-router-dom";
import api from "../api";

const Profile = () => {
  const location = useLocation();
  const query = useMemo(() => new URLSearchParams(location.search), [location.search]);
  const qEmail = query.get("email");
  const [email, setEmail] = useState(qEmail || localStorage.getItem("email") || "");
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [edit, setEdit] = useState(false);
  const [form, setForm] = useState({ name: "", contactNumber: "" });
  const [saving, setSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState("");
  const [historyOpen, setHistoryOpen] = useState(false);
  const [history, setHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyError, setHistoryError] = useState(null);

  useEffect(() => {
    if (qEmail) {
      setEmail(qEmail);
      localStorage.setItem("email", qEmail);
    }
  }, [qEmail]);

  useEffect(() => {
    const load = async () => {
      if (!email) return;
      setLoading(true);
      setError(null);
      try {
        const res = await api.get("/users/profile", { params: { email } });
        setUser(res.data?.user || null);
        const u = res.data?.user || {};
        setForm({ name: u.name || "", contactNumber: u.contactNumber || "" });
      } catch (e) {
        setError(e?.response?.data?.message || "Failed to load profile");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [email]);

  const pref = user?.preferences || {};

  const onSave = async (e) => {
    e?.preventDefault?.();
    if (!email) return;
    setSaving(true);
    setSaveMsg("");
    try {
      const res = await api.patch("/users/profile", { email, name: form.name, contactNumber: form.contactNumber });
      setUser(res.data?.user || null);
      setEdit(false);
      setSaveMsg("Profile updated");
    } catch (e) {
      setSaveMsg(e?.response?.data?.message || "Failed to update profile");
    } finally {
      setSaving(false);
      setTimeout(() => setSaveMsg(""), 2500);
    }
  };

  const toggleHistory = async () => {
    const willOpen = !historyOpen;
    setHistoryOpen(willOpen);
    if (willOpen && email) {
      setHistoryLoading(true);
      setHistoryError(null);
      try {
        const res = await api.get("/users/history", { params: { email } });
        setHistory(res.data?.history || []);
      } catch (e) {
        setHistoryError(e?.response?.data?.message || "Failed to load history");
      } finally {
        setHistoryLoading(false);
      }
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-white">
      <div className="max-w-4xl mx-auto px-4 py-10">
        <h1 className="text-3xl font-bold mb-6">Profile</h1>

        {/* Card */}
        <div className="bg-white border rounded-2xl shadow-sm p-6">
          {loading && <div>Loading...</div>}
          {error && <div className="text-red-600">{error}</div>}
          {!loading && !error && (
            <>
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-full bg-gradient-to-br from-purple-600 to-pink-500 text-white flex items-center justify-center text-xl font-semibold">
                  {user?.name ? user.name.charAt(0).toUpperCase() : (email ? email.charAt(0).toUpperCase() : "U")}
                </div>
                <div>
                  {!edit ? (
                    <>
                      <div className="text-xl font-semibold">{user?.name || "Unnamed User"}</div>
                      <div className="text-gray-600 text-sm">{email}</div>
                      {user?.contactNumber && (
                        <div className="text-gray-600 text-sm">{user.contactNumber}</div>
                      )}
                    </>
                  ) : (
                    <form onSubmit={onSave} className="flex flex-col gap-2 mt-1">
                      <input
                        className="border rounded px-3 py-2"
                        placeholder="Full name"
                        value={form.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                      />
                      <input
                        className="border rounded px-3 py-2"
                        placeholder="Contact number"
                        value={form.contactNumber}
                        onChange={(e) => setForm({ ...form, contactNumber: e.target.value })}
                      />
                      <div className="flex gap-2">
                        <button disabled={saving} className="px-4 py-2 rounded bg-purple-600 text-white disabled:opacity-60">{saving ? "Saving..." : "Save"}</button>
                        <button type="button" onClick={() => { setEdit(false); setForm({ name: user?.name || "", contactNumber: user?.contactNumber || "" }); }} className="px-4 py-2 rounded border">Cancel</button>
                      </div>
                    </form>
                  )}
                </div>
                {!edit && (
                  <button onClick={() => { setForm({ name: user?.name || "", contactNumber: user?.contactNumber || "" }); setEdit(true); }} className="ml-auto px-3 py-1.5 rounded border text-gray-700 hover:bg-gray-50">Edit</button>
                )}
              </div>

              {saveMsg && <div className="mt-3 text-sm text-gray-600">{saveMsg}</div>}

              <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 border rounded-xl">
                  <div className="text-sm text-gray-500">Skin Tone</div>
                  <div className="font-medium">{pref.skinTone || "-"}</div>
                </div>
                <div className="p-4 border rounded-xl">
                  <div className="text-sm text-gray-500">Body Type</div>
                  <div className="font-medium">{pref.bodyType || "-"}</div>
                </div>
                <div className="p-4 border rounded-xl">
                  <div className="text-sm text-gray-500">Body Size</div>
                  <div className="font-medium">{pref.bodySize || "-"}</div>
                </div>
                <div className="p-4 border rounded-xl">
                  <div className="text-sm text-gray-500">Favorite Colors</div>
                  <div className="font-medium">{(pref.favoriteColors || []).join(", ") || "-"}</div>
                </div>
                <div className="p-4 border rounded-xl">
                  <div className="text-sm text-gray-500">Occasions</div>
                  <div className="font-medium">{(pref.occasions || []).join(", ") || "-"}</div>
                </div>
              </div>

              <div className="mt-6 text-sm text-gray-500">
                Member since {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : "-"}
              </div>

              {/* History */}
              <div className="mt-8">
                <button onClick={toggleHistory} className="px-4 py-2 rounded border text-gray-700 hover:bg-gray-50">
                  {historyOpen ? "Hide" : "Show"} Recommendation History
                </button>
                {historyOpen && (
                  <div className="mt-4">
                    {historyLoading && <div>Loading history...</div>}
                    {historyError && <div className="text-red-600">{historyError}</div>}
                    {!historyLoading && !historyError && (
                      <ul className="space-y-3">
                        {history.length === 0 && <li className="text-gray-500 text-sm">No history yet.</li>}
                        {history.map((h) => (
                          <li key={h._id} className="p-3 border rounded-xl">
                            <div className="text-xs text-gray-500">{new Date(h.createdAt).toLocaleString()}</div>
                            <div className="text-sm mt-1">Top picks: {(h.items || []).map(i => i.name).filter(Boolean).join(", ") || '-'}</div>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Profile;
