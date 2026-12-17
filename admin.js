let candidatesCache = [];
const ADMIN_USER = "jaya";
const ADMIN_PASS = "sree";
const SESSION_KEY = "deutschpulse_admin_logged_in";

function esc(t) {
  return String(t || "")
    .replace(/&/g, "&")
    .replace(/</g, "<")
    .replace(/>/g, ">")
    .replace(/"/g, """);
}

function formatDate(isoOrText) {
  if (!isoOrText) return "";
  const d = new Date(isoOrText);
  if (Number.isNaN(d.getTime())) return String(isoOrText);
  return d.toLocaleString("en-IN", { timeZone: "Asia/Kolkata" });
}

function normalizeRow(row) {
  return {
    id: row.id,
    timestamp: formatDate(row.created_at || row.timestamp),
    name: row.full_name || row.name || "",
    mobile: row.mobile || "",
    email: row.email || "",
    course: row.course || "German A1 (Rs 6,000 / 2 Mos)",
    timing: row.timing || "05:00 PM - 06:00 PM (Mon-Fri)",
    purpose: row.purpose || "Goethe-Zertifikat A1",
    progress: row.progress || "10%",
    module: row.module || "Week 1: German Phonetics and Greetings",
    remarks: row.remarks || ""
  };
}

function render(list) {
  const countEl = document.getElementById("totalCount");
  const tbody = document.getElementById("tableBody");
  if (countEl) countEl.textContent = list.length;
  if (!tbody) return;

  if (!list.length) {
    tbody.innerHTML = '<tr><td colspan="6" class="p-8 text-center text-slate-400">No candidates found.</td></tr>';
    return;
  }

  tbody.innerHTML = list.map(function(s) {
    return '<tr class="hover:bg-slate-900/50">' +
      '<td class="p-4"><span class="px-2 py-0.5 rounded bg-brand-gold/20 text-brand-gold font-mono text-xs font-bold">' + esc(s.id) + '</span><div class="text-[11px] text-slate-400 mt-1">' + esc(s.timestamp) + '</div></td>' +
      '<td class="p-4"><div class="font-bold text-white">' + esc(s.name) + '</div><div class="text-xs text-emerald-400">' + esc(s.mobile) + '</div><div class="text-xs text-slate-300">' + esc(s.email) + '</div><div class="text-[11px] text-slate-400 mt-0.5">' + esc(s.timing) + '</div></td>' +
      '<td class="p-4 text-xs text-slate-300">' + esc(s.purpose) + '</td>' +
      '<td class="p-4"><span class="px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-400 font-mono text-xs font-bold">' + esc(s.progress) + '</span></td>' +
      '<td class="p-4 text-xs"><div class="text-brand-gold font-semibold">' + esc(s.module) + '</div><div class="text-slate-400 mt-1">' + esc(s.remarks) + '</div></td>' +
      '<td class="p-4 text-center space-x-1"><button type="button" data-edit="' + esc(s.id) + '" class="edit-btn px-2.5 py-1 rounded bg-brand-gold text-brand-navy font-bold text-xs">Edit</button><button type="button" data-del="' + esc(s.id) + '" class="del-btn px-2.5 py-1 rounded bg-red-500/20 text-red-300 font-bold text-xs">Del</button></td>' +
      '</tr>';
  }).join("");
}

async function loadCandidates() {
  if (!window.dpSupabase) return;
  const { data, error } = await window.dpSupabase
    .from("candidates")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    console.error(error);
    return;
  }

  candidatesCache = (data || []).map(normalizeRow);
  const q = (document.getElementById("searchInput")?.value || "").toLowerCase();
  const filtered = q
    ? candidatesCache.filter(function(s) {
        return (s.name + s.mobile + s.email + s.id + s.purpose).toLowerCase().includes(q);
      })
    : candidatesCache;
  render(filtered);
}

function showDashboard() {
  document.getElementById("loginGate")?.classList.add("hidden");
  document.getElementById("dashboardView")?.classList.remove("hidden");
  loadCandidates();
}

function showLogin() {
  document.getElementById("dashboardView")?.classList.add("hidden");
  document.getElementById("loginGate")?.classList.remove("hidden");
}

