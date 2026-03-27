import * as assert from "assert";
import * as vscode from "vscode";
import { findMatchingParen, findComponentAtCursor, getChildrenText } from "../parsing";

/**
 * Helper to create a text document from a string.
 */
async function createDoc(content: string): Promise<vscode.TextDocument> {
    return vscode.workspace.openTextDocument({
        language: "go",
        content,
    });
}

suite("Parsing Test Suite", () => {
    suite("findMatchingParen", () => {
        test("simple single-line parens", async () => {
            const doc = await createDoc("Div()");
            const result = findMatchingParen(doc, new vscode.Position(0, 3));
            assert.ok(result);
            assert.strictEqual(result.line, 0);
            assert.strictEqual(result.character, 4);
        });

        test("nested parens", async () => {
            const doc = await createDoc("Div(P(Text(\"hello\")))");
            const result = findMatchingParen(doc, new vscode.Position(0, 3));
            assert.ok(result);
            assert.strictEqual(result.character, 20);
        });

        test("multi-line parens", async () => {
            const doc = await createDoc(
                `Div(
    P(
        Text("hello"),
    ),
)`
            );
            const result = findMatchingParen(doc, new vscode.Position(0, 3));
            assert.ok(result);
            assert.strictEqual(result.line, 4);
            assert.strictEqual(result.character, 0);
        });

        test("handles string with parens inside", async () => {
            const doc = await createDoc('Text("hello (world)")');
            const result = findMatchingParen(doc, new vscode.Position(0, 4));
            assert.ok(result);
            assert.strictEqual(result.character, 21);
        });

        test("handles raw string with parens inside", async () => {
            const doc = await createDoc("Raw(`<div>(test)</div>`)");
            const result = findMatchingParen(doc, new vscode.Position(0, 3));
            assert.ok(result);
            assert.strictEqual(result.character, 23);
        });

        test("handles line comments", async () => {
            const doc = await createDoc(
                `Div(
    // a comment with (parens)
    P(),
)`
            );
            const result = findMatchingParen(doc, new vscode.Position(0, 3));
            assert.ok(result);
            assert.strictEqual(result.line, 3);
            assert.strictEqual(result.character, 0);
        });

        test("handles block comments", async () => {
            const doc = await createDoc(
                `Div(
    /* a comment with (parens) */
    P(),
)`
            );
            const result = findMatchingParen(doc, new vscode.Position(0, 3));
            assert.ok(result);
            assert.strictEqual(result.line, 3);
            assert.strictEqual(result.character, 0);
        });
    });

    suite("findComponentAtCursor", () => {
        test("cursor on component name", async () => {
            const doc = await createDoc(
                `Div(
    P(Text("hello")),
)`
            );
            const result = findComponentAtCursor(doc, new vscode.Position(0, 1));
            assert.ok(result);
            assert.strictEqual(result.name, "Div");
        });

        test("cursor inside component parens", async () => {
            const doc = await createDoc(
                `Div(
    P(Text("hello")),
)`
            );
            // Cursor on the empty space inside Div's parens
            const result = findComponentAtCursor(doc, new vscode.Position(1, 0));
            assert.ok(result);
            assert.strictEqual(result.name, "Div");
        });

        test("cursor on nested component", async () => {
            const doc = await createDoc(
                `Div(
    P(Text("hello")),
)`
            );
            const result = findComponentAtCursor(doc, new vscode.Position(1, 4));
            assert.ok(result);
            assert.strictEqual(result.name, "P");
        });

        test("cursor on package-prefixed component", async () => {
            const doc = await createDoc(
                `html.Div(
    html.P(html.Text("hello")),
)`
            );
            const result = findComponentAtCursor(doc, new vscode.Position(0, 5));
            assert.ok(result);
            assert.strictEqual(result.name, "html.Div");
        });

        test("returns undefined when not on a component", async () => {
            const doc = await createDoc("x := 42\n");
            const result = findComponentAtCursor(doc, new vscode.Position(0, 0));
            // x is not a function call
            assert.strictEqual(result, undefined);
        });
    });

    suite("getChildrenText", () => {
        test("extracts children from multi-line component", async () => {
            const doc = await createDoc(
                `Div(
    Class("container"),
    P(Text("hello")),
)`
            );
            const component = findComponentAtCursor(doc, new vscode.Position(0, 0));
            assert.ok(component);
            const children = getChildrenText(doc, component);
            assert.ok(children.includes('Class("container")'));
            assert.ok(children.includes("P(Text(\"hello\"))"));
        });

        test("extracts children from single-line component", async () => {
            const doc = await createDoc('Div(Class("x"), P())');
            const component = findComponentAtCursor(doc, new vscode.Position(0, 0));
            assert.ok(component);
            const children = getChildrenText(doc, component);
            assert.strictEqual(children, 'Class("x"), P()');
        });

        test("empty component", async () => {
            const doc = await createDoc("Div()");
            const component = findComponentAtCursor(doc, new vscode.Position(0, 0));
            assert.ok(component);
            const children = getChildrenText(doc, component);
            assert.strictEqual(children, "");
        });
    });
});
