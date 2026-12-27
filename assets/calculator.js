/* "Roz ka safe kharch" calculator. Same sum as the app:
   (salary - spent - bills still to pay - savings) / days left, counting today, rounded down.
   Everything runs in the page. Nothing typed here is sent or saved. */
(function () {
  "use strict";
  var form = document.getElementById("calc");
  if (!form) return;
  var T = form.dataset, DAY = 86400000, MAX_DAYS = 62;
  var field = function (id) { return document.getElementById(id); };
  var amounts = ["salary", "spent", "bills", "savings"].map(field);
  var date = field("payday");
  var out = document.getElementById("result");
  var part = function (name) { return out.querySelector("." + name); };

  function rupees(n) { return "₹" + Math.round(n).toLocaleString("en-IN"); }
  function value(input) { return Number(input.value.replace(/\D/g, "")) || 0; }
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  /* Whole calendar days, so a clock change or time zone never moves the count. */
  function dayNumber(y, m, d) { return Date.UTC(y, m, d) / DAY; }
  function today() { var n = new Date(); return dayNumber(n.getFullYear(), n.getMonth(), n.getDate()); }
  function iso(day) { var d = new Date(day * DAY); return d.getUTCFullYear() + "-" + pad(d.getUTCMonth() + 1) + "-" + pad(d.getUTCDate()); }
  function fill(text, values) { return text.replace(/\{(\w+)\}/g, function (m, k) { return values[k]; }); }

  function format(input) {
    var before = input.value.slice(0, input.selectionStart).replace(/\D/g, "").length;
    var digits = input.value.replace(/\D/g, "").replace(/^0+(?=\d)/, "").slice(0, 9);
    input.value = digits ? Number(digits).toLocaleString("en-IN") : "";
    var at = 0;
    for (var seen = 0; at < input.value.length && seen < before; at++) if (/\d/.test(input.value[at])) seen++;
    if (document.activeElement === input) input.setSelectionRange(at, at);
  }

  function update() {
    var now = today(), p = date.value.split("-").map(Number);
    var days = p.length === 3 ? dayNumber(p[0], p[1] - 1, p[2]) - now : NaN;
    var salary = value(amounts[0]), spent = value(amounts[1]), bills = value(amounts[2]), savings = value(amounts[3]);
    var problem = !salary ? T.needSalary : !(days >= 1 && days <= MAX_DAYS) ? T.needDate : "";
    date.setAttribute("aria-invalid", String(problem === T.needDate));
    out.classList.toggle("empty", !!problem);
    part("message").textContent = problem;
    if (problem) return;

    var left = salary - spent - bills - savings;
    var perDay = left > 0 ? Math.floor(left / days) : 0;
    out.classList.toggle("short", left < 0);
    part("amount").textContent = rupees(perDay);
    part("until").textContent = days === 1 ? T.lastDay : fill(T.until, { days: days });
    part("advice").textContent = left < 0 ? fill(T.short, { amount: rupees(-left) }) : left === 0 ? T.zero : fill(T.left, { amount: rupees(left) });
    var total = Math.max(salary, spent + bills + savings);
    [["spent", spent], ["bills", bills], ["savings", savings], ["left", Math.max(left, 0)]].forEach(function (row) {
      part("bar").querySelector("." + row[0]).style.width = (row[1] / total * 100) + "%";
      part("legend").querySelector("." + row[0] + " b").textContent = rupees(row[1]);
    });
  }

  var n = new Date();
  var nextMonth = Date.UTC(n.getFullYear(), n.getMonth() + 1, 1) / DAY;
  date.value = iso(nextMonth);
  date.min = iso(today() + 1);
  date.max = iso(today() + MAX_DAYS);
  amounts.forEach(function (input) {
    input.addEventListener("input", function () { format(input); update(); });
    input.addEventListener("focus", function () { input.select(); });
  });
  date.addEventListener("input", update);
  form.addEventListener("submit", function (e) { e.preventDefault(); update(); });
  form.classList.add("ready");
  update();
})();
