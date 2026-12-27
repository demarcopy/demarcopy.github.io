const root = document.documentElement;
const toggle = document.querySelector("[data-theme-toggle]");
const label = document.querySelector("[data-theme-label]");
const themeColorMeta = document.querySelector('meta[name="theme-color"]');

const THEME_COLORS = {
  dark: "#050816",
  light: "#eef7ff",
};

let themeEffectTimer = null;

function readSavedTheme() {
  try {
    return localStorage.getItem("theme");
  } catch {
    return null;
  }
}

function saveTheme(theme) {
  try {
    localStorage.setItem("theme", theme);
  } catch {
    // Ignore storage errors in restricted browsing contexts.
  }
}

const initialTheme = readSavedTheme() === "light" ? "light" : "dark";

function applyTheme(theme) {
  root.dataset.theme = theme;
  themeColorMeta?.setAttribute("content", THEME_COLORS[theme]);

  if (!toggle || !label) {
    return;
  }

  const nextTheme = theme === "dark" ? "light" : "dark";
  label.textContent = theme === "dark" ? "Dark" : "Light";
  toggle.setAttribute("aria-label", `Switch to ${nextTheme} mode`);
  toggle.setAttribute("aria-pressed", theme === "light" ? "true" : "false");
}

function triggerThemeEffect() {
  if (themeEffectTimer !== null) {
    window.clearTimeout(themeEffectTimer);
  }

  root.classList.remove("theme-switching");
  void root.offsetWidth;
  root.classList.add("theme-switching");

  themeEffectTimer = window.setTimeout(() => {
    root.classList.remove("theme-switching");
    themeEffectTimer = null;
  }, 900);
}

applyTheme(initialTheme);

toggle?.addEventListener("click", () => {
  const nextTheme = root.dataset.theme === "light" ? "dark" : "light";
  saveTheme(nextTheme);
  triggerThemeEffect();
  applyTheme(nextTheme);
});

async function copyText(text) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }

  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.select();

  const copied = document.execCommand("copy");
  document.body.removeChild(textarea);

  if (!copied) {
    throw new Error("Copy command failed");
  }
}

function initCopyEmail() {
  const copyButton = document.querySelector("[data-copy-email]");
  const statusRegion = document.querySelector("[data-copy-status]");

  if (!copyButton) {
    return;
  }

  const defaultLabel = copyButton.textContent.trim();
  let resetTimer = null;

  copyButton.addEventListener("click", async () => {
    const email = copyButton.getAttribute("data-copy-email");
    if (!email) {
      return;
    }

    if (resetTimer !== null) {
      window.clearTimeout(resetTimer);
    }

    try {
      await copyText(email);
      copyButton.textContent = "Copied!";
      copyButton.dataset.copied = "true";
      if (statusRegion) {
        statusRegion.textContent = `Copied ${email} to clipboard.`;
      }
    } catch {
      copyButton.textContent = email;
      delete copyButton.dataset.copied;
      if (statusRegion) {
        statusRegion.textContent = `Could not copy automatically. Email: ${email}`;
      }
    }

    resetTimer = window.setTimeout(() => {
      copyButton.textContent = defaultLabel;
      delete copyButton.dataset.copied;
      resetTimer = null;
    }, 2200);
  });
}

initCopyEmail();
