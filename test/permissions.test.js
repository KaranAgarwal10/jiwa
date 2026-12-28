const test = require("node:test");
const assert = require("node:assert/strict");
const { sessionPermissionAllowed } = require("../app/permissions");

test("sessionPermissionAllowed rejects non-app or subframe callers", () => {
  for (const permission of [
    "media",
    "display-capture",
    "clipboard-sanitized-write",
    "geolocation",
  ]) {
    assert.equal(
      sessionPermissionAllowed(permission, {
        isAppMainFrame: false,
        isBarMainFrame: false,
        mediaType: "audio",
      }),
      false,
    );
  }
  assert.equal(
    sessionPermissionAllowed("display-capture", {
      isAppMainFrame: false,
      isBarMainFrame: true,
    }),
    false,
  );
});

test("sessionPermissionAllowed allows display-capture only for bar main frame", () => {
  assert.equal(
    sessionPermissionAllowed("display-capture", {
      isAppMainFrame: true,
      isBarMainFrame: true,
    }),
    true,
  );
  assert.equal(
    sessionPermissionAllowed("display-capture", {
      isAppMainFrame: true,
      isBarMainFrame: false,
    }),
    false,
  );
});

test("sessionPermissionAllowed allows audio and unknown media checks but blocks video", () => {
  assert.equal(
    sessionPermissionAllowed("media", {
      isAppMainFrame: true,
      mediaType: "audio",
    }),
    true,
  );
  assert.equal(
    sessionPermissionAllowed("media", {
      isAppMainFrame: true,
      mediaType: "unknown",
    }),
    true,
  );
  assert.equal(
    sessionPermissionAllowed("media", {
      isAppMainFrame: true,
    }),
    true,
  );
  assert.equal(
    sessionPermissionAllowed("media", {
      isAppMainFrame: true,
      mediaTypes: ["audio"],
    }),
    true,
  );
  assert.equal(
    sessionPermissionAllowed("media", {
      isAppMainFrame: true,
      mediaTypes: [],
    }),
    true,
  );
  assert.equal(
    sessionPermissionAllowed("media", {
      isAppMainFrame: true,
      mediaType: "video",
    }),
    false,
  );
  assert.equal(
    sessionPermissionAllowed("media", {
      isAppMainFrame: true,
      mediaTypes: ["video"],
    }),
    false,
  );
  assert.equal(
    sessionPermissionAllowed("media", {
      isAppMainFrame: true,
      mediaTypes: ["audio", "video"],
    }),
    false,
  );
});

test("sessionPermissionAllowed allows clipboard-sanitized-write for app main frames and blocks others", () => {
  assert.equal(
    sessionPermissionAllowed("clipboard-sanitized-write", {
      isAppMainFrame: true,
      isBarMainFrame: false,
    }),
    true,
  );
  assert.equal(
    sessionPermissionAllowed("notifications", {
      isAppMainFrame: true,
      isBarMainFrame: true,
    }),
    false,
  );
});
