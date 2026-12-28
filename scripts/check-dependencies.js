// npm's automatic peer installation also pulls in Squirrel.Windows. We ship
// NSIS, so .npmrc leaves peer installation to us. Check every other peer.
const { spawnSync } = require("node:child_process");
const { existsSync } = require("node:fs");
const path = require("node:path");
const { checkProject } = require("./check-lockfile");

checkProject();

const args = ["ls", "--all", "--json"];
const bundledNpm = path.join(
  path.dirname(process.execPath),
  "node_modules",
  "npm",
  "bin",
  "npm-cli.js",
);
const npmScript =
  process.env.npm_execpath || (existsSync(bundledNpm) ? bundledNpm : null);
const result = npmScript
  ? spawnSync(process.execPath, [npmScript, ...args], {
      encoding: "utf8",
    })
  : process.platform === "win32"
    ? spawnSync(`npm.cmd ${args.join(" ")}`, {
        encoding: "utf8",
        shell: true,
      })
    : spawnSync("npm", args, {
        encoding: "utf8",
      });
if (result.error) throw result.error;
const stdout = (result.stdout || "").trim();
if (!stdout)
  throw Error(
    result.stderr?.trim() ||
      `npm could not inspect the dependency tree (exit ${result.status}).`,
  );
let tree;
try {
  tree = JSON.parse(stdout);
} catch {
  throw Error(
    result.stderr?.trim() ||
      `npm returned invalid JSON while inspecting dependencies (exit ${result.status}).`,
  );
}
const problems = tree.problems || [];
const unexpected = problems.filter(
  (p) =>
    !/^missing: electron-builder-squirrel-windows@[^,]+, required by app-builder-lib@\S+$/.test(
      p,
    ),
);
if (unexpected.length) throw Error(unexpected.join("\n"));
if (
  result.status !== 0 &&
  !(tree.error?.code === "ELSPROBLEMS" && problems.length)
)
  throw Error(result.stderr || "npm could not inspect the dependency tree.");
console.log("Checked lockfile integrity metadata and installed dependencies.");
