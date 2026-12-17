document.addEventListener("DOMContentLoaded", function() {
  var form = document.getElementById("registerForm");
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
    var levelEl = document.getElementById("regLevel");
    var slotEl = document.getElementById("regSlot");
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
      remarks: "Enrolled for 05:00 PM - 06:00 PM IST Goethe A1 Batch."
    };

    var hidId = document.getElementById("hiddenStudentId");
    var hidSub = document.getElementById("hiddenSubject");
    if (hidId) hidId.value = studentId;
    if (hidSub) hidSub.value = "New DeutschPulse A1 Registration: " + name + " (" + studentId + ")";

    if (btn) {
      btn.disabled = true;
      btn.textContent = "Submitting Registration...";
    }

    var finishSubmission = function() {
      var recId = document.getElementById("recId");
      var recName = document.getElementById("recName");
      var recMobile = document.getElementById("recMobile");
      var recEmail = document.getElementById("recEmail");
      var recBox = document.getElementById("receiptBox");

      if (recId) recId.textContent = studentId;
      if (recName) recName.textContent = name;
      if (recMobile) recMobile.textContent = mobile;
      if (recEmail) recEmail.textContent = email;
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
            console.error("Supabase insert failed:", res.error);
          }
          finishSubmission();
        }, function(err) {
          console.error("Supabase request error:", err);
          finishSubmission();
        });
    } else {
      finishSubmission();
    }
  });

  var copyBtn = document.getElementById("copyBtn");
  if (copyBtn) {
    copyBtn.addEventListener("click", function() {
      var id = document.getElementById("recId") ? document.getElementById("recId").textContent : "";
      var name = document.getElementById("recName") ? document.getElementById("recName").textContent : "";
      var mobile = document.getElementById("recMobile") ? document.getElementById("recMobile").textContent : "";
      var email = document.getElementById("recEmail") ? document.getElementById("recEmail").textContent : "";
      var text = "DeutschPulse A1 Registration | ID: " + id + " | Name: " + name + " | Mobile: " + mobile + " | Email: " + email + " | Timing: 5:00 PM - 6:00 PM IST | Tutor: P. Jayasree";
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text);
      }
      this.textContent = "Copied!";
    });
  }
});
