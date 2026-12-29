// Scroll progress, pointer light, and favicon
(function () {
  const icon = document.createElement("link");
  icon.rel = "icon";
  icon.href = "favicon.svg";
  icon.type = "image/svg+xml";
  if (!document.querySelector('link[rel="icon"]')) {
    document.head.appendChild(icon);
  }

  if (!document.querySelector('meta[name="theme-color"]')) {
    const theme = document.createElement("meta");
    theme.name = "theme-color";
    theme.content = "#090807";
    document.head.appendChild(theme);
  }

  const bar = document.createElement("div");
  bar.className = "scroll-progress";
  bar.setAttribute("aria-hidden", "true");
  document.body.appendChild(bar);

  function onScroll() {
    const root = document.documentElement;
    const max = root.scrollHeight - root.clientHeight;
    bar.style.width = (max > 0 ? (root.scrollTop / max) * 100 : 0) + "%";
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(pointer: fine)").matches;
  if (reduced || !finePointer) return;

  const glow = document.createElement("div");
  glow.className = "pointer-glow";
  glow.setAttribute("aria-hidden", "true");
  document.body.appendChild(glow);

  window.addEventListener("pointermove", (event) => {
    glow.style.transform = "translate(" + event.clientX + "px, " + event.clientY + "px)";
  });

  document.querySelectorAll(".project-card, .work-card, .spotlight-card, .pill-card").forEach((card) => {
    card.addEventListener("pointermove", (event) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty("--px", event.clientX - rect.left + "px");
      card.style.setProperty("--py", event.clientY - rect.top + "px");
    });
  });
})();

// Navigation highlighting for multi-page site
(function () {
  const navLinks = document.querySelectorAll(".nav-links a");
  const path = window.location.pathname.split("/").pop() || "index.html";

  navLinks.forEach((link) => {
    const href = link.getAttribute("href");
    if (!href) return;
    const file = href.split("#")[0];
    if (file === path) {
      link.classList.add("active");
    }
  });
})();

// Mobile nav toggle
(function () {
  const navToggle = document.getElementById("nav-toggle");
  const navLinks = document.getElementById("nav-links");

  if (navToggle && navLinks) {
    navToggle.addEventListener("click", () => {
      navToggle.classList.toggle("is-open");
      navLinks.classList.toggle("is-open");
    });
  }
})();

// Dynamic year in footer
(function () {
  const yearEl = document.getElementById("year");
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }
})();

// Scroll reveal animations
(function () {
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (prefersReducedMotion) return;

  const targets = document.querySelectorAll(
    ".section-body, .hero-card, .project-card, .timeline-item, .skill-column, .contact-form"
  );

  if (!targets.length || !("IntersectionObserver" in window)) return;

  targets.forEach((el) => el.classList.add("reveal"));

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("reveal-visible");
          obs.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.2,
      rootMargin: "0px 0px -40px 0px",
    }
  );

  targets.forEach((el) => observer.observe(el));
})();

// Contact form client-side validation and feedback (static-friendly)
(function () {
  const form = document.querySelector(".contact-form");
  if (!form) return;

  const nameInput = form.querySelector("#name");
  const emailInput = form.querySelector("#email");
  const messageInput = form.querySelector("#message");

  if (!nameInput || !emailInput || !messageInput) return;

  const status = document.createElement("p");
  status.className = "form-status";
  form.appendChild(status);

  function setFieldError(input, hasError) {
    const field = input.closest(".field");
    if (!field) return;
    field.classList.toggle("field-error", hasError);
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    let hasError = false;
    [nameInput, emailInput, messageInput].forEach((input) => setFieldError(input, false));

    if (!nameInput.value.trim()) {
      setFieldError(nameInput, true);
      hasError = true;
    }

    const emailValue = emailInput.value.trim();
    const emailPattern = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
    if (!emailValue || !emailPattern.test(emailValue)) {
      setFieldError(emailInput, true);
      hasError = true;
    }

    if (!messageInput.value.trim()) {
      setFieldError(messageInput, true);
      hasError = true;
    }

    if (hasError) {
      status.textContent = "Please fill in all fields with a valid email address.";
      status.className = "form-status is-error";
      return;
    }

    // If an action is configured (e.g., Formspree), submit to that endpoint
    const action = form.getAttribute("action");
    if (action) {
      status.textContent = "Sending your message…";
      status.className = "form-status";
      form.submit();
      return;
    }

    // Fallback if no action is configured
    status.textContent =
      "Thanks! This demo form doesn’t send email yet, but your message would be ready to send.";
    status.className = "form-status is-success";
    form.reset();
  });
})();

