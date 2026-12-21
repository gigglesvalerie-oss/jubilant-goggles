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
const announcement = document.getElementById("announcement");
const activeDescription = document.getElementById("active-description");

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
}

for (const [name, slider] of Object.entries(sliders)) {
  slider.addEventListener("input", () => {
    updateValue(name);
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
}

panelActive.addEventListener("change", updateActiveState);
resetButton.addEventListener("click", () => {
  panelActive.checked = true;
  updateActiveState();
  setSettings(defaults, "comfort");
});

for (const [name] of Object.entries(sliders)) {
  updateValue(name);
}
