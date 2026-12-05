(function () {
  "use strict";

  var engine = window.PaletteEngine;
  var STORAGE_KEY = "wabi-sabi-labs-experiment-005-palette-v1";
  var paletteStore = LabCore.storage.createJSONStore(STORAGE_KEY);
  var DEFAULTS = Object.freeze({ harmony: "analogous", count: 5, useBaseColor: false, baseColor: "#70806f", saturation: 68, lightness: 55 });
  var harmonyInput = document.getElementById("harmony");
  var countInput = document.getElementById("color-count");
  var useBaseInput = document.getElementById("use-base-color");
  var baseColorInput = document.getElementById("base-color");
  var baseColorValue = document.getElementById("base-color-value");
  var saturationInput = document.getElementById("saturation");
  var lightnessInput = document.getElementById("lightness");
  var saturationValue = document.getElementById("saturation-value");
  var lightnessValue = document.getElementById("lightness-value");
  var saveStatus = document.getElementById("save-status");
  var message = document.getElementById("generation-message");
  var paletteList = document.getElementById("palette-list");
  var emptyState = document.getElementById("empty-state");
  var resultCount = document.getElementById("result-count");
  var actionButtons = ["copy-all", "export-txt", "export-csv", "export-json", "export-css"].map(function (id) {
    return document.getElementById(id);
  });
  var palette = [];
  var saveTimer;

  function normalizeStoredPalette(value) {
    if (!Array.isArray(value) || value.length < engine.MIN_COLORS || value.length > engine.MAX_COLORS) return [];
    try {
      return value.map(function (color) {
        var hex = engine.normalizeHex(color.hex);
        var rgb = engine.hexToRgb(hex);
        return { hex: hex, rgb: rgb, rgbText: "RGB(" + rgb.r + ", " + rgb.g + ", " + rgb.b + ")", locked: Boolean(color.locked) };
      });
    } catch (error) {
      return [];
    }
  }

  function readStoredState() {
    try {
      var parsed = paletteStore.get(null);
      if (!parsed) return null;
      if (!parsed || typeof parsed !== "object") return null;
      var settings = parsed.settings || {};
      return {
        settings: {
          harmony: engine.HARMONIES.indexOf(settings.harmony) >= 0 ? settings.harmony : DEFAULTS.harmony,
          count: Number.isInteger(Number(settings.count)) && Number(settings.count) >= engine.MIN_COLORS && Number(settings.count) <= engine.MAX_COLORS ? Number(settings.count) : DEFAULTS.count,
          useBaseColor: Boolean(settings.useBaseColor),
          baseColor: (function () { try { return engine.normalizeHex(settings.baseColor || DEFAULTS.baseColor); } catch (error) { return DEFAULTS.baseColor; } })(),
          saturation: Number.isFinite(Number(settings.saturation)) ? Math.max(0, Math.min(100, Number(settings.saturation))) : DEFAULTS.saturation,
          lightness: Number.isFinite(Number(settings.lightness)) ? Math.max(0, Math.min(100, Number(settings.lightness))) : DEFAULTS.lightness
        },
        palette: normalizeStoredPalette(parsed.palette)
      };
    } catch (error) {
      return null;
    }
  }

  function currentSettings() {
    return {
      harmony: harmonyInput.value,
      count: Number(countInput.value),
      useBaseColor: useBaseInput.checked,
      baseColor: baseColorInput.value.toLowerCase(),
      saturation: Number(saturationInput.value),
      lightness: Number(lightnessInput.value)
    };
  }

  function applySettings(settings) {
    harmonyInput.value = settings.harmony;
    countInput.value = String(settings.count);
    useBaseInput.checked = settings.useBaseColor;
    baseColorInput.value = settings.baseColor;
    saturationInput.value = String(settings.saturation);
    lightnessInput.value = String(settings.lightness);
    updateControlReadouts();
  }

  function updateControlReadouts() {
    baseColorInput.disabled = !useBaseInput.checked;
    baseColorValue.textContent = baseColorInput.value.toUpperCase();
    saturationValue.textContent = saturationInput.value + "%";
    lightnessValue.textContent = lightnessInput.value + "%";
  }

  function setActionsEnabled(enabled) {
    actionButtons.forEach(function (button) { button.disabled = !enabled; });
  }

  function saveState() {
    saveStatus.textContent = "Saving on this device…";
    paletteStore.saveLater({ settings: currentSettings(), palette: palette }, 160, function (ok) {
      saveStatus.textContent = ok ? "Palette settings saved on this device." : "Could not save here; this palette is temporary.";
    });
  }
  function copyText(text) { return LabCore.clipboard.copy(text); }

  function copyFromButton(button, text) {
    var previous = button.textContent;
    copyText(text).then(function () {
      button.textContent = "COPIED";
      window.setTimeout(function () { if (button.isConnected) button.textContent = previous; }, 1200);
    }).catch(function () {
      message.textContent = "Could not access the clipboard. Select the value and copy it instead.";
    });
  }

  function createCopyButton(value, label, className) {
    return LabCore.ui.createButton({
      className: className,
      text: value,
      label: label,
      onClick: function (event) { copyFromButton(event.currentTarget, value); }
    });
  }
  function renderPalette() {
    paletteList.replaceChildren();
    resultCount.textContent = String(palette.length);
    emptyState.hidden = palette.length > 0;
    paletteList.hidden = palette.length === 0;
    setActionsEnabled(palette.length > 0);
    palette.forEach(function (color, index) {
      var item = document.createElement("li");
      item.className = "swatch-card";
      item.dataset.index = String(index);

      var swatchArea = document.createElement("div");
      swatchArea.className = "swatch-area";
      swatchArea.style.backgroundColor = color.hex;
      var hexCopy = LabCore.ui.createButton({
        className: "swatch-surface",
        text: "COPY HEX",
        label: "Copy color " + (index + 1) + " HEX " + color.hex.toUpperCase(),
        onClick: function (event) { copyFromButton(event.currentTarget, color.hex.toUpperCase()); }
      });
      swatchArea.appendChild(hexCopy);

      var lockButton = LabCore.ui.createButton({
        className: "lock-button" + (color.locked ? " is-locked" : ""),
        text: color.locked ? "LOCKED" : "LOCK",
        pressed: color.locked,
        label: (color.locked ? "Unlock" : "Lock") + " color " + (index + 1)
      });
      lockButton.addEventListener("click", function () {
        color.locked = !color.locked;
        renderPalette();
        saveState();
      });
      swatchArea.appendChild(lockButton);

      var details = document.createElement("div");
      details.className = "swatch-details";
      var indexLabel = document.createElement("span");
      indexLabel.className = "swatch-index";
      indexLabel.textContent = "COLOR " + String(index + 1).padStart(2, "0");
      var hexValue = createCopyButton(color.hex.toUpperCase(), "Copy HEX " + color.hex.toUpperCase(), "color-value hex-value");
      var rgbValue = createCopyButton(color.rgbText, "Copy " + color.rgbText, "color-value rgb-value");
      details.append(indexLabel, hexValue, rgbValue);
      item.append(swatchArea, details);
      paletteList.appendChild(item);
    });
  }

  function generate() {
    message.textContent = "";
    try {
      var settings = currentSettings();
      palette = engine.generatePalette({
        harmony: settings.harmony,
        count: settings.count,
        baseColor: settings.useBaseColor ? settings.baseColor : null,
        saturation: settings.saturation,
        lightness: settings.lightness,
        lockedColors: palette.map(function (color, index) {
          return color.locked ? { index: index, color: color.hex, locked: true } : null;
        })
      });
      renderPalette();
      saveState();
    } catch (error) {
      message.textContent = error.message;
    }
  }

  function download(filename, contents, mimeType) { return LabCore.files.download(filename, contents, mimeType); }

  function dateStamp() { return new Date().toISOString().slice(0, 10); }
  function exportOptions() {
    var settings = currentSettings();
    return {
      harmony: settings.harmony,
      baseColor: settings.useBaseColor ? settings.baseColor : null,
      saturation: settings.saturation,
      lightness: settings.lightness
    };
  }

  harmonyInput.addEventListener("change", saveState);
  countInput.addEventListener("change", saveState);
  useBaseInput.addEventListener("change", function () { updateControlReadouts(); saveState(); });
  baseColorInput.addEventListener("input", function () { updateControlReadouts(); saveState(); });
  saturationInput.addEventListener("input", function () { updateControlReadouts(); saveState(); });
  lightnessInput.addEventListener("input", function () { updateControlReadouts(); saveState(); });
  document.getElementById("generate").addEventListener("click", generate);
  document.getElementById("reset-settings").addEventListener("click", function () {
    applySettings(DEFAULTS);
    palette = [];
    generate();
    message.textContent = "Default palette settings restored.";
  });

  document.getElementById("copy-all").addEventListener("click", function () {
    var button = this;
    copyText(engine.formatTxt(palette, exportOptions()).trimEnd()).then(function () {
      button.textContent = "Copied";
      window.setTimeout(function () { if (button.isConnected) button.textContent = "Copy palette"; }, 1200);
    }).catch(function () { message.textContent = "Could not access the clipboard. Try copying an individual color value."; });
  });
  document.getElementById("export-txt").addEventListener("click", function () {
    download("wabi-sabi-palette-" + dateStamp() + ".txt", engine.formatTxt(palette, exportOptions()), "text/plain;charset=utf-8");
  });
  document.getElementById("export-csv").addEventListener("click", function () {
    download("wabi-sabi-palette-" + dateStamp() + ".csv", engine.formatCsv(palette), "text/csv;charset=utf-8");
  });
  document.getElementById("export-json").addEventListener("click", function () {
    download("wabi-sabi-palette-" + dateStamp() + ".json", engine.formatJson(palette, exportOptions()), "application/json;charset=utf-8");
  });
  document.getElementById("export-css").addEventListener("click", function () {
    download("wabi-sabi-palette-" + dateStamp() + ".css", engine.formatCss(palette, exportOptions()), "text/css;charset=utf-8");
  });

  var saved = readStoredState();
  applySettings(saved ? saved.settings : DEFAULTS);
  palette = saved && saved.palette.length ? saved.palette : [];
  if (palette.length) renderPalette();
  else generate();
  setActionsEnabled(palette.length > 0);

  if ("serviceWorker" in navigator && /^https?:$/.test(window.location.protocol)) {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("./sw.js").catch(function () { /* App remains usable without offline caching. */ });
    });
  }
})();