// Project filtering (Projects page)
(function () {
  const filterButtons = document.querySelectorAll(".project-filter");
  const cards = document.querySelectorAll(".project-card[data-category]");

  if (!filterButtons.length || !cards.length) return;

  filterButtons.forEach((button) => {
    button.setAttribute("aria-pressed", button.classList.contains("is-active") ? "true" : "false");
  });

  function applyFilter(filter) {
    cards.forEach((card) => {
      const categories = (card.getAttribute("data-category") || "").split(/\s+/);
      const show = filter === "all" || categories.includes(filter);
      card.style.display = show ? "" : "none";
    });
  }

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.getAttribute("data-filter") || "all";

      filterButtons.forEach((b) => {
        b.classList.remove("is-active");
        b.setAttribute("aria-pressed", "false");
      });
      btn.classList.add("is-active");
      btn.setAttribute("aria-pressed", "true");

      applyFilter(filter);
    });
  });
})();

// Portfolio guide: ranked answers, follow-ups, prompts, and typed replies
(function () {
  const toggle = document.getElementById("ai-toggle");
  const windowEl = document.getElementById("ai-window");
  const closeBtn = document.getElementById("ai-close");
  const input = document.getElementById("ai-input");
  const sendBtn = document.getElementById("ai-send");
  const messages = document.getElementById("ai-messages");

  if (!toggle || !windowEl || !closeBtn || !input || !sendBtn || !messages) return;

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let lastReply = null;
  let replyTimer = 0;

  const status = windowEl.querySelector(".ai-assistant-header-text span");
  if (status) status.textContent = "Online · projects, stack, and contact";

  const welcome = messages.querySelector(".ai-message.ai");
  if (welcome) {
    welcome.textContent =
      "I can walk you through Hlamulo's projects, including AutoStockIQ, BankSmart, and Purple Hearts, plus his stack and how to reach him.";
  }

  messages.setAttribute("aria-live", "polite");

  const suggestions = document.createElement("div");
  suggestions.className = "ai-suggestions";
  const prompts = [
    ["Purple Hearts", "What is Purple Hearts?"],
    ["Shipped work", "What has Hlamulo shipped?"],
    ["Stack", "What is his technical stack?"],
    ["Contact", "How do I contact Hlamulo?"],
  ];
  prompts.forEach(([label, question]) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = label;
    button.addEventListener("click", () => ask(question));
    suggestions.appendChild(button);
  });
  windowEl.insertBefore(suggestions, windowEl.querySelector(".ai-assistant-footer"));

  function toggleWindow(open) {
    windowEl.classList.toggle("is-open", open);
    toggle.classList.toggle("is-hidden", open);
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
  }

  toggle.addEventListener("click", () => toggleWindow(!windowEl.classList.contains("is-open")));
  closeBtn.addEventListener("click", () => toggleWindow(false));

  function appendMessage(payload, who) {
    const div = document.createElement("div");
    div.className = "ai-message " + who;
    const text = typeof payload === "string" ? payload : payload.text;
    String(text).split("\n").forEach((line, index) => {
      if (index) div.appendChild(document.createElement("br"));
      div.appendChild(document.createTextNode(line));
    });
    if (payload && payload.links) {
      const row = document.createElement("div");
      row.className = "ai-links";
      payload.links.forEach((link) => {
        const anchor = document.createElement("a");
        anchor.href = link.href;
        anchor.textContent = link.label;
        if (/^https?:/.test(link.href)) {
          anchor.target = "_blank";
          anchor.rel = "noreferrer";
        }
        row.appendChild(anchor);
      });
      div.appendChild(row);
    }
    messages.appendChild(div);
    messages.scrollTop = messages.scrollHeight;
    return div;
  }

  function showTyping() {
    const div = document.createElement("div");
    div.className = "ai-message ai ai-typing";
    div.setAttribute("aria-hidden", "true");
    ["", "", ""].forEach(() => div.appendChild(document.createElement("span")));
    messages.appendChild(div);
    messages.scrollTop = messages.scrollHeight;
    return div;
  }

  const knowledge = {
    name: "Hlamulo Ndhlovu",
    role: "Full stack & Mobile Developer",
    email: "hlamulondhlovu11@gmail.com",
    github: "github.com/Hlamulo-Ndhlovu",
    linkedin: "linkedin.com/in/hlamulo-ndhlovu-a91922321",
    education:
      "Hlamulo is currently studying a Diploma in Software Development at Rosebank College. Relevant modules include Advanced Programming, Database Management Systems, Software Engineering, Ethical Hacking, and Systems Analysis and Design.",
    summary:
      "Hlamulo Ndhlovu is a motivated Software Development student and Full stack & Mobile Developer. He builds web, mobile, and desktop applications with clean interfaces, database knowledge, problem-solving skills, and a security-aware mindset.",
    skills:
      "His technical skills include C#, Java, Kotlin, JavaScript, SQL, HTML, CSS, ASP.NET Core MVC, Jetpack Compose, Entity Framework Core, Firebase basics, REST APIs, SQL Server, MySQL, Firebase Realtime Database, Git, GitHub, Visual Studio, Android Studio, and browser DevTools.",
    purple:
      "Purple Hearts is a live dating app for Android and iOS, with a Node.js backend. Payments use Paystack as the payment gateway. The database was created with Oracle and runs on MySQL. It is listed on the Projects page.",
    autostock:
      "AutoStockIQ is a live inventory and school-ordering platform for Kwena ka Bobedi, hosted on Render at autostockiq.onrender.com. It is an ASP.NET Core MVC app in C# with Entity Framework Core and SQLite, packaged in Docker. Staff and schools use separate sign-in portals. The source is github.com/Hlamulo-Ndhlovu/AutoStockIQ.",
    banksmart:
      "BankSmart is an Android personal finance app in Kotlin. It uses Room on SQLite, Firebase, Material Design 3, and Gradle, with an MVVM structure. Features include a safe-to-spend view, streaks, badges, custom categories, and receipt photos. The source is github.com/Hlamulo-Ndhlovu/BankSmart.",
    projects:
      "The project list includes ProKreatives at prokreatives.co.za (HTML, CSS, JavaScript, GitHub Pages), AutoStockIQ on Render (C#, ASP.NET Core MVC, Entity Framework Core, SQLite, Docker), StudySinc on Google Play (Kotlin, Jetpack Compose, Firebase, Room), Purple Hearts (live dating app for Android and iOS, with Node.js, Paystack, and a MySQL database created with Oracle), BankSmart (Kotlin Android finance app), CyberWise RSA (C#, Blazor WebAssembly and WPF on .NET 8), the Contract Monthly Claim System (ASP.NET Core 8 MVC, Entity Framework Core, SQL Server, Bootstrap, Chart.js), and Let's Move Out (HTML, CSS, JavaScript).",
    prokreatives:
      "ProKreatives is a deployed company website at prokreatives.co.za. It presents a technology partner for product engineering, cloud platforms, cybersecurity, data and AI, and marketing. The multi-page site includes capabilities, teams, method, and contact, and it is published on a custom domain. The source is github.com/Hlamulo-Ndhlovu/ProKreatives.",
    letsMoveOut:
      "Let's Move Out is a live business website Hlamulo built for a concierge-style moving and property care company. It features an instant-estimate calculator, booking form, testimonials, and a fully responsive design, built with HTML, CSS, and JavaScript and deployed on GitHub Pages at hlamulo-ndhlovu.github.io/lets-move-out.",
    cmcs:
      "CMCS is a Contract Monthly Claim System, an ASP.NET Core 8 MVC app in C#. It uses Entity Framework Core, SQL Server locally, Bootstrap 5, and Chart.js. Lecturer claims move through a programme coordinator and an academic manager, then into an HR payments hub. The source is github.com/Hlamulo-Ndhlovu/CMCS.",
    studysinc:
      "StudySinc is an Android student workspace published on Google Play as com.prokreatives.studysync. The repository is Kotlin with Jetpack Compose, Firebase Auth, Firestore, Storage, and Cloud Messaging, plus Room, Retrofit, LiveKit, and Gradle. Study tasks keep a Room copy on the device and a Firestore copy for the signed-in user. Group messages, typing, and files are limited to group members. GitHub Actions runs the unit tests and builds a debug APK.",
    cyberwise:
      "CyberWise RSA is a cybersecurity awareness assistant written in C#. The browser version is Blazor WebAssembly on GitHub Pages, and the Windows version is a WPF desktop app on .NET 8. Both share the same knowledge base, quiz, and reminders. The source is github.com/Hlamulo-Ndhlovu/CyberWiseRSA.",
    gasoline:
      "The Gasoline Mobile Application is an Android project built with Jetpack Compose. It includes multi-screen navigation, authentication screens, loading screens, dynamic order screens, Material 3 UI principles, and reusable components.",
    chatbot:
      "The Cybersecurity Awareness Chatbot is a C# console application created to educate South African citizens about cybersecurity. It uses structured conversation flows and user input validation.",
    orderApp:
      "The Order Management Web Application is an ASP.NET Core MVC project for managing customer orders. It uses Entity Framework Core, CRUD operations, database interaction, and data validation.",
    competencies:
      "His key competencies include problem solving, analytical thinking, debugging, testing, team collaboration, time management, willingness to learn, secure input handling, and practical software design.",
    objective:
      "Hlamulo is looking for a Junior Software Developer, Mobile Developer, Full stack Developer, or internship opportunity where he can apply his programming knowledge, gain industry experience, and contribute to real-world software solutions.",
    cv:
      "The CV is a one-page employer document. Hlamulo is a full-stack developer who builds for Android and iOS, with Node.js on the backend. It leads with StudySinc on Google Play, AutoStockIQ on Render, Purple Hearts, and ProKreatives. The download file is Hlamulo's Resume.pdf.",
    askTopics:
      "Ask about Purple Hearts, AutoStockIQ, BankSmart, StudySinc, ProKreatives, skills, education, the CV, or contact details. You can also say tell me more after an answer.",
  };

  const projectLink = [{ label: "Open Projects", href: "projects.html" }];

  const intents = [
    { keys: ["purple hearts", "purple heart", "purple pearts", "purple peart", "paystack", "dating", "oracle", "mysql", "pearts", "hearts"], reply: () => ({ text: knowledge.purple, links: projectLink }) },
    { keys: ["autostock", "auto stock", "render", "kwena"], reply: () => ({ text: knowledge.autostock, links: [{ label: "Live on Render", href: "https://autostockiq.onrender.com/" }, { label: "GitHub", href: "https://github.com/Hlamulo-Ndhlovu/AutoStockIQ" }] }) },
    { keys: ["banksmart", "bank smart", "budget"], reply: () => ({ text: knowledge.banksmart, links: [{ label: "GitHub", href: "https://github.com/Hlamulo-Ndhlovu/BankSmart" }] }) },
    { keys: ["node", "nodejs", "node.js"], reply: () => ({ text: "Purple Hearts is the live dating app for Android and iOS. It uses Node.js, with Paystack for payments, and a MySQL database that was created with Oracle. Other backend work uses C#, ASP.NET Core MVC, Entity Framework Core, and SQL.", links: projectLink }) },
    { keys: ["prokreat", "pro kreat"], reply: () => ({ text: knowledge.prokreatives, links: [{ label: "prokreatives.co.za", href: "https://prokreatives.co.za" }, { label: "GitHub", href: "https://github.com/Hlamulo-Ndhlovu/ProKreatives" }] }) },
    { keys: ["studysinc", "study sinc", "google play"], reply: () => ({ text: knowledge.studysinc, links: [{ label: "Google Play", href: "https://play.google.com/store/apps/details?id=com.prokreatives.studysync" }] }) },
    { keys: ["lets move out", "lets move", "move out", "moving company"], reply: () => ({ text: knowledge.letsMoveOut, links: [{ label: "Live site", href: "https://hlamulo-ndhlovu.github.io/lets-move-out/" }] }) },
    { keys: ["cyberwise", "cyber wise"], reply: () => ({ text: knowledge.cyberwise, links: [{ label: "Live chat", href: "https://hlamulo-ndhlovu.github.io/CyberWiseRSA/" }, { label: "GitHub", href: "https://github.com/Hlamulo-Ndhlovu/CyberWiseRSA" }] }) },
    { keys: ["cmcs", "contract monthly", "claim system", "claims"], reply: () => ({ text: knowledge.cmcs, links: [{ label: "GitHub", href: "https://github.com/Hlamulo-Ndhlovu/CMCS" }] }) },
    { keys: ["gasoline", "fuel"], reply: () => ({ text: knowledge.gasoline, links: projectLink }) },
    { keys: ["chatbot", "cybersecurity chatbot"], reply: () => ({ text: knowledge.chatbot, links: projectLink }) },
    { keys: ["order management", "customer orders", "crud"], reply: () => ({ text: knowledge.orderApp, links: projectLink }) },
    { keys: ["ios", "iphone", "swiftui", "swift"], reply: () => ({ text: "Purple Hearts is the live dating app for iOS and Android, with Node.js and Paystack. StudySinc, BankSmart, and the rest of the published mobile work on this site are Android apps.", links: projectLink }) },
    { keys: ["android", "kotlin", "jetpack", "mobile app"], reply: () => ({ text: "Android work on this site includes StudySinc (Kotlin, Jetpack Compose, Firebase, Room, published on Google Play), BankSmart (Kotlin, Room, Firebase, Material 3), and Purple Hearts, a dating app that is also on iOS with a Node.js backend, Paystack, and a MySQL database created with Oracle.", links: projectLink }) },
    { keys: ["upcoming", "in progress", "coming soon"], reply: () => ({ text: "Purple Hearts is a live dating app, with Paystack handling payments. The projects page lists shipped and live work rather than an upcoming slot.", links: projectLink }) },
    { keys: ["website", "websites", "deployed site"], reply: () => ({ text: knowledge.prokreatives + " " + knowledge.letsMoveOut + " AutoStockIQ is the inventory platform live on Render.", links: [{ label: "ProKreatives", href: "https://prokreatives.co.za" }, { label: "AutoStockIQ", href: "https://autostockiq.onrender.com/" }, { label: "Let's Move Out", href: "https://hlamulo-ndhlovu.github.io/lets-move-out/" }] }) },
    { keys: ["shipped", "published", "what has he built", "what has hlamulo shipped"], reply: () => ({ text: knowledge.projects, links: projectLink }) },
    { keys: ["project experience", "projects", "project", "portfolio"], reply: () => ({ text: knowledge.projects, links: projectLink }) },
    { keys: ["work experience", "professional experience"], reply: () => ({ text: "Since 2023 Hlamulo has been building full-stack and mobile software, applying cybersecurity knowledge while he develops, and using personal projects to practice new tools. Live work includes AutoStockIQ on Render and Purple Hearts, a dating app with Paystack.", links: [{ label: "Experience", href: "experience.html" }] }) },
    { keys: ["full stack", "frontend", "front end", "backend", "back end", "asp.net", "mvc", "entity framework"], reply: () => ({ text: "Full-stack work includes HTML, CSS, JavaScript, C#, ASP.NET Core MVC, Entity Framework Core, SQL, and Docker. AutoStockIQ and the Contract Monthly Claim System are the MVC apps. Purple Hearts, the dating app, uses Node.js, Paystack, and a MySQL database created with Oracle." }) },
    { keys: ["skills", "stack", "languages", "tech", "tools", "framework", "database", "programming"], reply: () => ({ text: knowledge.skills + " Project stacks on the site also include Kotlin, Jetpack Compose, Firebase, Room, Blazor, WPF, Node.js, Paystack, Docker, and Render. Purple Hearts uses a MySQL database that was created with Oracle." }) },
    { keys: ["education", "studying", "college", "rosebank", "modules", "qualification", "diploma"], reply: () => ({ text: knowledge.education }) },
    { keys: ["cyber", "security", "ethical hacking", "owasp", "popia"], reply: () => ({ text: "Hlamulo studies Ethical Hacking and applies secure input handling, data protection, and POPIA-aware design. CyberWise RSA is the awareness assistant, with a Blazor web chat and a WPF desktop app." }) },
    { keys: ["why hire", "strengths", "candidate", "good at", "competenc"], reply: () => ({ text: knowledge.competencies }) },
    { keys: ["cv", "resume", "download"], reply: () => ({ text: knowledge.cv, links: [{ label: "Download CV", href: "Hlamulo's Resume.pdf" }] }) },
    { keys: ["contact", "email", "whatsapp", "reach", "github", "linkedin"], reply: () => ({ text: "Email " + knowledge.email + ". WhatsApp is +27 78 355 9141. GitHub is " + knowledge.github + ". LinkedIn is " + knowledge.linkedin + ".", links: [{ label: "Email", href: "mailto:hlamulondhlovu11@gmail.com" }, { label: "WhatsApp", href: "https://wa.me/27783559141" }, { label: "GitHub", href: "https://github.com/Hlamulo-Ndhlovu" }] }) },
    { keys: ["career", "objective", "internship", "junior", "hire me", "job"], reply: () => ({ text: knowledge.objective, links: [{ label: "Contact", href: "contact.html" }] }) },
    { keys: ["who is hlamulo", "about hlamulo", "summary", "overview", "tell me about him"], reply: () => ({ text: knowledge.summary + " " + knowledge.education + " " + knowledge.projects }) },
    { keys: ["who are you", "your name", "what is your name"], reply: () => ({ text: "I'm the portfolio guide for " + knowledge.name + ", a " + knowledge.role + ". " + knowledge.askTopics }) },
    { keys: ["role", "what do you do", "what does he do", "specialize", "specialise"], reply: () => ({ text: knowledge.name + " is a " + knowledge.role + ". He builds for Android and iOS, uses Node.js on the backend, and ships MVC web systems. Purple Hearts is the live dating app for both Android and iOS." }) },
    { keys: ["reference"], reply: () => ({ text: "References are available on request." }) },
    { keys: ["hello", "hi", "hey", "how are you"], reply: () => ({ text: "Hello. I can open Hlamulo's projects, explain Purple Hearts, or point you to his CV and contact details. " + knowledge.askTopics }) },
    { keys: ["help", "what can i ask", "what can you", "topics"], reply: () => ({ text: knowledge.askTopics }) },
  ];

  function normalize(value) {
    return value.toLowerCase().replace(/['’]/g, "").replace(/[^a-z0-9.\s]/g, " ").replace(/\s+/g, " ").trim();
  }

  function getAnswer(rawQuestion) {
    const q = normalize(rawQuestion);
    const followUp = /^(more|tell me more|go on|details|expand|and|what else|continue)$/.test(q) || q === "tell me more about that";
    if (followUp && lastReply) {
      return { text: "Here is that again, a little more directly.\n" + (typeof lastReply === "string" ? lastReply : lastReply.text), links: lastReply.links || projectLink };
    }

    let best = null;
    let bestScore = 0;
    function matches(haystack, key) {
      if (key.length <= 3) {
        const escaped = key.replace(/[.]/g, "\\.");
        return new RegExp("(^|\\s)" + escaped + "(\\s|$)").test(haystack);
      }
      return haystack.includes(key);
    }

    intents.forEach((intent) => {
      intent.keys.forEach((key) => {
        if (matches(q, key) && key.length > bestScore) {
          best = intent;
          bestScore = key.length;
        }
      });
    });

    if (!best) {
      return { text: "I don't have that exact detail in the portfolio. " + knowledge.askTopics };
    }
    return best.reply();
  }

  function ask(raw) {
    const value = raw.trim();
    if (!value) return;
    appendMessage(value, "user");
    input.value = "";
    const typing = showTyping();
    const reply = getAnswer(value);
    lastReply = reply;
    window.clearTimeout(replyTimer);
    const wait = reducedMotion ? 0 : Math.min(900, 380 + String(reply.text).length);
    if (!wait) {
      typing.remove();
      appendMessage(reply, "ai");
      return;
    }
    replyTimer = window.setTimeout(() => {
      typing.remove();
      appendMessage(reply, "ai");
    }, wait);
  }

  function handleSend() {
    ask(input.value);
  }

  sendBtn.addEventListener("click", handleSend);
  input.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      handleSend();
    }
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && windowEl.classList.contains("is-open")) toggleWindow(false);
  });
  toggle.addEventListener("click", () => {
    if (windowEl.classList.contains("is-open")) input.focus();
  });
})();
