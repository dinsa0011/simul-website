// Early-access form: sends only the email (plus the empty "website" trap field) to the Simul engine.
// The website holds no database key; the engine does the saving.
(function () {
  var ENDPOINT = "https://trip-saver-engine.fly.dev/api/waitlist";
  var EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  var FAIL = "Something went wrong. Please try again, or email hello@simultravel.com.";

  function setStatus(el, text, kind) {
    el.textContent = text;
    el.className = "form-status" + (kind ? " " + kind : "");
  }

  document.querySelectorAll("form.waitlist").forEach(function (form) {
    var input = form.querySelector('input[name="email"]');
    var trap = form.querySelector('input[name="website"]');
    var button = form.querySelector('button[type="submit"]');
    var status = form.querySelector(".form-status");
    if (status && !status.id) status.id = input.id + "-status";
    input.setAttribute("aria-describedby", status.id);

    input.addEventListener("input", function () {
      if (input.getAttribute("aria-invalid") === "true") {
        input.removeAttribute("aria-invalid");
        setStatus(status, "");
      }
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var email = input.value.trim();
      if (!EMAIL.test(email) || email.length > 254) {
        input.setAttribute("aria-invalid", "true");
        setStatus(status, "Please enter a valid email address, like name@example.com.", "err");
        input.focus();
        return;
      }
      input.removeAttribute("aria-invalid");
      button.disabled = true;
      setStatus(status, "Sending…");

      fetch(ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email, website: trap ? trap.value : "" })
      })
        .then(function (res) {
          if (res.status === 429) throw new Error("Too many tries. Please wait a bit and try again.");
          if (!res.ok) throw new Error(FAIL);
          setStatus(status, "You're on the list.", "ok");
          form.reset();
        })
        .catch(function (err) {
          // Network/CORS failures have their own browser text; only show our own messages.
          var msg = err && err.message;
          setStatus(status, msg && msg.indexOf("try again") !== -1 ? msg : FAIL, "err");
        })
        .then(function () {
          button.disabled = false;
        });
    });
  });
})();
