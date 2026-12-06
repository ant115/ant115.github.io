"use strict";

const projects = [
  {
    id: "catalog",
    number: "01",
    field: "Cloud operations",
    title: "Timing a catalog export",
    image: "images/project1.jpg",
    alt: "A bar chart of the twelve exported catalog prices; the third row is highest at 19.50.",
    summary:
      "A Linux batch job can finish without producing the file you expect. I checked both the clock and the output.",
    question: "Did the Rainforest exporter actually produce a usable catalog?",
    method:
      "I ran the .NET exporter on the Linux lab host, timed it, then opened the generated text file and checked its column header and rows.",
    result:
      "The run took 6.645 seconds of elapsed time and produced twelve product rows with IDs, descriptions, names, brands, types, and prices. That measures one run, not typical performance.",
  },
  {
    id: "memory",
    number: "02",
    field: "Digital forensics",
    title: "Following a process trail",
    image: "images/project2.jpg",
    alt: "A branching diagram illustrates the idea of following parent and child process relationships.",
    summary:
      "Two process IDs helped separate an observed relationship from a guess about what happened in a Windows memory image.",
    question:
      "What does the process list actually show about how a program started?",
    method:
      "I compared PID and parent PID in Volatility’s process listing: Firefox was PID 2444, and the fixture program (PID 2364) listed 2444 as its parent.",
    result:
      "The timestamp and matching IDs supported a parent-child relationship. A filename or string match by itself would not establish what the program did or which privileges it held.",
  },
  {
    id: "web",
    number: "03",
    field: "Web development",
    title: "Designing for small screens",
    image: "images/project3.jpg",
    alt: "Three browser frames step up from a phone to a tablet to a desktop layout.",
    summary:
      "This portfolio began with one narrow column. The menu, project notes, and contact preview grew from that constraint.",
    question:
      "Can someone read a case and preview a message on a phone using only a keyboard?",
    method:
      "I started with native links, buttons, and labeled inputs. The same document gains horizontal navigation and a wider gallery as space allows.",
    result:
      "The page keeps all five sections at every size. Case notes open in place, the form points to fields that need attention, and a valid preview stays on the device.",
  },
];

function readLocal(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}
function writeLocal(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* The current tab still works without storage. */
  }
}
function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text !== null) node.textContent = text;
  if (className) node.className = className;
  return node;
}
function setupNavigation() {
  const toggle = document.getElementById("menu-toggle");
  const nav = document.getElementById("site-nav");
  const wide = window.matchMedia("(min-width: 48rem)");
  let expanded = false;
  function setMenu(open) {
    expanded = open && !wide.matches;
    toggle.hidden = wide.matches;
    toggle.setAttribute("aria-expanded", String(expanded));
    toggle.querySelector(".menu-sign").textContent = expanded ? "−" : "+";
    nav.hidden = !wide.matches && !expanded;
  }
  toggle.addEventListener("click", () => setMenu(!expanded));
  nav.addEventListener("click", (event) => {
    const link = event.target.closest("a");
    if (!link) return;
    setMenu(false);
    document.querySelector(link.hash).focus({ preventScroll: true });
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && expanded) {
      setMenu(false);
      toggle.focus();
    }
  });
  document.addEventListener("click", (event) => {
    if (
      expanded &&
      !nav.contains(event.target) &&
      !toggle.contains(event.target)
    )
      setMenu(false);
  });
  wide.addEventListener("change", () => {
    const wasToggle = document.activeElement === toggle;
    const wasNav = nav.contains(document.activeElement);
    setMenu(false);
    if (wasToggle && wide.matches) nav.querySelector("a").focus();
    if (wasNav && !wide.matches) toggle.focus();
  });
  setMenu(false);
}
function setupTheme() {
  const button = document.getElementById("theme-toggle");
  const system = window.matchMedia("(prefers-color-scheme: dark)");
  let preference = readLocal("ae.theme.v1");
  const themes = ["light", "dark", "blue"];
  if (!themes.includes(preference)) preference = null;
  function applyTheme() {
    const theme = preference || (system.matches ? "dark" : "light");
    document.documentElement.dataset.theme = theme;
    const name = theme.charAt(0).toUpperCase() + theme.slice(1);
    button.querySelector("span:last-child").textContent = "Theme: " + name;
    button.setAttribute("aria-label", "Change color theme. Current: " + name);
  }
  button.hidden = false;
  button.addEventListener("click", () => {
    preference =
      themes[
        (themes.indexOf(document.documentElement.dataset.theme) + 1) %
          themes.length
      ];
    applyTheme();
    writeLocal("ae.theme.v1", preference);
  });
  system.addEventListener("change", applyTheme);
  applyTheme();
}
// Store an index of the project notes a visitor left open, never form data.
function renderProjects(items) {
  const gallery = document.getElementById("project-gallery");
  const storageKey = "ae.open-projects.v1";
  let saved = [];
  try {
    const records = JSON.parse(readLocal(storageKey) || "[]");
    if (Array.isArray(records))
      saved = records
        .filter((p) => p && typeof p.id === "string")
        .map((p) => p.id);
  } catch {
    /* Outdated or invalid saved data starts with all notes closed. */
  }
  for (const project of items) {
    const article = element("article", null, "card");
    const img = document.createElement("img");
    Object.assign(img, {
      src: project.image,
      alt: project.alt,
      width: 720,
      height: 405,
      loading: "lazy",
      decoding: "async",
    });
    const body = element("div", null, "card-body");
    const title = element("h3", project.title);
    title.id = "title-" + project.id;
    article.setAttribute("aria-labelledby", title.id);
    body.append(
      element("p", project.number + " / " + project.field, "card-kicker"),
      title,
      element("p", project.summary, "card-copy"),
    );
    const details = document.createElement("details");
    details.dataset.projectId = project.id;
    details.open = saved.includes(project.id);
    const summary = element("summary", "Read case notes");
    summary.setAttribute("aria-label", "Read case notes: " + project.title);
    const content = element("div", null, "case-body");
    const list = document.createElement("dl");
    for (const [label, text] of [
      ["Question", project.question],
      ["Approach", project.method],
      ["Finding", project.result],
    ]) {
      list.append(element("dt", label), element("dd", text));
    }
    content.append(list);
    details.append(summary, content);
    details.addEventListener("toggle", () => {
      summary.firstChild.textContent = details.open
        ? "Close case notes"
        : "Read case notes";
      summary.setAttribute(
        "aria-label",
        summary.firstChild.textContent + ": " + project.title,
      );
      const openIds = new Set(
        [...gallery.querySelectorAll("details[open]")].map(
          (node) => node.dataset.projectId,
        ),
      );
      const snapshot = items
        .filter((p) => openIds.has(p.id))
        .map((p) => ({ id: p.id, title: p.title }));
      writeLocal(storageKey, JSON.stringify(snapshot));
    });
    body.append(details);
    article.append(img, body);
    gallery.append(article);
  }
}
setupNavigation();
setupTheme();
renderProjects(projects);

