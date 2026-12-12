const GLOBAL_FLAG = "g";

export function compilePattern(source, flags = "") {
    const normalized = flags.includes(GLOBAL_FLAG) ? flags : `${flags}${GLOBAL_FLAG}`;
    return new RegExp(source, normalized);
}

export function findMatches(source, flags, text) {
    if (source === "") return [];

    const expression = compilePattern(source, flags);
    const matches = [];
    let result = expression.exec(text);

    while (result !== null) {
        matches.push({
            value: result[0],
            index: result.index,
            groups: result.slice(1),
            namedGroups: result.groups ?? {},
        });

        if (result[0] === "") expression.lastIndex += 1;
        result = expression.exec(text);
    }

    return matches;
}

export function buildSegments(text, matches) {
    const visible = matches.filter((match) => match.value !== "").sort((a, b) => a.index - b.index);

    if (visible.length === 0) {
        return text === "" ? [] : [{ text, match: false }];
    }

    const segments = [];
    let cursor = 0;

    for (const match of visible) {
        if (match.index < cursor) continue;
        if (match.index > cursor) {
            segments.push({ text: text.slice(cursor, match.index), match: false });
        }
        segments.push({ text: match.value, match: true });
        cursor = match.index + match.value.length;
    }

    if (cursor < text.length) {
        segments.push({ text: text.slice(cursor), match: false });
    }

    return segments;
}

export function replaceMatches(source, flags, text, replacement) {
    if (source === "") return text;
    return text.replace(compilePattern(source, flags), replacement);
}

export function countGroups(matches) {
    return matches.reduce((total, match) => total + match.groups.length, 0);
}
