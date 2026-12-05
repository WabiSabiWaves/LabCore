(function () {
  "use strict";

  var engine = window.PresetNameEngine;
  var STORAGE_KEY = "wabi-sabi-labs-experiment-001-vocabulary-v1";
  var vocabularyStore = LabCore.storage.createJSONStore(STORAGE_KEY);
  var DEFAULT_ADJECTIVES = [
    "Quiet", "Velvet", "Lunar", "Soft", "Golden", "Hidden", "Slow", "Silver",
    "Distant", "Warm", "Hollow", "Still", "Gentle", "Ancient", "Faint", "Open",
    "Worn", "Lucid", "Low", "Wild", "Afterglow", "Mossy", "Blue", "Weightless"
  ];
  var DEFAULT_NOUNS = [
    "Signal", "Memory", "Current", "Garden", "Machine", "Weather", "Ritual", "Echo",
    "Window", "Drift", "Study", "Shadow", "Field", "Pattern", "Horizon", "Room",
    "Frequency", "Fragment", "Archive", "Bloom", "Water", "Nocturne", "Static", "Form"
  ];

  var adjectivesInput = document.getElementById("adjectives");
  var nounsInput = document.getElementById("nouns");
  var quantityInput = document.getElementById("quantity");
  var adjectiveCount = document.getElementById("adjective-count");
  var nounCount = document.getElementById("noun-count");
  var combinationCount = document.getElementById("combination-count");
  var saveStatus = document.getElementById("save-status");
  var message = document.getElementById("generation-message");
  var nameList = document.getElementById("name-list");
  var resultCount = document.getElementById("result-count");
  var emptyState = document.getElementById("empty-state");
  var copyAllButton = document.getElementById("copy-all");
  var txtButton = document.getElementById("export-txt");
  var csvButton = document.getElementById("export-csv");
  var names = [];
  var saveTimer;

  function readVocabulary() {
    try {
      var parsed = vocabularyStore.get(null);
      if (parsed && Array.isArray(parsed.adjectives) && Array.isArray(parsed.nouns)) {
        return { adjectives: engine.parseLibrary(parsed.adjectives), nouns: engine.parseLibrary(parsed.nouns) };
      }
    } catch (error) {
      saveStatus.textContent = "Local storage is unavailable; your lists are temporary.";
    }
    return { adjectives: DEFAULT_ADJECTIVES, nouns: DEFAULT_NOUNS };
  }
  function updateLibraryInfo() {
    var adjectives = engine.parseLibrary(adjectivesInput.value);
    var nouns = engine.parseLibrary(nounsInput.value);
    adjectiveCount.textContent = adjectives.length + (adjectives.length === 1 ? " TERM" : " TERMS");
    nounCount.textContent = nouns.length + (nouns.length === 1 ? " TERM" : " TERMS");
    var possible = adjectives.length * nouns.length;
    combinationCount.textContent = possible.toLocaleString() + " possible combinations";
  }

  function saveVocabulary() {
    saveStatus.textContent = "Saving on this device…";
    vocabularyStore.saveLater({
      adjectives: engine.parseLibrary(adjectivesInput.value),
      nouns: engine.parseLibrary(nounsInput.value)
    }, 160, function (ok) {
      saveStatus.textContent = ok ? "Word banks saved on this device." : "Could not save here; your lists are temporary.";
    });
  }
  function refreshVocabulary() {
    updateLibraryInfo();
    saveVocabulary();
  }

  function setActionsEnabled(enabled) {
    copyAllButton.disabled = !enabled;
    txtButton.disabled = !enabled;
    csvButton.disabled = !enabled;
  }

  function renderNames() {
    nameList.replaceChildren();
    resultCount.textContent = String(names.length);
    setActionsEnabled(names.length > 0);
    if (!names.length) {
      var emptyItem = document.createElement("li");
      emptyItem.className = "empty-state";
      emptyItem.innerHTML = '<span class="empty-mark" aria-hidden="true">✳</span><span>Your next name is waiting here.</span>';
      nameList.appendChild(emptyItem);
      return;
    }
    names.forEach(function (name, index) {
      var item = document.createElement("li");
      item.className = "name-row";
      var label = document.createElement("span");
      label.className = "name-label";
      label.textContent = name;
      var copyButton = LabCore.ui.createButton({
        className: "copy-one",
        text: "COPY",
        label: "Copy " + name,
        dataset: { index: index }
      });
      item.append(label, copyButton);
      nameList.appendChild(item);
    });
  }

  function generate() {
    message.textContent = "";
    try {
      names = engine.generateNames({
        adjectives: adjectivesInput.value,
        nouns: nounsInput.value,
        count: quantityInput.value
      });
      renderNames();
      message.textContent = "";
    } catch (error) {
      message.textContent = error.message;
    }
  }

  function copyText(text) { return LabCore.clipboard.copy(text); }
  function download(filename, contents, mimeType) { return LabCore.files.download(filename, contents, mimeType); }

  function dateStamp() {
    return new Date().toISOString().slice(0, 10);
  }

  adjectivesInput.addEventListener("input", refreshVocabulary);
  nounsInput.addEventListener("input", refreshVocabulary);
  document.getElementById("generate").addEventListener("click", generate);
  quantityInput.addEventListener("keydown", function (event) {
    if (event.key === "Enter") generate();
  });

  document.getElementById("reset-vocabulary").addEventListener("click", function () {
    adjectivesInput.value = DEFAULT_ADJECTIVES.join("\n");
    nounsInput.value = DEFAULT_NOUNS.join("\n");
    refreshVocabulary();
    message.textContent = "Original word banks restored.";
  });

  nameList.addEventListener("click", function (event) {
    var button = event.target.closest(".copy-one");
    if (!button) return;
    var name = names[Number(button.dataset.index)];
    if (typeof name !== "string") return;
    copyText(name).then(function () {
      button.textContent = "COPIED";
      window.setTimeout(function () { if (button.isConnected) button.textContent = "COPY"; }, 1200);
    }).catch(function () { message.textContent = "Could not access the clipboard. Select and copy the name instead."; });
  });

  copyAllButton.addEventListener("click", function () {
    copyText(engine.formatTxt(names).trimEnd()).then(function () {
      copyAllButton.textContent = "Copied";
      window.setTimeout(function () { copyAllButton.textContent = "Copy all"; }, 1200);
    }).catch(function () { message.textContent = "Could not access the clipboard. Try copying individual names."; });
  });

  txtButton.addEventListener("click", function () {
    download("wabi-sabi-names-" + dateStamp() + ".txt", engine.formatTxt(names), "text/plain;charset=utf-8");
  });
  csvButton.addEventListener("click", function () {
    download("wabi-sabi-names-" + dateStamp() + ".csv", engine.formatCsv(names), "text/csv;charset=utf-8");
  });

  var vocabulary = readVocabulary();
  adjectivesInput.value = vocabulary.adjectives.join("\n");
  nounsInput.value = vocabulary.nouns.join("\n");
  updateLibraryInfo();
  setActionsEnabled(false);

  if ("serviceWorker" in navigator && /^https?:$/.test(window.location.protocol)) {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("./sw.js").catch(function () { /* App remains usable without offline caching. */ });
    });
  }
})();
