import { describe, expect, it } from "vitest";
import { canExecute, doneText, parseDecision } from "./approval-gate";

const id = "123e4567-e89b-12d3-a456-426614174000";
describe("approval gate", () => {
  it("blocks a pending APK build", () => expect(canExecute({ kind: "apk_build", status: "pending" })).toBe(false));
  it("blocks a rejected push", () => expect(canExecute({ kind: "github_push", status: "rejected" })).toBe(false));
  it("blocks re-running an executed build", () => expect(canExecute({ kind: "apk_build", status: "executed" })).toBe(false));
  it("allows an approved APK build", () => expect(canExecute({ kind: "apk_build", status: "approved" })).toBe(true));
  it("parses /approve and /reject", () => {
    expect(parseDecision(`/approve ${id}`)).toEqual({ id, approve: true });
    expect(parseDecision(`/reject@heyrb_bot ${id}`)).toEqual({ id, approve: false });
    expect(parseDecision("/approve yes")).toBeNull();
  });
  it("reports completion in Hindi", () => expect(doneText("APK build started")).toContain("Boss, ye kaam ho gaya, check kar lo"));
});
