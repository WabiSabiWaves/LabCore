(function (root, factory) {
  "use strict";
  var engine = factory();
  if (typeof module === "object" && module.exports) module.exports = engine;
  if (root) root.PresetNameEngine = engine;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  var MAX_NAMES = 100;

  function parseLibrary(value) {
    var lines = Array.isArray(value) ? value : String(value == null ? "" : value).split(/\r?\n/);
    var seen = new Set();
    var words = [];
    lines.forEach(function (line) {
      var word = String(line == null ? "" : line).trim();
      var key = word.toLowerCase();
      if (word && !seen.has(key)) {
        seen.add(key);
        words.push(word);
      }
    });
    return words;
  }

  function uniqueCombinations(adjectives, nouns) {
    var combinations = [];
    var seen = new Set();
    adjectives.forEach(function (adjective) {
      nouns.forEach(function (noun) {
        var name = adjective + " " + noun;
        var key = name.toLowerCase();
        if (!seen.has(key)) {
          seen.add(key);
          combinations.push(name);
        }
      });
    });
    return combinations;
  }

  function generateNames(options) {
    options = options || {};
    var adjectives = parseLibrary(options.adjectives);
    var nouns = parseLibrary(options.nouns);
    var count = Number(options.count);
    var random = typeof options.random === "function" ? options.random : Math.random;

    if (!Number.isInteger(count) || count < 1 || count > MAX_NAMES) {
      throw new RangeError("Choose a whole number from 1 to " + MAX_NAMES + ".");
    }
    if (!adjectives.length || !nouns.length) {
      throw new Error("Add at least one adjective and one noun to generate names.");
    }

    var pool = uniqueCombinations(adjectives, nouns);
    if (count > pool.length) {
      var shortage = new RangeError("Only " + pool.length + " unique combinations are available. Add words or choose a smaller quantity.");
      shortage.available = pool.length;
      throw shortage;
    }

    for (var index = pool.length - 1; index > 0; index -= 1) {
      var sample = Number(random());
      if (!Number.isFinite(sample)) sample = 0;
      sample = Math.max(0, Math.min(sample, 0.999999999999));
      var swapIndex = Math.floor(sample * (index + 1));
      var current = pool[index];
      pool[index] = pool[swapIndex];
      pool[swapIndex] = current;
    }
    return pool.slice(0, count);
  }

  function formatTxt(names) {
    return Array.from(names || [], function (name) { return String(name); }).join("\n") + (names && names.length ? "\n" : "");
  }

  function formatCsv(names) {
    var rows = ["Name"].concat(Array.from(names || [], function (name) {
      return '"' + String(name).replace(/"/g, '""') + '"';
    }));
    return rows.join("\r\n") + "\r\n";
  }

  return Object.freeze({
    MAX_NAMES: MAX_NAMES,
    parseLibrary: parseLibrary,
    generateNames: generateNames,
    formatTxt: formatTxt,
    formatCsv: formatCsv
  });
});
