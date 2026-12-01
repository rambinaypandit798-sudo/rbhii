import { describe, expect, it } from "vitest";
import { deviceActionSchema, isDeviceAction } from "./device-action";

describe("device action schema", () => {
  it("accepts a complete OPEN_APP command", () => {
    const action = deviceActionSchema.parse({
      thought: "Open YouTube and search for Python tutorials.",
      action_type: "OPEN_APP",
      package_name: "com.google.android.youtube",
      query: "Python tutorials",
      spoken_response: "Opening YouTube and searching for Python tutorials.",
    });
    expect(action.action_type).toBe("OPEN_APP");
    expect(action.package_name).toBe("com.google.android.youtube");
  });

  it("allows SEARCH without a package name", () => {
    const action = deviceActionSchema.parse({
      thought: "Package unknown, fall back to system search.",
      action_type: "SEARCH",
      query: "open the notes app",
      spoken_response: "Searching for the notes app.",
    });
    expect(action.package_name).toBeUndefined();
  });

  it("rejects unknown action types and empty reasoning", () => {
    expect(
      deviceActionSchema.safeParse({
        thought: "x",
        action_type: "DELETE_FILES",
        spoken_response: "ok",
      }).success,
    ).toBe(false);
    expect(
      deviceActionSchema.safeParse({
        thought: "",
        action_type: "OPEN_APP",
        package_name: "com.example",
        spoken_response: "ok",
      }).success,
    ).toBe(false);
  });

  it("narrows unknown values with isDeviceAction", () => {
    const value: unknown = { thought: "t", action_type: "VOICE_REPLY", spoken_response: "s" };
    expect(isDeviceAction(value)).toBe(true);
    expect(isDeviceAction({ action_type: "OPEN_APP" })).toBe(false);
  });
});

describe("device CALL action", () => {
  it("accepts CALL by contact name without a number", () => {
    const a = deviceActionSchema.parse({ thought: "Ram confirmed Haan.", action_type: "CALL", contact_name: "Papa", spoken_response: "Papa ko call laga raha hoon." });
    expect(a.contact_name).toBe("Papa");
    expect(a.phone_number).toBeUndefined();
  });
});
