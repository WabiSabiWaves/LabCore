"use strict";

var CACHE_NAME = "labcore-palettelab-v0.1.0";
var CACHE_PREFIX = "labcore-palettelab-";
var APP_SHELL = ["./", "./index.html", "./styles.css", "./js/engine.js", "./js/app.js", "../../labcore/css/labcore.css", "../../labcore/js/labcore.js", "./app.webmanifest"];

self.addEventListener("install", function (event) {
  event.waitUntil(caches.open(CACHE_NAME).then(function (cache) { return cache.addAll(APP_SHELL); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener("activate", function (event) {
  event.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (key) { return key.indexOf(CACHE_PREFIX) === 0 && key !== CACHE_NAME; }).map(function (key) { return caches.delete(key); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener("fetch", function (event) {
  if (event.request.method !== "GET") return;
  var requestUrl = new URL(event.request.url);
  if (requestUrl.origin !== self.location.origin) return;
  event.respondWith(caches.open(CACHE_NAME).then(function (cache) {
    return cache.match(event.request).then(function (cached) {
      if (cached) return cached;
      return fetch(event.request).then(function (response) {
        if (response.ok) cache.put(event.request, response.clone());
        return response;
      });
    });
  }).catch(function () {
    if (event.request.mode === "navigate") return caches.open(CACHE_NAME).then(function (cache) { return cache.match("./index.html"); });
    return Response.error();
  }));
});
