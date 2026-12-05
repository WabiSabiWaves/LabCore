(function (root, factory) {
  "use strict";
  var LabCore = factory();
  if (typeof module === "object" && module.exports) module.exports = LabCore;
  if (root) root.LabCore = LabCore;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  var VERSION = "0.1.0";

  function getDocument(explicitDocument) {
    if (explicitDocument) return explicitDocument;
    if (typeof document !== "undefined") return document;
    throw new Error("A document is required for this UI operation.");
  }

  function createElement(tagName, options) {
    options = options || {};
    var doc = getDocument(options.document);
    var element = doc.createElement(tagName);
    if (options.className) element.className = options.className;
    if (options.text != null) element.textContent = String(options.text);
    if (options.value != null) element.value = String(options.value);
    if (options.type) element.type = options.type;
    if (options.disabled != null) element.disabled = Boolean(options.disabled);
    if (options.attributes) {
      Object.keys(options.attributes).forEach(function (key) {
        var value = options.attributes[key];
        if (value != null) element.setAttribute(key, String(value));
      });
    }
    if (options.dataset) {
      Object.keys(options.dataset).forEach(function (key) { element.dataset[key] = String(options.dataset[key]); });
    }
    if (options.style) Object.assign(element.style, options.style);
    if (options.onClick) element.addEventListener("click", options.onClick);
    (options.children || []).forEach(function (child) { if (child) element.appendChild(child); });
    return element;
  }

  function createButton(options) {
    options = options || {};
    var attributes = Object.assign({}, options.attributes || {});
    if (options.label) attributes["aria-label"] = options.label;
    if (options.pressed != null) attributes["aria-pressed"] = String(Boolean(options.pressed));
    return createElement("button", {
      document: options.document,
      type: "button",
      className: options.className,
      text: options.text,
      disabled: options.disabled,
      attributes: attributes,
      dataset: options.dataset,
      onClick: options.onClick
    });
  }

  function announce(node, message) {
    if (node) node.textContent = String(message == null ? "" : message);
  }

  function copyText(value, environment) {
    environment = environment || {};
    var nav = environment.navigator || (typeof navigator !== "undefined" ? navigator : null);
    var doc = environment.document || (typeof document !== "undefined" ? document : null);
    var text = String(value == null ? "" : value);

    function fallback() {
      if (!doc || typeof doc.execCommand !== "function") return false;
      var field = doc.createElement("textarea");
      field.value = text;
      field.setAttribute("readonly", "");
      field.style.position = "fixed";
      field.style.opacity = "0";
      field.style.pointerEvents = "none";
      doc.body.appendChild(field);
      field.select();
      var copied = false;
      try { copied = doc.execCommand("copy"); } catch (error) { copied = false; }
      field.remove();
      return copied;
    }

    if (nav && nav.clipboard && typeof nav.clipboard.writeText === "function") {
      return Promise.resolve().then(function () { return nav.clipboard.writeText(text); }).catch(function () {
        if (!fallback()) throw new Error("Clipboard access was blocked.");
      });
    }
    if (fallback()) return Promise.resolve();
    return Promise.reject(new Error("Clipboard access was blocked."));
  }

  function download(filename, contents, mimeType, environment) {
    environment = environment || {};
    var doc = getDocument(environment.document);
    var BlobConstructor = Object.prototype.hasOwnProperty.call(environment, "Blob") ? environment.Blob : (typeof Blob !== "undefined" ? Blob : null);
    var urlApi = Object.prototype.hasOwnProperty.call(environment, "URL") ? environment.URL : (typeof URL !== "undefined" ? URL : null);
    if (!BlobConstructor || !urlApi || typeof urlApi.createObjectURL !== "function") {
      throw new Error("File downloads are not supported in this environment.");
    }
    var blob = new BlobConstructor([String(contents)], { type: mimeType || "application/octet-stream" });
    var url = urlApi.createObjectURL(blob);
    var link = doc.createElement("a");
    link.href = url;
    link.download = String(filename);
    doc.body.appendChild(link);
    link.click();
    link.remove();
    var timer = environment.setTimeout || (typeof setTimeout === "function" ? setTimeout : null);
    if (timer) timer(function () { urlApi.revokeObjectURL(url); }, 1000);
    return true;
  }

  function defaultStorage() {
    try { return typeof localStorage !== "undefined" ? localStorage : null; }
    catch (error) { return null; }
  }

  function createJSONStore(key, options) {
    options = options || {};
    var storage = Object.prototype.hasOwnProperty.call(options, "storage") ? options.storage : defaultStorage();
    var timer = null;
    function get(fallbackValue) {
      if (!storage) return fallbackValue;
      try {
        var raw = storage.getItem(String(key));
        return raw == null ? fallbackValue : JSON.parse(raw);
      } catch (error) { return fallbackValue; }
    }
    function set(value) {
      if (!storage) return false;
      try { storage.setItem(String(key), JSON.stringify(value)); return true; }
      catch (error) { return false; }
    }
    function remove() {
      if (!storage) return false;
      try { storage.removeItem(String(key)); return true; }
      catch (error) { return false; }
    }
    function saveLater(value, delay, callback) {
      if (timer !== null) clearTimeout(timer);
      timer = setTimeout(function () {
        timer = null;
        var ok = set(value);
        if (typeof callback === "function") callback(ok);
      }, Math.max(0, Number(delay) || 0));
      return timer;
    }
    function cancel() {
      if (timer !== null) clearTimeout(timer);
      timer = null;
    }
    return Object.freeze({ key: String(key), get: get, set: set, remove: remove, saveLater: saveLater, cancel: cancel });
  }

  return Object.freeze({
    version: VERSION,
    ui: Object.freeze({ createElement: createElement, createButton: createButton, announce: announce }),
    clipboard: Object.freeze({ copy: copyText }),
    files: Object.freeze({ download: download }),
    storage: Object.freeze({ createJSONStore: createJSONStore })
  });
});
