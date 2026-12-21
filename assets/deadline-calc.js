/* Newbound: Colorado new-resident deadline calculator.
   Rules: residency = employed in CO, own/operate a CO business, or 90 consecutive days living here;
   license transfer within 30 days and title/registration within 90 days of residency (Colorado DMV);
   gasoline emissions program covers all or part of nine Front Range counties, model years 2020 and newer
   exempt (CDPHE, as of December 2026); online voter registration through the 8th day before Election Day
   (Colorado Secretary of State). Client-side only. */
(function () {
  "use strict";
  var root = document.getElementById("deadline-calc");
  if (!root) { return; }
  var PROGRAM = { adams: 1, arapahoe: 1, boulder: 1, broomfield: 1, denver: 1, douglas: 1, jefferson: 1, larimer: 1, weld: 1 };
  var EXEMPT_FROM = 2020;

  function $(id) { return document.getElementById(id); }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) { e.className = cls; } if (text !== undefined) { e.textContent = text; } return e; }
  function clear(n) { while (n.firstChild) { n.removeChild(n.firstChild); } }
  function parse(v) { return v ? new Date(v + "T12:00:00") : null; }
  function plus(d, n) { var x = new Date(d.getFullYear(), d.getMonth(), d.getDate(), 12); x.setDate(x.getDate() + n); return x; }
  function nice(d) { return d.toLocaleDateString("en-US", { weekday: "short", month: "long", day: "numeric", year: "numeric" }); }
  function short(d) { return d.toLocaleDateString("en-US", { month: "short", day: "numeric" }); }
  function iso(d) { return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }

  function syncTrigger() {
    var t = (root.querySelector("input[name=dc-trigger]:checked") || {}).value;
    $("dc-job-wrap").hidden = t !== "job";
  }
  root.addEventListener("change", function (e) { if (e.target && e.target.name === "dc-trigger") { syncTrigger(); } });

  var list = $("dc-vehicles"), n = 0;
  function addVehicle() {
    if (n >= 4) { return; }
    n++;
    var row = el("div", "dc-veh");
    var a = el("div"), b = el("div");
    var la = el("label", "", "Vehicle " + n + " model year"); la.htmlFor = "dc-year-" + n;
    var ia = el("input"); ia.type = "text"; ia.inputMode = "numeric"; ia.maxLength = 4; ia.id = "dc-year-" + n; ia.className = "dc-year"; ia.autocomplete = "off";
    a.appendChild(la); a.appendChild(ia);
    var lb = el("label", "", "Fuel"); lb.htmlFor = "dc-fuel-" + n;
    var sb = el("select"); sb.id = "dc-fuel-" + n; sb.className = "dc-fuel";
    [["gas", "Gasoline"], ["hybrid", "Hybrid"], ["diesel", "Diesel"], ["electric", "Fully electric"]].forEach(function (o) { var op = el("option", "", o[1]); op.value = o[0]; sb.appendChild(op); });
    b.appendChild(lb); b.appendChild(sb);
    row.appendChild(a); row.appendChild(b); list.appendChild(row);
    if (n >= 4) { $("dc-addveh").hidden = true; }
    return ia;
  }
  addVehicle();
  $("dc-addveh").addEventListener("click", function () { var i = addVehicle(); if (i) { i.focus(); } });

  var last = null;
  function run() {
    var msg = $("dc-msg"); msg.textContent = "";
    var arrive = parse($("dc-arrive").value);
    if (!arrive) { msg.textContent = "Add the date you arrive in Colorado."; $("dc-arrive").focus(); return; }
    var trig = (root.querySelector("input[name=dc-trigger]:checked") || {}).value || "job";
    var res, resWhy;
    if (trig === "job") {
      var job = parse($("dc-job").value) || arrive;
      res = job < arrive ? arrive : job; resWhy = "Your Colorado job makes you a resident from your first day of work here.";
      if (job < arrive) { resWhy = "You are already employed in Colorado, so residency starts when you arrive."; }
    } else if (trig === "business") { res = arrive; resWhy = "Owning or operating a Colorado business makes you a resident right away."; }
    else { res = plus(arrive, 90); resWhy = "With no Colorado job or business, residency starts after 90 consecutive days living here."; }

    var county = $("dc-county").value, inProgram = !!PROGRAM[county];
    var items = [];
    function add(d, title, body, kind) { items.push({ d: d, title: title, body: body, kind: kind || "do" }); }

    add(arrive, "You arrive", "Start utilities in your name now. A utility bill or signed lease becomes your proof of Colorado address.", "info");
    add(arrive, "Book your driver license appointment", "Pre-register online as a first-time Colorado applicant, then book a separate appointment. All applicants need one.", "do");
    add(res, "Residency starts", resWhy, "info");
    add(plus(res, 30), "Deadline: transfer your driver license", "Bring proof of identity and lawful presence, your Social Security number, and proof of Colorado address: two proofs for a REAL ID, one for a standard card.", "due");

    var needTest = [], years = [];
    Array.prototype.forEach.call(list.querySelectorAll(".dc-veh"), function (row, i) {
      var y = parseInt(row.querySelector(".dc-year").value, 10), f = row.querySelector(".dc-fuel").value;
      if (!y && i > 0) { return; }
      years.push((y || "?") + " " + f);
      if (inProgram && (f === "gas" || f === "hybrid") && y && y < EXEMPT_FROM) { needTest.push(y + " " + (f === "hybrid" ? "hybrid" : "gas vehicle")); }
      if (inProgram && (f === "gas" || f === "hybrid") && !y) { needTest.push("vehicle " + (i + 1) + " (add the model year to check)"); }
    });
    var anyDiesel = Array.prototype.some.call(list.querySelectorAll(".dc-fuel"), function (s) { return s.value === "diesel"; });

    if (needTest.length) {
      add(plus(res, 60), "Target: emissions test and VIN verification", "Your county is in the Front Range emissions program (all or part of it), and gasoline model years before " + EXEMPT_FROM + " must pass a test before registration: " + needTest.join("; ") + ". Doing the VIN check at the same station visit saves a trip. Day 60 leaves room for a repair and retest.", "do");
    } else {
      add(plus(res, 45), "Get the VIN verified", "Out-of-state vehicles need form DR 2698 before the first Colorado registration, unless brand new. Law enforcement, a licensed Colorado dealer or an emissions station can do it." + (inProgram ? " No gasoline emissions test flagged for the model years you entered." : ""), "do");
    }
    if (anyDiesel) { add(plus(res, 45), "Check the diesel rules", "Diesel vehicles have their own testing program in parts of the Front Range. See our emissions guide before your county visit.", "info"); }
    add(plus(res, 90), "Deadline: title and register your vehicles", "At your county motor vehicle office: title or lender details, ID, form DR 2504 and a residency document, Colorado insurance, form DR 2395, and the VIN form.", "due");

    var el8 = parse($("dc-election").value);
    if (el8) {
      var by = plus(el8, -8);
      add(by, "Register to vote online for a mail ballot", "GoVoteColorado.gov accepts new registrations and address updates through the 8th day before Election Day. Miss it and you can still register in person at a voter service and polling center through Election Day.", by < arrive ? "info" : "due");
    } else {
      add(plus(res, 30), "Register to vote", "Once you have a Colorado license or ID, register at GoVoteColorado.gov; you can also use the last four digits of your Social Security number.", "do");
    }
    items.sort(function (a, b) { return a.d - b.d; });

    var out = $("dc-out"); clear(out); out.hidden = false;
    out.appendChild(el("h3", "", "Your Colorado deadlines"));
    out.appendChild(el("p", "dc-sub", "Residency starts " + nice(res) + "." + (county ? "" : " Pick your county to check emissions.")));
    var ol = el("ol", "dc-line");
    var today = new Date(); today = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 12);
    items.forEach(function (it) {
      var li = el("li", "dc-" + it.kind + (it.d < today ? " dc-past" : ""));
      var badge = el("span", "dc-date"); badge.appendChild(el("b", "", short(it.d))); badge.appendChild(el("small", "", String(it.d.getFullYear())));
      var body = el("div"); body.appendChild(el("strong", "", it.title)); body.appendChild(el("p", "", it.body));
      li.appendChild(badge); li.appendChild(body); ol.appendChild(li);
    });
    out.appendChild(ol);
    out.appendChild(el("p", "dc-small", "General information, not legal advice. Dates are counted in calendar days from the dates you entered; confirm anything close to the line with the DMV or your county clerk."));
    last = { arrive: iso(arrive), res: iso(res), lic: iso(plus(res, 30)), reg: iso(plus(res, 90)), county: county && county !== "other" ? $("dc-county").options[$("dc-county").selectedIndex].text : "", test: needTest.length > 0, veh: years.join(", ") };
    $("dc-actions").hidden = false;
    out.focus();
  }
  $("dc-run").addEventListener("click", run);
  $("dc-print").addEventListener("click", function () { document.documentElement.classList.add("dc-printing"); window.print(); });
  window.addEventListener("afterprint", function () { document.documentElement.classList.remove("dc-printing"); });
  $("dc-send").addEventListener("click", function () {
    if (!last) { run(); } if (!last) { return; }
    var note = "New resident plan: arriving " + last.arrive + (last.county ? ", " + last.county + " County" : "") + "; license by " + last.lic + "; vehicle registration by " + last.reg + (last.test ? "; emissions test needed" : "") + ". Please quote my move to Colorado.";
    var form = document.querySelector("form[data-lead]"); if (!form) { return; }
    var nt = form.elements.notes; if (nt) { nt.value = nt.value ? (nt.value + " | " + note).slice(0, 600) : note.slice(0, 600); }
    var card = document.getElementById("quote"); if (card) { card.scrollIntoView({ behavior: "smooth", block: "start" }); }
    var nm = form.elements.name; if (nm) { setTimeout(function () { nm.focus({ preventScroll: true }); }, 400); }
    $("dc-sent").hidden = false;
  });
  syncTrigger();
})();
