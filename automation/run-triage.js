const automation = require("../automation.js");

const sample = {
  name: "Lebo Maseko",
  email: "lebo@example.com",
  phone: "0821234567",
  message: "We need a quote to build a booking website for our studio. Call me on 0821234567.",
};

const result = automation.triageLead(sample);
if (!result.ok) {
  console.error(result.errors.join(" "));
  process.exit(1);
}

const safe = {
  intent: result.record.intent,
  summary: result.record.summary,
  redactedMessage: result.record.redactedMessage,
  draftReply: result.record.draftReply,
  nextAction: result.record.nextAction,
};

console.log(JSON.stringify(safe, null, 2));
