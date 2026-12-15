import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { BackToTop, SHOW_AFTER_PX } from "./BackToTop";

function scrollPageTo(y: number) {
  Object.defineProperty(window, "scrollY", { value: y, configurable: true });
  act(() => {
    fireEvent.scroll(window);
  });
}

afterEach(() => {
  scrollPageTo(0);
  vi.restoreAllMocks();
});

describe("BackToTop", () => {
  it("stays hidden at the top of the page", () => {
    render(<BackToTop />);
    expect(screen.queryByRole("button", { name: "Back to top" })).not.toBeInTheDocument();
  });

  it("appears once the page is scrolled down, as a round button fixed bottom-right (O4)", () => {
    render(<BackToTop />);
    scrollPageTo(SHOW_AFTER_PX + 1);

    const button = screen.getByRole("button", { name: "Back to top" });
    expect(button).toHaveClass("fixed", "right-4", "bottom-4", "rounded-full", "size-12");
  });

  it("scrolls the window back to the top", () => {
    const scrollTo = vi.fn();
    vi.stubGlobal("scrollTo", scrollTo);
    render(<BackToTop />);
    scrollPageTo(2000);

    fireEvent.click(screen.getByRole("button", { name: "Back to top" }));
    expect(scrollTo).toHaveBeenCalledWith(expect.objectContaining({ top: 0 }));
    vi.unstubAllGlobals();
  });
});
