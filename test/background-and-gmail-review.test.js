const test = require("node:test");
const assert = require("node:assert/strict");
const { planRequest, heading } = require("../app/task-plan");
const {
  isSendEmailCommand,
  extractDraftRecipients,
  gmailSendReview,
} = require("../app/gmail-review");
const { question } = require("../app/controls/question");
const { Guard } = require("../app/controls/guard");

test("background window plan on Windows preserves focus metadata", () => {
  const plan = planRequest(
    "In the background, snap Notepad left and minimize Chrome.",
    "win32",
  );
  assert.deepEqual(plan, {
    kind: "plan",
    background: true,
    steps: [
      {
        kind: "local",
        background: true,
        step: { action: "snap_left", text: "notepad", background: true },
      },
      {
        kind: "local",
        background: true,
        step: { action: "minimize_window", text: "chrome", background: true },
      },
    ],
  });
  assert.equal(heading(plan.steps[0]), "Background · snap left notepad");
  assert.equal(
    planRequest("Background mein Notepad left laga do", "win32")?.background,
    true,
  );
  assert.equal(
    planRequest(
      "In the background, snap Notepad left and minimize Chrome.",
      "darwin",
    ),
    undefined,
  );
  assert.equal(
    planRequest("In the background, snap active window left", "win32"),
    undefined,
  );
});

test("Windows Gmail draft review requires separate confirmation and surfaces recipients", () => {
  for (const phrase of [
    "Send this email",
    "send the email",
    "ye email bhej do",
    "is email ko bhej do",
    "email send karo",
    "यह ईमेल भेज दो",
  ]) {
    assert.equal(isSendEmailCommand(phrase), true, phrase);
  }
  for (const phrase of [
    "Don't send this email",
    "email mat bhejo",
    "Open Gmail",
  ]) {
    assert.equal(isSendEmailCommand(phrase), false, phrase);
  }

  const plan = planRequest("Send this email", "win32");
  assert.deepEqual(plan, {
    kind: "gmail_review",
    action: "send_email",
    requireConfirmation: true,
  });
  assert.equal(heading(plan), "Review Gmail draft");

  const recipients = extractDraftRecipients(
    "To: alice@example.com, Bob <bob@example.org>\nCc: ALICE@example.com",
  );
  assert.deepEqual(recipients, ["alice@example.com", "bob@example.org"]);

  const review = gmailSendReview({ recipients, subject: "Weekly sync" });
  assert.equal(review.requiresSeparateConfirmation, true);
  assert.equal(review.hand, true);
  assert.match(review.details, /alice@example\.com, bob@example\.org/);
  assert.match(review.details, /Weekly sync/);

  const q = question(
    {
      step: { action: "click" },
      item: { name: "Send" },
      kind: "send",
      app: { name: "Chrome" },
      recipients,
    },
    (s, v = {}) => s.replace(/\{(\w+)\}/g, (_, k) => v[k] ?? ""),
  );
  assert.match(q.details, /Check recipients: alice@example\.com, bob@example\.org/);

  const guard = new Guard({
    access: { close() {} },
    bounds: () => ({ x: 0, y: 0, width: 1000, height: 1000 }),
    read: async () => "frame",
    reviewMode: () => "never",
  });
  assert.equal(
    guard.asks({ action: "send_email", requireConfirmation: true }, null, "send"),
    true,
  );
  assert.equal(
    guard.asks({ action: "click" }, null, "send"),
    false,
  );
});
