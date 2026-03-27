import * as vscode from "vscode";

export interface ComponentInfo {
    /** The full function call name, e.g. "Div" or "html.Div" */
    name: string;
    /** Position of the start of the function name */
    nameStart: vscode.Position;
    /** Position of the opening parenthesis */
    openParen: vscode.Position;
    /** Position of the closing parenthesis */
    closeParen: vscode.Position;
    /** Full range from name start to closing paren (inclusive) */
    range: vscode.Range;
}

/**
 * Checks if a character is part of a Go identifier (letters, digits, underscore).
 */
function isIdentChar(ch: string): boolean {
    return /[a-zA-Z0-9_]/.test(ch);
}

/**
 * Finds the matching closing parenthesis for an opening paren,
 * correctly handling nested parens, string literals, raw strings, and comments.
 *
 * @param doc The text document
 * @param openParen Position of the opening `(`
 * @returns Position of the matching `)`, or undefined if not found
 */
export function findMatchingParen(
    doc: vscode.TextDocument,
    openParen: vscode.Position
): vscode.Position | undefined {
    const text = doc.getText();
    let offset = doc.offsetAt(openParen);

    if (text[offset] !== "(") {
        return undefined;
    }

    offset++; // skip past the opening paren
    let depth = 1;

    while (offset < text.length && depth > 0) {
        const ch = text[offset];

        if (ch === "/" && offset + 1 < text.length) {
            const next = text[offset + 1];
            if (next === "/") {
                // Line comment — skip to end of line
                while (offset < text.length && text[offset] !== "\n") {
                    offset++;
                }
                continue;
            } else if (next === "*") {
                // Block comment — skip to */
                offset += 2;
                while (
                    offset + 1 < text.length &&
                    !(text[offset] === "*" && text[offset + 1] === "/")
                ) {
                    offset++;
                }
                offset += 2; // skip past */
                continue;
            }
        }

        if (ch === '"') {
            // Interpreted string literal
            offset++;
            while (offset < text.length && text[offset] !== '"') {
                if (text[offset] === "\\") {
                    offset++; // skip escaped character
                }
                offset++;
            }
            offset++; // skip closing quote
            continue;
        }

        if (ch === "`") {
            // Raw string literal
            offset++;
            while (offset < text.length && text[offset] !== "`") {
                offset++;
            }
            offset++; // skip closing backtick
            continue;
        }

        if (ch === "'") {
            // Rune literal
            offset++;
            while (offset < text.length && text[offset] !== "'") {
                if (text[offset] === "\\") {
                    offset++;
                }
                offset++;
            }
            offset++;
            continue;
        }

        if (ch === "(") {
            depth++;
        } else if (ch === ")") {
            depth--;
            if (depth === 0) {
                return doc.positionAt(offset);
            }
        }

        offset++;
    }

    return undefined;
}

/**
 * Starting from a position that is at or right before `(`, scan backward
 * to find the function name (e.g., `Div`, `html.Div`).
 *
 * @returns The start position and name string, or undefined
 */
function scanBackForFuncName(
    doc: vscode.TextDocument,
    parenOffset: number
): { nameStart: vscode.Position; name: string } | undefined {
    const text = doc.getText();
    let i = parenOffset - 1;

    // Skip whitespace between name and paren (there shouldn't be any in normal Go, but be safe)
    while (i >= 0 && (text[i] === " " || text[i] === "\t")) {
        i--;
    }

    if (i < 0 || !isIdentChar(text[i])) {
        return undefined;
    }

    // Scan back through identifier
    let end = i + 1;
    while (i >= 0 && isIdentChar(text[i])) {
        i--;
    }

    // Check for a dot-prefixed package name: `pkg.Func`
    if (i >= 0 && text[i] === ".") {
        const dotPos = i;
        i--;
        while (i >= 0 && isIdentChar(text[i])) {
            i--;
        }
        // Only accept if there's actually an identifier before the dot
        if (dotPos - 1 > i) {
            // include the package prefix
        } else {
            // no package prefix, just the function name
            i = dotPos; // reset to after the dot
        }
    }

    const nameStart = i + 1;
    const name = text.substring(nameStart, end);

    if (name.length === 0) {
        return undefined;
    }

    return { nameStart: doc.positionAt(nameStart), name };
}

