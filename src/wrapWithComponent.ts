import * as vscode from "vscode";
import { findComponentAtCursor } from "./parsing";
import { getPackagePrefix, getIndent } from "./config";
import { COMPONENT_LIST, withPrefix } from "./componentList";

/**
 * Determines the range of text to wrap:
 * - If there's a selection, use it
 * - Otherwise, detect the component at the cursor
 */
function getWrapRange(
    editor: vscode.TextEditor
): vscode.Range | undefined {
    const selection = editor.selection;
    if (!selection.isEmpty) {
        return new vscode.Range(selection.start, selection.end);
    }

    // Try to find a component at cursor
    const component = findComponentAtCursor(editor.document, selection.active);
    if (component) {
        return component.range;
    }

    return undefined;
}

/**
 * Indents each line of text by one indent level.
 */
function indentText(text: string, indent: string): string {
    const lines = text.split("\n");
    return lines.map((line) => (line.trim() === "" ? line : indent + line)).join("\n");
}

/**
 * Detects the base indentation of the first non-empty line in the range.
 */
function detectBaseIndent(doc: vscode.TextDocument, range: vscode.Range): string {
    for (let line = range.start.line; line <= range.end.line; line++) {
        const lineText = doc.lineAt(line).text;
        const match = lineText.match(/^(\s*)\S/);
        if (match) {
            return match[1];
        }
    }
    return "";
}

/**
 * Command handler for "Wrap with Gomponent".
 */
export async function wrapWithComponent(editor: vscode.TextEditor): Promise<void> {
    const wrapRange = getWrapRange(editor);
    if (!wrapRange) {
        vscode.window.showWarningMessage(
            "Gomponents: Place cursor on a component or select code to wrap."
        );
        return;
    }

    const prefix = getPackagePrefix();

    // Build QuickPick items
    const items: vscode.QuickPickItem[] = COMPONENT_LIST.map((c) => ({
        label: withPrefix(prefix, c.name),
        description: c.category,
    }));

    // Add a custom input option at the top
    items.unshift({
        label: "$(edit) Custom...",
        description: "Enter a custom component name",
        alwaysShow: true,
    });

    const picked = await vscode.window.showQuickPick(items, {
        placeHolder: "Select a component to wrap with",
        matchOnDescription: true,
    });

    if (!picked) {
        return; // cancelled
    }

    let componentName: string;
    if (picked.label === "$(edit) Custom...") {
        const custom = await vscode.window.showInputBox({
            prompt: "Enter component name (e.g., Div, html.Div, MyComponent)",
            placeHolder: "Div",
        });
        if (!custom) {
            return; // cancelled
        }
        componentName = custom;
    } else {
        componentName = picked.label;
    }

    const doc = editor.document;
    const indent = getIndent(editor);
    const baseIndent = detectBaseIndent(doc, wrapRange);

    // Get the text to wrap
    const selectedText = doc.getText(wrapRange);

    // Ensure the wrapped content has a trailing comma if it doesn't already
    const trimmedSelected = selectedText.trimEnd();
    const needsTrailingComma = !trimmedSelected.endsWith(",");

    // Build the wrapped text
    const indentedContent = indentText(selectedText, indent);
    const wrappedText =
        `${componentName}(\n` +
        indentedContent +
        (needsTrailingComma ? "," : "") +
        `\n${baseIndent})`;

    await editor.edit((editBuilder) => {
        editBuilder.replace(wrapRange, wrappedText);
    });
}
