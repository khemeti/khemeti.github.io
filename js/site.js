(function () {
  // ----- mobile menu -----
  var btn = document.getElementById("menu-btn");
  var nav = document.getElementById("site-nav");
  function setMenu(open) {
    nav.classList.toggle("open", open);
    btn.setAttribute("aria-expanded", open ? "true" : "false");
    btn.querySelector("span").textContent = open ? "Close" : "Menu";
    document.documentElement.classList.toggle("menu-open", open);
  }
  btn.addEventListener("click", function () { setMenu(!nav.classList.contains("open")); });
  nav.addEventListener("click", function (e) { if (e.target.closest("a")) setMenu(false); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") setMenu(false); });

  // ----- a line under the header once the page has moved -----
  var head = document.querySelector(".site-header");
  function stuck() { head.classList.toggle("stuck", window.scrollY > 8); }
  window.addEventListener("scroll", stuck, { passive: true }); stuck();

  // ----- phones: long lists start closed -----
  if (window.matchMedia("(max-width: 700px)").matches) {
    document.querySelectorAll("details.more").forEach(function (d) { d.open = false; });
    var goal = location.hash.length > 1 && document.getElementById(location.hash.slice(1));
    if (goal) goal.scrollIntoView();
  }

  // ----- menu and footer links: scroll inside the page -----
  document.addEventListener("click", function (e) {
    var a = e.target.closest('a[href^="#"]');
    if (!a) return;
    var id = a.getAttribute("href").slice(1);
    var smooth = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
    if (id === "top") { e.preventDefault(); window.scrollTo({ top: 0, behavior: smooth }); return; }
    var target = document.getElementById(id);
    if (!target) return;
    e.preventDefault();
    target.scrollIntoView({ behavior: smooth, block: "start" });
    try { history.replaceState(null, "", "#" + id); } catch (err) {}
  });

  // ----- highlight the section in view -----
  var links = {};
  nav.querySelectorAll('a[href^="#"]').forEach(function (a) { links[a.getAttribute("href").slice(1)] = a; });
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var key = en.target.getAttribute("data-nav") || en.target.id;
        Object.keys(links).forEach(function (k) { links[k].removeAttribute("aria-current"); });
        if (links[key]) links[key].setAttribute("aria-current", "true");
      });
    }, { rootMargin: "-40% 0px -55% 0px" });
    document.querySelectorAll("main > section").forEach(function (s) { io.observe(s); });
  }

  // ----- phone contact bar: hide it while the contact section is on screen -----
  var quick = document.getElementById("quick");
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (en) {
      quick.classList.toggle("away", en[0].isIntersecting);
    }, { rootMargin: "0px 0px -25% 0px" }).observe(document.getElementById("contact"));
  }

  // ----- enquiry message: written here, sent by the visitor from WhatsApp or e-mail -----
  var form = document.getElementById("enquiry-form");
  var status = document.getElementById("enq-status");
  var preview = document.getElementById("enq-preview");
  var ADDRESS = "khemeticorp@gmail.com";
  var PHONE = "250784709261";
  var NEEDED = [
    ["enq-name", "err-name", "Add your name."],
    ["enq-reply", "err-reply", "Add a phone number or e-mail so we can answer."],
    ["enq-site", "err-site", "Tell us where the site is."]
  ];
  function el(id) { return document.getElementById(id); }
  function val(id) { return el(id).value.trim(); }
  function mark(row) {
    var ok = val(row[0]) !== "";
    if (ok) el(row[0]).removeAttribute("aria-invalid"); else el(row[0]).setAttribute("aria-invalid", "true");
    el(row[1]).textContent = ok ? "" : row[2];
    return ok;
  }
  function complete() {
    var missing = NEEDED.filter(function (row) { return !mark(row); });
    if (missing.length) el(missing[0][0]).focus();
    return missing.length === 0;
  }
  function message() {
    var lines = [
      "Hello KHEMETI Ltd,",
      "I would like a quotation for the following work.",
      "",
      "Type of work: " + val("enq-work"),
      "Site location: " + val("enq-site")
    ];
    if (val("enq-notes")) lines.push("Details: " + val("enq-notes"));
    lines.push("", "Name: " + val("enq-name"));
    if (val("enq-org")) lines.push("Company: " + val("enq-org"));
    lines.push("Reply to: " + val("enq-reply"));
    return lines.join("\n");
  }
  function copyText(text) {
    function manual() {
      preview.hidden = false;
      preview.value = text;
      preview.focus();
      preview.select();
      status.textContent = "Copy the text below and send it to " + ADDRESS + ".";
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        status.textContent = "Copied. Paste it into an e-mail to " + ADDRESS + ".";
      }, manual);
    } else { manual(); }
  }
  form.addEventListener("input", function (e) {
    if (e.target.getAttribute("aria-invalid")) {
      NEEDED.forEach(function (row) { if (row[0] === e.target.id) mark(row); });
    }
    if (!preview.hidden) preview.value = message();
  });
  form.addEventListener("submit", function (e) { e.preventDefault(); });
  form.addEventListener("click", function (e) {
    var b = e.target.closest("[data-send]");
    if (!b) return;
    status.textContent = "";
    if (!complete()) return;
    var text = message();
    var subject = encodeURIComponent("Site investigation enquiry: " + val("enq-site"));
    var body = encodeURIComponent(text);
    var via = b.getAttribute("data-send");
    if (via === "whatsapp") {
      window.open("https://wa.me/" + PHONE + "?text=" + body, "_blank", "noopener");
      status.textContent = "WhatsApp opens with your message. Press send there.";
    } else if (via === "gmail") {
      window.open("https://mail.google.com/mail/?view=cm&fs=1&to=" + ADDRESS + "&su=" + subject + "&body=" + body, "_blank", "noopener");
      status.textContent = "Gmail opens with your message. Press send there.";
    } else if (via === "copy") {
      copyText(text);
    } else {
      window.location.href = "mailto:" + ADDRESS + "?subject=" + subject + "&body=" + encodeURIComponent(text.replace(/\n/g, "\r\n"));
      status.textContent = "Your e-mail app opens with the message. If nothing opened, use Gmail or copy the message.";
    }
  });
})();
