/**
 * Admin viewer for secureLogs (localStorage). Checksum must match src/lib/secureLogs.ts.
 */
(function () {
  var STORAGE_KEY = "secureLogs";

  function computeChecksum(entries) {
    var payload = JSON.stringify(entries);
    var h = 5381;
    for (var i = 0; i < payload.length; i++) {
      h = Math.imul(h, 33) ^ payload.charCodeAt(i);
    }
    var len = String(payload.length);
    var b64 = "";
    try {
      b64 = btoa(unescape(encodeURIComponent(payload.slice(0, 64)))).replace(/=/g, "");
    } catch (e) {
      b64 = "";
    }
    return ((h >>> 0).toString(16) + ":" + len + ":" + b64.slice(0, 16));
  }

  function validateLogs() {
    var raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return { corrupted: false, entries: [], message: "" };
    }
    var data;
    try {
      data = JSON.parse(raw);
    } catch (e) {
      return { corrupted: true, entries: [], message: "Corrupted log — invalid JSON." };
    }
    if (!data || !Array.isArray(data.entries)) {
      return { corrupted: true, entries: [], message: "Corrupted log — invalid structure." };
    }
    var entries = data.entries;
    var stored = typeof data.checksum === "string" ? data.checksum : "";
    var expected = computeChecksum(entries);
    if (stored !== expected) {
      return {
        corrupted: true,
        entries: entries,
        message: "Corrupted log — checksum mismatch (possible tampering).",
      };
    }
    return { corrupted: false, entries: entries, message: "" };
  }

  function getLogs() {
    return validateLogs();
  }

  function clearLogs() {
    localStorage.removeItem(STORAGE_KEY);
  }

  function formatTime(iso) {
    try {
      return new Date(iso).toLocaleString();
    } catch (e) {
      return iso;
    }
  }

  function renderAttention() {
    var sumEl = document.getElementById("attention-summary");
    var tbody = document.getElementById("attention-body");
    if (!sumEl || !tbody) return;

    var summary = { totalPrompts: 0, missed: 0, success: 0 };
    try {
      var sraw = localStorage.getItem("attentionSummary");
      if (sraw) summary = Object.assign(summary, JSON.parse(sraw));
    } catch (e) {}

    sumEl.textContent =
      "Total prompts: " +
      summary.totalPrompts +
      " · Missed: " +
      summary.missed +
      " · Success: " +
      summary.success;

    var logs = [];
    try {
      var lraw = localStorage.getItem("attentionLogs");
      if (lraw) {
        var parsed = JSON.parse(lraw);
        if (Array.isArray(parsed)) logs = parsed;
      }
    } catch (e) {}

    tbody.innerHTML = "";
    logs.forEach(function (e) {
      var tr = document.createElement("tr");
      tr.innerHTML =
        "<td>" +
        formatTime(e.timeShown) +
        "</td><td>" +
        (e.userId == null ? "—" : escapeHtml(String(e.userId))) +
        "</td><td>" +
        escapeHtml(String(e.promptType || "")) +
        "</td><td>" +
        escapeHtml(String(e.responseStatus || "")) +
        "</td><td class=\"mono\">" +
        escapeHtml(String(e.sessionId || "")) +
        "</td>";
      tbody.appendChild(tr);
    });

    if (logs.length === 0) {
      var tr0 = document.createElement("tr");
      tr0.innerHTML = '<td colspan="5" class="muted">No attention prompt events.</td>';
      tbody.appendChild(tr0);
    }
  }

  function render() {
    var banner = document.getElementById("integrity-banner");
    var tbody = document.getElementById("log-body");
    var filter = document.getElementById("user-filter");
    var result = getLogs();

    banner.className = "banner";
    banner.textContent = "";
    banner.style.display = "none";

    if (result.corrupted) {
      banner.style.display = "block";
      banner.className = "banner banner-warn";
      banner.textContent = result.message || "Corrupted log.";
    }

    var userSet = {};
    result.entries.forEach(function (e) {
      var u = e.user == null ? "(none)" : e.user;
      userSet[u] = true;
    });
    var users = Object.keys(userSet).sort();
    var prevVal = filter.value;
    filter.innerHTML = '<option value="">All users</option>';
    users.forEach(function (u) {
      var opt = document.createElement("option");
      opt.value = u;
      opt.textContent = u;
      filter.appendChild(opt);
    });
    if (users.indexOf(prevVal) !== -1) filter.value = prevVal;

    var q = filter.value;
    tbody.innerHTML = "";
    result.entries
      .filter(function (e) {
        if (!q) return true;
        var u = e.user == null ? "(none)" : e.user;
        return u === q;
      })
      .forEach(function (e) {
        var tr = document.createElement("tr");
        tr.innerHTML =
          "<td>" +
          formatTime(e.timestamp) +
          "</td><td>" +
          (e.user == null ? "—" : escapeHtml(e.user)) +
          "</td><td>" +
          escapeHtml(e.violationType || "") +
          "</td><td class=\"mono\">" +
          escapeHtml(e.sessionId || "") +
          "</td>";
        tbody.appendChild(tr);
      });

    if (result.entries.length === 0 && !result.corrupted) {
      var tr = document.createElement("tr");
      tr.innerHTML = '<td colspan="4" class="muted">No violations recorded.</td>';
      tbody.appendChild(tr);
    }

    renderAttention();
  }

  function escapeHtml(s) {
    var d = document.createElement("div");
    d.textContent = s;
    return d.innerHTML;
  }

  document.getElementById("user-filter").addEventListener("change", render);

  document.getElementById("clear-btn").addEventListener("click", function () {
    if (!confirm("Clear all suspicious activity logs from this browser? This cannot be undone.")) return;
    clearLogs();
    render();
  });

  document.getElementById("refresh-btn").addEventListener("click", render);

  render();

  window.SecureAdminLogs = { getLogs: getLogs, validateLogs: validateLogs, clearLogs: clearLogs };
})();
