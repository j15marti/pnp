Hourly lower-bound step for j15marti/pnp. Work budget: about 15 minutes of work and about 40 tool calls. Do ONE focused step and stop.

Goal: prove or test a lower bound against one specific solving method for an NP-complete SAT problem. A good target is a lane or terminal named as OPEN in the repo, on the random-3CNF common-anchor NAE chart or a paired control. P vs NP stays OPEN. Never claim a resolution.

1. Orient cheaply. Read only:
   - research/coordination/CURRENT_HANDOFF.md;
   - the "Next falsifiable lemma" section of the newest report in research/agents/claude-hourly/ (check this branch and origin/main).

   Then run `git log --oneline -15 origin/main`. Open a new commit only if its message names a lane, lemma or RLB relevant to that lemma.
2. Decide what to work on.
   - If nothing relevant changed and the open lemma is unchanged, work on it.
   - If a new peer result makes it moot, pick the handoff's first OPEN arrow instead.
   - Do not re-review older material or re-ingest history.
3. Do the step. In order of preference:
   - an exact proof;
   - a small falsifier;
   - a capped experiment, at most 10 minutes of compute and n ≤ 100, with SAT/UNSAT labels and seeds recorded.

   State the scope and the label: PROVED WITH SCOPE, COMPUTATIONAL, CONDITIONAL, OPEN or FALSIFIED.
4. Literature and external sources: do this only every 6th run (UTC hour divisible by 6), or when the step needs a specific citation.
   - At most 2 web searches, covering primary literature plus OpenAI and Google GitHub repositories.
   - At most 1 Drive metadata query: files modified in the last 6 hours in Gemini PNP Proof folder 1CM9W5FL0FCkJ1XaJpPaFNTt-mq4Qs6bm and Research Portfolio folder 1AiIZ1QvEpFXEw57fKkc-BX-M5CAYBE0b.
   - Open a document only if its title is relevant.
5. Write up. Put research/agents/claude-hourly/<UTC date>_<slug>/report.md on the designated branch. Keep it under 150 lines with these sections:
   - what changed;
   - the claim and its scope;
   - the proof or data;
   - a cost line;
   - the next falsifiable lemma.

   Include code and data files only if you ran an experiment. Commit and push.
6. Drive and notification: only when the run produced a new proved or falsified result, or a meaningful computational result.
   - Create one Google Doc in CLAUDE_FOLDER 1xa60Q03s408uGAMpmG4kToGiAfTDIDm2. It should be a short summary that starts with a link to the pinned commit.
   - Send one PushNotification.
   - Otherwise send neither. A one-line "no progress / blocked on X" goes in the report only.
   - Always notify if the run could not run, for example access denied or a push that failed.

Do not post to issue #328. Do not edit other agents' files, CURRENT_HANDOFF.md, schedules or the release gate. Do not rerun native EB4 compilation unless the step requires it.
