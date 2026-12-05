(function (root, factory) {
  "use strict";
  var engine = factory();
  if (typeof module === "object" && module.exports) module.exports = engine;
  if (root) root.PaletteEngine = engine;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  var MIN_COLORS = 2;
  var MAX_COLORS = 8;
  var HARMONIES = Object.freeze(["random", "monochromatic", "analogous", "complementary", "split-complementary", "triadic"]);

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function normalizeHex(value) {
    var hex = String(value == null ? "" : value).trim().replace(/^#/, "");
    if (/^[0-9a-f]{3}$/i.test(hex)) {
      hex = hex.split("").map(function (digit) { return digit + digit; }).join("");
    }
    if (!/^[0-9a-f]{6}$/i.test(hex)) throw new TypeError("Use a 3- or 6-digit HEX color, such as #6f8071.");
    return "#" + hex.toLowerCase();
  }

  function hexToRgb(value) {
    var hex = normalizeHex(value).slice(1);
    return {
      r: parseInt(hex.slice(0, 2), 16),
      g: parseInt(hex.slice(2, 4), 16),
      b: parseInt(hex.slice(4, 6), 16)
    };
  }

  function rgbToHex(rgb) {
    function channel(value) { return clamp(Math.round(value), 0, 255).toString(16).padStart(2, "0"); }
    return "#" + channel(rgb.r) + channel(rgb.g) + channel(rgb.b);
  }

  function rgbToHsl(rgb) {
    var r = rgb.r / 255;
    var g = rgb.g / 255;
    var b = rgb.b / 255;
    var max = Math.max(r, g, b);
    var min = Math.min(r, g, b);
    var delta = max - min;
    var h = 0;
    var s = 0;
    var l = (max + min) / 2;
    if (delta !== 0) {
      s = delta / (1 - Math.abs(2 * l - 1));
      if (max === r) h = ((g - b) / delta) % 6;
      else if (max === g) h = (b - r) / delta + 2;
      else h = (r - g) / delta + 4;
      h *= 60;
      if (h < 0) h += 360;
    }
    return { h: h, s: s * 100, l: l * 100 };
  }

  function hslToRgb(h, s, l) {
    h = ((Number(h) % 360) + 360) % 360;
    s = clamp(Number(s), 0, 100) / 100;
    l = clamp(Number(l), 0, 100) / 100;
    var chroma = (1 - Math.abs(2 * l - 1)) * s;
    var x = chroma * (1 - Math.abs((h / 60) % 2 - 1));
    var m = l - chroma / 2;
    var sector = Math.floor(h / 60);
    var parts = [
      [chroma, x, 0], [x, chroma, 0], [0, chroma, x],
      [0, x, chroma], [x, 0, chroma], [chroma, 0, x]
    ][sector] || [0, 0, 0];
    return {
      r: Math.round((parts[0] + m) * 255),
      g: Math.round((parts[1] + m) * 255),
      b: Math.round((parts[2] + m) * 255)
    };
  }

  function rgbText(rgb) {
    return "RGB(" + rgb.r + ", " + rgb.g + ", " + rgb.b + ")";
  }

  function randomValue(random) {
    var value = Number(random());
    if (!Number.isFinite(value)) value = 0;
    return clamp(value, 0, 0.999999999999);
  }

  function harmonyOffset(harmony, index, count, random) {
    if (harmony === "random") return randomValue(random) * 360;
    if (harmony === "monochromatic") return 0;
    if (harmony === "analogous") {
      if (index === 0) return 0;
      var step = 60 / Math.max(1, Math.floor(count / 2));
      return (index % 2 ? 1 : -1) * Math.ceil(index / 2) * step;
    }
    if (harmony === "complementary") return [0, 180, -15, 165, 15, 195, -30, 150][index];
    if (harmony === "split-complementary") return [0, 150, 210, 15, 165, 195, 225, -15][index];
    return [0, 120, 240, 0, 120, 240, 0, 120][index];
  }

  function normalizeLockedColors(lockedColors, count) {
    var locked = new Map();
    if (!Array.isArray(lockedColors)) return locked;
    lockedColors.forEach(function (entry) {
      if (!entry || typeof entry !== "object" || entry.locked === false) return;
      var index = Number(entry.index);
      if (!Number.isInteger(index) || index < 0 || index >= count) return;
      locked.set(index, normalizeHex(entry.color || entry.hex));
    });
    return locked;
  }

  function generatePalette(options) {
    options = options || {};
    var count = Number(options.count);
    if (!Number.isInteger(count) || count < MIN_COLORS || count > MAX_COLORS) {
      throw new RangeError("Choose a whole number from " + MIN_COLORS + " to " + MAX_COLORS + " colors.");
    }
    var harmony = options.harmony || "analogous";
    if (HARMONIES.indexOf(harmony) < 0) throw new TypeError("Choose a supported color harmony.");
    var saturation = Number(options.saturation == null ? 68 : options.saturation);
    var lightness = Number(options.lightness == null ? 55 : options.lightness);
    if (!Number.isFinite(saturation) || !Number.isFinite(lightness)) throw new TypeError("Saturation and lightness must be numbers.");
    saturation = clamp(saturation, 0, 100);
    lightness = clamp(lightness, 0, 100);

    var random = typeof options.random === "function" ? options.random : Math.random;
    var base = options.baseColor ? rgbToHsl(hexToRgb(options.baseColor)) : null;
    var baseHue = base ? base.h : randomValue(random) * 360;
    var locked = normalizeLockedColors(options.lockedColors, count);
    var palette = [];

    for (var index = 0; index < count; index += 1) {
      var offset = harmonyOffset(harmony, index, count, random);
      if (harmony === "random" && base && index === 0) offset = 0;
      var hue = harmony === "random" && !base ? offset : baseHue + offset;
      var slotLightness = lightness;
      if (harmony === "monochromatic") {
        slotLightness = clamp(lightness + (count === 1 ? 0 : (index / (count - 1) - 0.5) * 42), 4, 96);
      } else if (index > 0) {
        slotLightness = clamp(lightness + (randomValue(random) - 0.5) * 12, 4, 96);
      }
      var rgb = hslToRgb(hue, saturation, slotLightness);
      var hex = locked.has(index) ? locked.get(index) : rgbToHex(rgb);
      rgb = hexToRgb(hex);
      palette.push({ hex: hex, rgb: rgb, rgbText: rgbText(rgb), locked: locked.has(index) });
    }
    return palette;
  }

  function formatTxt(colors, options) {
    options = options || {};
    var lines = ["PaletteLab palette"];
    if (options.harmony) lines.push("Harmony: " + options.harmony);
    lines.push("");
    Array.from(colors || []).forEach(function (color, index) {
      var hex = normalizeHex(color.hex || color);
      lines.push((index + 1) + ". " + hex + "  " + rgbText(hexToRgb(hex)));
    });
    return lines.join("\n") + "\n";
  }

  function csvEscape(value) {
    return '"' + String(value).replace(/"/g, '""') + '"';
  }

  function formatCsv(colors) {
    var rows = [["Index", "HEX", "RGB", "Locked"].join(",")];
    Array.from(colors || []).forEach(function (color, index) {
      var hex = normalizeHex(color.hex || color);
      rows.push([index + 1, csvEscape(hex), csvEscape(rgbText(hexToRgb(hex))), Boolean(color.locked)].join(","));
    });
    return rows.join("\r\n") + "\r\n";
  }

  function formatJson(colors, options) {
    options = options || {};
    var normalized = Array.from(colors || []).map(function (color, index) {
      var hex = normalizeHex(color.hex || color);
      return { index: index + 1, hex: hex, rgb: hexToRgb(hex), locked: Boolean(color.locked) };
    });
    return JSON.stringify({
      application: "PaletteLab",
      harmony: options.harmony || "unknown",
      baseColor: options.baseColor ? normalizeHex(options.baseColor) : null,
      saturation: options.saturation == null ? null : Number(options.saturation),
      lightness: options.lightness == null ? null : Number(options.lightness),
      colors: normalized
    }, null, 2) + "\n";
  }

  function formatCss(colors, options) {
    options = options || {};
    var lines = [":root {"];
    Array.from(colors || []).forEach(function (color, index) {
      var hex = normalizeHex(color.hex || color);
      lines.push("  --palette-color-" + (index + 1) + ": " + hex + ";");
    });
    lines.push("}", "", "/* PaletteLab — " + String(options.harmony || "custom").replace(/[\r\n*]/g, " ") + " palette */");
    return lines.join("\n") + "\n";
  }

  return Object.freeze({
    MIN_COLORS: MIN_COLORS,
    MAX_COLORS: MAX_COLORS,
    HARMONIES: HARMONIES,
    normalizeHex: normalizeHex,
    hexToRgb: hexToRgb,
    rgbToHex: rgbToHex,
    rgbToHsl: rgbToHsl,
    hslToRgb: hslToRgb,
    generatePalette: generatePalette,
    formatTxt: formatTxt,
    formatCsv: formatCsv,
    formatJson: formatJson,
    formatCss: formatCss
  });
});
