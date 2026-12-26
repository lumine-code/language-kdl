const { describe, beforeEach, afterEach, it } = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");

describe("kdl editing settings", () => {
  let editor;

  beforeEach(async () => {
    const pack = await lumine.packages.activatePackage(path.resolve(__dirname, "../.."));
    await pack.resourceLoadPromise;
    editor = await lumine.workspace.open();
    editor.setGrammar(lumine.grammars.grammarForScopeName("source.kdl"));
    editor.update({ autoIndent: false });
    await editor.whenGrammarSettled();
  });

  afterEach(() => editor?.destroy());

  async function setText(text) {
    editor.setText(text);
    assert.equal(await editor.whenGrammarSettled(), true);
  }

  it("pairs supported syntax without inventing unsupported quotes or containers", async () => {
    await lumine.packages.activatePackage("bracket-matcher");
    for (const [typed, expected] of [
      ["(", "()"],
      ["{", "{}"],
      ['"', '""'],
      ["'", "'"],
      ["[", "["],
      ["`", "`"],
    ]) {
      await setText("node ");
      editor.setCursorBufferPosition([editor.getLastBufferRow(), Infinity]);
      await editor.insertText(typed);
      await editor.whenGrammarSettled();
      assert.equal(editor.getText(), "node " + expected, typed);
    }
  });

  it("adds an extra line only for child blocks rather than type annotations", async () => {
    await lumine.packages.activatePackage("bracket-matcher");
    await setText("()node");
    editor.setCursorBufferPosition([0, 1]);
    await editor.insertNewline();
    assert.equal(editor.getLineCount(), 2);
    await setText("node {}");
    editor.setCursorBufferPosition([0, 6]);
    await editor.insertNewline();
    assert.equal(editor.getLineCount(), 3);
  });

  it("exposes both supported comment forms while keeping line toggles reversible", async () => {
    const delimiters = await editor.getCommentDelimitersForBufferPosition([0, 0]);
    assert.equal(delimiters.line, "//");
    assert.deepEqual(delimiters.block, ["/*", "*/"]);
    await setText("node");
    editor.setCursorBufferPosition([0, 0]);
    await editor.toggleLineCommentsInSelection();
    assert.equal(editor.getText(), "// node");
    await editor.whenGrammarSettled();
    await editor.toggleLineCommentsInSelection();
    assert.equal(editor.getText(), "node");
  });
});
