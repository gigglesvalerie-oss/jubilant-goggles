const defaults = {
  temperature: 22,
  humidity: 45,
  airflow: 35,
  lighting: 65,
};

const presets = {
  comfort: { ...defaults },
  away: { temperature: 18, humidity: 40, airflow: 25, lighting: 30 },
  boost: { temperature: 21, humidity: 45, airflow: 75, lighting: 80 },
};

const units = {
  temperature: "°C",
  humidity: "%",
  airflow: "%",
  lighting: "%",
};

const sliders = Object.fromEntries(
  Object.keys(defaults).map((name) => [name, document.getElementById(name)]),
);
const presetButtons = [...document.querySelectorAll("[data-preset]")];
const panelActive = document.getElementById("panel-active");
const resetButton = document.getElementById("reset-button");
const installButton = document.getElementById("install-button");
const announcement = document.getElementById("announcement");
const activeDescription = document.getElementById("active-description");
const storageKey = "quest-condition-control";
let installPrompt = null;

function updateValue(name) {
  document.getElementById(`${name}-value`).value = `${sliders[name].value}${units[name]}`;
}

function setSettings(settings, selectedPreset = null) {
  for (const [name, value] of Object.entries(settings)) {
    sliders[name].value = value;
    updateValue(name);
  }

  for (const button of presetButtons) {
    button.setAttribute("aria-pressed", String(button.dataset.preset === selectedPreset));
  }

  announcement.textContent = selectedPreset
    ? `${selectedPreset === "boost" ? "Fresh air" : selectedPreset} settings applied`
    : "Settings updated";
  saveState();
}

function saveState() {
  const state = {
    values: Object.fromEntries(Object.entries(sliders).map(([name, slider]) => [name, Number(slider.value)])),
    active: panelActive.checked,
  };
  localStorage.setItem(storageKey, JSON.stringify(state));
}

function restoreState() {
  try {
    const state = JSON.parse(localStorage.getItem(storageKey));
    if (!state) return;
    if (state.values) {
      for (const [name, value] of Object.entries(state.values)) {
        if (sliders[name]) sliders[name].value = value;
      }
    }
    if (typeof state.active === "boolean") panelActive.checked = state.active;
  } catch {
    localStorage.removeItem(storageKey);
  }
}

for (const [name, slider] of Object.entries(sliders)) {
  slider.addEventListener("input", () => {
    updateValue(name);
    saveState();
    for (const button of presetButtons) {
      button.setAttribute("aria-pressed", "false");
    }
    announcement.textContent = `${name} set to ${slider.value}${units[name]}`;
  });
}

for (const button of presetButtons) {
  button.addEventListener("click", () => {
    setSettings(presets[button.dataset.preset], button.dataset.preset);
  });
}

function updateActiveState() {
  const isActive = panelActive.checked;
  document.querySelector(".panel").classList.toggle("controls-disabled", !isActive);
  for (const slider of Object.values(sliders)) {
    slider.disabled = !isActive;
  }
  for (const button of presetButtons) {
    button.disabled = !isActive;
  }
  activeDescription.textContent = isActive ? "Settings can be adjusted" : "Settings are paused";
  announcement.textContent = isActive ? "Controls active" : "Controls paused";
  saveState();
}

panelActive.addEventListener("change", updateActiveState);
resetButton.addEventListener("click", () => {
  panelActive.checked = true;
  updateActiveState();
  setSettings(defaults, "comfort");
});

window.addEventListener("beforeinstallprompt", (event) => {
  event.preventDefault();
  installPrompt = event;
  installButton.hidden = false;
});

installButton.addEventListener("click", async () => {
  if (!installPrompt) return;
  installPrompt.prompt();
  await installPrompt.userChoice;
  installPrompt = null;
  installButton.hidden = true;
});

window.addEventListener("appinstalled", () => {
  installPrompt = null;
  installButton.hidden = true;
  announcement.textContent = "Condition control installed";
});

restoreState();
updateActiveState();

for (const [name] of Object.entries(sliders)) {
  updateValue(name);
}

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(() => {
      announcement.textContent = "Offline installation setup unavailable";
    });
  });
}
