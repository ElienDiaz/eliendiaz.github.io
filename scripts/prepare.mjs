// Runs after `npm install`: points git at .githooks/ (the pre-push check). Skipped
// quietly where there's no git or no repository, e.g. a copy unzipped elsewhere.
import { execFileSync } from "node:child_process"

try {
  execFileSync("git", ["rev-parse", "--git-dir"], { stdio: "ignore" })
  execFileSync("git", ["config", "core.hooksPath", ".githooks"], { stdio: "ignore" })
} catch {
  // Not a git checkout, or git isn't installed: nothing to set up.
}
