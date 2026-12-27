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

function isSafeHttpUrl(url) {
  if (typeof url !== "string" || !url.trim()) {
    return false;
  }

  try {
    const parsed = new URL(url.trim());
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

function formatRepoDate(isoDate) {
  if (!isoDate) {
    return "GitHub";
  }

  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) {
    return "GitHub";
  }

  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  return `${year}-${month}`;
}

function buildRepoCard(repo, index) {
  const card = document.createElement("article");
  card.className = "project-card repo-card";

  const meta = document.createElement("div");
  meta.className = "project-meta";

  const numberSpan = document.createElement("span");
  numberSpan.textContent = String(index + 1).padStart(2, "0");

  const updatedSpan = document.createElement("span");
  updatedSpan.textContent = `Updated ${formatRepoDate(repo.updated_at)}`;

  meta.append(numberSpan, updatedSpan);

  const title = document.createElement("h3");
  title.textContent = repo.name || "Repository";

  const description = document.createElement("p");
  description.textContent =
    repo.description?.trim() || "Public repository exploring data, code and digital systems.";

  const tags = document.createElement("ul");
  tags.className = "tag-list";
  tags.setAttribute("aria-label", "Repository metadata");

  const tagValues = [];
  if (repo.language) {
    tagValues.push(repo.language);
  }
  if (typeof repo.stargazers_count === "number" && repo.stargazers_count > 0) {
    tagValues.push(`★ ${repo.stargazers_count}`);
  }
  if (Array.isArray(repo.topics)) {
    for (const topic of repo.topics.slice(0, 3)) {
      if (topic && !tagValues.includes(topic)) {
        tagValues.push(topic);
      }
    }
  }
  if (tagValues.length === 0) {
    tagValues.push("GitHub");
  }

  for (const tagText of tagValues) {
    const item = document.createElement("li");
    item.textContent = tagText;
    tags.appendChild(item);
  }

  const actions = document.createElement("div");
  actions.className = "repo-actions";

  if (isSafeHttpUrl(repo.html_url)) {
    const repoLink = document.createElement("a");
    repoLink.className = "project-link";
    repoLink.href = repo.html_url;
    repoLink.target = "_blank";
    repoLink.rel = "noreferrer";
    repoLink.textContent = "View Repo";
    actions.appendChild(repoLink);
  }

  if (isSafeHttpUrl(repo.homepage)) {
    const demoLink = document.createElement("a");
    demoLink.className = "project-link";
    demoLink.href = repo.homepage;
    demoLink.target = "_blank";
    demoLink.rel = "noreferrer";
    demoLink.textContent = "Live Demo";
    actions.appendChild(demoLink);
  }

  card.append(meta, title, description, tags, actions);
  return card;
}

function readCachedRepos(cacheKey) {
  try {
    const raw = sessionStorage.getItem(cacheKey);
    if (!raw) {
      return null;
    }

    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.repos) || Date.now() - parsed.savedAt > 600000) {
      return null;
    }

    return parsed.repos;
  } catch {
    return null;
  }
}

function saveCachedRepos(cacheKey, repos) {
  try {
    sessionStorage.setItem(cacheKey, JSON.stringify({ savedAt: Date.now(), repos }));
  } catch {
    // Ignore sessionStorage errors in restricted browsing contexts.
  }
}

async function initGithubRepos() {
  const section = document.querySelector("[data-github-repos]");
  if (!section) {
    return;
  }

  const username = section.getAttribute("data-github-repos");
  const listEl = section.querySelector("[data-github-list]");
  const statusEl = section.querySelector("[data-github-status]");

  if (!username || !listEl) {
    return;
  }

  const cacheKey = `github_repos_v1_${username}`;
  let repos = readCachedRepos(cacheKey);

  if (!repos) {
    if (statusEl) {
      statusEl.textContent = `SYNCING GITHUB API // @${username.toUpperCase()}`;
    }

    try {
      const response = await fetch(
        `https://api.github.com/users/${encodeURIComponent(username)}/repos?sort=updated&per_page=12`,
        {
          headers: {
            Accept: "application/vnd.github+json",
          },
        }
      );

      if (!response.ok) {
        throw new Error(`GitHub API HTTP ${response.status}`);
      }

      const data = await response.json();
      if (!Array.isArray(data)) {
        throw new Error("Unexpected GitHub API payload");
      }

      const activeRepos = data.filter((repo) => repo && !repo.archived);
      const originalRepos = activeRepos.filter((repo) => !repo.fork);
      repos = (originalRepos.length > 0 ? originalRepos : activeRepos).slice(0, 6);

      saveCachedRepos(cacheKey, repos);
    } catch {
      if (statusEl) {
        statusEl.textContent = `GITHUB FEED // @${username.toUpperCase()}`;
      }
      return;
    }
  }

  if (!repos || repos.length === 0) {
    if (statusEl) {
      statusEl.textContent = `GITHUB FEED // @${username.toUpperCase()}`;
    }
    return;
  }

  const fragment = document.createDocumentFragment();
  repos.forEach((repo, index) => {
    fragment.appendChild(buildRepoCard(repo, index));
  });

  listEl.replaceChildren(fragment);

  if (statusEl) {
    statusEl.textContent = `LIVE SYNC // @${username.toUpperCase()} (${repos.length} REPOS)`;
  }
}

initCopyEmail();
initGithubRepos();
