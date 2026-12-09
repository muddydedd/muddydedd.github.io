/* Profile rendering and CV actions. Change personal details in profile.js. */
(() => {
  "use strict";

  // Write profile values as text so editing your name never requires editing markup.
  for (const element of document.querySelectorAll("[data-profile]")) {
    element.textContent = profile[element.dataset.profile];
  }

  // Home uses a two-line name. Keep the final word red, like the original design.
  const words = profile.name.trim().split(/\s+/);
  const surname = words.pop();
  const accent = document.createElement("span");
  accent.textContent = surname + ".";
  document.querySelector("#home h1").replaceChildren(
    words.join(" "), document.createElement("br"), accent
  );
  document.querySelector(".brand").setAttribute("aria-label", profile.name + ", home");
  document.title = profile.name + " — Portfolio";

  // Render study topics and specializations in Connect and the CV from the same arrays.
  // The data-list attribute names the matching key in profile.js.
  for (const section of document.querySelectorAll("[data-list]")) {
    const values = profile[section.dataset.list];
    section.hidden = !values.length;
    const items = values.map(value => {
      const li = document.createElement("li");
      li.textContent = value;
      return li;
    });
    section.querySelector("ul").replaceChildren(...items);
  }

  // Build the same labeled icon list in the Skills section and the CV.
  // Alt text is empty because the skill name is already next to every icon.
  for (const container of document.querySelectorAll("[data-technical-skills]")) {
    for (const [title, names] of Object.entries(profile.technicalSkills)) {
      if (!names.length) continue;
      const row = document.createElement("div");
      row.className = "technical-row";
      const heading = document.createElement(container.closest("#cv") ? "h4" : "h3");
      heading.textContent = title;
      const list = document.createElement("ul");
      for (const name of names) {
        const item = document.createElement("li");
        const icon = document.createElement("img");
        icon.src = skillIcons(name);
        icon.alt = "";
        icon.width = 24;
        icon.height = 24;
        item.append(icon, document.createTextNode(name));
        list.append(item);
      }
      row.append(heading, list);
      container.append(row);
    }
  }

  // Keep the Email button destination and tooltip in sync when profile.js changes.
  const emailLink = document.getElementById("contact-email");
  emailLink.textContent = "Email: " + profile.email;
  emailLink.href = "mailto:" + profile.email;

  // Activate a social link after you supply its URL. Empty URLs keep the placeholder.
  for (const placeholder of document.querySelectorAll("[data-social]")) {
    const address = profile[placeholder.dataset.social];
    if (!address) continue;
    try {
      const url = new URL(address);
      if (url.protocol !== "https:") continue;
      const link = document.createElement("a");
      link.href = url.href;
      link.textContent = placeholder.dataset.social === "github" ? "GitHub" : "LinkedIn";
      placeholder.replaceWith(link);
    } catch {
      // Leave an incomplete link inactive while you are editing it.
    }
  }

  // Reuse project descriptions from the catalog so the CV stays in sync.
  const list = document.getElementById("cv-projects");
  for (const project of financeCollection.projects) {
    const item = document.createElement("li");
    const name = document.createElement("strong");
    name.textContent = project.title;
    item.append(name);
    if (project.description) item.append(" — " + project.description);
    list.append(item);
  }

  // The browser's print dialog can print the CV or save it as a PDF.
  const cv = document.getElementById("cv");
  for (const button of document.querySelectorAll("[data-open-cv]")) {
    button.addEventListener("click", () => cv.showModal());
  }
  document.getElementById("close-cv").addEventListener("click", () => cv.close());
  document.getElementById("print-cv").addEventListener("click", () => window.print());
})();
