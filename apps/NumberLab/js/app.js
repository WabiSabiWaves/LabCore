(function () {
  "use strict";
  var config = LabAppConfig;
  var engine = window[config.engineGlobal];
  var store = LabCore.storage.createJSONStore(config.storageKey);
  var input = document.getElementById("integer-input");
  var form = document.getElementById("analysis-form");
  var status = document.getElementById("status");
  var report = document.getElementById("report");
  var copyButton = document.getElementById("copy");
  var downloadButton = document.getElementById("download");
  var latestReport = "";

  document.title = config.title + " — Integer Explorer";
  document.getElementById("app-title").textContent = config.title;
  document.getElementById("app-description").textContent = config.description;
  document.getElementById("run").textContent = config.runLabel;
  var saved = store.get(null);
  input.value = saved && typeof saved.input === "string" ? saved.input : config.initialValue;

  function formatReport(result) {
    return [
      "NUMBERLAB — INTEGER PROFILE",
      "Value: " + result.value,
      "Sign: " + result.sign,
      "Parity: " + result.parity,
      "Prime: " + (result.isPrime ? "yes" : "no"),
      "Perfect square: " + (result.isPerfectSquare ? "yes" : "no"),
      "Integer square root: " + result.integerSquareRoot,
      "Positive divisors: " + (result.divisorCount == null ? "undefined for zero" : result.divisorCount),
      "Digit sum: " + result.digitSum,
      "Digital root: " + result.digitalRoot,
      "Binary: " + result.binary,
      "Prime factorization: " + result.factorization
    ].join("\n");
  }

  function analyze(event) {
    if (event) event.preventDefault();
    try {
      var result = engine.run(input.value);
      document.getElementById("classification").textContent = result.isPrime
        ? result.value + " is prime."
        : result.value === 0 ? "Zero is the additive identity; prime factorization does not apply."
          : result.absoluteValue === 1 ? result.value + " is a unit, not a prime."
            : result.value + " is " + result.sign + " and " + result.parity + ".";
      document.getElementById("prime-value").textContent = result.isPrime ? "Yes" : "No";
      document.getElementById("parity-value").textContent = result.parity;
      document.getElementById("square-value").textContent = result.isPerfectSquare ? "Yes" : "No";
      document.getElementById("divisor-value").textContent = result.divisorCount == null ? "Not defined" : String(result.divisorCount);
      document.getElementById("digit-value").textContent = result.digitSum + " / " + result.digitalRoot;
      document.getElementById("binary-value").textContent = result.binary;
      document.getElementById("factor-value").textContent = result.factorization;
      latestReport = formatReport(result);
      report.textContent = latestReport;
      copyButton.disabled = false;
      downloadButton.disabled = false;
      store.set({ input: input.value });
      LabCore.ui.announce(status, "Analysis complete.");
    } catch (error) {
      latestReport = "";
      copyButton.disabled = true;
      downloadButton.disabled = true;
      LabCore.ui.announce(status, error.message || "Could not analyze this input.");
    }
  }

  form.addEventListener("submit", analyze);
  copyButton.addEventListener("click", function () {
    LabCore.clipboard.copy(latestReport).then(function () { LabCore.ui.announce(status, "Report copied."); })
      .catch(function () { LabCore.ui.announce(status, "Clipboard unavailable; select the report and copy it."); });
  });
  downloadButton.addEventListener("click", function () {
    LabCore.files.download(config.fileName, latestReport, "text/plain;charset=utf-8");
  });
  analyze();
})();
