const r = String.raw;

const DQ = r`"(?:\\.|[^"\\\n])*"`;
const SQ = r`'(?:\\.|[^'\\\n])*'`;
const BT = r`\x60(?:\\.|[^\x60\\])*\x60`;
const TRIPLE_DQ = r`"""[\s\S]*?"""`;
const COMMENTS = r`\/\/[^\n]*|\/\*[\s\S]*?\*\/`;
const NUMBER = r`\b0x[0-9a-fA-F]+\b|\b\d+(?:\.\d+)?\b`;
const FUNCTION = r`\b[A-Za-z_]\w*(?=\s*\()`;
const CAPS = r`\b[A-Z][A-Za-z0-9_]*\b`;

const C_LIKE =
    "break case catch class const continue default do else export extends false finally for from function if import in instanceof let new null of return static super switch this throw true try typeof var void while yield";

const SYNTAX = {
    python: {
        comment: r`#[^\n]*`,
        string: `${TRIPLE_DQ}|${TRIPLE_DQ.replace(/"""/g, "'''")}|${DQ}|${SQ}`,
        keywords:
            "and as assert async await break class continue def del elif else except False finally for from global if import in is lambda None nonlocal not or pass raise return True try while with yield",
        types: r`\b(?:bool|bytes|dict|float|frozenset|int|list|set|str|tuple)\b`,
        extra: [["p", r`@[A-Za-z_]\w*`]],
    },
    js: {
        comment: COMMENTS,
        string: `${BT}|${DQ}|${SQ}`,
        keywords: C_LIKE + " async await delete instanceof undefined",
        types: r`\b(?:Array|Boolean|Date|Error|Map|Math|Number|Object|Promise|RegExp|Set|String|Symbol)\b`,
    },
    typescript: {
        comment: COMMENTS,
        string: `${BT}|${DQ}|${SQ}`,
        keywords:
            C_LIKE +
            " async await any as boolean declare delete enum implements interface keyof namespace number private protected public readonly string type unknown undefined",
        types: CAPS,
    },
    java: {
        comment: COMMENTS,
        string: DQ,
        keywords:
            "abstract assert boolean break byte case catch char class const continue default do double else enum extends final finally float for goto if implements import instanceof int interface long native new package private protected public return short static strictfp super switch synchronized this throw throws transient try void volatile while true false null var",
        types: CAPS,
    },
    c: {
        extra: [["p", r`#[ \t]*[A-Za-z]+`]],
        comment: COMMENTS,
        string: `${DQ}|${SQ}`,
        keywords:
            "auto break case char const continue default do double else enum extern float for goto if inline int long register return short signed sizeof static struct switch typedef union unsigned void volatile while true false null",
        types: r`\b(?:size_t|ssize_t|FILE|int8_t|int16_t|int32_t|int64_t|uint8_t|uint16_t|uint32_t|uint64_t)\b`,
    },
    cpp: {
        extra: [["p", r`#[ \t]*[A-Za-z]+`]],
        comment: COMMENTS,
        string: `${DQ}|${SQ}`,
        keywords:
            "alignas alignof and auto bool break case catch char class const constexpr const_cast continue decltype default delete do double dynamic_cast else enum explicit export extern false float for friend goto if inline int long mutable namespace new noexcept not nullptr operator or private protected public reinterpret_cast return short signed sizeof static static_assert static_cast struct switch template this thread_local throw true try typedef typeid typename union unsigned using virtual void volatile while xor",
        types: r`\b(?:std|string|vector|size_t|int|char|bool|double|float|long|short|unsigned)\b`,
    },
    csharp: {
        comment: COMMENTS,
        string: DQ,
        keywords:
            "abstract as async await base bool break byte case catch char checked class const continue decimal default delegate do double else enum event explicit extern false finally fixed float for foreach goto if implicit in int interface internal is lock long namespace new null object operator out override params private protected public readonly ref return sbyte sealed short sizeof stackalloc static string struct switch this throw true try typeof uint ulong unchecked unsafe ushort using var virtual void volatile while where yield",
        types: CAPS,
    },
    go: {
        comment: COMMENTS,
        string: `${DQ}|${BT}`,
        keywords:
            "break case chan const continue default defer else fallthrough for func go goto if import interface map package range return select struct switch type var true false nil",
        types: r`\b(?:bool|byte|complex64|complex128|error|float32|float64|int|int8|int16|int32|int64|rune|string|uint|uint8|uint16|uint32|uint64|uintptr)\b`,
    },
    rust: {
        extra: [["p", r`\b[A-Za-z_]\w*!`]],
        comment: COMMENTS,
        string: `${DQ}|${SQ}`,
        keywords:
            "as async await break const continue crate dyn else enum extern false fn for if impl in let loop match mod move mut pub ref return self Self static struct super trait true type unsafe use where while",
        types: r`\b(?:bool|char|f32|f64|i8|i16|i32|i64|i128|isize|str|String|u8|u16|u32|u64|u128|usize|Vec|Option|Result)\b`,
    },
    swift: {
        comment: COMMENTS,
        string: DQ,
        keywords:
            "as break case catch class continue default defer deinit do else enum extension fallthrough false fileprivate for func guard if import in init inout internal is let nil open operator private protocol public repeat rethrows return self Self static struct subscript super switch throw throws true try typealias var where while",
        types: CAPS,
    },
    php: {
        extra: [["p", r`<\?php|\?>`]],
        comment: r`\/\/[^\n]*|#[^\n]*|\/\*[\s\S]*?\*\/`,
        string: `${DQ}|${SQ}`,
        keywords:
            "abstract and array as break callable case catch class clone const continue declare default do echo else elseif empty enum extends final finally fn for foreach function global goto if implements include include_once instanceof insteadof interface isset list match namespace new or print private protected public readonly require require_once return static switch throw trait try unset use var while xor yield true false null",
        variable: r`\$[A-Za-z_]\w*`,
        types: CAPS,
    },
    ruby: {
        comment: r`#[^\n]*`,
        string: `${DQ}|${SQ}`,
        keywords:
            "alias and begin break case class def do else elsif end ensure false for if in module next nil not or redo rescue retry return self super then true undef unless until when while yield attr_accessor attr_reader attr_writer require",
        variable: r`[@$][A-Za-z_]\w*`,
        extra: [["p", r`:[A-Za-z_]\w*[!?]?`]],
        types: CAPS,
    },
    kotlin: {
        comment: COMMENTS,
        string: `${TRIPLE_DQ}|${DQ}|${SQ}`,
        keywords:
            "as break class continue do else false for fun if in interface is null object package return super this throw true try typealias typeof val var when while by catch constructor delegate dynamic field file finally get import init param property receiver set setparam value where",
        types: CAPS,
    },
    sql: {
        comment: r`--[^\n]*|\/\/[^\n]*|\/\*[\s\S]*?\*\/`,
        string: r`'(?:''|[^'])*'|"(?:""|[^"])*"`,
        keywords:
            "select from where and or not order by desc asc group having join inner left right outer on as insert into values update set delete create table primary key foreign references distinct limit offset true false null is in like between case when then else end count sum avg min max",
        ignoreCase: true,
    },
    r: {
        comment: r`#[^\n]*`,
        string: `${DQ}|${SQ}`,
        keywords:
            "if else for while repeat break next function return in TRUE FALSE NULL NA Inf NaN library require",
        extra: [["p", r`<-|->`]],
    },
    perl: {
        comment: r`#[^\n]*`,
        string: `${DQ}|${SQ}`,
        extra: [["s", r`\/(?:\\.|[^\/\n])+\/`]],
        keywords:
            "my our local sub if elsif else unless while until for foreach do last next redo return use no require package BEGIN END print say defined undef ref bless scalar qw die warn open close true false null",
        variable: r`[$@%][A-Za-z_]\w*`,
    },
    scala: {
        comment: COMMENTS,
        string: `${TRIPLE_DQ}|${DQ}`,
        keywords:
            "abstract case catch class def do else extends false final finally for forSome if implicit lazy match new null object override package private protected return sealed super this throw trait true try type val var while with yield",
        types: CAPS,
    },
    lua: {
        comment: r`--\[\[[\s\S]*?\]\]|--[^\n]*`,
        string: `${DQ}|${SQ}`,
        keywords:
            "and break do else elseif end false for function goto if in local nil not or repeat return then true until while",
    },
    dart: {
        comment: COMMENTS,
        string: `${DQ}|${SQ}`,
        keywords:
            "abstract as assert async await break case catch class const continue covariant default deferred do dynamic else enum export extends extension external factory false final finally for Function get hide if implements import in interface is late library mixin new null on operator part required rethrow return set show static super switch sync this throw true try typedef var void while with yield",
        types: CAPS,
    },
    haskell: {
        comment: r`--[^\n]*|\{-[\s\S]*?-\}`,
        string: DQ,
        keywords:
            "case class data default deriving do else forall foreign if import in infix infixl infixr instance let module newtype of then type where",
        types: CAPS,
        extra: [["p", r`::|->|<-|\|`]],
    },
    assembly: {
        comment: r`;[^\n]*`,
        string: `${DQ}|${SQ}`,
        extra: [["p", r`\b[A-Za-z_]\w*(?=:)`]],
        keywords:
            "section global extern mov int jmp call ret push pop cmp je jne add sub mul div lea xor",
        types: r`\b(?:eax|ebx|ecx|edx|esi|edi|esp|ebp|rax|rbx|rcx|rdx|al|ah|bl|bh)\b`,
    },
    cobol: {
        comment: r`\*>.*`,
        string: r`'[^'\n]*'|"[^"\n]*"`,
        keywords:
            "IDENTIFICATION DIVISION PROGRAM-ID PROCEDURE DISPLAY STOP RUN WORKING-STORAGE SECTION PIC VALUE MOVE TO ADD SUBTRACT MULTIPLY DIVIDE IF ELSE END-IF PERFORM END-PERFORM",
        types: r`\b[A-Z][A-Z0-9-]*\b`,
    },
    elixir: {
        comment: r`#[^\n]*`,
        string: DQ,
        keywords:
            "after catch def defmodule defp do else end fn for if in rescue try unless when with case cond receive alias import require use true false nil",
        extra: [["p", r`:[A-Za-z_]\w*`]],
        types: CAPS,
    },
    fortran: {
        comment: r`![^\n]*`,
        string: `${DQ}|${SQ}`,
        keywords:
            "program end integer real character logical print write read if then else do call subroutine function return stop implicit none use",
        ignoreCase: true,
    },
    prolog: {
        comment: r`%[^\n]*`,
        string: `${DQ}|${SQ}`,
        keywords: "is not true false",
        variable: r`\b[A-Z][A-Za-z0-9_]*\b`,
        extra: [["p", r`:-`]],
    },
};

