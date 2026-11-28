const test = require("node:test");
const assert = require("node:assert");
const { greet } = require("./greet.js");
test("greets by name", () => { assert.strictEqual(greet("Ada"), "Hello, Ada"); });
test("greets another name", () => { assert.strictEqual(greet("Bob"), "Hello, Bob"); });
