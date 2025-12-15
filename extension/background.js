const browserApi = typeof browser !== "undefined" ? browser : chrome;

const COOKIE_NAME = "odysway_employee_optout";
const COOKIE_VALUE = "1";
const COOKIE_MAX_AGE_DAYS = 400;

const cookieTargets = [
  { url: "https://odysway.com/", domain: ".odysway.com" },
  { url: "https://www.odysway.com/", domain: ".odysway.com" },
  { url: "http://localhost:3000/", domain: "localhost" }
];

const badgeColors = {
  on: "#f59e0b",
  off: "#9ca3af"
};

function toExpirationTimestamp(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return Math.floor(date.getTime() / 1000);
}

async function readEnabled() {
  const { enabled = true } = await browserApi.storage.local.get("enabled");
  return Boolean(enabled);
}

async function writeEnabled(enabled) {
  await browserApi.storage.local.set({ enabled });
}

async function setCookieForTarget(target) {
  try {
    await browserApi.cookies.set({
      url: target.url,
      name: COOKIE_NAME,
      value: COOKIE_VALUE,
      domain: target.domain,
      path: "/",
      expirationDate: toExpirationTimestamp(COOKIE_MAX_AGE_DAYS),
      sameSite: "lax",
      secure: target.url.startsWith("https")
    });
  } catch (error) {
    console.warn("Impossible d'enregistrer le cookie pour", target, error);
    throw error;
  }
}

async function clearCookieForTarget(target) {
  try {
    await browserApi.cookies.remove({
      url: target.url,
      name: COOKIE_NAME
    });
  } catch (error) {
    console.warn("Impossible de supprimer le cookie pour", target, error);
    throw error;
  }
}

async function syncCookies(enabled) {
  const tasks = cookieTargets.map((target) =>
    enabled ? setCookieForTarget(target) : clearCookieForTarget(target)
  );
  await Promise.allSettled(tasks);
}

async function updateBadge(enabled) {
  const text = enabled ? "ON" : "OFF";
  const color = enabled ? badgeColors.on : badgeColors.off;
  try {
    await browserApi.action.setBadgeText({ text });
    await browserApi.action.setBadgeBackgroundColor({ color });
  } catch (error) {
    console.warn("Impossible de mettre à jour le badge", error);
  }
}

async function setEnabled(enabled) {
  const normalized = Boolean(enabled);
  await writeEnabled(normalized);
  await syncCookies(normalized);
  await updateBadge(normalized);
  return normalized;
}

async function initialize() {
  const enabled = await readEnabled();
  await setEnabled(enabled);
}

browserApi.runtime.onInstalled.addListener(() => {
  initialize().catch((error) => console.error("Initialisation échouée", error));
});

if (browserApi.runtime.onStartup) {
  browserApi.runtime.onStartup.addListener(() => {
    initialize().catch((error) =>
      console.error("Synchronisation au démarrage échouée", error)
    );
  });
}

browserApi.storage.onChanged.addListener((changes, area) => {
  if (area !== "local" || !changes.enabled) return;
  const { newValue } = changes.enabled;
  const normalized = Boolean(newValue);
  syncCookies(normalized)
    .then(() => updateBadge(normalized))
    .catch((error) =>
      console.error("Mise à jour après changement de stockage échouée", error)
    );
});

browserApi.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (!message || typeof message !== "object") {
    return false;
  }

  if (message.type === "getState") {
    readEnabled()
      .then((enabled) => sendResponse({ enabled }))
      .catch((error) => sendResponse({ error: error.message }));
    return true;
  }

  if (message.type === "setState") {
    setEnabled(Boolean(message.enabled))
      .then((enabled) => sendResponse({ enabled }))
      .catch((error) => sendResponse({ error: error.message }));
    return true;
  }

  return false;
});

initialize().catch((error) => console.error("Initial sync failed", error));

