import { GoogleAnalytics } from "../components/GoogleAnalytics";
import { trackEvent, setAnalyticsIdentity } from "../lib/analytics";

jest.mock("react", () => ({ useEffect: (fn: () => void) => fn() }));

describe("GA4 command queue", () => {
  const layer: IArguments[] = [];
  const appendChild = jest.fn();
  beforeEach(() => {
    layer.length = 0;
    appendChild.mockClear();
    Object.assign(globalThis, {
      window: { dataLayer: layer },
      document: { getElementById: () => null, createElement: () => ({}), head: { appendChild } },
    });
  });
  afterEach(() => {
    Reflect.deleteProperty(globalThis, "window");
    Reflect.deleteProperty(globalThis, "document");
  });
  function commands() {
    return layer.map(entry => {
      expect(Object.prototype.toString.call(entry)).toBe("[object Arguments]");
      return Array.from(entry);
    });
  }
  test("initialization and subsequent events use the Google command format", () => {
    GoogleAnalytics();
    trackEvent("run_scan", { source: "test" });
    expect(appendChild).toHaveBeenCalledTimes(1);
    expect(commands()).toEqual([
      ["js", expect.any(Date)],
      ["config", expect.stringMatching(/^G-/)],
      ["event", "run_scan", { source: "test" }],
    ]);
  });
  test("before hydration, identity and event calls preserve order and format", () => {
    const userProperties = {user_type: "free", subscription_plan: "free", funnel_stage: "signed_up"} as const;
    setAnalyticsIdentity({ userId: "test", userProperties });
    trackEvent("signup_started");
    expect(commands()).toEqual([
      ["set", "user_properties", userProperties],
      ["config", expect.any(String), {user_id: "test", user_properties: userProperties, update: true}],
      ["event", "signup_started", {}],
    ]);
  });
  test("keeps a pre-existing gtag function", () => {
    const gtag = jest.fn();
    Object.assign(window, { gtag });
    GoogleAnalytics();
    trackEvent("run_scan");
    expect(gtag).toHaveBeenCalledWith("event", "run_scan", {});
    expect(layer).toHaveLength(0);
  });
});
