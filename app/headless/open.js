// Headless replacement for openProgram in main.js. Names are checked against
// fixed tables and nothing goes through a shell.
const { execFile, spawn } = require("node:child_process");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { promisify } = require("node:util");
const { folders, programs } = require("../commands");
const { windowsApps, openWindowsApp } = require("../windows-apps");

const folderNames = {
  desktop: "Desktop",
  downloads: "Downloads",
  documents: "Documents",
  pictures: "Pictures",
  videos: "Videos",
};
const launchers = { darwin: "/usr/bin/open", win32: "explorer.exe" };

function resolveWindowsChrome(env = process.env) {
  const candidates = [
    env.ProgramFiles &&
      path.win32.join(env.ProgramFiles, "Google/Chrome/Application/chrome.exe"),
    env["ProgramFiles(x86)"] &&
      path.win32.join(
        env["ProgramFiles(x86)"],
        "Google/Chrome/Application/chrome.exe",
      ),
    env.LOCALAPPDATA &&
      path.win32.join(env.LOCALAPPDATA, "Google/Chrome/Application/chrome.exe"),
  ].filter(Boolean);
  return candidates.find((p) => fs.existsSync(p)) || "chrome.exe";
}

function detach(file, args, run = spawn) {
  return new Promise((resolve, reject) => {
    const child = run(file, args, {
      detached: true,
      stdio: "ignore",
      shell: false,
    });
    child.once("error", () =>
      reject(Error("Could not open " + path.basename(file) + ".")),
    );
    child.once("spawn", () => {
      child.unref();
      resolve();
    });
  });
}

function createOpen({
  platform = process.platform,
  driver,
  home = os.homedir(),
  exec = promisify(execFile),
  run = spawn,
  openApp = openWindowsApp,
} = {}) {
  if (!["darwin", "win32", "linux"].includes(platform))
    throw Error("Opening apps is not supported on " + platform + ".");
  const mac = platform === "darwin";
  const launcher = launchers[platform] || "xdg-open";
  const execMac = async (args, label) => {
    try {
      await exec(launcher, args);
    } catch {
      throw Error("Could not open " + label + ".");
    }
  };
  return async function open(name) {
    if (folders.includes(name)) {
      const dir = path.join(home, folderNames[name]);
      if (!fs.existsSync(dir))
        throw Error("Could not open the " + name + " folder.");
      // explorer.exe exits with 1 even on success, so don't wait on it.
      if (mac) await execMac([dir], "the " + name + " folder");
      else await detach(launcher, [dir], run);
      return;
    }
    // The same allowlisted launcher as the app, so validate() and open agree.
    if (platform === "win32" && windowsApps.includes(name))
      return openApp(name);
    if (!Object.hasOwn(programs, name)) throw Error("Unsupported app");
    if (platform === "linux") return driver.launch(name);
    const target = programs[name][mac ? 0 : 1];
    if (mac) await execMac(["-a", target], target);
    else if (target.toLowerCase() === "chrome.exe")
      await detach(resolveWindowsChrome(), [], run);
    else if (target.endsWith(".exe")) await detach(target, [], run);
    else await detach(launcher, [target], run);
  };
}

module.exports = { createOpen };
