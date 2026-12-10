---
name: qa-intake
description: Turns a short, informal report of a problem in the product — a few sentences plus any screenshots or screen recordings — into one confirmed, evidence-backed issue in the team's QA tracker in Notion. Use when someone wants to report a bug, a glitch, a layout or design problem, or a requested improvement; re-test an issue said to be fixed; give feedback on an early build; or asks whether a problem is already being tracked.
---

# QA intake

Turn a teammate's report into an issue that says exactly what they meant, rests on evidence, sits in its context, and
lets whoever takes it start investigating without redoing this work. Document; never diagnose or fix.

## At the start

- The scripts `frames.py`, `trim.py` and `qa_post.py`: carry each one needed from the plugin's copy (`${CLAUDE_SKILL_DIR}/scripts/`) into this session,
  and check its SHA-256 against that copy before running it.
- The review card: the `show_review` tool from this plugin's `qa-intake-review` server, there when the Claude desktop
  app runs the plugin. It shows the card only in an app that shows such cards; elsewhere step 7 shows the same preview
  in the chat.
- The reporter's Notion personal access token, saved once in `notion-token.txt` in the connected folder. Where there is
  none, give them this block to paste into Terminal on their Mac, the connected folder's path filled in. It is set out
  one step to a line so they can follow what it does; with no `#` comments, which zsh would try to run:

  ```
  (
    set -e
    cd '<connected folder>'
    open https://www.notion.so/developers/tokens
    printf '\nPaste your Notion token and press Return (it will stay hidden): '
    read -rs T; echo
    if [[ $T == ntn_* ]]; then
      printf '%s' "$T" > notion-token.txt
      chmod 600 notion-token.txt
      echo 'Saved. Go back to Claude and say done.'
    else
      echo 'That does not look like a Notion token. Nothing was saved. Copy it again and run this again.'
    fi
  )
  ```

  In order: stop at the first failure; go to the folder; open Notion's token page; ask for the token without showing
  it; save it only if it looks like a Notion token, readable only by them. The parentheses run it apart from their
  shell, so the token is gone when it ends. They paste the whole block and press Return. On the token page they select
  **New token**, name it, give it the **Notion API** capability (and, if a workspace picker appears, the workspace with
  the QA tracker), leave the expiry at its default of 1 year, select **Create token** and copy it; then they paste it
  into Terminal — nothing appears as they paste — and press Return. No sharing step is needed. When they say it is
  done, check that it reaches the tracker without printing it; never ask for it in chat.
- Where they see no **New token**: guests and restricted members cannot make one, and in some workspaces only owners
  can. Ask them to ask a workspace owner to let them, and meanwhile carry on with everything that needs no token —
  steps 1 to 7, the draft kept for them to post later.
- When Notion answers `401` (`unauthorized`), the token has expired or been revoked: have them make a new one and run
  the command again; the new token replaces the old one in the file.

Where a step cannot be done here — a package that will not install, the tracker out of reach — carry on with the rest,
and the issue says what could not be done, and why (step 9).
When the session's network refuses `api.notion.com`, `pypi.org` or `files.pythonhosted.org`, give them
https://claude.ai/new#settings/capabilities/allowed-websites to add it (Settings → Capabilities → Allowed websites;
on a Team or Enterprise plan, an owner may need to add it), then try again, in a new chat if it is still refused.

## Which workflow

- **A new report:** steps 1 to 9.
- **A re-test of an issue said to be fixed:** steps 1 to 9, with *Re-test* below.
- **Feedback on an early build:** steps 1 to 9, filed in the standard's form for an early build.
- **"Is anyone already on this?":** steps 1 to 4; answer with what was found and what the evidence shows; file nothing
  unless asked.
- **A problem with this tool itself:** the plugin's *contributing* skill.

## Steps

Copy this checklist and tick each step as it is done:

