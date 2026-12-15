import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import Home from "./page";
import { Providers } from "./providers";

vi.mock("next/navigation", async () => (await import("@/test/mockNavigation")).mockNextNavigation);

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("Home page", () => {
  it("renders the page heading and starts loading the fixture", () => {
    vi.stubGlobal("fetch", vi.fn(() => new Promise(() => {})));
    render(
      <Providers>
        <Home />
      </Providers>,
    );
    expect(screen.getByRole("heading", { level: 1, name: "AFL Fixture" })).toBeInTheDocument();
    expect(screen.getByRole("status", { name: "Loading fixture" })).toBeInTheDocument();
  });
});
