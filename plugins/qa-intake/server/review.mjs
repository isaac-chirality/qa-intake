#!/usr/bin/env node
// qa-intake review card: an MCP server (stdio, Node.js, no packages) that shows a drafted QA issue as an interactive
// card (an MCP App) for the reporter to approve, change or cancel before anything is posted.
//
// The session passes the object `qa_post.py preview <dir> --json` printed, unchanged. This server takes the draft's
// fingerprint again, the same way qa_post.py does, and refuses a review whose fingerprint does not match, so the card
// can only show what was previewed. It shows the card only where the app declared, when it connected, that it shows MCP
// App cards (the io.modelcontextprotocol/ui extension); elsewhere it tells the session to show the text preview. It posts nothing: the card's buttons send the reporter's answer to the session as
// a message carrying the fingerprint, and the session posts with `qa_post.py post <dir> --expect <fingerprint>`.
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { createInterface } from "node:readline";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const CARD = "ui://qa-intake/review-card.html";
const MIME = "text/html;profile=mcp-app";
let cardsShown = false;                       // whether the connected app declared that it shows MCP App cards
const VERSION = JSON.parse(readFileSync(join(HERE, "..", ".claude-plugin", "plugin.json"), "utf8")).version;

// The serialisation qa_post.py's canonical() takes the fingerprint over: keys sorted, no spaces, text unescaped.
export function canonical(v) {
  if (Array.isArray(v)) return "[" + v.map(canonical).join(",") + "]";
  if (v !== null && typeof v === "object") {
    return "{" + Object.keys(v).sort().map((k) => JSON.stringify(k) + ":" + canonical(v[k])).join(",") + "}";
  }
  return JSON.stringify(v);
}
export const fingerprint = (draft, evidence) =>
  createHash("sha256").update(canonical({ draft, evidence }), "utf8").digest("hex").slice(0, 16);

const TOOL = {
  name: "show_review",
  title: "Show the QA review card",
  description:
    "Shows a drafted QA issue to the reporter as a card with Post, Request changes and Cancel, before anything is posted. " +
    "Pass as `review` the object that `qa_post.py preview <dir> --json` printed, unchanged. The reporter's answer comes " +
    "back as their next message, starting \"[QA review]\" and carrying the fingerprint; post only on \"Post approved\", " +
    "with `qa_post.py post <dir> --expect <that fingerprint>`. This tool posts nothing.",
  inputSchema: {
    type: "object",
    properties: { review: { type: "object", description: "The output of `qa_post.py preview <dir> --json`, unchanged." } },
    required: ["review"],
  },
  _meta: { ui: { resourceUri: CARD, visibility: ["model"] } },
};

function show(review) {
  const r = review ?? {};
  if (!cardsShown) {
    return fail("This app does not show review cards, so the reporter would see nothing. Show them the text preview " +
      "(`qa_post.py preview <dir>`, as printed) with a question offering Post, Request changes and Cancel instead.");
  }
  if (!r.draft?.properties || !Array.isArray(r.evidence) || typeof r.fingerprint !== "string") {
    return fail("`review` is not the output of `qa_post.py preview <dir> --json`: pass that object unchanged.");
  }
  const now = fingerprint(r.draft, r.evidence);
  if (now !== r.fingerprint) {
    return fail(`This review's content does not match its fingerprint (${r.fingerprint}, content gives ${now}): ` +
      "it was changed after `qa_post.py preview`. Run the preview again and pass its output unchanged. Nothing was shown.");
  }
  const problems = r.checks?.problems ?? [];
  return {
    content: [{ type: "text", text:
      `The review card for "${r.draft.properties.Title}" (fingerprint ${r.fingerprint}) is shown to the reporter` +
      (problems.length ? `, with Post turned off because the tracker's checks failed: ${problems.join("; ")}. Fix the draft and preview it again.`
        : ". Tell them in one line that the draft is on the card and to say so if they see no card; wait for their answer, " +
        "which comes as their next message starting \"[QA review]\".") }],
    structuredContent: { review: r },
  };
}
const fail = (text) => ({ isError: true, content: [{ type: "text", text }] });

const send = (m) => process.stdout.write(JSON.stringify(m) + "\n");
function handle({ id, method, params }) {
  if (id === undefined) return;                                   // notifications need no answer
  const ok = (result) => send({ jsonrpc: "2.0", id, result });
  const err = (code, message) => send({ jsonrpc: "2.0", id, error: { code, message } });
  try {
    switch (method) {
      case "initialize":
        cardsShown = (params?.capabilities?.extensions?.["io.modelcontextprotocol/ui"]?.mimeTypes ?? []).includes(MIME);
        return ok({ protocolVersion: params?.protocolVersion ?? "2025-06-18", capabilities: { tools: {}, resources: {} },
          serverInfo: { name: "qa-intake-review", version: VERSION } });
      case "ping": return ok({});
      case "tools/list": return ok({ tools: [TOOL] });
      case "tools/call":
        return params?.name === TOOL.name ? ok(show(params.arguments?.review)) : err(-32602, `Unknown tool: ${params?.name}`);
      case "resources/list": return ok({ resources: [{ uri: CARD, name: "review_card", title: "QA review card", mimeType: MIME }] });
      case "resources/read":
        if (params?.uri !== CARD) return err(-32002, `Unknown resource: ${params?.uri}`);
        return ok({ contents: [{ uri: CARD, mimeType: MIME, text: readFileSync(join(HERE, "review-card.html"), "utf8"),
          _meta: { ui: { prefersBorder: true } } }] });
      default: return err(-32601, `Method not found: ${method}`);
    }
  } catch (e) { err(-32603, e.message); }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  createInterface({ input: process.stdin }).on("line", (line) => {
    let msg;
    try { msg = JSON.parse(line); } catch { return; }
    for (const m of Array.isArray(msg) ? msg : [msg]) handle(m);
  });
}
