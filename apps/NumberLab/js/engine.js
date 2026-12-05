(function (root, factory) {
  "use strict";
  var engine = factory();
  if (typeof module === "object" && module.exports) module.exports = engine;
  if (root) root.NumberLabEngine = engine;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  var MAX_ABS_VALUE = 1000000000000;

  function parseInteger(input) {
    var text = String(input == null ? "" : input).trim();
    if (!/^[+-]?\d+$/.test(text)) {
      throw new TypeError("Enter a whole integer using digits only (an optional + or - sign is allowed).");
    }
    var value = Number(text);
    if (!Number.isSafeInteger(value)) {
      throw new RangeError("The value must be a safely representable integer.");
    }
    if (Math.abs(value) > MAX_ABS_VALUE) {
      throw new RangeError("Enter an integer between -1,000,000,000,000 and 1,000,000,000,000.");
    }
    return value;
  }

  function primeFactors(number) {
    var remaining = number;
    var result = [];
    if (remaining < 2) return result;
    var exponent = 0;
    while (remaining % 2 === 0) { remaining /= 2; exponent += 1; }
    if (exponent) result.push({ prime: 2, exponent: exponent });
    for (var divisor = 3; divisor * divisor <= remaining; divisor += 2) {
      exponent = 0;
      while (remaining % divisor === 0) { remaining /= divisor; exponent += 1; }
      if (exponent) result.push({ prime: divisor, exponent: exponent });
    }
    if (remaining > 1) result.push({ prime: remaining, exponent: 1 });
    return result;
  }

  function renderFactorization(value, factors) {
    if (value === 0) return "0 has no prime factorization";
    if (factors.length === 0) return String(value) + " has no nontrivial prime factors";
    var pieces = factors.map(function (factor) {
      return String(factor.prime) + (factor.exponent > 1 ? "^" + factor.exponent : "");
    });
    if (value < 0) pieces.unshift("-1");
    return pieces.join(" × ");
  }

  function analyze(input) {
    var value = parseInteger(input);
    var absoluteValue = Math.abs(value);
    var factors = primeFactors(absoluteValue);
    var divisorCount = absoluteValue === 0 ? null : factors.reduce(function (count, factor) {
      return count * (factor.exponent + 1);
    }, 1);
    var digits = String(absoluteValue);
    var digitSum = Array.from(digits).reduce(function (sum, digit) { return sum + Number(digit); }, 0);
    var digitalRoot = digitSum === 0 ? 0 : ((digitSum - 1) % 9) + 1;
    var root = Math.floor(Math.sqrt(absoluteValue));

    return Object.freeze({
      value: value,
      absoluteValue: absoluteValue,
      sign: value === 0 ? "zero" : value < 0 ? "negative" : "positive",
      parity: value % 2 === 0 ? "even" : "odd",
      isPrime: value > 1 && factors.length === 1 && factors[0].prime === value && factors[0].exponent === 1,
      isPerfectSquare: root * root === absoluteValue,
      integerSquareRoot: root,
      digitSum: digitSum,
      digitalRoot: digitalRoot,
      binary: value.toString(2),
      factors: Object.freeze(factors.map(function (factor) { return Object.freeze(factor); })),
      factorization: renderFactorization(value, factors),
      divisorCount: divisorCount
    });
  }

  function run(input) { return analyze(input); }

  return Object.freeze({
    MAX_ABS_VALUE: MAX_ABS_VALUE,
    parseInteger: parseInteger,
    primeFactors: function (value) {
      var parsed = parseInteger(value);
      return primeFactors(Math.abs(parsed)).map(function (factor) { return Object.freeze(factor); });
    },
    analyze: analyze,
    run: run
  });
});
