import { beforeEach, describe, expect, it } from "vitest";
import { clearServerUrl, getServerUrl, saveServerUrl } from "./serverUrl";

describe("serverUrl", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("returns default server URL when storage is empty", () => {
    expect(getServerUrl()).toBe("http://localhost:8080");
  });

  it("saves server URL in localStorage", () => {
    saveServerUrl("http://localhost:9000");

    expect(getServerUrl()).toBe("http://localhost:9000");
  });

  it("removes spaces and trailing slashes from URL", () => {
    saveServerUrl("  http://localhost:9000///  ");

    expect(getServerUrl()).toBe("http://localhost:9000");
  });

  it("clears saved server URL", () => {
    saveServerUrl("http://localhost:9000");
    clearServerUrl();

    expect(localStorage.getItem("experiment-comparator-server-url")).toBeNull();
    expect(getServerUrl()).toBe("http://localhost:8080");
  });
});
