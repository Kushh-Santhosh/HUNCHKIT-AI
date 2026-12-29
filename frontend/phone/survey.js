// LAN HTTP lacks randomUUID. getRandomValues works in insecure contexts.
const form = document.querySelector("form"),
  statusLine = document.querySelector("[role=status]"),
  button = form.querySelector("button");
const token = location.hash.slice(1),
  key = Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) =>
    b.toString(16).padStart(2, "0"),
  ).join("");
async function send(path, data) {
  const response = await fetch("/api/v1/public/" + path, {
    method: "POST",
    credentials: "omit",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ token, ...data }),
  });
  if (!response.ok)
    throw Error(
      response.status === 404
        ? "Survey closed or unavailable."
        : response.status === 429
          ? "Please wait a minute and retry."
          : "Check your connection and retry.",
    );
  return response.json();
}
try {
  const { questions } = await send("questions", {});
  questions.forEach((q, i) => {
    const label = document.createElement("label"),
      select = document.createElement("select");
    label.textContent = i + 1 + ". " + q;
    select.required = true;
    select.name = "answer";
    select.add(new Option("Choose an answer", ""));
    for (const answer of ["Yes", "No", "Unsure"])
      select.add(new Option(answer, answer));
    label.append(select);
    form.querySelector("div").append(label);
  });
  statusLine.textContent = "";
  form.hidden = false;
} catch (e) {
  statusLine.textContent = e.message;
}
form.addEventListener("submit", async (e) => {
  e.preventDefault();
  button.disabled = true;
  try {
    const { saved } = await send("respond", {
      key,
      answers: new FormData(form).getAll("answer"),
      consent: form.querySelector("input").checked,
    });
    if (!saved) throw Error("Unable to save. Try again.");
    form.hidden = true;
    statusLine.textContent = "Response saved";
  } catch (err) {
    statusLine.textContent = err.message;
    button.disabled = false;
  }
});