document.addEventListener("DOMContentLoaded", function() {
  if (sessionStorage.getItem(SESSION_KEY) === "1") {
    showDashboard();
  }

  const loginForm = document.getElementById("adminLoginForm");
  if (loginForm) {
    loginForm.addEventListener("submit", function(e) {
      e.preventDefault();
      const u = (document.getElementById("adminUser")?.value || "").trim().toLowerCase();
      const p = document.getElementById("adminPass")?.value || "";
      const err = document.getElementById("loginErr");

      if (u === ADMIN_USER && p === ADMIN_PASS) {
        sessionStorage.setItem(SESSION_KEY, "1");
        if (err) err.classList.add("hidden");
        showDashboard();
      } else if (err) {
        err.textContent = "Invalid username or password.";
        err.classList.remove("hidden");
      }
    });
  }

  document.getElementById("logoutBtn")?.addEventListener("click", function() {
    sessionStorage.removeItem(SESSION_KEY);
    const pEl = document.getElementById("adminPass");
    if (pEl) pEl.value = "";
    showLogin();
  });

  document.getElementById("searchInput")?.addEventListener("keyup", function() {
    const q = this.value.toLowerCase();
    render(candidatesCache.filter(function(s) {
      return (s.name + s.mobile + s.email + s.id + s.purpose).toLowerCase().includes(q);
    }));
  });

  document.getElementById("addManualBtn")?.addEventListener("click", function() {
    document.getElementById("modalTitle").textContent = "Add Candidate";
    document.getElementById("editId").value = "";
    document.getElementById("editName").value = "";
    document.getElementById("editMobile").value = "";
    document.getElementById("editEmail").value = "";
    document.getElementById("editProgress").value = "10%";
    document.getElementById("editModule").value = "Week 1: German Phonetics and Greetings";
    document.getElementById("editRemarks").value = "";
    document.getElementById("editModal").classList.remove("hidden");
  });

  document.getElementById("tableBody")?.addEventListener("click", async function(e) {
    const eb = e.target.closest(".edit-btn");
    if (eb) {
      const s = candidatesCache.find(function(x) { return x.id === eb.getAttribute("data-edit"); });
      if (!s) return;
      document.getElementById("modalTitle").textContent = "Edit " + s.name;
      document.getElementById("editId").value = s.id;
      document.getElementById("editName").value = s.name;
      document.getElementById("editMobile").value = s.mobile;
      document.getElementById("editEmail").value = s.email;
      document.getElementById("editProgress").value = s.progress || "10%";
      document.getElementById("editModule").value = s.module || "";
      document.getElementById("editRemarks").value = s.remarks || "";
      document.getElementById("editModal").classList.remove("hidden");
      return;
    }

    const db = e.target.closest(".del-btn");
    if (db && confirm("Delete this candidate?")) {
      const id = db.getAttribute("data-del");
      const { error } = await window.dpSupabase.from("candidates").delete().eq("id", id);
      if (!error) {
        await loadCandidates();
      }
    }
  });

  document.getElementById("closeEditModal")?.addEventListener("click", function() {
    document.getElementById("editModal").classList.add("hidden");
  });

  document.getElementById("editForm")?.addEventListener("submit", async function(e) {
    e.preventDefault();
    const id = document.getElementById("editId").value;
    const payload = {
      id: id || ("DP-" + Math.floor(1000 + Math.random() * 9000)),
      full_name: document.getElementById("editName").value.trim(),
      mobile: document.getElementById("editMobile").value.trim(),
      email: document.getElementById("editEmail").value.trim(),
      course: "German A1 (Rs 6,000 / 2 Mos)",
      timing: "05:00 PM - 06:00 PM (Mon-Fri)",
      purpose: "Goethe-Zertifikat A1",
      progress: document.getElementById("editProgress").value,
      module: document.getElementById("editModule").value.trim(),
      remarks: document.getElementById("editRemarks").value.trim()
    };

    const { error } = id
      ? await window.dpSupabase.from("candidates").update(payload).eq("id", id)
      : await window.dpSupabase.from("candidates").insert([payload]);

    if (!error) {
      document.getElementById("editModal").classList.add("hidden");
      await loadCandidates();
    }
  });

  document.getElementById("exportCsvBtn")?.addEventListener("click", function() {
    if (!candidatesCache.length) return alert("No records to export.");
    const headers = ["ID", "Date", "Name", "Mobile", "Email", "Course", "Timing", "Purpose", "Progress", "Module", "Remarks"].join(",");
    const lines = [headers];
    for (let i = 0; i < candidatesCache.length; i++) {
      const s = candidatesCache[i];
      const cols = [s.id, s.timestamp, s.name, s.mobile, s.email, s.course, s.timing, s.purpose, s.progress, s.module, s.remarks]
        .map(function(v) { return '"' + String(v || "").replace(/"/g, '""') + '"'; });
      lines.push(cols.join(","));
    }
    const blob = new Blob([lines.join("\r\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "DeutschPulse_Candidates.csv";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  });
});
