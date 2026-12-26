const { describe, beforeEach, it } = require("node:test");
const assert = require("node:assert/strict");
describe("KDL 2 values", () => {
  let editor;

  beforeEach(async (t) => {
    editor = await globalThis.grammarFixtures.open(t, "language-kdl", "source.kdl");
  });

  it("parses and highlights keyword values and custom type annotations", async () => {
    editor.setText("node #true #false #null #inf #-inf #nan (custom)value\n");
    await editor.languageMode.ready;
    const root = editor.languageMode.tree.rootNode;
    assert.equal(root.hasError, false);
    assert.equal(root.descendantsOfType("boolean").length, 2);
    assert.equal(root.descendantsOfType("keyword_number").length, 3);
    assert.ok(
      editor
        .scopeDescriptorForBufferPosition([0, 5])
        .getScopesArray()
        .includes("constant.language.boolean.kdl"),
    );
    assert.ok(
      editor
        .scopeDescriptorForBufferPosition([0, 18])
        .getScopesArray()
        .includes("constant.language.kdl"),
    );
  });
});
