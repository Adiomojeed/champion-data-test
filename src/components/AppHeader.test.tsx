import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { AppHeader } from "./AppHeader";

describe("AppHeader", () => {
  it("shows the Champion Data logo with alt text, linking home", () => {
    render(<AppHeader />);

    const logo = screen.getByRole("img", { name: "Champion Data" });
    expect(logo).toBeInTheDocument();

    const nav = screen.getByRole("navigation", { name: "Main" });
    const homeLink = screen.getByRole("link", { name: "Champion Data" });
    expect(nav).toContainElement(homeLink);
    expect(homeLink).toHaveAttribute("href", "/");
  });
});