function setupContact() {
  const form = document.getElementById("contact-form");
  const fields = ["name", "email", "message"].map((id) =>
    document.getElementById(id),
  );
  const status = document.getElementById("form-status");
  const preview = document.getElementById("note-preview");
  const button = document.getElementById("preview-button");
  const rules = {
    name: {
      min: 2,
      max: 70,
      missing: "Enter your name.",
      length: "Use 2–70 characters for your name.",
    },
    email: {
      max: 254,
      missing: "Enter an email address.",
      length: "Use at most 254 characters for your email.",
    },
    message: {
      min: 15,
      max: 1200,
      missing: "Enter a message.",
      length: "Write a message between 15 and 1,200 characters.",
    },
  };
  form.noValidate = true;
  button.disabled = false;
  function validate(field) {
    const value = field.value.trim();
    const rule = rules[field.id];
    let error = "";
    if (!value) error = rule.missing;
    else if ((rule.min && value.length < rule.min) || value.length > rule.max)
      error = rule.length;
    else if (field.type === "email" && field.validity.typeMismatch)
      error = "Enter an email in the format name@example.com.";
    else if (field.validity.patternMismatch) error = rule.length;
    const feedback = document.getElementById(field.id + "-error");
    feedback.textContent = error ? "Error: " + error : "";
    if (error) field.setAttribute("aria-invalid", "true");
    else field.removeAttribute("aria-invalid");
    return !error;
  }
  form.addEventListener("input", (event) => {
    if (event.target.getAttribute("aria-invalid") === "true")
      validate(event.target);
    if (!preview.hidden) {
      preview.hidden = true;
      preview.replaceChildren();
      status.textContent = "Note changed. Preview it again to see your edits.";
    }
  });
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const invalid = fields.filter((field) => !validate(field));
    preview.replaceChildren();
    preview.hidden = true;
    if (invalid.length) {
      status.textContent =
        invalid.length === 1
          ? "Check the field marked with an error."
          : "Check the " + invalid.length + " fields marked with errors.";
      invalid[0].focus();
      return;
    }
    const data = new FormData(form);
    const name = String(data.get("name")).trim();
    status.textContent = "Preview ready, " + name + ". Nothing was sent.";
    preview.append(
      element(
        "p",
        String(data.get("topic")) + " / " + String(data.get("detail")),
      ),
    );
    if (data.has("includeBody"))
      preview.append(element("p", String(data.get("message")).trim()));
    preview.hidden = false;
  });
}
setupContact();
