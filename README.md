# More Ways In

An independent concept for Amplify Desmos Math. By default, after two misses on the same question, the lesson offers a one-minute worked example and a chance to try new numbers.

By **Sheila Tran**, high school math teacher. Independent work, not affiliated with or endorsed by Amplify.

**Live:** https://more-ways-in-sheila-tran.vercel.app

## Continue the work

Read [CLAUDE_HANDOFF.md](CLAUDE_HANDOFF.md) for the current branch, demo script, media build instructions and pending checks. The two new short films include on-screen text and an optional browser read-aloud mode. The [16-second Blender short](https://more-ways-in-sheila-tran.vercel.app/#cinema) includes a prediction pause, four chapters and a downloadable MP4.

## Explore the lesson

[Predict the next visit](https://more-ways-in-sheila-tran.vercel.app/#predict) and [watch the films](https://more-ways-in-sheila-tran.vercel.app/#films) in the lesson. The prediction experiment and film previews leave practice metrics unchanged.

## See it in one minute
1. Enter `60` twice on the first question. This amount covers four visits and could suggest a missed joining fee.
2. Play the film.
3. Choose **Try new numbers** and answer `90`.
4. Scroll down to watch the events and measures change.

## Documents
| Document | Question it answers |
| --- | --- |
| [Requirements](docs/REQUIREMENTS.md) | What are we building, for whom, and what is out of scope? |
| [Telemetry](docs/TELEMETRY.md) | How will we know it works? |
| [Decisions](docs/DECISIONS.md) | What did we choose, and why? |
| [Architecture](docs/ARCHITECTURE.md) | How does the code fit together? |
| [AI process](docs/AI_PROCESS.md) | How was AI directed, checked and corrected? |
| [Film studio](studio/README.md) | How is a film made from a script? |
| [Release checklist](docs/RELEASE.md) | What must be true before students use it? |
| [Product plan](https://more-ways-in-sheila-tran.vercel.app/plan) | Strategy, competitors, roadmap and ranked backlog |

## Run it
```
npm install
npm run dev
npm test
```
Tests also run on every push and before every deployment.

## Status
Prototype. It has not been tested with students. The lesson sends no data. Narration uses a computer-generated voice, and the Spanish captions are an unreviewed draft.
