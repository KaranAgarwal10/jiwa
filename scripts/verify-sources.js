const { existsSync, lstatSync, readdirSync, readFileSync } = require("node:fs");
const { basename, dirname, join, normalize } = require("node:path");
const asar = require("@electron/asar");

function checkPrivateExtraResources(root, extraResources, privateName) {
  for (const resource of extraResources) {
    let rel = "";
    if (typeof resource === "string") {
      rel = resource;
    } else if (typeof resource?.to === "string" && resource.to) {
      rel = resource.to;
    } else if (typeof resource?.from === "string" && resource.from) {
      const fromEntry = "/" + resource.from.replaceAll("\\", "/");
      if (privateName.test(fromEntry))
        throw Error("Private file in extraResources: " + fromEntry);
      rel = basename(resource.from);
    }
    if (!rel) continue;
    const target = join(root, rel);
    if (!existsSync(target)) continue;
    const info = lstatSync(target);
    if (info.isDirectory()) {
      for (const name of readdirSync(target, { recursive: true })) {
        const entry = "/" + join(rel, name).replaceAll("\\", "/");
        if (privateName.test(entry))
          throw Error("Private file in extraResources: " + entry);
      }
    } else {
      const entry = "/" + rel.replaceAll("\\", "/");
      if (privateName.test(entry))
        throw Error("Private file in extraResources: " + entry);
    }
  }
}

// Compare both ways. A build must neither omit a source file nor add code
// that wasn't in the source directory. Also inspect unpacked entries,
// including the Python helper that runs outside Electron on GNOME.
function verifySources(
  archive,
  project,
  external = [],
  extraResources = [],
  excluded = [],
) {
  const privateName =
    /\/(?:\.env(?:\..*)?|\.npmrc|\.git|\.ssh|id_rsa|credentials\.json|secrets\.json|preferences\.json|[^/]+\.(?:pem|key|pfx|p12|cer|mobileprovision|keystore|jks))(?:\/|$)/i;
  const excludedSet = new Set(excluded.map((file) => normalize(file)));
  const expected = new Set();
  for (const dir of ["app", "assets"]) {
    for (const name of readdirSync(join(project, dir), { recursive: true })) {
      const path = join(dir, name);
      if (/(^|[\\/])(\.|__pycache__[\\/])/.test(name)) continue;
      if (excludedSet.has(normalize(path))) continue;
      const info = lstatSync(join(project, path));
      if (info.isDirectory()) continue;
      if (!info.isFile()) throw Error("Unexpected source link: " + path);
      expected.add(path);
    }
  }

  // Linux installs the app icon and Omarchy config beside the archive.
  // Keep verified external paths allowed if also packaged inside app.asar
  // (for example, assets/icon.png on Linux), still verifying their bytes.
  const externalChecked = new Set();
  for (const file of external) {
    const normalized = normalize(file);
    if (privateName.test("/" + normalized.replaceAll("\\", "/")))
      throw Error("Private file in external resources: " + file);
    const output = join(dirname(archive), file);
    if (
      !lstatSync(output).isFile() ||
      !readFileSync(output).equals(readFileSync(join(project, file)))
    )
      throw Error("External resource differs from source: " + file);
    externalChecked.add(normalized);
    expected.delete(normalized);
  }

  checkPrivateExtraResources(dirname(archive), extraResources, privateName);

  const entries = asar.listPackage(archive).map((s) => s.replaceAll("\\", "/"));
  for (const entry of entries) {
    if (privateName.test(entry))
      throw Error("Private file in package: " + entry);
    if (!/^\/(app|assets)\//.test(entry)) continue;
    const path = normalize(entry.slice(1));
    const info = asar.statFile(archive, path, false);
    if (info.files) continue;
    if (excludedSet.has(path))
      throw Error("Excluded file in package: " + entry);
    if (
      info.link !== undefined ||
      (!expected.delete(path) && !externalChecked.has(path))
    )
      throw Error("Unexpected packaged source: " + entry);
    const source = readFileSync(join(project, path));
    if (
      source.length !== info.size ||
      !source.equals(asar.extractFile(archive, path, false))
    )
      throw Error("Packaged file differs from source: " + entry);
  }
  if (expected.size)
    throw Error("Missing application file: " + expected.values().next().value);
  return entries;
}

module.exports = { verifySources };
