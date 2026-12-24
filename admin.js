var candidatesCache = [];
var ADMIN_USER = "jaya";
var ADMIN_PASS = "sree";
var SESSION_KEY = "deutschpulse_admin_logged_in";

function esc(t) {
  return String(t || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function formatDate(isoOrText) {
  if (!isoOrText) return "";
  var d = new Date(isoOrText);
  if (isNaN(d.getTime())) return String(isoOrText);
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
  var countEl = document.getElementById("totalCount");
  var tbody = document.getElementById("tableBody");
  if (countEl) countEl.textContent = list.length;
  if (!tbody) return;

  if (!list.length) {
    tbody.innerHTML = '<tr><td colspan="6" class="p-8 text-center text-slate-400">No candidates found.</td></tr>';
    return;
  }

  tbody.innerHTML = list.map(function(s) {
    return '<tr class="hover:bg-slate-900/50">' +
      '<td class="p-4"><span class="px-2 py-0.5 rounded bg-brand-gold/20 text-brand-gold font-mono text-xs font-bold">' + esc(s.id) + '</span><div class="text-[11px] text-slate-400 mt-1">' + esc(s.timestamp) + '</div></td>' +
      '<td class="p-4"><div class="font-bold text-white">' + esc(s.name) + '</div><div class="text-xs text-emerald-400">' + esc(s.mobile) + '</div><div class="text-xs text-slate-300">' + esc(s.email) + '</div><div class="text-[11px] text-brand-gold mt-0.5">' + esc(s.course) + '</div><div class="text-[11px] text-slate-400">' + esc(s.timing) + '</div></td>' +
      '<td class="p-4 text-xs text-slate-300">' + esc(s.purpose) + '</td>' +
      '<td class="p-4"><span class="px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-400 font-mono text-xs font-bold">' + esc(s.progress) + '</span></td>' +
      '<td class="p-4 text-xs"><div class="text-brand-gold font-semibold">' + esc(s.module) + '</div><div class="text-slate-400 mt-1">' + esc(s.remarks) + '</div></td>' +
      '<td class="p-4 text-center space-x-1"><button type="button" data-edit="' + esc(s.id) + '" class="edit-btn px-2.5 py-1 rounded bg-brand-gold text-brand-navy font-bold text-xs">Edit</button><button type="button" data-del="' + esc(s.id) + '" class="del-btn px-2.5 py-1 rounded bg-red-500/20 text-red-300 font-bold text-xs">Del</button></td>' +
      '</tr>';
  }).join("");
}

function loadCandidates() {
  if (!window.dpSupabase) return;
  window.dpSupabase
    .from("candidates")
    .select("*")
    .order("created_at", { ascending: false })
    .then(function(res) {
      if (res.error) {
        console.error("Supabase select error:", res.error);
        return;
      }
      candidatesCache = (res.data || []).map(normalizeRow);
      var searchEl = document.getElementById("searchInput");
      var q = searchEl ? searchEl.value.toLowerCase() : "";
      var filtered = q
        ? candidatesCache.filter(function(s) {
            return (s.name + s.mobile + s.email + s.id + s.course + s.purpose).toLowerCase().indexOf(q) !== -1;
          })
        : candidatesCache;
      render(filtered);
    });
}

function showDashboard() {
  var gate = document.getElementById("loginGate");
  var dash = document.getElementById("dashboardView");
  if (gate) gate.classList.add("hidden");
  if (dash) dash.classList.remove("hidden");
  loadCandidates();
}

function showLogin() {
  var gate = document.getElementById("loginGate");
  var dash = document.getElementById("dashboardView");
  if (dash) dash.classList.add("hidden");
  if (gate) gate.classList.remove("hidden");
}

document.addEventListener("DOMContentLoaded", function() {
  try {
    if (sessionStorage.getItem(SESSION_KEY) === "1") {
      showDashboard();
    }
  } catch (_) {}

  var loginForm = document.getElementById("adminLoginForm");
  if (loginForm) {
    loginForm.addEventListener("submit", function(e) {
      e.preventDefault();
      var uEl = document.getElementById("adminUser");
      var pEl = document.getElementById("adminPass");
      var err = document.getElementById("loginErr");
      var u = uEl ? uEl.value.trim().toLowerCase() : "";
      var p = pEl ? pEl.value : "";

      if (u === ADMIN_USER && p === ADMIN_PASS) {
        try { sessionStorage.setItem(SESSION_KEY, "1"); } catch (_) {}
        if (err) err.classList.add("hidden");
        showDashboard();
      } else if (err) {
        err.textContent = "Invalid username or password.";
        err.classList.remove("hidden");
      }
    });
  }

  var logoutBtn = document.getElementById("logoutBtn");
  if (logoutBtn) {
    logoutBtn.addEventListener("click", function() {
      try { sessionStorage.removeItem(SESSION_KEY); } catch (_) {}
      var pEl = document.getElementById("adminPass");
      if (pEl) pEl.value = "";
      showLogin();
    });
  }

  var searchInput = document.getElementById("searchInput");
  if (searchInput) {
    searchInput.addEventListener("keyup", function() {
      var q = this.value.toLowerCase();
      render(candidatesCache.filter(function(s) {
        return (s.name + s.mobile + s.email + s.id + s.course + s.purpose).toLowerCase().indexOf(q) !== -1;
      }));
    });
  }

  var addManualBtn = document.getElementById("addManualBtn");
  if (addManualBtn) {
    addManualBtn.addEventListener("click", function() {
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
  }

  var tableBody = document.getElementById("tableBody");
  if (tableBody) {
    tableBody.addEventListener("click", function(e) {
      var eb = e.target.closest(".edit-btn");
      if (eb) {
        var editTargetId = eb.getAttribute("data-edit");
        var s = null;
        for (var i = 0; i < candidatesCache.length; i++) {
          if (candidatesCache[i].id === editTargetId) {
            s = candidatesCache[i];
            break;
          }
        }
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

      var db = e.target.closest(".del-btn");
      if (db && confirm("Delete this candidate?") && window.dpSupabase) {
        var delId = db.getAttribute("data-del");
        window.dpSupabase
          .from("candidates")
          .delete()
          .eq("id", delId)
          .then(function(res) {
            if (!res.error) {
              loadCandidates();
            }
          });
      }
    });
  }

  var closeEditModal = document.getElementById("closeEditModal");
  if (closeEditModal) {
    closeEditModal.addEventListener("click", function() {
      document.getElementById("editModal").classList.add("hidden");
    });
  }

  var editForm = document.getElementById("editForm");
  if (editForm) {
    editForm.addEventListener("submit", function(e) {
      e.preventDefault();
      if (!window.dpSupabase) return;
      var id = document.getElementById("editId").value;
      var existing = null;
      if (id) {
        for (var i = 0; i < candidatesCache.length; i++) {
          if (candidatesCache[i].id === id) {
            existing = candidatesCache[i];
            break;
          }
        }
      }

      var payload = {
        id: id || ("DP-" + Math.floor(1000 + Math.random() * 9000)),
        full_name: document.getElementById("editName").value.trim(),
        mobile: document.getElementById("editMobile").value.trim(),
        email: document.getElementById("editEmail").value.trim(),
        course: existing ? existing.course : "German A1 (Rs 6,000 / 2 Mos)",
        timing: existing ? existing.timing : "05:00 PM - 06:00 PM (Mon-Fri)",
        purpose: existing ? existing.purpose : "Goethe-Zertifikat A1",
        progress: document.getElementById("editProgress").value,
        module: document.getElementById("editModule").value.trim(),
        remarks: document.getElementById("editRemarks").value.trim()
      };

      var req = id
        ? window.dpSupabase.from("candidates").update(payload).eq("id", id)
        : window.dpSupabase.from("candidates").insert([payload]);

      req.then(function(res) {
        if (!res.error) {
          document.getElementById("editModal").classList.add("hidden");
          loadCandidates();
        }
      });
    });
  }

  var exportCsvBtn = document.getElementById("exportCsvBtn");
  if (exportCsvBtn) {
    exportCsvBtn.addEventListener("click", function() {
      if (!candidatesCache.length) return alert("No records to export.");
      var headers = ["ID", "Date", "Name", "Mobile", "Email", "Course", "Timing", "Purpose", "Progress", "Module", "Remarks"].join(",");
      var lines = [headers];
      for (var i = 0; i < candidatesCache.length; i++) {
        var s = candidatesCache[i];
        var cols = [s.id, s.timestamp, s.name, s.mobile, s.email, s.course, s.timing, s.purpose, s.progress, s.module, s.remarks]
          .map(function(v) { return '"' + String(v || "").replace(/"/g, '""') + '"'; });
        lines.push(cols.join(","));
      }
      var blob = new Blob([lines.join("\r\n")], { type: "text/csv;charset=utf-8;" });
      var url = URL.createObjectURL(blob);
      var a = document.createElement("a");
      a.href = url;
      a.download = "DeutschPulse_Candidates.csv";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    });
  }
});
