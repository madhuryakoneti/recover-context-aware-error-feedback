# Recover: Context-Aware Error Recovery Interface

Recover is a small web-based Human-Computer Interaction (HCI) research prototype. It compares conventional error messages with context-aware feedback that explains an error and offers a direct recovery action.

The prototype is built with **HTML, CSS, and vanilla JavaScript**. It does not use an AI model, external API, framework, backend, or database.

## Application Preview

![Recover application interface](recover-home.png)

## Research question

Does contextual and actionable error feedback help users understand and recover from common interaction errors more effectively than conventional error messages?

## Research Contribution

This project explores how contextual explanations and
actionable recovery suggestions can help users respond
to common interaction errors.

Rather than only notifying users that an error occurred,
the proposed interface attempts to explain the problem
and guide users toward an appropriate correction.

## Interface conditions

- **Condition A — Traditional feedback:** displays a short, generic message when an error is detected.
- **Condition B — Context-aware feedback:** explains what happened, why it matters, and provides a suggested action to help the user return to the relevant input.

## Scenarios

The prototype includes five controlled form scenarios:

1. Missing required field
2. Invalid email address
3. Invalid or past date
4. Unsupported attachment type
5. Attachment size exceeding the 10 MB limit

The prototype was evaluated with approximately 16–20
participants. Each participant tested both interface
conditions across five error scenarios.

Participants generally expressed a preference for the
context-aware approach during verbal feedback,
indicating that explanations and suggested recovery
actions were perceived as more helpful than generic
error messages.

Since numerical satisfaction ratings and quantitative
performance measurements were not retained, the
findings are reported qualitatively. No statistical
improvement is claimed.

**Note:** Attachment type and size are simulated with form controls. The prototype does not upload or inspect real files.

## Run locally

No installation or build step is required.

1. Download or clone this repository.
2. Open `index.html` in a modern browser (Chrome, Edge, or Firefox).
3. Enter a participant code (for example, `P01`).
4. Select a feedback condition and a task scenario.
5. Select **Start task**.
6. Correct the seeded error and submit the form.
7. Complete the optional rating prompts after a successful task.

For a comparative session, use the same participant code and scenario in both conditions. The order of conditions should be counterbalanced where possible.

## Project structure

```text
Recover/
├── index.html    # Page structure and form elements
├── styles.css    # Layout, typography, colors, and responsive styling
├── app.js        # Scenario rules, validation, condition logic, timer,
│                 # task observations, local storage, and CSV export
└── README.md     # Project overview and run instructions
```

## Evaluation features

For new sessions completed in this version, the prototype records:

- Participant code
- Feedback condition
- Scenario
- Time from task start to successful submission
- Number of submission attempts
- Additional failed submissions
- Optional 1–5 ratings for ease of understanding, ease of recovery, and satisfaction
- Completion outcome and timestamp

Completed observations are stored in the browser's `localStorage`. Select **Export results (CSV)** to download the observations from that browser.

### Data and privacy

- Use participant codes (such as `P01`) rather than participant names.
- Do not enter sensitive or identifying information.
- Observations remain in the browser's local storage until cleared.
- Clearing browser site data may remove saved observations.
- The CSV export contains the recorded observations; handle it according to your course's research and privacy requirements.
- Do not commit participant-level data or private research notes to a public repository.

## Evaluation approach

The project uses two complementary evaluation approaches:

1. **Heuristic inspection:** review the interface using Nielsen's ten usability heuristics to identify usability issues.
2. **Comparative user study:** have participants try both feedback conditions using the same scenarios and gather their experience and feedback.

The project was informally evaluated with approximately 16–20 participants, each trying both conditions across the five scenarios. Participants generally expressed a preference for the context-aware approach in verbal feedback. Numerical satisfaction ratings and quantitative performance results were not retained, so no statistical or measured performance improvement is claimed.

## Limitations

- This is a controlled form-based prototype, not a production application.
- Attachment type and size checks are simulated; no real file upload occurs.
- Context-aware feedback is implemented with predefined JavaScript rules, not AI.
- The timer measures the elapsed time from starting a task until successful submission.
- Data is stored locally in the browser and is not synchronized across devices or browsers.
- Previously completed participant sessions are not recreated by this source code. Only data actually retained from the original sessions should be reported.

## Technologies

- HTML5
- CSS3
- Vanilla JavaScript
- Browser `localStorage`
- CSV export using the browser's Blob and download APIs