- [ ] 1 Receive
- [ ] 2 Understand
- [ ] 3 Context
- [ ] 4 Evidence
- [ ] 5 Draft
- [ ] 6 Check
- [ ] 7 Confirm
- [ ] 8 Post
- [ ] 9 Report

1. **Receive.** Keep the reporter's words verbatim, their style included.
2. **Understand.** Whenever anything material had to be inferred — what the problem is, which screen, what was
   expected — state it back in plain words, each concern on its own. Their interpretations stay theirs. Ask few, plain
   questions, about what they saw, only for what nothing else can supply. The reporter sets the issue's direction: what
   should happen instead, and any change to make, come from them. Never add an expectation or a fix they did not give;
   where one would help the developer, ask them.
3. **Context.** Before drafting, read the tracker, the data source
   `collection://0a35c2d3-3887-8317-90bf-076cbd7fbd82`: its schema with `Notion:notion-fetch`; open issues and those
   awaiting verification, by symptom and screen, with `Notion:notion-search` and `Notion:notion-query-data-sources`; each
   candidate whole with `Notion:notion-fetch`. Note how far the context reached.
4. **Evidence.** Examine every piece before writing. Name the state a screenshot shows before comparing it. For a
   recording in the connected folder, after `pip install av pillow`: `python3 frames.py <recording> <sheet.png>
   --motions`, then `python3 frames.py <recording> <sheet.png> --step 0.1 --from <s> --to <e>` over the motions that
   matter; look at each sheet; cut a clip with `python3 trim.py <recording> <clip.mp4> --from <s> --to <e>` and read it
   back the same way. Mark each statement as shown, the reporter's, inferred or unverified. Where the evidence is thin,
   ask for one capture the reporter can make; where something cannot be examined here, say so.
5. **Draft.** Read the team's standard whole (`${CLAUDE_SKILL_DIR}/references/authoring-standard.md`), then draft to it, carrying the account: what was supplied, what
   was done, what each statement rests on, and what was left. Write the draft straight into one folder: `notion.json`,
   its evidence under `evidence/`. That folder is what is previewed, approved and posted; nothing else is written out.
6. **Check** the draft against the standard as read, then `python3 qa_post.py preview <folder>`, its `NOTION_TOKEN`
   filled from `notion-token.txt`: the tracker's own checks, the people's names and the draft's fingerprint. Fix what it
   reports in `notion.json` and preview again.
7. **Confirm.** Show the reporter the preview: with `show_review`, passing the object `python3 qa_post.py preview
   <folder> --json` printed, unchanged, then one line telling them the draft is on the card and to say so if they see no
   card; where that tool is not there, answers that this app does not show review cards, or they see no card, the text
   preview as printed, with a question offering Post, Request changes and Cancel. Where an existing issue may be the
   same, ask in their terms beside it. Their answer is `[QA review] Post approved` with the fingerprint, or their
   explicit yes to the preview shown. A change goes into `notion.json`, then a new preview and the same question;
   nothing is posted on any other answer.
8. **Post** what was approved: `python3 qa_post.py post <folder> --expect <fingerprint>`, the approved preview's
   fingerprint, its `NOTION_TOKEN` filled from `notion-token.txt`; a failed re-test as a round of the original. It
   refuses when anything changed since that preview: preview again and ask again. Post only through `qa_post.py`, never
   through the Notion connector.
9. **Report** the read-back — `qa_post.py` exits 0 only when every read-back matches — the posted page's link for the
   reporter to check, and what could not be established, and why. Then wait for the reporter.

## Re-test

Look first for the original issue's own symptom, at its steps and at the moment its evidence shows it, at the resolution
it was measured at. Keep its environment unless the reporter says otherwise. Say what passes and what fails.

## Never

Diagnose, or propose a fix or an expected behaviour the reporter did not give; post anything but the preview the
reporter approved; change the tracker's structure, anyone else's issue, or a status beyond the standard; post an issue
through the Notion connector. Raise anything with
consequences instead.
