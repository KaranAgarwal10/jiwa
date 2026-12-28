// Windows Gmail draft review: when the user says "Send this email",
// surface recipients for inspection and always require a separate confirmation.
const { declinedAction } = require("./commands");

const emailPattern =
  /\b[a-z0-9][a-z0-9._%+-]*@[a-z0-9-]+(?:\.[a-z0-9-]+)*\.[a-z]{2,63}\b/gi;

function isSendEmailCommand(input) {
  if (typeof input !== "string" || input.length > 200) return false;
  const text = input
    .trim()
    .toLowerCase()
    .replace(/[.!?।]+$/u, "")
    .replace(/^(?:(?:hey jiwa|jiwa|please|zara|bhai|ab|अभी|भाई|जरा)[, ]+)+/u, "")
    .replace(/(?:,? please)$/, "")
    .trim();
  if (!text || declinedAction(text)) return false;
  return /^(?:send (?:this|the|my)? ?(?:e-?mail|gmail|draft|message)|(?:ye|yeh|is|iss|यह|ये|इस) (?:e-?mail|gmail|draft|ईमेल)(?: ko| को)? (?:send (?:karo|kar ?do|kar ?de)|bhej ?(?:do|de|dijiye)|भेज ?(?:दो|दे|दीजिए)|भेजो)|(?:e-?mail|gmail|ईमेल) (?:send (?:karo|kar ?do)|bhej ?(?:do|de|dijiye)|भेज ?(?:दो|दे|दीजिए)|भेजो))$/u.test(
    text,
  );
}

function extractDraftRecipients(draftText) {
  if (typeof draftText !== "string" || !draftText) return [];
  const matches = draftText.match(emailPattern) || [];
  const seen = new Set();
  const recipients = [];
  for (const addr of matches) {
    const normalized = addr.toLowerCase();
    if (!seen.has(normalized)) {
      seen.add(normalized);
      recipients.push(addr);
    }
  }
  return recipients;
}

function gmailSendReview({ recipients = [], subject = "" } = {}) {
  const cleanRecipients = [
    ...new Set(
      recipients
        .filter((r) => typeof r === "string")
        .map((r) => r.trim())
        .filter(Boolean),
    ),
  ];
  const hasRecipients = cleanRecipients.length > 0;
  return {
    title: "Review Gmail draft before sending?",
    details: hasRecipients
      ? `Check recipients: ${cleanRecipients.join(", ")}` +
        (subject ? `\nSubject: ${subject}` : "") +
        "\nConfirm separately before Jiwa sends this email."
      : "No recipients detected yet. Check the To/Cc/Bcc fields in Gmail and confirm separately before sending.",
    recipients: cleanRecipients,
    subject,
    no: "Don’t send",
    requiresSeparateConfirmation: true,
    hand: true,
  };
}

module.exports = {
  isSendEmailCommand,
  extractDraftRecipients,
  gmailSendReview,
};
