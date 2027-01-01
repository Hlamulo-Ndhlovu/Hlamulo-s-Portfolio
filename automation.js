(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.HlamuloAutomation = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  const EMAIL = "hlamulondhlovu11@gmail.com";
  const WHATSAPP = "27783559141";
  const RUN_LIMIT = 8;
  const RUN_WINDOW_MS = 60000;
  const recentRuns = [];

  const documents = [
    {
      id: "profile",
      source: "CV profile",
      title: "Hlamulo Ndhlovu",
      text: "Hlamulo Ndhlovu is a full-stack developer who builds for Android and iOS, with Node.js on the backend. He ships software people can open today, including an Android app on Google Play, a live Android and iOS dating app, an inventory system on Render, and a company website on its own domain.",
      links: [{ label: "Open CV", href: "cv.html" }],
    },
    {
      id: "education",
      source: "Education",
      title: "Rosebank College",
      text: "Hlamulo is studying a Diploma in Software Development at Rosebank College from 2023 to 2027. Modules include Advanced Programming, Database Management Systems, Software Engineering, Ethical Hacking, and Systems Analysis and Design.",
      links: [{ label: "Experience", href: "experience.html" }],
    },
    {
      id: "studysinc",
      source: "StudySinc project notes",
      title: "StudySinc",
      text: "StudySinc is a published Android study workspace for classes, group chat, documents, and live study rooms. It uses Kotlin, Jetpack Compose, Firebase, Room, and Gradle. Study tasks keep a Room copy on the device and a Firestore copy for the signed-in user. Group messages are limited to group members. GitHub Actions runs the unit tests and builds a debug APK.",
      links: [{ label: "Google Play", href: "https://play.google.com/store/apps/details?id=com.prokreatives.studysync" }],
    },
    {
      id: "autostock",
      source: "AutoStockIQ project notes",
      title: "AutoStockIQ",
      text: "AutoStockIQ is a live inventory and school-ordering platform for Kwena ka Bobedi, hosted on Render. It is an ASP.NET Core MVC app in C# with Entity Framework Core and SQLite, packaged in Docker. Staff and schools use separate sign-in portals.",
      links: [{ label: "Live on Render", href: "https://autostockiq.onrender.com/" }],
    },
    {
      id: "purple",
      source: "Purple Hearts project notes",
      title: "Purple Hearts",
      text: "Purple Hearts is a live dating app for Android and iOS. The backend uses Node.js. Payments use Paystack. The database was created with Oracle and runs on MySQL.",
      links: [{ label: "Projects", href: "projects.html" }],
    },
    {
      id: "prokreatives",
      source: "ProKreatives project notes",
      title: "ProKreatives",
      text: "ProKreatives is a company website at prokreatives.co.za covering product engineering, cloud, cybersecurity, data and AI, and marketing. It is built with HTML, CSS, and JavaScript. The contact form checks the fields and opens the visitor's email app. The site does not store the message.",
      links: [{ label: "prokreatives.co.za", href: "https://prokreatives.co.za" }],
    },
    {
      id: "cyberwise",
      source: "CyberWise RSA project notes",
      title: "CyberWise RSA",
      text: "CyberWise RSA is a cybersecurity AI written in C#. The browser version is Blazor WebAssembly, and the Windows version is a WPF desktop app on .NET 8. Guests can chat, and an account unlocks scans, uploads, history, and online search.",
      links: [{ label: "Live chat", href: "https://hlamulo-ndhlovu.github.io/CyberWiseRSA/" }],
    },
    {
      id: "move",
      source: "Let's Move Out project notes",
      title: "Let's Move Out",
      text: "Let's Move Out is a business website with an instant estimate and a booking form. The estimate multiplies a base price by home size, adds distance beyond the included kilometres, and lists each add-on. Forms require a name, a valid email, a 10-digit phone number, and a message.",
      links: [{ label: "Live site", href: "https://hlamulo-ndhlovu.github.io/lets-move-out/" }],
    },
    {
      id: "automation",
      source: "Automation case study",
      title: "Lead triage automation",
      text: "The portfolio lead triage demo takes an inquiry, checks the fields, redacts emails, phone numbers, and South African ID numbers, classifies the intent, writes structured JSON, drafts a reply, and waits for a person to approve the email or WhatsApp message. The form posts the inquiry to an n8n Cloud webhook. The workflow uses an LLM to classify the redacted note and draft the reply, then stores the redacted record. If the model fails, rules classify the note. If n8n is not reachable, the browser runs the same checks. The browser log keeps only the redacted record.",
      links: [{ label: "Open the demo", href: "automation.html" }],
    },
    {
      id: "pulseops",
      source: "PulseOps AI project notes",
      title: "PulseOps AI",
      text: "PulseOps AI is a live operations dashboard. It posts a workflow payload to an n8n Cloud webhook, shows the AI result, and keeps a run log in the browser. Mock Mode keeps the demo working if n8n is offline.",
      links: [{ label: "Open live site", href: "https://hlamulo-ndhlovu.github.io/PulseOps-AI/" }],
    },
    {
      id: "contact",
      source: "Contact details",
      title: "Contact",
      text: "Hlamulo can be reached at hlamulondhlovu11@gmail.com or on WhatsApp at +27 78 355 9141. GitHub is github.com/Hlamulo-Ndhlovu. LinkedIn is linkedin.com/in/hlamulo-ndhlovu-a91922321.",
      links: [{ label: "Contact", href: "contact.html" }],
    },
  ];

  const stopWords = {
    the: 1, and: 1, for: 1, with: 1, that: 1, this: 1, from: 1, what: 1, who: 1,
    how: 1, does: 1, did: 1, his: 1, him: 1, about: 1, tell: 1, me: 1, is: 1,
    are: 1, was: 1, on: 1, of: 1, to: 1, a: 1, an: 1, in: 1, he: 1, hlamulo: 1,
  };

  function normalize(value) {
    return String(value || "")
      .toLowerCase()
      .replace(/c#/g, "csharp")
      .replace(/['’]/g, "")
      .replace(/[^a-z0-9.\s]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function tokens(value) {
    return normalize(value)
      .split(" ")
      .filter((token) => token.length > 2 && !stopWords[token]);
  }

  function retrieve(query, limit) {
    const terms = tokens(query);
    if (!terms.length) return [];
    return documents
      .map((doc) => {
        const haystack = normalize(doc.title + " " + doc.text + " " + doc.source);
        let score = 0;
        terms.forEach((term) => {
          if (haystack.indexOf(term) !== -1) score += 1;
          if (normalize(doc.title).indexOf(term) !== -1) score += 2;
        });
        return { id: doc.id, source: doc.source, title: doc.title, text: doc.text, links: doc.links, score: score };
      })
      .filter((hit) => hit.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, limit || 3);
  }

  function redact(text) {
    return String(text || "")
      .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, "[redacted email]")
      .replace(/\b\d{13}\b/g, "[redacted id]")
      .replace(/(?:\+27|0)\s*\d(?:[\s-]?\d){8}\b/g, "[redacted phone]");
  }

  function validEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value || "").trim());
  }

  function digits(value) {
    return String(value || "").replace(/\D/g, "");
  }

  function allowRun() {
    const now = Date.now();
    while (recentRuns.length && now - recentRuns[0] > RUN_WINDOW_MS) recentRuns.shift();
    if (recentRuns.length >= RUN_LIMIT) return false;
    recentRuns.push(now);
    return true;
  }

  function classifyLead(message) {
    const text = normalize(message);
    const rules = [
      { intent: "hiring", keys: ["hire", "hiring", "role", "job", "vacancy", "interview", "cv", "developer", "recruit"] },
      { intent: "quote", keys: ["quote", "website", "app", "build", "price", "budget", "project", "scope"] },
      { intent: "support", keys: ["bug", "error", "broken", "login", "password", "support", "not working"] },
      { intent: "moving", keys: ["move", "moving", "furniture", "relocation", "packing"] },
    ];
    let best = { intent: "needs-review", score: 0, matched: [] };
    rules.forEach((rule) => {
      const matched = rule.keys.filter((key) => text.indexOf(key) !== -1);
      if (matched.length > best.score) best = { intent: rule.intent, score: matched.length, matched: matched };
    });
    return best;
  }

  function draftFor(intent, name, message) {
    const who = name || "there";
    if (intent === "hiring") {
      return "Hi " + who + ", thank you for the role details. I have the note and can reply with availability for a short intro call.";
    }
    if (intent === "quote") {
      return "Hi " + who + ", thank you for the project brief. The next step is to confirm the users, the main screens, the data to store, and the deadline before any quote is written.";
    }
    if (intent === "support") {
      return "Hi " + who + ", thank you for reporting this. Please confirm what you expected, what happened, and the device or browser, so the issue can be checked.";
    }
    if (intent === "moving") {
      return "Hi " + who + ", thank you for the moving request. Please confirm the move date, pickup area, drop-off area, and home size so the estimate can be checked.";
    }
    return "Hi " + who + ", thank you for the message. A person should review it before any reply is sent. Original note: " + message;
  }

  function validateLead(input) {
    const errors = [];
    const name = String(input.name || "").trim();
    const email = String(input.email || "").trim();
    const phone = String(input.phone || "").trim();
    const message = String(input.message || "").trim();
    if (name.length < 2) errors.push("Enter a name with at least 2 characters.");
    if (!validEmail(email)) errors.push("Enter a valid email address.");
    if (phone && digits(phone).length !== 10 && digits(phone).length !== 11) {
      errors.push("Use a 10-digit phone number, or leave the phone field empty.");
    }
    if (message.length < 12) errors.push("Describe the request in at least 12 characters.");
    return { ok: errors.length === 0, errors: errors, value: { name: name, email: email, phone: phone, message: message } };
  }

  function assertRecord(record) {
    const required = ["intent", "summary", "draftReply", "redactedMessage", "nextAction"];
    const missing = required.filter((key) => typeof record[key] !== "string" || !record[key]);
    return { ok: missing.length === 0, missing: missing };
  }

  function triageLead(input) {
    if (!allowRun()) {
      return {
        ok: false,
        fallback: true,
        errors: ["Too many triage runs in one minute. Wait, then try again."],
      };
    }
    const checked = validateLead(input || {});
    if (!checked.ok) return { ok: false, errors: checked.errors };

    const classified = classifyLead(checked.value.message);
    const redactedMessage = redact(checked.value.message);
    const record = {
      intent: classified.intent,
      matchedTerms: classified.matched,
      summary: checked.value.name + " sent a " + classified.intent + " inquiry.",
      redactedName: checked.value.name,
      redactedEmail: redact(checked.value.email),
      redactedPhone: checked.value.phone ? redact(checked.value.phone) : "",
      redactedMessage: redactedMessage,
      draftReply: draftFor(classified.intent, checked.value.name, redactedMessage),
      nextAction: "human-approval",
      storedContact: {
        email: checked.value.email,
        phone: checked.value.phone,
      },
    };
    const schema = assertRecord(record);
    if (!schema.ok) {
      return { ok: false, fallback: true, errors: ["The triage result failed the JSON check: " + schema.missing.join(", ")] };
    }
    return { ok: true, record: record };
  }

  function mailtoLink(subject, body) {
    return "mailto:" + EMAIL + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
  }

  function whatsappLink(body) {
    return "https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent(body);
  }

  function readLog() {
    try {
      return JSON.parse(localStorage.getItem("hlamulo-triage-log") || "[]");
    } catch (error) {
      return [];
    }
  }

  function writeLog(entry) {
    const log = readLog();
    log.unshift(entry);
    localStorage.setItem("hlamulo-triage-log", JSON.stringify(log.slice(0, 8)));
  }

  function publicRecord(record) {
    return {
      intent: record.intent,
      matchedTerms: record.matchedTerms,
      summary: record.summary,
      redactedEmail: record.redactedEmail,
      redactedPhone: record.redactedPhone,
      redactedMessage: record.redactedMessage,
      draftReply: record.draftReply,
      nextAction: record.nextAction,
      classifier: record.classifier || "rules",
    };
  }

  function mountDemo() {
    const form = document.getElementById("triage-form");
    if (!form) return;
    const status = document.getElementById("triage-status");
    const result = document.getElementById("triage-result");
    const jsonOut = document.getElementById("triage-json");
    const draftOut = document.getElementById("triage-draft");
    const intentOut = document.getElementById("triage-intent");
    const approveBtn = document.getElementById("triage-approve");
    const discardBtn = document.getElementById("triage-discard");
    const logEl = document.getElementById("triage-log");
    let pending = null;

    function renderLog() {
      const log = readLog();
      if (!log.length) {
        logEl.textContent = "No approved or discarded runs are stored yet.";
        return;
      }
      logEl.textContent = "";
      log.forEach((item) => {
        const row = document.createElement("p");
        row.textContent = item.decision + " · " + item.intent + " · " + item.redactedMessage;
        logEl.appendChild(row);
      });
    }

    function showResult(record, via) {
      pending = record;
      result.hidden = false;
      intentOut.textContent = record.intent;
      draftOut.textContent = record.draftReply;
      const shown = publicRecord(record);
      shown.via = via;
      jsonOut.textContent = JSON.stringify(shown, null, 2);
      const classifier = record.classifier === "llm" ? " The LLM classified the note." : " Rules classified the note.";
      status.textContent = via === "n8n"
        ? "n8n handled this inquiry." + classifier + " Review the draft. Nothing is sent until you approve it."
        : "n8n was not reachable, so the browser ran the same checks. Review the draft. Nothing is sent until you approve it.";
      status.className = "form-status";
    }

    async function runTriage(input) {
      try {
        const response = await fetch("https://hlamzin.app.n8n.cloud/webhook/lead-triage", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(input),
        });
        const data = await response.json();
        if (data && typeof data.ok === "boolean") return data;
      } catch (error) {
        // If the cloud webhook is unpublished or unreachable, the browser path stays available.
      }
      const local = triageLead(input);
      local.via = "browser";
      if (local.record) local.record.classifier = "rules";
      return local;
    }

    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      status.textContent = "Sending the inquiry to the triage workflow...";
      status.className = "form-status";
      const outcome = await runTriage({
        name: form.elements.name.value,
        email: form.elements.email.value,
        phone: form.elements.phone.value,
        message: form.elements.message.value,
      });
      if (!outcome.ok) {
        pending = null;
        result.hidden = true;
        status.textContent = outcome.errors.join(" ");
        status.className = "form-status is-error";
        return;
      }
      showResult(outcome.record, outcome.via || "browser");
    });

    approveBtn.addEventListener("click", () => {
      if (!pending) return;
      writeLog({
        decision: "approved",
        intent: pending.intent,
        redactedMessage: pending.redactedMessage,
      });
      const body = pending.draftReply + "\n\nOriginal inquiry:\n" + pending.redactedMessage;
      window.location.href = mailtoLink("Approved reply: " + pending.intent, body);
      status.textContent = "Approved. Your email app should open with the draft. The stored log keeps the redacted note only.";
      status.className = "form-status is-success";
      pending = null;
      renderLog();
    });

    discardBtn.addEventListener("click", () => {
      if (!pending) return;
      writeLog({
        decision: "discarded",
        intent: pending.intent,
        redactedMessage: pending.redactedMessage,
      });
      pending = null;
      result.hidden = true;
      status.textContent = "Discarded. No email was opened.";
      status.className = "form-status";
      renderLog();
    });

    renderLog();
  }

  if (typeof document !== "undefined") {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mountDemo);
    else mountDemo();
  }

  return {
    documents: documents,
    retrieve: retrieve,
    redact: redact,
    classifyLead: classifyLead,
    validateLead: validateLead,
    triageLead: triageLead,
    mailtoLink: mailtoLink,
    whatsappLink: whatsappLink,
    validEmail: validEmail,
  };
});
