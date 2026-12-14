# Usability test plan: 5 people, 30 minutes each

Goal: find out whether the three visitor types can complete their key task from the first screen, unaided.

## Who to recruit (5 people, 1 hour of effort each)

| Count | Profile                                                                                     | Tests flow |
| ----- | ------------------------------------------------------------------------------------------- | ---------- |
| 2     | Hiring-adjacent: recruiter, engineering manager, or a developer who has screened candidates | A          |
| 2     | Someone who has hired a freelancer or run a small business                                  | B          |
| 1     | A developer who does not know the site                                                      | C          |

Recruit from your own network or a community you already belong to. Do not pay for or invent participants. Do not coach them.

## Setup

- Use the live site on the participant's own device, or the Figma prototype if testing unbuilt changes. Ask them to share their screen and think aloud.
- Do not explain the site. Say only: "I am testing the site, not you. Say what you are thinking."
- One observer note sheet per participant (below). Record only with permission.

## Tasks and scoring

Give each task as a scenario. Stop a task at 90 seconds and mark it failed.

| #   | Task (read aloud)                                                                                                                           | Pass means                                                       | Flow |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------- | ---- |
| 1   | "You are hiring a frontend developer. Look at this site for 30 seconds, then tell me what this person does and whether they are available." | States the role and availability correctly                       | A    |
| 2   | "Find one project that shows their best work and tell me what problem it solved."                                                           | Opens a project detail and states the problem in their own words | A    |
| 3   | "You want their résumé. Get it."                                                                                                            | Finds the résumé without help                                    | A    |
| 4   | "You need a website built. Find out what they offer and how to start."                                                                      | Names one service and reaches the contact form                   | B    |
| 5   | "You have a question about cost. Where would you look?"                                                                                     | Finds the FAQ or contact path                                    | B    |
| 6   | "You searched how to do X and landed on this post. Find the answer, then tell me what else here you might use."                             | Finds the answer; names a second page of interest                | C    |
| 7   | (Mobile, 375px) "Send them a message."                                                                                                      | Submits the form or reaches it without scrolling lost            | A, B |

Record per task: completed unaided (yes/no), time in seconds, wrong turns, quotes, and one thing that confused them.

## Questions after the tasks

1. In one sentence, what is this site for?
2. What did you expect to find that was not there?
3. What would stop you from contacting this person?
4. What, if anything, felt like too much?

## Decide before you start

- A task **passes** if at least 4 of 5 participants complete it unaided.
- Fix the **top three** problems by frequency and severity, not by what is easiest.
- Write the results into [ux-case-study.md](ux-case-study.md) with the test date and sample size. Do not report percentages from 5 people; report counts (for example 3 of 5).

## Observer sheet

```
Participant: P_  | Profile: ___ | Device: ___ | Date: ___
Task | Done unaided (Y/N) | Seconds | Wrong turns | Quote / confusion
1    |                    |         |             |
2    |                    |         |             |
...
Post-task answers:
Severity of issues: 1 cosmetic, 2 slows them, 3 blocks the task
```

## Consent

Tell participants what is recorded and why, that they can stop any time, and that you will not publish their name or recording. Do not attach names to quotes without written permission.
