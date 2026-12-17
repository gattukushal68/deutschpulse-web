document.addEventListener("DOMContentLoaded", function() {
  const form = document.getElementById("registerForm");
  if (!form || !window.dpSupabase) return;

  form.addEventListener("submit", async function(e) {
    if (form.dataset.dpReady === "1") {
      form.dataset.dpReady = "";
      return;
    }

    e.preventDefault();

    const btn = document.getElementById("regBtn");
    const nameEl = document.getElementById("regName");
    const mobileEl = document.getElementById("regMobile");
    const emailEl = document.getElementById("regEmail");
    const levelEl = document.getElementById("regLevel");
    const slotEl = document.getElementById("regSlot");
    const goalEl = document.getElementById("regGoal");

    const name = nameEl ? nameEl.value.trim() : "";
    const mobile = mobileEl ? mobileEl.value.trim() : "";
    const email = emailEl ? emailEl.value.trim() : "";
    const level = levelEl ? levelEl.value : "German A1 (Rs 6,000 / 2 Mos)";
    const slot = slotEl ? slotEl.value : "05:00 PM - 06:00 PM (Mon-Fri)";
    const goal = goalEl ? goalEl.value : "Goethe-Zertifikat A1";

    if (!name || !mobile || !email) return;

    const studentId = "DP-" + Math.floor(1000 + Math.random() * 9000);
    const timestamp = new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" });

    const record = {
      id: studentId,
      full_name: name,
      mobile: mobile,
      email: email,
      course: level,
      timing: slot,
      purpose: goal,
      progress: "10%",
      module: "Week 1: German Phonetics and Greetings",
      remarks: "Enrolled for 05:00 PM - 06:00 PM IST Goethe A1 Batch."
    };

    const hidId = document.getElementById("hiddenStudentId");
    const hidSub = document.getElementById("hiddenSubject");
    if (hidId) hidId.value = studentId;
    if (hidSub) hidSub.value = "New DeutschPulse A1 Registration: " + name + " (" + studentId + ")";

    if (btn) {
      btn.disabled = true;
      btn.textContent = "Saving Registration...";
    }

    const { error } = await window.dpSupabase.from("candidates").insert([record]);

    try {
      const cached = JSON.parse(localStorage.getItem(KEY_STUDENTS_CACHE) || "[]");
      cached.unshift({
        id: studentId,
        timestamp: timestamp,
        name: name,
        mobile: mobile,
        email: email,
        course: level,
        timing: slot,
        purpose: goal,
        progress: record.progress,
        module: record.module,
        remarks: record.remarks
      });
      localStorage.setItem(KEY_STUDENTS_CACHE, JSON.stringify(cached));
    } catch (_) {}

    const recId = document.getElementById("recId");
    const recName = document.getElementById("recName");
    const recMobile = document.getElementById("recMobile");
    const recEmail = document.getElementById("recEmail");
    const recBox = document.getElementById("receiptBox");

    if (recId) recId.textContent = studentId;
    if (recName) recName.textContent = name;
    if (recMobile) recMobile.textContent = mobile;
    if (recEmail) recEmail.textContent = email;
    if (recBox) recBox.classList.remove("hidden");

    if (btn) {
      btn.disabled = false;
      btn.textContent = error ? "Saved Locally (Check Supabase)" : "Registered & Email Sent!";
      btn.classList.remove("bg-brand-gold", "hover:bg-brand-goldHover", "text-brand-navy");
      btn.classList.add("bg-emerald-600", "text-white");
    }

    form.dataset.dpReady = "1";
    form.submit();
  });

  const copyBtn = document.getElementById("copyBtn");
  if (copyBtn) {
    copyBtn.addEventListener("click", function() {
      const id = document.getElementById("recId") ? document.getElementById("recId").textContent : "";
      const name = document.getElementById("recName") ? document.getElementById("recName").textContent : "";
      const mobile = document.getElementById("recMobile") ? document.getElementById("recMobile").textContent : "";
      const email = document.getElementById("recEmail") ? document.getElementById("recEmail").textContent : "";
      const text = "DeutschPulse A1 Registration | ID: " + id + " | Name: " + name + " | Mobile: " + mobile + " | Email: " + email + " | Timing: 5:00 PM - 6:00 PM IST | Tutor: P. Jayasree";
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text);
      }
      this.textContent = "Copied!";
    });
  }
});
