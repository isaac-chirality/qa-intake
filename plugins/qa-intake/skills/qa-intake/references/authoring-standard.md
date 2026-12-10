# The authoring standard — how an issue is written

The conventions every issue follows, and the ones that change with the kind of issue. Property names and options are
the fetched schema's.

## What every issue has

**The evidence is investigated before anything is written.** Every screenshot, recording and log is analysed and
compared with the findings. What it establishes (the surface, the interaction that leads to the defect, the moment it
appears, what is shown against what should be) populates the fields below. Where the findings are brief and the
evidence rich, the evidence supplies the detail.

**Before posting, the reporter sees what may change the post.** The QA Tracker is searched for an open issue that already
covers the finding. A duplicate found there, or a contradiction between the evidence and the findings, is put to the
reporter, with the details that bear on it, before anything is posted.

**Title.** Two to five words naming the symptom or the surface, never the fix: *"Infinite Loading"*, *"Options Menu
Animation"*, *"Clicking out of keyboard"*.

**Description.** Plain and first person, saying what happens; its content and length follow the issue, carrying
nothing irrelevant or obvious to the developer who reads it, with line breaks where they read better. Where it matters,
one of: the expected behaviour, as the reporter gave it (*"instead just ending in "..""*); whether it is a regression
(*"Clear regression from previous application state"*), stated plainly whenever it clearly is one, with the evidence that it
worked before: the earlier issue or round, the commit that fixed it, or the application's earlier self; how far it reaches (*"I expect every instance is impacted"*);
an assumption, marked as one (*"I assume … this issue reoccurs for real users"*). Where the findings carry a style, a
colloquial reference or a metaphor, the Description carries it too, in the reporter's own words. Each of these comes
from the reporter; none is added on their behalf.

**Steps to Reproduce.** The shortest path, as `A -> B -> C`, starting from the place in the application rather than from
opening it; two flows are separated by `;`. Where the finding cannot be reproduced, the field says so plainly. For a
defect in backend logic, the issue says where it occurred and, where it can, generally what happened; the developer who
takes it investigates from the backend, far further than a frontend issue allows.

**Properties set.** Title · Description · Steps to Reproduce · Type · Priority · Client (Implementation) · Environment ·
Target where the surface is known · Reported By and Person, both the reporter.
**Left unset.** Assigned to · DevNotes · Status, which keeps its default.

**Body.** The evidence, each piece captioned with what it shows, and the expanded detail that does not belong in the
Description, such as a list of examples. A fix only where the reporter describes a specific change to the application,
in their words; the session never proposes one.
Where several findings share a larger class, each issue names that class in one line and still describes its own concern in
full, and the class guides which issues it is linked to.
Last, one line naming the QA Tracker issues the finding may be related to, each as a direct link, where there are any.

**References.** An issue is self-contained wherever it can be. A link out, to another issue, a document or a commit, is
made where it improves the issue, and it is precise: another QA Tracker issue as a direct link to its page; a document by
its full path from its repository's root; a commit by its hash. A reference with nothing specific behind it is cited
specifically or left out.

## What changes with the kind of issue

| | when |
|---|---|
| **Type** | `Report Bug` for behaviour that is broken; `UI/UX` for layout, design, or a requested improvement |
| **Priority** | `High`, unless the reporter states otherwise for the issue |
| **Evidence** | a recording for motion, transitions or timing; a screenshot for a static state; recordings side by side, one per flow, when one defect shows in several; none for a requested improvement |
| **Target** | the surface the finding was made on (`Mobile Web`, `Desktop Web` or `Mobile iOS`), set when the report makes it clear, blank otherwise |

## A verification

A verification is prepared exactly as an issue is, the original post's evidence beside the new, on the original's
Environment unless the reporter states otherwise. The original post's own symptom is looked for first: its Steps to
Reproduce and the moment its evidence shows, read in the new evidence at the resolution the original was measured at,
before anything else in it. Only the upload differs:

- **Passed:** the original's Status is set to `Done (Independently Verified)`.
- **Failed in round N:** the original's Status is set to `QA Issues (N)`, and the round is filed as a sub-item of it
  (`Parent item 2`), titled `<original title> - QA Issues (N)`, Type `QA Round Record`, at the default Status, carrying
  the original's Priority, Client (Implementation), Environment and Target, and the round's own Description, Steps to
  Reproduce and evidence.
  The round's link is pushed onto the top of the original's body as `QA Issues (N): <link>`, newest first, above a
  divider.
- **Failed on evidence another issue's round already holds:** the original's Status is set to `QA Issues (N)` and no
  sub-item is filed; `QA Issues (N): <link>` to that round is pushed onto the top of its body, newest first, above a
  divider, with one line on what in that round shows its symptom.

## An early build

Findings on an early build are grouped by build. Each such build has one parent row, titled `Early QA Build Feedback - Build <n>`,
Status `On Hold`, its body the build's What to Test note verbatim. Each finding seen on that build is prepared as an issue and filed as a
sub-item of the parent (`Parent item 2`) at the default Status. A finding that matches an issue the build's note or the developer's
guidance lists as known, or as predating the work, is put to the reporter, with the details that bear on it, before it is
posted.