const SYNTAX_ALIAS = {
    oop: "js",
    functional: "js",
    imperative: "js",
    declarative: "sql",
    logical: "prolog",
    reactive: "js",
    "event-driven": "js",
    "aspect-oriented": "js",
    concurrent: "go",
    meta: "ruby",
};

const cache = new Map();

function buildRules(definition) {
    const rules = [];
    for (const [token, source] of definition.extra ?? []) {
        rules.push([token, source]);
    }
    if (definition.comment) rules.push(["c", definition.comment]);
    rules.push(["s", definition.string ?? `${DQ}|${SQ}`]);
    if (definition.keywords) {
        const words = definition.keywords.trim().split(/\s+/).join("|");
        rules.push(["k", r`\b(?:${words})\b`]);
    }
    if (definition.types) rules.push(["t", definition.types]);
    if (definition.variable) rules.push(["v", definition.variable]);
    rules.push(["n", definition.number ?? NUMBER]);
    rules.push(["f", FUNCTION]);
    const flags = definition.ignoreCase ? "gi" : "g";
    return rules.map(([token, source]) => ({ token, re: new RegExp(source, flags) }));
}

/**
 * Divide un ejemplo de código en tokens con su tipo: comentario, cadena,
 * palabra clave, tipo, variable, número, función o preprocesador.
 */
export function tokenize(code, languageId) {
    const id = SYNTAX_ALIAS[languageId] ?? languageId;
    const definition = SYNTAX[id] ?? SYNTAX.js;
    if (!cache.has(definition)) cache.set(definition, buildRules(definition));
    const rules = cache.get(definition);
    const tokens = [];
    let pos = 0;
    while (pos < code.length) {
        let best = null;
        for (const rule of rules) {
            rule.re.lastIndex = pos;
            const match = rule.re.exec(code);
            if (!match || match[0].length === 0) continue;
            if (best === null || match.index < best.index) {
                best = { token: rule.token, index: match.index, text: match[0] };
            }
        }
        if (best === null) {
            tokens.push({ text: code.slice(pos) });
            break;
        }
        if (best.index > pos) tokens.push({ text: code.slice(pos, best.index) });
        tokens.push({ token: best.token, text: best.text });
        pos = best.index + best.text.length;
    }
    return tokens;
}