/**
 * Finds the innermost gomponents function call that encloses the given cursor position.
 *
 * Strategy: scan backward from cursor to find opening parens that are part of function calls,
 * then check if the cursor is inside their matched range.
 */
export function findComponentAtCursor(
    doc: vscode.TextDocument,
    cursorPos: vscode.Position
): ComponentInfo | undefined {
    const text = doc.getText();
    const cursorOffset = doc.offsetAt(cursorPos);

    // We'll try to find the function call whose name is at or before the cursor,
    // or the innermost enclosing call.

    // Approach: walk backward from cursor, find open parens, check if they enclose cursor.
    // Collect candidates and pick the innermost (closest opening paren to cursor).

    let best: ComponentInfo | undefined;

    // First, check if cursor is directly on a function name
    // Find the start of the word at cursor
    let wordStart = cursorOffset;
    while (wordStart > 0 && isIdentChar(text[wordStart - 1])) {
        wordStart--;
    }
    // Check for package prefix
    if (wordStart > 1 && text[wordStart - 1] === ".") {
        let pkgStart = wordStart - 2;
        while (pkgStart >= 0 && isIdentChar(text[pkgStart])) {
            pkgStart--;
        }
        pkgStart++;
        if (pkgStart < wordStart - 1) {
            wordStart = pkgStart;
        }
    }

    let wordEnd = cursorOffset;
    while (wordEnd < text.length && isIdentChar(text[wordEnd])) {
        wordEnd++;
    }

    // Check if there's a `(` after the word (possibly with whitespace)
    let afterWord = wordEnd;
    while (afterWord < text.length && (text[afterWord] === " " || text[afterWord] === "\t")) {
        afterWord++;
    }
    if (afterWord < text.length && text[afterWord] === "(") {
        const nameStr = text.substring(wordStart, wordEnd);
        if (nameStr.length > 0 && /^[a-zA-Z]/.test(nameStr)) {
            const openParen = doc.positionAt(afterWord);
            const closeParen = findMatchingParen(doc, openParen);
            if (closeParen) {
                best = {
                    name: nameStr,
                    nameStart: doc.positionAt(wordStart),
                    openParen,
                    closeParen,
                    range: new vscode.Range(
                        doc.positionAt(wordStart),
                        closeParen.translate(0, 1)
                    ),
                };
                return best;
            }
        }
    }

    // Otherwise, find the innermost enclosing function call
    let depth = 0;
    let offset = cursorOffset;

    while (offset >= 0) {
        const ch = text[offset];

        if (ch === ")") {
            depth++;
        } else if (ch === "(") {
            if (depth === 0) {
                // This is an unmatched opening paren enclosing our cursor
                const funcInfo = scanBackForFuncName(doc, offset);
                if (funcInfo) {
                    const openParen = doc.positionAt(offset);
                    const closeParen = findMatchingParen(doc, openParen);
                    if (closeParen && doc.offsetAt(closeParen) >= cursorOffset) {
                        const info: ComponentInfo = {
                            name: funcInfo.name,
                            nameStart: funcInfo.nameStart,
                            openParen,
                            closeParen,
                            range: new vscode.Range(
                                funcInfo.nameStart,
                                closeParen.translate(0, 1)
                            ),
                        };
                        return info;
                    }
                }
                // If not a function call, still count it as enclosing paren
                // but keep searching
            } else {
                depth--;
            }
        }

        // Handle strings when scanning backward — this is tricky.
        // For backward scanning, we use a simpler heuristic:
        // We won't deeply parse backward through strings, but the common case
        // of cursor being inside gomponents code (not inside a string) should work.

        offset--;
    }

    return best;
}

/**
 * Extracts the children text (content between the parentheses) of a component.
 */
export function getChildrenText(
    doc: vscode.TextDocument,
    info: ComponentInfo
): string {
    const startOffset = doc.offsetAt(info.openParen) + 1;
    const endOffset = doc.offsetAt(info.closeParen);
    return doc.getText().substring(startOffset, endOffset);
}
