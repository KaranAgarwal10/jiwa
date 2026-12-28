// Names the app that will receive a key or click. Opensky uses this to tell a
// search field from a terminal or a chat. It stays on this computer.
const readers = new Map();
function mac() {
  const ffi = require("koffi");
  ffi.load("/System/Library/Frameworks/AppKit.framework/AppKit");
  const lib = ffi.load("/usr/lib/libobjc.A.dylib");
  const find = lib.func("void *objc_getClass(const char *)");
  const name = lib.func("void *sel_registerName(const char *)");
  const send = lib.func("objc_msgSend", "void *", ["void *", "void *"]);
  const text = lib.func("objc_msgSend", "const char *", ["void *", "void *"]);
  const workspace = send(find("NSWorkspace"), name("sharedWorkspace"));
  const string = (object, key) => {
    const value = object && send(object, name(key));
    return (value && text(value, name("UTF8String"))) || "";
  };
  return () => {
    const app = send(workspace, name("frontmostApplication"));
    const id = string(app, "bundleIdentifier");
    return id ? { id, name: string(app, "localizedName") } : null;
  };
}
function windows() {
  const ffi = require("koffi");
  const user = ffi.load("user32.dll");
  const kernel = ffi.load("kernel32.dll");
  const active = user.func("void *GetForegroundWindow()");
  const title = user.func("int GetWindowTextW(void *, void *, int)");
  const owner = user.func(
    "uint32_t GetWindowThreadProcessId(void *, _Out_ uint32_t *)",
  );
  const open = kernel.func("void *OpenProcess(uint32_t, int, uint32_t)");
  const close = kernel.func("int CloseHandle(void *)");
  const appId = kernel.func(
    "int GetApplicationUserModelId(void *, _Inout_ uint32_t *, void *)",
  );
  const childWindow = user.func(
    "void *FindWindowExW(void *, void *, const char16_t *, const char16_t *)",
  );
  const image = kernel.func(
    "int QueryFullProcessImageNameW(void *, uint32_t, void *, _Inout_ uint32_t *)",
  );
  return function identify(
    window = active(),
    identifyPackage = false,
    depth = 0,
  ) {
    const pid = [0];
    if (!window || !owner(window, pid) || !pid[0]) return null;
    const process = open(0x1000, 0, pid[0]);
    if (!process) return null;
    try {
      const path = Buffer.alloc(2048);
      const size = [1024];
      if (!image(process, 0, path, size)) return null;
      const executable = path.toString("utf16le", 0, size[0] * 2);
      const id = executable.split("\\").at(-1);
      if (!id) return null;
      const app = { id, name: id.replace(/\.exe$/i, "") };
      // Only for local identity checks, never include a path in a tool result.
      Object.defineProperty(app, "executable", { value: executable });
      if (identifyPackage) {
        // UWP windows can have a shared frame owned by Windows. Only
        // the inner application window identifies the actual package.
        if (depth === 0 && id.toLowerCase() === "applicationframehost.exe") {
          const child = childWindow(
            window,
            null,
            "Windows.UI.Core.CoreWindow",
            null,
          );
          if (child) return identify(child, true, depth + 1);
        }
        const key = Buffer.alloc(1024),
          length = [512];
        if (!appId(process, length, key) && length[0] > 1)
          app.packageId = key.toString("utf16le", 0, 2 * (length[0] - 1));
      }
      if (/^(?:windowsterminal|conhost|openconsole)\.exe$/i.test(id)) {
        const buf = Buffer.alloc(512);
        const caption = buf
          .toString("utf16le", 0, 2 * title(window, buf, 256))
          .trim();
        app.console = require("../open-check").hostedConsole(id, caption);
      }
      return app;
    } finally {
      close(process);
    }
  };
}
// Null means unknown. The caller asks first in that case.
function frontApp(platform = process.platform, identifyPackage = false) {
  try {
    let reader = readers.get(platform);
    if (!reader) {
      reader =
        platform === "darwin"
          ? mac()
          : platform === "win32"
            ? windows()
            : () => null;
      readers.set(platform, reader);
    }
    return reader(undefined, identifyPackage);
  } catch {
    return null;
  }
}
module.exports = { frontApp, windows };
