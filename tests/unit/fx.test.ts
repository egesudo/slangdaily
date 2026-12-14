import { afterEach, describe, expect, it, vi } from "vitest";
import { fx, setFxPrefs } from "@/lib/fx";

afterEach(() => {
  vi.unstubAllGlobals();
  setFxPrefs({ haptics: true, sound: false });
});

describe("fx", () => {
  it("vibrates when haptics are on", () => {
    const vibrate = vi.fn();
    vi.stubGlobal("navigator", { vibrate });
    fx("correct");
    expect(vibrate).toHaveBeenCalledWith(18);
  });
  it("stays silent and still when both are off", () => {
    const vibrate = vi.fn();
    const AudioContext = vi.fn();
    vi.stubGlobal("navigator", { vibrate });
    vi.stubGlobal("AudioContext", AudioContext);
    setFxPrefs({ haptics: false, sound: false });
    fx("levelup");
    expect(vibrate).not.toHaveBeenCalled();
    expect(AudioContext).not.toHaveBeenCalled();
  });
  it("is a no-op where vibrate and AudioContext are missing", () => {
    vi.stubGlobal("navigator", {});
    vi.stubGlobal("AudioContext", undefined);
    setFxPrefs({ haptics: true, sound: true });
    expect(() => fx("badge")).not.toThrow();
  });
  it("plays notes when sound is on", () => {
    const osc = { type: "", frequency: { value: 0 }, connect: vi.fn(() => gainNode), start: vi.fn(), stop: vi.fn() };
    const gainNode = {
      gain: { setValueAtTime: vi.fn(), exponentialRampToValueAtTime: vi.fn() },
      connect: vi.fn(),
    };
    class FakeCtx {
      currentTime = 0;
      destination = {};
      createOscillator = vi.fn(() => osc);
      createGain = vi.fn(() => gainNode);
    }
    vi.stubGlobal("navigator", {});
    vi.stubGlobal("AudioContext", FakeCtx);
    setFxPrefs({ haptics: false, sound: true });
    fx("correct");
    expect(osc.start).toHaveBeenCalledTimes(2);
  });
});
