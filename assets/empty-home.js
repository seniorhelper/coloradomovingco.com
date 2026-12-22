/* Newbound: empty-home packing planner. Builds a packing list for the days between arriving and
   the moving truck's delivery. The quantities are simple planning rules, all listed on the page.
   Runs in the browser only: nothing is stored or sent. */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var run = $("bf-run");
  if (!run) { return; }
  var UNSURE_DAYS = 14, MED_BUFFER = 7, last = null, uid = 0;

  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) { e.className = cls; } if (text != null) { e.textContent = text; } return e; }
  function plural(n, one, many) { return n + " " + (n === 1 ? one : (many || one + "s")); }
  function whole(id, min, max) {
    var v = $(id).value.trim();
    if (v === "" || !/^\d+$/.test(v)) { return null; }
    var n = parseInt(v, 10);
    return n >= min && n <= max ? n : null;
  }

  function plan(o) {
    var people = o.adults + o.kids, d = o.days, fly = o.travel === "fly";
    var outfits = Math.min(d + 1, fly ? 5 : 8);
    var every = fly ? 4 : 7, laundry = d + 1 > outfits;
    var g = [];
    function group(name, items) { if (items.length) { g.push({ name: name, items: items }); } }

    group("Sleep", fly ? [
      "Sleepwear for " + plural(people, "person", "people"),
      "Order or rent for arrival day: a bed or air mattress place for " + plural(people, "person", "people"),
      "Order or buy there: " + plural(people, "pillow") + " and " + plural(people, "set of bedding", "sets of bedding"),
      "Phone charger for each bedside, and a small night light"
    ] : [
      "Air mattress or sleeping pad places for " + plural(people, "person", "people") + ", and a pump",
      plural(people, "pillow") + " and " + plural(people, "sleeping bag or blanket set", "sleeping bags or blanket sets"),
      "Sleepwear for " + plural(people, "person", "people"),
      "Night light and something to cover the bedroom windows"
    ]);

    group("Eat", fly ? [
      plural(people, "refillable water bottle"),
      "Snacks for the travel day and the first evening",
      "Buy there: a plate, bowl, mug and cutlery for " + plural(people, "person", "people"),
      "Buy there: one pot, one pan, a can opener, dish soap and trash bags"
    ] : [
      "Plate, bowl, mug and cutlery for " + plural(people, "person", "people"),
      "One pot, one pan, a sharp knife and a can opener",
      "Cooler, " + plural(people, "refillable water bottle") + " and easy food for the first two days",
      "Dish soap, sponge, a towel and trash bags"
    ]);

    var rolls = Math.max(1, Math.ceil(people * Math.min(d, 14) / 7));
    var wash = [
      plural(outfits, "outfit") + " per person" + (laundry ? ", with laundry about every " + every + " days" : ""),
      fly ? "Buy there: " + plural(people, "bath towel") + " and a shower curtain, if the bath has none" : plural(people, "bath towel") + ", a hand towel and a shower curtain, if the bath has none",
      "Toiletries, plus lip balm, lotion and sunscreen for the dry, high air",
      (fly ? "Buy there: " : "") + "Toilet paper, about " + plural(rolls, "roll") + (d > 14 ? " for the first two weeks" : ""),
      "Laundry soap" + (laundry ? "" : ", in case of a delay"),
      "One warm layer and a rain jacket each, in any season"
    ];
    group("Wash and wear", wash);

    var work = ["Phone and chargers, a power strip and a spare battery", "Flashlight, box cutter and a small tool kit" + (fly ? " (in checked bags, or buy there)" : "")];
    if (o.work) {
      work.unshift("Laptop, headset and work or school logins");
      work.push(fly ? "Order for arrival: a folding table and chair" : "Folding table and chair");
      work.push("Internet: book the install date before you leave, and check that your phone plan allows a hotspot");
    } else { work.push("Folding chairs or floor cushions" + (fly ? " (buy there)" : "")); }
    group("Work and tools", work);

    var kp = [];
    if (o.kids) {
      kp.push("A comfort item, books and quiet toys for " + plural(o.kids, "child", "children"));
      kp.push("Car seats or boosters, with you and not on the truck");
      kp.push("Child's own medicine, thermometer and a small first-aid kit");
    }
    if (o.diapers) { kp.push(fly ? "Diapers and wipes for the travel day and the next 2 days, then buy there" : "Diapers and wipes: your usual daily number times " + d); }
    if (o.pets) {
      var pf = fly ? Math.min(3, d) : d;
      kp.push("Food for " + plural(o.pets, "pet") + " for " + plural(pf, "day") + (fly && d > 3 ? ", then buy there" : ""));
      kp.push("Bowls, leash or carrier, bedding, and litter or waste bags");
      kp.push("Vaccination records, pet medicine and a tag with your new address");
    }
    group("Kids and pets", kp);

    group("Paperwork and valuables: keep with you", [
      "Medicine for " + plural(d + MED_BUFFER, "day") + " (your " + plural(d, "day") + " plus " + MED_BUFFER + " spare), with prescriptions",
      "IDs, passports or birth certificates, and Social Security proof",
      "Lease or closing papers, and insurance cards",
      "Vehicle titles and registrations",
      "Bill of lading, inventory, and the mover's phone numbers",
      "Jewelry, cash, house and car keys, and backup drives",
      "Medical" + (o.kids ? ", school" : "") + " and tax records"
    ]);
    return { groups: g, people: people, outfits: outfits };
  }

  function build() {
    var msg = $("bf-msg"); msg.textContent = "";
    var unsure = $("bf-unsure").checked;
    var checks = [
      ["bf-adults", whole("bf-adults", 1, 12), "Enter the number of adults, from 1 to 12."],
      ["bf-kids", whole("bf-kids", 0, 12), "Enter the number of children, from 0 to 12."],
      ["bf-pets", whole("bf-pets", 0, 12), "Enter the number of pets, from 0 to 12."],
      ["bf-days", unsure ? UNSURE_DAYS : whole("bf-days", 1, 60), "Enter whole days from 1 to 60, or tick \"Not sure yet\"."]
    ];
    for (var i = 0; i < checks.length; i++) {
      if (checks[i][1] === null) {
        msg.textContent = checks[i][2]; last = null;
        $("bf-out").hidden = true; $("bf-actions").hidden = true;
        $(checks[i][0]).focus(); return;
      }
    }
    var t = document.querySelector("input[name=bf-travel]:checked");
    var o = { adults: checks[0][1], kids: checks[1][1], pets: checks[2][1], days: checks[3][1], unsure: unsure, travel: t ? t.value : "drive", work: $("bf-work").checked, diapers: $("bf-diapers").checked };
    var p = plan(o), out = $("bf-out");
    out.textContent = ""; out.hidden = false;
    out.appendChild(el("h3", "", "Your list for " + plural(o.days, "day") + " in an empty home"));
    out.appendChild(el("p", "tk-note", plural(p.people, "person", "people") + (o.pets ? ", " + plural(o.pets, "pet") : "") + ", " + (o.travel === "fly" ? "flying in" : "driving in") + (unsure ? ". Planned for " + UNSURE_DAYS + " days because you are not sure; ask the mover for the last date in your delivery window" : "") + "."));
    if (o.days > 21) { out.appendChild(el("p", "", "This is a long gap. Price a furnished rental or rented furniture before you plan to camp in the home, and ask the mover for a firmer window.")); }
    if (o.days <= 2) { out.appendChild(el("p", "", "This is a short gap. Pack the full list anyway if the date is not guaranteed, since a delay is easier with it than without.")); }
    p.groups.forEach(function (gr) {
      out.appendChild(el("h4", "", gr.name));
      var box = el("div", "tk-checks");
      gr.items.forEach(function (x) {
        var id = "bf-i" + (++uid), l = el("label"), c = el("input");
        c.type = "checkbox"; c.id = id; l.htmlFor = id;
        l.appendChild(c); l.appendChild(el("span", "", x)); box.appendChild(l);
      });
      out.appendChild(box);
    });
    last = o; $("bf-actions").hidden = false; $("bf-sent").hidden = true;
    out.focus();
  }

  function sync() { $("bf-days").disabled = $("bf-unsure").checked; }
  $("bf-unsure").addEventListener("change", sync); sync();
  run.addEventListener("click", build);
  $("bf-print").addEventListener("click", function () { if (last) { window.print(); } });
  $("bf-send").addEventListener("click", function () {
    if (!last) { return; }
    var note = "Household of " + (last.adults + last.kids) + (last.pets ? " with " + plural(last.pets, "pet") : "") + ", " + (last.travel === "fly" ? "flying" : "driving") + " to Colorado. " + (last.unsure ? "Delivery window not known yet" : "Planning for up to " + plural(last.days, "day") + " between arrival and delivery") + ". Please state your first and last delivery dates.";
    var form = document.querySelector("form[data-lead]"); if (!form) { return; }
    var nt = form.elements.notes;
    if (nt && nt.value.indexOf(note) === -1) { nt.value = nt.value ? (nt.value + " | " + note).slice(0, 600) : note.slice(0, 600); }
    var card = $("quote"); if (card && card.scrollIntoView) { card.scrollIntoView({ behavior: "smooth", block: "start" }); }
    var nm = form.elements.name; if (nm) { setTimeout(function () { nm.focus({ preventScroll: true }); }, 400); }
    $("bf-sent").hidden = false;
  });
})();
