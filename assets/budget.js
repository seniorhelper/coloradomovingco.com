/* Denver first-year monthly budget builder. Every number comes from the visitor's own inputs;
   the quick-fill buttons only paste sourced figures shown on the page. Nothing leaves the browser. */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var run = $("bb-run");
  if (!run) { return; }
  var last = null;
  var LINES = [["bb-rent", "Rent"], ["bb-util", "Utilities"], ["bb-net", "Internet and phone"], ["bb-ins", "Renters insurance"], ["bb-trans", "Getting around"], ["bb-food", "Groceries and eating out"], ["bb-debt", "Debt and loan payments"], ["bb-other", "Everything else"], ["bb-save", "Savings goal"]];
  function num(id) { var v = $(id).value.replace(/[$,\s]/g, ""); if (v === "") { return 0; } var n = Number(v); return isFinite(n) && n >= 0 ? n : NaN; }
  function money(n) { return (n < 0 ? "-$" : "$") + Math.abs(Math.round(n)).toLocaleString("en-US"); }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) { e.className = cls; } if (text != null) { e.textContent = text; } return e; }

  Array.prototype.forEach.call(document.querySelectorAll("[data-fill]"), function (b) {
    b.addEventListener("click", function () {
      var t = $(b.getAttribute("data-fill")); if (!t) { return; }
      t.value = b.getAttribute("data-value"); t.focus();
    });
  });

  function render() {
    var msg = $("bb-msg"); msg.textContent = "";
    var take = num("bb-take"), gross = num("bb-gross"), conc = num("bb-conc");
    if (isNaN(take) || isNaN(gross) || isNaN(conc)) { msg.textContent = "Use numbers only, like 4200."; return; }
    if (!take) { msg.textContent = "Enter your monthly take-home pay to see the result."; $("bb-take").focus(); return; }
    var spend = 0, parts = [], bad = false;
    LINES.forEach(function (l) { var v = num(l[0]); if (isNaN(v)) { bad = true; } else if (v) { parts.push([l[1], v]); spend += v; } });
    if (bad) { msg.textContent = "Use numbers only, like 4200."; return; }
    var rent = num("bb-rent"), opt = $("bb-opt").checked ? 5.75 : 0;
    var netRent = Math.max(0, rent - conc);
    spend = spend - rent + netRent + opt;
    var left = take - spend;
    var out = $("bb-out"); out.textContent = ""; out.hidden = false;
    out.appendChild(el("h3", "", "Your Denver month"));
    out.appendChild(el("p", "tk-big", (left >= 0 ? "Left over: " : "Short by: ") + money(Math.abs(left))));
    out.appendChild(el("p", "tk-note", "Take-home " + money(take) + " minus planned spending " + money(spend) + (conc ? " (rent counted after your " + money(conc) + " monthly concession)" : "") + "."));
    if (rent) {
      var share = netRent / take, pct = Math.round(share * 100);
      var m = el("div", "tk-meter" + (share > 0.4 ? " over" : share > 0.3 ? " warn" : "")), s = el("span");
      m.setAttribute("role", "img"); m.setAttribute("aria-label", "Rent is " + pct + " percent of take-home pay");
      m.appendChild(s); out.appendChild(el("p", "", "Rent is " + pct + "% of your take-home pay.")); out.appendChild(m);
      setTimeout(function () { s.style.width = Math.min(100, pct) + "%"; }, 30);
      if (gross) {
        var g = Math.round(netRent / gross * 100);
        out.appendChild(el("p", "", "Against gross income it is " + g + "%. " + (g > 30 ? "That is above the 30 percent line used to define a housing cost burden, which about half of Colorado renters are over." : "That is within the 30 percent line used to define a housing cost burden.")));
      }
    }
    var wrap = el("div", "table-wrap"), t = el("table", "tk-res"), tb = el("tbody");
    parts.forEach(function (p) {
      var v = p[0] === "Rent" ? netRent : p[1];
      var tr = el("tr"); tr.appendChild(el("td", "", p[0] + (p[0] === "Rent" && conc ? " (after concession)" : ""))); tr.appendChild(el("td", "n", money(v))); tb.appendChild(tr);
    });
    if (opt) { var tr2 = el("tr"); tr2.appendChild(el("td", "", "Denver occupational privilege tax (employee share)")); tr2.appendChild(el("td", "n", "$5.75")); tb.appendChild(tr2); }
    t.appendChild(tb); wrap.appendChild(t); out.appendChild(wrap);
    var tips = [];
    if (left < 0) { tips.push("The plan runs short. Rent is the biggest lever: a lease with a concession, a roommate, or a suburb on a light rail line changes the math faster than trimming small lines."); }
    if (!num("bb-util")) { tips.push("Utilities are blank. Ask the landlord or seller for the last 12 months of bills for the unit; Denver winters and summers swing them a lot."); }
    if (!num("bb-save")) { tips.push("No savings line yet. A first year in a new city usually brings surprise costs such as deposits, car registration and furniture."); }
    tips.forEach(function (x) { out.appendChild(el("p", "tk-note", x)); });
    last = { take: take, spend: spend, left: left, rent: netRent };
    $("bb-actions").hidden = false;
    out.focus();
  }

  run.addEventListener("click", render);
  $("bb-print").addEventListener("click", function () { if (!last) { render(); } if (last) { window.print(); } });
  $("bb-send").addEventListener("click", function () {
    if (!last) { render(); } if (!last) { return; }
    var note = "Moving to Denver on a budget: planned rent " + money(last.rent) + "/mo. Looking for a mover quote that fits the plan.";
    var form = document.querySelector("form[data-lead]"); if (!form) { return; }
    var nt = form.elements.notes; if (nt) { nt.value = nt.value ? (nt.value + " | " + note).slice(0, 600) : note.slice(0, 600); }
    var card = $("quote"); if (card) { card.scrollIntoView({ behavior: "smooth", block: "start" }); }
    var nm = form.elements.name; if (nm) { setTimeout(function () { nm.focus({ preventScroll: true }); }, 400); }
    $("bb-sent").hidden = false;
  });
})();
