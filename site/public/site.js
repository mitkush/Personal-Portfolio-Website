const root = document.documentElement;
const select = document.querySelector("#theme-select");
const media = matchMedia("(prefers-color-scheme: dark)");
function applyTheme(preference) {
  root.dataset.preference = preference;
  root.dataset.theme =
    preference === "system" ? (media.matches ? "dark" : "light") : preference;
  select.value = preference;
}
applyTheme(
  ["light", "dark", "system"].includes(root.dataset.preference)
    ? root.dataset.preference
    : "system",
);
select.addEventListener("change", () => {
  applyTheme(select.value);
  try {
    localStorage.setItem("portfolio-theme", select.value);
  } catch {
    /* The selected theme still applies for this visit. */
  }
});
media.addEventListener("change", () => {
  if (root.dataset.preference === "system") applyTheme("system");
});
const menu = document.querySelector(".menu-button");
const nav = document.querySelector("#navigation");
function closeMenu() {
  nav.classList.remove("open");
  menu.setAttribute("aria-expanded", "false");
  menu.textContent = "Menu";
}
menu.addEventListener("click", () => {
  const open = menu.getAttribute("aria-expanded") !== "true";
  menu.setAttribute("aria-expanded", String(open));
  nav.classList.toggle("open", open);
  menu.textContent = open ? "Close" : "Menu";
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && menu.getAttribute("aria-expanded") === "true") {
    closeMenu();
    menu.focus();
  }
});
document.addEventListener("click", (e) => {
  if (!e.target.closest(".site-header")) closeMenu();
});
document.querySelectorAll("[data-filter]").forEach((button) =>
  button.addEventListener("click", () => {
    document
      .querySelectorAll("[data-filter]")
      .forEach((b) => b.setAttribute("aria-pressed", String(b === button)));
    let count = 0;
    document.querySelectorAll(".filter-item").forEach((item) => {
      item.hidden =
        button.dataset.filter !== "all" &&
        item.dataset.category !== button.dataset.filter;
      if (!item.hidden) count++;
    });
    document.querySelector("#filter-status").textContent =
      `${count} ${count === 1 ? "work story" : "work stories"} shown.`;
  }),
);
const copy = document.querySelector("#copy-email");
if (copy) {
  const status = document.querySelector("#copy-status");
  const showCopyFallback = () => {
    status.textContent = "Select the email address to copy it, or click it to open your email app.";
  };

  copy.addEventListener("click", () => {
    if (!navigator.clipboard) {
      showCopyFallback();
      return;
    }

    navigator.clipboard.writeText(copy.dataset.email).then(() => {
      status.textContent = "Email address copied.";
      copy.textContent = "Copied";
      setTimeout(() => (copy.textContent = "Copy email"), 2500);
    }, showCopyFallback);
  });
}
