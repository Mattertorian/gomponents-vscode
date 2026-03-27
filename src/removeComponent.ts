import * as vscode from "vscode";
import { findComponentAtCursor, getChildrenText } from "./parsing";

/**
 * Dedents each line of text by one indent level.
 * Detects the indent style from the text itself.
 */
function dedentText(text: string, indent: string): string {
    const lines = text.split("\n");
    return lines
        .map((line) => {
            if (line.startsWith(indent)) {
                return line.substring(indent.length);
            }
            // If line doesn't start with the full indent, try to remove what we can
            const trimmed = line.replace(/^(\t| {1,4})/, "");
            return trimmed;
        })
        .join("\n");
}

/**
 * Command handler for "Remove Gomponent".
 */
export async function removeComponent(editor: vscode.TextEditor): Promise<void> {
    const doc = editor.document;
    const cursorPos = editor.selection.active;

    const component = findComponentAtCursor(doc, cursorPos);
    if (!component) {
        vscode.window.showWarningMessage(
            "Gomponents: No component found at cursor position."
        );
        return;
    }

    // Get the children text
    let childrenText = getChildrenText(doc, component);

    // Trim leading/trailing whitespace lines
    childrenText = childrenText.replace(/^\s*\n/, "").replace(/\n\s*$/, "");

    if (childrenText.trim() === "") {
        // Empty component — just delete it entirely
        // Check if the component range covers a whole line or is part of an expression
        const fullRange = component.range;

        // Extend to include the full line(s) if the component is the only thing on those lines
        const startLine = doc.lineAt(fullRange.start.line);
        const endLine = doc.lineAt(fullRange.end.line);

        let deleteRange = fullRange;

        // If the component starts at the beginning of the line (after whitespace)
        // and ends at the end of a line (possibly with trailing comma and whitespace),
        // delete the entire line(s)
        const beforeComponent = startLine.text.substring(0, fullRange.start.character).trim();
        const afterComponent = endLine.text.substring(fullRange.end.character).trim();
        const afterWithoutComma = afterComponent.replace(/^,?\s*$/, "");

        if (beforeComponent === "" && afterWithoutComma === "") {
            // Delete entire lines including the newline
            const endPos =
                fullRange.end.line + 1 < doc.lineCount
                    ? new vscode.Position(fullRange.end.line + 1, 0)
                    : endLine.range.end;
            deleteRange = new vscode.Range(
                new vscode.Position(fullRange.start.line, 0),
                endPos
            );
        }

        await editor.edit((editBuilder) => {
            editBuilder.delete(deleteRange);
        });
        return;
    }

    // Determine the indent string
    let indent: string;
    if (editor.options.insertSpaces) {
        const size = (editor.options.tabSize as number) || 4;
        indent = " ".repeat(size);
    } else {
        indent = "\t";
    }

    // Dedent the children
    const dedented = dedentText(childrenText, indent);

    // Remove trailing comma from the last meaningful line if needed
    // (the parent's context will provide the comma)
    let result = dedented;

    // Trim any trailing empty lines
    result = result.replace(/\n\s*$/, "");

    // Check if we need to preserve a trailing comma based on context
    // Look at what follows the component in the original document
    const afterRange = doc.getText(
        new vscode.Range(
            component.range.end,
            new vscode.Position(component.range.end.line, component.range.end.character + 5)
        )
    );
    const hasTrailingComma = /^\s*,/.test(afterRange);

    // If the component itself had a trailing comma in context, the replacement
    // should also end properly. The children text already includes commas between items.
    // We just need the final trailing comma to match what the removed component had.
    if (hasTrailingComma) {
        // The comma after the component range will remain, so we don't add one
    }

    await editor.edit((editBuilder) => {
        editBuilder.replace(component.range, result);
    });
}
