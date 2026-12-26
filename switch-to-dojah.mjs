// Run from your project root: node switch-to-dojah.mjs [path/to/hosts/page.js]
// Safe to use whether or not you ran the earlier version.
import { readFileSync, writeFileSync } from "fs";

const file = process.argv[2] || "app/hosts/page.js";
let code = readFileSync(file, "utf8").replace(/\r\n/g, "\n");

function swap(name, pattern, text, optional) {
  if (!pattern.test(code)) {
    if (optional) return;
    console.error(`Stopped, nothing changed. Could not find: ${name}`);
    process.exit(1);
  }
  code = code.replace(pattern, () => text);
}

if (code.includes("resumePassword")) {
  console.log("Already updated.");
  process.exit(0);
}

swap("startIdentity", / *function startIdentity\(\) \{[\s\S]*?\n  \}\n\n/, "", true);
swap("identity rule", /identity: identityOk[^\n]*,\n/, "identity: identityOk,\n");
swap("identityOk", /const identityOk = idStatus === "verified";/,
  'const identityOk = idStatus === "verified" || idStatus === "needs_review";');

const box = `{!identityOk && (
                      <IdentityVerification
                        bvn={form.idNumber}
                        disabled={!form.consent || form.idNumber?.length !== 11}
                        onComplete={(data) => {
                          setIdError(data.error);
                          setIdStatus(data.status);
                        }}
                      />
                    )}`;
swap(
  "identity box",
  /\{idStatus === "not_started" \|\| idStatus === "failed" \? \([\s\S]*?<IdentityVerification[\s\S]*?\) : null\}|\{idStatus !== "verified" && \(\s*<IdentityVerification[\s\S]*?\/>\s*\)\}/,
  box
);

swap("resume state", /const \[resumeError, setResumeError\] = useState\(""\);/,
  'const [resumeError, setResumeError] = useState("");\n  const [resumePassword, setResumePassword] = useState("");');
swap("register check", /if \(!form\.fullName \|\| !form\.email \|\| !form\.phone\) \{/,
  "if (!form.fullName || !form.email || !form.phone || form.password.length < 8) {");
swap("register message", /Enter your name, phone and email to continue\./,
  "Enter your name, phone, email and a password of at least 8 characters.");
swap("resume check", /if \(!resumeInput\.trim\(\)\) \{\s*setResumeError\("Enter your vendor ID or email\."\);/,
  'if (!resumeInput.trim() || !resumePassword) {\n      setResumeError("Enter your vendor ID or email, and your password.");');
swap("resume request", /identifier: resumeInput\.trim\(\) \}/,
  "identifier: resumeInput.trim(), password: resumePassword }");
swap("resume layout", /<div className="flex gap-3">(?=\s*<input className=\{INPUT\} value=\{resumeInput\})/,
  '<div className="flex flex-col gap-3 sm:flex-row">');
swap("resume input", /placeholder="SHF-XXXXXX or your email" \/>/,
  'placeholder="SHF-XXXXXX or your email" />\n                <input className={INPUT} type="password" value={resumePassword} onChange={(e) => setResumePassword(e.target.value)} placeholder="Your password" />');

writeFileSync(file, code);
console.log(`Updated ${file}`);
