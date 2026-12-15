import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { AppFooter } from "./AppFooter";

describe("AppFooter", () => {
  it("is the page's contentinfo landmark and says where times and data come from", () => {
    render(<AppFooter />);
    const footer = screen.getByRole("contentinfo");
    expect(footer).toHaveTextContent("Times are shown in each venue's local time.");
    expect(footer).toHaveTextContent("Fixture data and team logos from the coding test API.");
  });

  it("links back to the top of the page with a 44px target (O4)", () => {
    render(<AppFooter />);
    const link = screen.getByRole("link", { name: "Back to top" });
    expect(link).toHaveAttribute("href", "#top");
    expect(link).toHaveClass("min-h-11");
  });
});
