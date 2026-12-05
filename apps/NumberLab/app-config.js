(function (root, factory) {
  "use strict";
  var config = factory();
  if (typeof module === "object" && module.exports) module.exports = config;
  if (root) root.LabAppConfig = config;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";
  return Object.freeze({
    id: "numberlab-integer-explorer",
    engineGlobal: "NumberLabEngine",
    title: "NumberLab",
    description: "A local integer explorer built on LabCore with an independent, replaceable JavaScript engine.",
    storageKey: "wabi-sabi-labs-numberlab-v1",
    initialValue: "360",
    runLabel: "Analyze integer",
    fileName: "numberlab-report.txt",
    maxValue: 1000000000000
  });
});
