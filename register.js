document.addEventListener("DOMContentLoaded", function() {
  var form = document.getElementById("registerForm");
  var levelEl = document.getElementById("regLevel");
  var slotEl = document.getElementById("regSlot");

  function syncTiming() {
    if (!levelEl || !slotEl) return;
    var selected = levelEl.options[levelEl.selectedIndex];
    if (selected && selected.getAttribute("data-timing")) {
      slotEl.value = selected.getAttribute("data-timing");
    }
  }

  if (levelEl && slotEl) {
    var params = new URLSearchParams(window.location.search);
    if (params.get("batch") === "jan2027") {
      levelEl.selectedIndex = 1;
    } else if (params.get("batch") === "evening") {
      levelEl.selectedIndex = 0;
    }
    syncTiming();
    levelEl.addEventListener("change", syncTiming);
  }

  if (!form) return;

  form.addEventListener("submit", function(e) {
    if (form.getAttribute("data-dp-ready") === "1") {
      form.removeAttribute("data-dp-ready");
      return;
    }

    e.preventDefault();

    var btn = document.getElementById("regBtn");
    var nameEl = document.getElementById("regName");
    var mobileEl = document.getElementById("regMobile");
    var emailEl = document.getElementById("regEmail");
    var goalEl = document.getElementById("regGoal");

    var name = nameEl ? nameEl.value.trim() : "";
    var mobile = mobileEl ? mobileEl.value.trim() : "";
    var email = emailEl ? emailEl.value.trim() : "";
    var level = levelEl ? levelEl.value : "German A1 (Rs 6,000 / 2 Mos)";
    var slot = slotEl ? slotEl.value : "05:00 PM - 06:00 PM (Mon-Fri)";
    var goal = goalEl ? goalEl.value : "Goethe-Zertifikat A1";

    if (!name || !mobile || !email) return;

    var studentId = "DP-" + Math.floor(1000 + Math.random() * 9000);

    var record = {
      id: studentId,
      full_name: name,
      mobile: mobile,
      email: email,
      course: level,
      timing: slot,
      purpose: goal,
      progress: "10%",
      module: "Week 1: German Phonetics and Greetings",
      remarks: "Enrolled for " + level + " | " + slot
    };

    var hidId = document.getElementById("hiddenStudentId");
    var hidSub = document.getElementById("hiddenSubject");
    if (hidId) hidId.value = studentId;
    if (hidSub) hidSub.value = "New DeutschPulse A1 Registration: " + name + " (" + studentId + ") - " + level;

    if (btn) {
      btn.disabled = true;
      btn.textContent = "Submitting Registration...";
    }

    var done = function() {
      var recId = document.getElementById("recId");
      var recName = document.getElementById("recName");
      var recMobile = document.getElementById("recMobile");
      var recEmail = document.getElementById("recEmail");
      var recCourse = document.getElementById("recCourse");
      var recTiming = document.getElementById("recTiming");
      var recBox = document.getElementById("receiptBox");

      if (recId) recId.textContent = studentId;
      if (recName) recName.textContent = name;
      if (recMobile) recMobile.textContent = mobile;
      if (recEmail) recEmail.textContent = email;
      if (recCourse) recCourse.textContent = level;
      if (recTiming) recTiming.textContent = slot;
      if (recBox) recBox.classList.remove("hidden");

      if (btn) {
        btn.disabled = false;
        btn.textContent = "Registered & Email Sent!";
        btn.classList.remove("bg-brand-gold", "hover:bg-brand-goldHover", "text-brand-navy");
        btn.classList.add("bg-emerald-600", "text-white");
      }

      form.setAttribute("data-dp-ready", "1");
      form.submit();
    };

    if (window.dpSupabase) {
      window.dpSupabase
        .from("candidates")
        .insert([record])
        .then(function(res) {
          if (res && res.error) {
            console.error("Supabase insert error:", res.error);
          }
          done();
        }, function(err) {
          console.error("Supabase network error:", err);
          done();
        });
    } else {
      done();
    }
  });

  var copyBtn = document.getElementById("copyBtn");
  if (copyBtn) {
    copyBtn.addEventListener("click", function() {
      var id = document.getElementById("recId") ? document.getElementById("recId").textContent : "";
      var name = document.getElementById("recName") ? document.getElementById("recName").textContent : "";
      var mobile = document.getElementById("recMobile") ? document.getElementById("recMobile").textContent : "";
      var email = document.getElementById("recEmail") ? document.getElementById("recEmail").textContent : "";
      var course = document.getElementById("recCourse") ? document.getElementById("recCourse").textContent : "";
      var timing = document.getElementById("recTiming") ? document.getElementById("recTiming").textContent : "";
      var text = "DeutschPulse A1 Registration | ID: " + id + " | Name: " + name + " | Mobile: " + mobile + " | Email: " + email + " | Course: " + course + " | Timing: " + timing + " | Tutor: P. Jayasree";
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text);
      }
      this.textContent = "Copied!";
    });
  }
});
