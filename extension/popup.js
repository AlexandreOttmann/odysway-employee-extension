const browserApi = typeof browser !== "undefined" ? browser : chrome;

const statusText = document.getElementById("statusText");
const pill = document.getElementById("pill");
const pillTitle = document.getElementById("pillTitle");
const pillCopy = document.getElementById("pillCopy");
const toggle = document.getElementById("toggle");

function setLoading(isLoading) {
  toggle.disabled = isLoading;
  if (isLoading) {
    statusText.textContent = "Mise à jour…";
    pill.classList.add("muted");
  } else {
    pill.classList.remove("muted");
  }
}

function applyState(enabled) {
  toggle.checked = enabled;
  statusText.textContent = enabled ? "Activé" : "Désactivé";

  if (enabled) {
    pill.classList.remove("off");
    pillTitle.textContent = "Opt-out actif";
    pillCopy.textContent = "Les événements analytics sont bloqués pour les employés.";
  } else {
    pill.classList.add("off");
    pillTitle.textContent = "Opt-out désactivé";
    pillCopy.textContent = "Les événements analytics peuvent encore être envoyés.";
  }
}

function showError(message) {
  statusText.textContent = "Erreur";
  pill.classList.add("off");
  pillTitle.textContent = "Un problème est survenu";
  pillCopy.textContent = message;
}

async function fetchState() {
  return new Promise((resolve) => {
    browserApi.runtime.sendMessage({ type: "getState" }, (response) => {
      if (browserApi.runtime.lastError) {
        showError(browserApi.runtime.lastError.message);
        return resolve(false);
      }
      if (response?.error) {
        showError(response.error);
        return resolve(false);
      }
      resolve(Boolean(response?.enabled));
    });
  });
}

async function updateState(enabled) {
  setLoading(true);
  return new Promise((resolve) => {
    browserApi.runtime.sendMessage({ type: "setState", enabled }, (response) => {
      setLoading(false);
      if (browserApi.runtime.lastError) {
        showError(browserApi.runtime.lastError.message);
        return resolve(false);
      }
      if (response?.error) {
        showError(response.error);
        return resolve(false);
      }
      applyState(Boolean(response?.enabled));
      resolve(Boolean(response?.enabled));
    });
  });
}

async function init() {
  setLoading(true);
  const enabled = await fetchState();
  applyState(enabled);
  setLoading(false);
}

toggle.addEventListener("change", (event) => {
  updateState(event.target.checked);
});

init().catch((error) => showError(error.message));


