# Operating protocol: Coordinator and Muse (engineering department)

Scope: the toy repo `nexorafmai/pilot-gate-sim` only. Not Nexora, not production. Toy content only.

## Roles
| Role | Who | Can do | Cannot do |
|---|---|---|---|
| Founder | Mohamed | Final yes on every merge to a real main, approves access changes | nothing technical is asked of him |
| Coordinator | Nexora coordinator agent | Writes Issues, assigns, reviews status, sends tasks back, reports | change gates, merge its own review |
| Engineer | Muse | Claims an Issue, works on its own branch, opens a PR, answers review comments | change protection gates, approve any PR, merge, edit .github, tests-gate, package-lock.json, CODEOWNERS |
| Independent reviewer | A separate blind reviewer agent | Reads requirement plus diff at a pinned SHA, returns APPROVE or REJECT with the SHA | see history or the author's reasoning |
| Final auditor | A separate agent | Checks requirements to tests to evidence | modify code |

Muse approving its own work is never a review. A review only counts from the independent reviewer, tied to the SHA it read.

## The loop (one Issue = one branch = one PR)
1. Coordinator opens an Issue from the template below. Label `task`, plus `project:alpha` or `project:beta`.
2. Muse claims it: assigns itself and adds label `claimed`. If the Issue already has `claimed`, Muse picks another. One owner per Issue. No Issue is worked twice.
3. Muse works on branch `muse/<issue-number>-<slug>` and only inside `projects/<project>/`. It never touches another project's folder.
4. Muse opens a PR that says `Closes #<issue>`, with a short result note and the test command it ran.
5. Gate runs (tests, `enforce`). Failing `enforce` means the PR touched a protected path: Muse stops and reports, it does not try again around the gate.
6. Coordinator sets label `in-review` and sends the pinned head SHA plus the Issue text to the independent reviewer.
7. Reviewer returns APPROVE or REJECT for that SHA. REJECT: Coordinator comments the reasons, sets `needs-fix`, Muse fixes on the same branch. Any new commit voids the earlier approval and goes back to step 5.
8. APPROVE for the current SHA: the human owner merges (sim repo). Nobody else merges.

## Duplicate and conflict rules
- Claim before work: assignee plus `claimed` label. First claim wins.
- One file, one owner per project: two open PRs may not edit the same file. If they do, the second is marked `blocked` and rebased after the first merges (the "branch up to date" rule enforces this at merge).
- Dependencies: an Issue lists `Depends on #N`. Muse does not start it until #N is closed.
- A silent claim (no commit or comment for 60 minutes) is released by the Coordinator: remove `claimed`, comment, and the next agent may take it. The lease logic is engine/claim.js.

## Issue template
```
Title: <one outcome>
Project: alpha | beta
Requirement: <what must be true, in plain words>
Files allowed: projects/<project>/...
Depends on: #<n> or none
Done when: <test or check that proves it>
Not allowed: .github/, tests-gate/, package-lock.json, CODEOWNERS, other projects
```

## Limits (stated plainly)
- GitHub's free plan cannot stop a collaborator with write access from clicking Approve on someone else's PR. The protocol forbids it, and the independent reviewer's verdict (SHA-bound) is the one that counts. Hard enforcement needs "require review from code owners" with a separate reviewer identity, or a paid plan. Nothing is bought.
- Muse's account needs write access to the sim repo only, never admin. The ruleset (protect-main) is owner-controlled, so Muse cannot disable it.
- Muse runs the code it writes on its own Linux environment. Secrets never go into Issues, PRs or comments.
