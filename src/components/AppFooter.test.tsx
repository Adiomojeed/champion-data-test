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
});
