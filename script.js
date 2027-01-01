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

// Portfolio guide: Hlamulo facts, general programming answers, and full screen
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
  let pendingTool = null;

  const toggleLabel = toggle.querySelector("span:last-child");
  if (toggleLabel) toggleLabel.textContent = "Ask the AI";

  const status = windowEl.querySelector(".ai-assistant-header-text span");
  if (status) status.textContent = "Online";

  input.placeholder = "Ask about Hlamulo or programming...";

  const welcome = messages.querySelector(".ai-message.ai");
  if (welcome) {
    welcome.textContent =
      "Ask me about Hlamulo's projects, stack, and contact details, or about programming itself. You can also say schedule a 15-minute intro call, or send a job spec.";
  }

  messages.setAttribute("aria-live", "polite");

  const headerActions = document.createElement("div");
  headerActions.className = "ai-assistant-actions";
  const expandBtn = document.createElement("button");
  expandBtn.type = "button";
  expandBtn.className = "ai-assistant-expand";
  expandBtn.textContent = "Full screen";
  expandBtn.setAttribute("aria-pressed", "false");
  headerActions.appendChild(expandBtn);
  headerActions.appendChild(closeBtn);
  windowEl.querySelector(".ai-assistant-header").appendChild(headerActions);

  const suggestions = document.createElement("div");
  suggestions.className = "ai-suggestions";
  const prompts = [
    ["About Hlamulo", "Who is Hlamulo?"],
    ["Shipped work", "What has Hlamulo shipped?"],
    ["What is an API?", "What is an API?"],
    ["Explain OOP", "Explain object oriented programming"],
    ["Contact", "How do I contact Hlamulo?"],
    ["Schedule a call", "Schedule a 15-minute intro call"],
    ["Automation", "How does the lead triage automation work?"],
  ];
  prompts.forEach(([label, question]) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = label;
    button.addEventListener("click", () => ask(question));
    suggestions.appendChild(button);
  });
  windowEl.insertBefore(suggestions, windowEl.querySelector(".ai-assistant-footer"));

  function setFullscreen(on) {
    windowEl.classList.toggle("is-fullscreen", on);
    document.body.classList.toggle("ai-fullscreen-open", on);
    expandBtn.textContent = on ? "Exit full screen" : "Full screen";
    expandBtn.setAttribute("aria-pressed", on ? "true" : "false");
    expandBtn.setAttribute("aria-label", on ? "Exit full screen" : "Open assistant full screen");

    const active = document.fullscreenElement === windowEl;
    if (on && !active && windowEl.requestFullscreen) {
      windowEl.requestFullscreen().catch(() => {});
    } else if (!on && active && document.exitFullscreen) {
      document.exitFullscreen().catch(() => {});
    }
  }

  document.addEventListener("fullscreenchange", () => {
    if (document.fullscreenElement === windowEl) {
      windowEl.classList.add("is-fullscreen");
      document.body.classList.add("ai-fullscreen-open");
      expandBtn.textContent = "Exit full screen";
      expandBtn.setAttribute("aria-pressed", "true");
      return;
    }
    if (windowEl.classList.contains("is-fullscreen") && !document.fullscreenElement) {
      windowEl.classList.remove("is-fullscreen");
      document.body.classList.remove("ai-fullscreen-open");
      expandBtn.textContent = "Full screen";
      expandBtn.setAttribute("aria-pressed", "false");
    }
  });

  function toggleWindow(open) {
    windowEl.classList.toggle("is-open", open);
    toggle.classList.toggle("is-hidden", open);
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    if (!open) setFullscreen(false);
  }

  toggle.addEventListener("click", () => toggleWindow(!windowEl.classList.contains("is-open")));
  closeBtn.addEventListener("click", () => toggleWindow(false));
  expandBtn.addEventListener("click", () => {
    if (!windowEl.classList.contains("is-open")) toggleWindow(true);
    setFullscreen(!windowEl.classList.contains("is-fullscreen"));
    input.focus();
  });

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
      "The project list includes PulseOps AI at hlamulo-ndhlovu.github.io/PulseOps-AI (HTML, CSS, JavaScript, n8n, LLM runs), ProKreatives at prokreatives.co.za (HTML, CSS, JavaScript, GitHub Pages), AutoStockIQ on Render (C#, ASP.NET Core MVC, Entity Framework Core, SQLite, Docker), StudySinc on Google Play (Kotlin, Jetpack Compose, Firebase, Room), Purple Hearts (live dating app for Android and iOS, with Node.js, Paystack, and a MySQL database created with Oracle), BankSmart (Kotlin Android finance app), CyberWise RSA (C#, Blazor WebAssembly and WPF on .NET 8), the Contract Monthly Claim System (ASP.NET Core 8 MVC, Entity Framework Core, SQL Server, Bootstrap, Chart.js), Let's Move Out (HTML, CSS, JavaScript), and the lead triage automation demo on this site.",
    pulseops:
      "PulseOps AI is a live operations dashboard at hlamulo-ndhlovu.github.io/PulseOps-AI. It lets a visitor configure a lead, ticket, or invoice workflow, post the JSON to an n8n Cloud webhook, and inspect the AI result, latency, and run log. Mock Mode keeps the demo working if n8n is offline. The source is github.com/Hlamulo-Ndhlovu/PulseOps-AI.",
    automation:
      "The lead triage demo takes an inquiry, checks the fields, redacts emails, phone numbers, and South African ID numbers, classifies the intent, writes structured JSON, drafts a reply, and waits for a person to approve the email. The form posts to an n8n Cloud webhook. An LLM classifies the redacted note and drafts the reply. If the model fails, rules classify the note. If n8n is not reachable, the browser runs the same checks. The assistant can also prepare a 15-minute intro call or a job-spec email after it validates the details. When a question about Hlamulo is thin on the usual topic match, it retrieves the closest CV or project note stored with this site and names the source.",
    prokreatives:
      "ProKreatives is a deployed company website at prokreatives.co.za. It presents a technology partner for product engineering, cloud platforms, cybersecurity, data and AI, and marketing. The multi-page site includes capabilities, teams, method, and contact, and it is published on a custom domain. The source is github.com/Hlamulo-Ndhlovu/ProKreatives.",
    letsMoveOut:
      "Let's Move Out is a live business website Hlamulo built for a concierge-style moving and property care company. It features an instant-estimate calculator, booking form, testimonials, and a fully responsive design, built with HTML, CSS, and JavaScript and deployed on GitHub Pages at hlamulo-ndhlovu.github.io/lets-move-out.",
    cmcs:
      "CMCS is a Contract Monthly Claim System, an ASP.NET Core 8 MVC app in C#. It uses Entity Framework Core, SQL Server locally, Bootstrap 5, and Chart.js. Lecturer claims move through a programme coordinator and an academic manager, then into an HR payments hub. The source is github.com/Hlamulo-Ndhlovu/CMCS.",
    studysinc:
      "StudySinc is an Android student workspace published on Google Play as com.prokreatives.studysync. The repository is Kotlin with Jetpack Compose, Firebase Auth, Firestore, Storage, and Cloud Messaging, plus Room, Retrofit, LiveKit, and Gradle. Study tasks keep a Room copy on the device and a Firestore copy for the signed-in user. Group messages, typing, and files are limited to group members. GitHub Actions runs the unit tests and builds a debug APK.",
    cyberwise:
      "CyberWise RSA is a cybersecurity AI written in C#. The browser version is Blazor WebAssembly on GitHub Pages, and the Windows version is a WPF desktop app on .NET 8. Guests can chat with a daily limit. An account unlocks website review, picture and PDF scans, history, and online search. The source is github.com/Hlamulo-Ndhlovu/CyberWiseRSA.",
    gasoline:
      "The Gasoline Mobile Application is an Android project built with Jetpack Compose. It includes multi-screen navigation, authentication screens, loading screens, dynamic order screens, Material 3 UI principles, and reusable components.",
    chatbot:
      "The Cybersecurity Awareness Chatbot is a C# console application created to educate South African citizens about cybersecurity. It uses structured conversation flows and user input validation.",
    orderApp:
      "The Order Management Web Application is an ASP.NET Core MVC project for managing customer orders. It uses Entity Framework Core, CRUD operations, database interaction, and data validation.",
    competencies:
      "His key competencies include problem solving, analytical thinking, debugging, testing, team collaboration, time management, willingness to learn, secure input handling, and practical software design.",
    objective:
      "Hlamulo is looking for a Junior Software Developer, Mobile Developer, Full stack Developer, AI automation, or internship opportunity where he can apply his programming knowledge, gain industry experience, and contribute to real-world software solutions.",
    cv:
      "The CV is a one-page employer document. Hlamulo is a full-stack developer who builds for Android and iOS, with Node.js on the backend. It leads with StudySinc on Google Play, AutoStockIQ on Render, Purple Hearts, and ProKreatives. The download file is Hlamulo's Resume.pdf.",
    askTopics:
      "Ask about Hlamulo's projects, skills, education, CV, contact details, or the lead triage automation. You can also ask programming questions, schedule a 15-minute intro call, or send a job spec. Say tell me more after an answer.",
  };

  const projectLink = [{ label: "Open Projects", href: "projects.html" }];

  const intents = [
    { keys: ["pulseops", "pulse ops", "operations hub"], reply: () => ({ text: knowledge.pulseops, links: [{ label: "Open PulseOps AI", href: "https://hlamulo-ndhlovu.github.io/PulseOps-AI/" }, { label: "GitHub", href: "https://github.com/Hlamulo-Ndhlovu/PulseOps-AI" }] }) },
    { keys: ["lead triage", "automation demo", "automation", "triage pipeline"], reply: () => ({ text: knowledge.automation, links: [{ label: "Open automation", href: "automation.html" }] }) },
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
    { keys: ["cyber", "security", "ethical hacking", "owasp", "popia"], reply: () => ({ text: "Hlamulo studies Ethical Hacking and applies secure input handling, data protection, and POPIA-aware design. CyberWise RSA is the cybersecurity AI, with a Blazor web chat and a WPF desktop app." }) },
    { keys: ["why hire", "strengths", "candidate", "good at", "competenc"], reply: () => ({ text: knowledge.competencies }) },
    { keys: ["cv", "resume", "download"], reply: () => ({ text: knowledge.cv, links: [{ label: "Download CV", href: "Hlamulo's Resume.pdf" }] }) },
    { keys: ["contact", "email", "whatsapp", "reach", "github", "linkedin"], reply: () => ({ text: "Email " + knowledge.email + ". WhatsApp is +27 78 355 9141. GitHub is " + knowledge.github + ". LinkedIn is " + knowledge.linkedin + ".", links: [{ label: "Email", href: "mailto:hlamulondhlovu11@gmail.com" }, { label: "WhatsApp", href: "https://wa.me/27783559141" }, { label: "GitHub", href: "https://github.com/Hlamulo-Ndhlovu" }] }) },
    { keys: ["career", "objective", "internship", "junior", "hire me", "job"], reply: () => ({ text: knowledge.objective, links: [{ label: "Contact", href: "contact.html" }] }) },
    { keys: ["who is hlamulo", "about hlamulo", "summary", "overview", "tell me about him"], reply: () => ({ text: knowledge.summary + " " + knowledge.education + " " + knowledge.projects }) },
    { keys: ["who are you", "your name", "what is your name"], reply: () => ({ text: "I'm Hlamulo's portfolio assistant. I can explain his work and answer general programming questions. " + knowledge.askTopics }) },
    { keys: ["role", "what do you do", "what does he do", "specialize", "specialise"], reply: () => ({ text: knowledge.name + " is a " + knowledge.role + ". He builds for Android and iOS, uses Node.js on the backend, and ships MVC web systems. Purple Hearts is the live dating app for both Android and iOS." }) },
    { keys: ["reference"], reply: () => ({ text: "References are available on request." }) },
    { keys: ["hello", "hi", "hey", "how are you"], reply: () => ({ text: "Hello. I can talk about Hlamulo's projects, or explain a programming topic. " + knowledge.askTopics }) },
    { keys: ["help", "what can i ask", "what can you", "topics"], reply: () => ({ text: knowledge.askTopics }) },
  ];

  function normalize(value) {
    return value.toLowerCase().replace(/c#/g, "csharp").replace(/['’]/g, "").replace(/[^a-z0-9.\s]/g, " ").replace(/\s+/g, " ").trim();
  }

  const programmingTopics = [
    { keys: ["what is programming", "what is coding", "learn to code", "how to start programming"], text: "Programming is writing instructions a computer can follow. You start with one language, practice small programs, and learn how data, decisions, and repetition fit together. Python and JavaScript are common first languages. Hlamulo's own work uses C#, Kotlin, Java, JavaScript, SQL, and Node.js." },
    { keys: ["python"], text: "Python is a readable general-purpose language used for automation, web backends, data work, and scripting. It uses indentation to mark blocks, and it runs through an interpreter. A tiny example is: print('Hello')." },
    { keys: ["javascript", "js"], text: "JavaScript is the language of the browser. It updates pages, handles clicks and forms, and can also run on a server with Node.js. Hlamulo uses JavaScript on sites such as ProKreatives and Let's Move Out, and Node.js on Purple Hearts." },
    { keys: ["typescript"], text: "TypeScript is JavaScript with types. The types catch mistakes before the code runs, and the TypeScript compiler turns the code into plain JavaScript." },
    { keys: ["java"], text: "Java is a compiled, object-oriented language that runs on the Java Virtual Machine. It is widely used for Android, backend services, and large business systems. A class holds the data and the methods that work on that data." },
    { keys: ["kotlin"], text: "Kotlin is a modern language that runs on the Java Virtual Machine and is the preferred language for Android. It is more concise than Java and works with Jetpack Compose for UI. Hlamulo uses Kotlin and Jetpack Compose on StudySinc and BankSmart." },
    { keys: ["c#", "csharp", "c sharp"], text: "C# is a language from Microsoft, used with .NET for web apps, desktop apps, and APIs. Hlamulo uses C# with ASP.NET Core MVC on AutoStockIQ and the Contract Monthly Claim System, and with Blazor and WPF on CyberWise RSA." },
    { keys: ["node.js", "nodejs", "node js"], text: "Node.js lets JavaScript run outside the browser, usually as a backend. It handles requests, talks to a database, and returns JSON. Hlamulo uses Node.js as the backend for Purple Hearts." },
    { keys: ["sql"], text: "SQL is the language used to read and change data in a relational database. SELECT reads rows, INSERT adds them, UPDATE changes them, and DELETE removes them. Tables are linked with keys so the same fact is not stored in many places." },
    { keys: ["html"], text: "HTML is the structure of a web page. Elements such as headings, paragraphs, links, forms, and images tell the browser what is on the page. CSS then styles that structure, and JavaScript adds behaviour." },
    { keys: ["css"], text: "CSS controls how a page looks: colour, spacing, layout, and responsive behaviour. Flexbox and Grid are the usual layout tools. A media query changes the layout when the screen is narrow." },
    { keys: ["swift"], text: "Swift is Apple's language for iOS, iPadOS, and macOS apps. It is designed to be safe and readable, and it is commonly used with SwiftUI or UIKit." },
    { keys: ["variable"], text: "A variable is a named place that stores a value, such as a name, a count, or a true-or-false flag. The program can read that value later and change it when the rules allow." },
    { keys: ["function", "method"], text: "A function is a named block of code that does one job. It can take inputs, called parameters, and return a result. Methods are functions that belong to an object or a class." },
    { keys: ["loop", "for loop", "while loop"], text: "A loop repeats work. A for loop is useful when you know the items or the count. A while loop repeats while a condition stays true. Every loop needs a way to stop." },
    { keys: ["array", "list"], text: "An array, or list, stores several values in order. You can read an item by its index, add items, and loop through the collection. The first index is usually 0." },
    { keys: ["object oriented", "oop", "class and object", "encapsulation", "inheritance", "polymorphism"], text: "Object-oriented programming groups data and behaviour into objects. A class is the blueprint, and an object is one instance of that class. Encapsulation keeps internal details private. Inheritance lets one class reuse another. Polymorphism lets different classes respond to the same call in their own way." },
    { keys: ["api", "rest api", "rest"], text: "An API is a contract that lets one program ask another for data or an action. A REST API usually uses HTTP: GET reads, POST creates, PUT or PATCH updates, and DELETE removes. The data is often JSON." },
    { keys: ["http", "https", "status code"], text: "HTTP is the protocol browsers and servers use to exchange requests and responses. HTTPS encrypts that traffic. Common status codes are 200 for success, 404 when a resource is missing, and 500 when the server fails." },
    { keys: ["json"], text: "JSON is a text format for structured data. It uses objects with named fields and arrays of values. APIs often send JSON because both browsers and servers can read it easily." },
    { keys: ["git", "github", "version control", "pull request", "commit"], text: "Git records changes to code over time. A commit is a saved snapshot. A branch lets you work without changing the main line. GitHub hosts the repository, and a pull request is a request to review and merge a branch." },
    { keys: ["database", "relational database", "sql server", "sqlite"], text: "A database stores information so an application can save it and find it later. A relational database keeps data in tables with rows and columns, and SQL is used to query those tables. MySQL, SQL Server, and SQLite are relational databases." },
    { keys: ["nosql", "sql vs nosql", "difference between sql and nosql"], text: "SQL databases store data in related tables with a fixed schema. NoSQL databases store data in other shapes, such as documents or key-value pairs, and they are often chosen when the data changes shape or must scale across many machines. Firestore, used by StudySinc, is a document database." },
    { keys: ["frontend", "front end", "backend", "back end", "full stack", "full-stack"], text: "The frontend is what a person sees and uses. The backend is the server, database, and rules behind it. A full-stack developer works on both sides and on how they connect." },
    { keys: ["mvc", "model view controller"], text: "MVC splits an app into three parts. The model holds data and rules. The view shows the screen. The controller receives the request and decides what happens next. ASP.NET Core MVC uses this pattern." },
    { keys: ["algorithm"], text: "An algorithm is a clear sequence of steps that solves a problem. Searching a list, sorting names, and calculating a price are algorithms. A good algorithm is correct, and it stays practical as the input grows." },
    { keys: ["data structure", "stack", "queue", "hash map", "dictionary"], text: "A data structure is a way to organise data. An array keeps items in order. A stack takes the last item first. A queue takes the first item first. A hash map, or dictionary, finds a value quickly from a key." },
    { keys: ["recursion"], text: "Recursion is when a function calls itself to solve a smaller version of the same problem. It needs a base case that stops the calls. Without that stop, the calls continue until the program runs out of stack space." },
    { keys: ["async", "asynchronous", "promise", "await"], text: "Asynchronous code lets a program start a slow task, such as a network request, and keep working while it waits. In JavaScript, a Promise represents a result that will arrive later, and await pauses that function until the Promise finishes." },
    { keys: ["debug", "debugging", "bug"], text: "Debugging is finding why a program does not behave as expected. Read the error, reproduce the problem, check the inputs, and inspect the values at the point where the result goes wrong. Fix one cause at a time, then test again." },
    { keys: ["testing", "unit test", "unit tests"], text: "A test checks that code still does what it should. A unit test checks one function or class in isolation. Running tests after a change catches breakages before users see them." },
    { keys: ["compiler", "interpreter"], text: "A compiler translates source code into another form, often machine code or bytecode, before the program runs. An interpreter runs the source more directly. Java and C# are compiled to bytecode, then run by a virtual machine. Python is usually interpreted." },
    { keys: ["framework", "library"], text: "A library is code you call when you need it. A framework calls your code and controls the flow of the application. ASP.NET Core and Jetpack Compose are frameworks. A small date helper is a library." },
    { keys: ["authentication", "authorization", "login"], text: "Authentication checks who a user is, usually with a sign-in. Authorization checks what that signed-in user is allowed to do. A safe app verifies both on the server, and it never trusts the browser alone." },
    { keys: ["encryption", "hashing", "password hash"], text: "Encryption scrambles data so only someone with the key can read it. Hashing turns a value into a fingerprint that is not meant to be reversed. Passwords should be stored as salted hashes, never as plain text." },
    { keys: ["html css javascript", "how a website works", "how websites work"], text: "A website usually starts with HTML for structure, CSS for appearance, and JavaScript for behaviour. The browser requests those files from a server, builds the page, and then responds to clicks and form input." },
    { keys: ["android"], text: "Android apps are commonly written in Kotlin. Jetpack Compose builds the screens, and the app can store data locally with Room or sync it with a backend such as Firebase." },
    { keys: ["crud"], text: "CRUD stands for create, read, update, and delete. Most apps that store records need those four operations, whether the data lives in SQL, a document database, or an API." },
    { keys: ["docker"], text: "Docker packages an application and its dependencies into an image. A container runs that image the same way on a laptop or a host such as Render. AutoStockIQ is packaged with Docker." },
    { keys: ["normalization", "normalisation", "1nf", "2nf", "3nf"], text: "Normalization organises database tables so each fact is stored once. First normal form keeps values atomic. Second normal form removes partial dependence on a composite key. Third normal form removes dependence on non-key columns. The goal is accurate data and fewer update mistakes." },
    { keys: ["workflow automation", "what is automation", "business automation"], text: "Workflow automation takes a repeated business step and runs it as a checked sequence: a trigger, validation, a decision, and an action such as saving a record or preparing a message. A reliable flow keeps a person in the loop when the result should not be sent automatically." },
    { keys: ["document retrieval", "grounded answer", "what is retrieval"], text: "Retrieval means the assistant looks up stored documents and answers from the closest passage, instead of relying only on a memorised reply. Naming the source makes it easier to check the answer against the original note." },
  ];

  function automationApi() {
    return window.HlamuloAutomation || null;
  }

  function extractEmail(text) {
    const match = String(text || "").match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i);
    return match ? match[0] : "";
  }

  function finishSchedule(details) {
    const api = automationApi();
    const summary =
      "Intro call request\nName: " + details.name +
      "\nEmail: " + details.email +
      "\nPreferred time: " + details.time +
      "\nLength: 15 minutes";
    return {
      text: "The call request is ready.\n" + summary + "\nNothing is sent until you open the email or WhatsApp message and send it.",
      links: [
        { label: "Open email", href: api.mailtoLink("15-minute intro call", summary) },
        { label: "Open WhatsApp", href: api.whatsappLink(summary) },
      ],
    };
  }

  function handlePending(raw) {
    const api = automationApi();
    if (!pendingTool || !api) return null;
    if (/^(cancel|stop|never mind|nevermind)$/i.test(String(raw || "").trim())) {
      pendingTool = null;
      return { text: "Cancelled. No message was prepared." };
    }
    if (pendingTool === "schedule") {
      const email = extractEmail(raw);
      const timeMatch = String(raw).match(/\b((?:mon|tues|wednes|thurs|fri|satur|sun)day\b[^,\n]*|\d{1,2}(?::\d{2})?\s*(?:am|pm)|tomorrow[^,\n]*|today[^,\n]*)/i);
      const time = timeMatch ? timeMatch[0].trim() : "";
      let name = String(raw);
      if (email) name = name.replace(email, " ");
      if (time) name = name.replace(new RegExp(time.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i"), " ");
      name = name.replace(/\b(name|email|time|preferred|call|intro|schedule|please|my|is)\b/gi, " ").replace(/[,:]/g, " ").replace(/\s+/g, " ").trim();
      if (!email || !api.validEmail(email)) {
        return { text: "I still need a valid email, plus your name and a preferred time. Example: Thabo Mokoena, thabo@example.com, Friday 10:00. Say cancel to stop." };
      }
      if (name.length < 2) {
        return { text: "I have the email. Send your name and a preferred time as well. Say cancel to stop." };
      }
      if (!time) {
        return { text: "I have the name and email. Add a preferred time, such as Friday 10:00. Say cancel to stop." };
      }
      pendingTool = null;
      return finishSchedule({ name: name, email: email, time: time });
    }
    if (pendingTool === "jobspec") {
      const spec = String(raw || "").trim();
      if (spec.length < 40) {
        return { text: "Paste the role and the job spec in at least 40 characters. Say cancel to stop." };
      }
      pendingTool = null;
      const summary = "Job spec for Hlamulo\n\n" + spec.slice(0, 1200);
      return {
        text: "The job spec is ready to send.\nSummary: " + spec.slice(0, 180) + (spec.length > 180 ? "..." : "") + "\nNothing is sent until you open the email and send it.",
        links: [{ label: "Open email", href: api.mailtoLink("Job spec for Hlamulo", summary) }],
      };
    }
    return null;
  }

  function groundedReply(raw) {
    const api = automationApi();
    if (!api) return null;
    const hits = api.retrieve(raw, 2);
    if (!hits.length || hits[0].score < 3) return null;
    return {
      text: hits[0].text + " Source: " + hits[0].source + ".",
      links: hits[0].links,
    };
  }

  function getAnswer(rawQuestion) {
    const q = normalize(rawQuestion);
    const followUp = /^(more|tell me more|go on|details|expand|and|what else|continue)$/.test(q) || q === "tell me more about that";
    if (followUp && lastReply) {
      return { text: "Here is that again, a little more directly.\n" + (typeof lastReply === "string" ? lastReply : lastReply.text), links: lastReply.links || projectLink };
    }

    if (/(how to|help me|write).*(hack|exploit|malware|ransomware|keylogger|steal password|ddos)/.test(q)) {
      return { text: "I can explain defensive programming, authentication, and secure data handling. I cannot help with breaking into systems or writing malware." };
    }

    const pendingReply = handlePending(rawQuestion);
    if (pendingReply) return pendingReply;

    if ((/\b(schedule|book|arrange)\b/.test(q) && /\b(call|intro|meeting)\b/.test(q)) || (/\b15 minute\b/.test(q) && /\bcall\b/.test(q))) {
      pendingTool = "schedule";
      if (extractEmail(rawQuestion)) return handlePending(rawQuestion);
      return { text: "I can prepare a 15-minute intro call. Send your name, email, and a preferred time. Example: Thabo Mokoena, thabo@example.com, Friday 10:00. Say cancel to stop." };
    }

    if (/\b(job spec|job description|send my role)\b/.test(q) || (/\bsend\b/.test(q) && /\b(job|role|vacancy)\b/.test(q))) {
      pendingTool = "jobspec";
      if (String(rawQuestion).trim().length >= 80) return handlePending(rawQuestion);
      return { text: "Paste the role and the job spec. I will check the length, summarise it, and prepare an email to Hlamulo. Say cancel to stop." };
    }

    function matches(haystack, key) {
      if (key.length <= 3) {
        const escaped = key.replace(/[.]/g, "\\.");
        return new RegExp("(^|\\s)" + escaped + "(\\s|$)").test(haystack);
      }
      return haystack.includes(key);
    }

    function bestMatch(list) {
      let best = null;
      let bestScore = 0;
      list.forEach((item) => {
        item.keys.forEach((key) => {
          if (matches(q, key) && key.length > bestScore) {
            best = item;
            bestScore = key.length;
          }
        });
      });
      return best;
    }

    const aboutHim = /\b(hlamulo|his|him|portfolio|resume|cv|hire|contact|whatsapp)\b/.test(q);
    const projectHit = bestMatch(intents.filter((intent) => intent.keys.some((key) => key.length > 4 && !["project", "projects", "portfolio", "programming", "database", "website", "websites", "android", "kotlin", "security", "github"].includes(key))));
    const programmingHit = bestMatch(programmingTopics);
    const portfolioHit = bestMatch(intents);
    const asksConcept = /^(what is|whats|explain|define|how does|how do|difference between|tell me about)\b/.test(q);

    if (projectHit && !asksConcept) return projectHit.reply();
    if (aboutHim && portfolioHit) return portfolioHit.reply();
    if (programmingHit && (asksConcept || !portfolioHit || !aboutHim)) return { text: programmingHit.text };
    if (portfolioHit) return portfolioHit.reply();
    if (programmingHit) return { text: programmingHit.text };

    if (aboutHim || /\b(room|firestore|paystack|render|diploma|redact)\b/.test(q)) {
      const grounded = groundedReply(rawQuestion);
      if (grounded) return grounded;
    }

    return { text: "I can answer that if you ask it as a programming question or as a question about Hlamulo. " + knowledge.askTopics };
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
    if (event.key === "Escape" && windowEl.classList.contains("is-fullscreen")) {
      setFullscreen(false);
      return;
    }
    if (event.key === "Escape" && windowEl.classList.contains("is-open")) toggleWindow(false);
  });
  toggle.addEventListener("click", () => {
    if (windowEl.classList.contains("is-open")) input.focus();
  });
})();
