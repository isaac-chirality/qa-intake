# qa-intake

A Claude plugin that turns a short, informal report of a problem in the product — a few sentences plus any screenshots
or screen recordings — into one confirmed, evidence-backed issue in the team's QA tracker in Notion.

This is the first version. Its guidance will be refined, and each new version reaches you by itself once
*Sync automatically* is on. A chat already open keeps the version it started with until the skill runs again, or until
you start a new chat.

## Set up once

1. **Add the plugin.** In Claude, go to **Customize → Plugins → Add marketplace** and add `ai-tool-development/qa-intake`.
   Install **qa-intake**, and turn on **Sync automatically**.
2. **Allow the websites it needs.** Open
   [Claude's allowed websites](https://claude.ai/new#settings/capabilities/allowed-websites) (or **Settings →
   Capabilities → Allowed websites**) and add `api.notion.com`, `pypi.org` and `files.pythonhosted.org`. On a Team or
   Enterprise plan, an owner may need to add them in the organization's settings.
3. **Connect Notion.** Claude's Notion connector, connected to the team's workspace.
4. **Work in Cowork with a folder connected.** Put your screen recordings in that folder. The first time, Claude gives
   you one command to paste into Terminal: it opens
   [notion.so/developers/tokens](https://www.notion.so/developers/tokens), where you make your own Notion personal
   access token in a few clicks, no sharing step, and then waits for you to paste the token back into Terminal, where
   it stays hidden and is saved as `notion-token.txt` in that folder. Never paste the token into the chat. The token
   lasts a year; when it runs out, Claude has you make a new one the same way.

## Use it

Tell Claude what you saw, in your own words, with your screenshots or recordings. It states back what it understood,
asks only what it needs, and shows you the exact issue before anything is posted: in the Claude desktop app as a card
with **Post**, **Request changes** and **Cancel**, elsewhere in the chat with the same three choices. It posts only what
you approved, and if anything changed after you saw it, it shows you again first. Then it gives you the link to the
posted issue, so you can check it.

## Report a problem with the tool

If something in the plugin doesn't work as described, tell Claude. It drafts a report, or a fix, and shows it to you.
Once you agree, it does every step it can and gives you a link that opens the issue or pull request already filled in:
you check it and submit. A fix goes through your own copy (fork) of the project, which you make once, with one click.
Submitting needs a GitHub account; if you don't have one, Claude walks you through making a free one. Everything here
is public, so the draft leaves out your Notion token and anything private. You can also open an
issue yourself:
[Problem with the tool](https://github.com/ai-tool-development/qa-intake/issues/new?template=tool-problem.yml).

## Contribute

Fixes and improvements are welcome as pull requests: see [CONTRIBUTING.md](CONTRIBUTING.md). The plugin is licensed
under the [Apache License 2.0](LICENSE).
