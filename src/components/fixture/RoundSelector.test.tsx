import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { Round } from "@/types/fixture";
import { RoundSelector, roundLabel } from "./RoundSelector";

const rounds: Round[] = [
  { id: 1, code: "R01", name: "Round 1", number: 1, phaseName: "Home & Away" },
  { id: 23, code: "R23", name: "Round 23", number: 23, phaseName: "Home & Away" },
  { id: 24, code: "F01", name: "Finals Round 1", number: 24, phaseName: "Finals" },
  { id: 27, code: "F04", name: "Finals Round 4", number: 27, phaseName: "Finals" },
];

describe("roundLabel", () => {
  it("shortens round codes for the buttons", () => {
    expect(roundLabel("R03")).toBe("3");
    expect(roundLabel("R23")).toBe("23");
    expect(roundLabel("F01")).toBe("F1");
  });
});

describe("RoundSelector", () => {
  it("shows All, then every round in order, finals last (L1, M8)", () => {
    render(<RoundSelector rounds={rounds} selected={undefined} onSelect={() => {}} />);
    const buttons = screen.getAllByRole("button");
    expect(buttons.map((b) => b.textContent)).toEqual(["All", "1", "23", "F1", "F4"]);
    expect(screen.getByRole("button", { name: "Finals Round 1" })).toHaveTextContent("F1");
  });

  it("marks the selected round, and All when none is selected (L2)", () => {
    const { rerender } = render(<RoundSelector rounds={rounds} selected={undefined} onSelect={() => {}} />);
    expect(screen.getByRole("button", { name: "All" })).toHaveAttribute("aria-pressed", "true");

    rerender(<RoundSelector rounds={rounds} selected="F04" onSelect={() => {}} />);
    expect(screen.getByRole("button", { name: "Finals Round 4" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "All" })).toHaveAttribute("aria-pressed", "false");
  });

  it("selects a round, and All undoes it (M7, M8)", async () => {
    const onSelect = vi.fn();
    render(<RoundSelector rounds={rounds} selected="R01" onSelect={onSelect} />);

    await userEvent.click(screen.getByRole("button", { name: "Round 23" }));
    await userEvent.click(screen.getByRole("button", { name: "All" }));

    expect(onSelect.mock.calls).toEqual([["R23"], [undefined]]);
  });

  it("gives every button a 44px touch target (O4)", () => {
    render(<RoundSelector rounds={rounds} selected={undefined} onSelect={() => {}} />);
    for (const button of screen.getAllByRole("button")) {
      expect(button.className.split(" ")).toEqual(
        expect.arrayContaining(["h-11", "min-w-11", "cursor-pointer"]),
      );
    }
  });

  it("fills only the selected round's circle; the others are plain text", () => {
    render(<RoundSelector rounds={rounds} selected="R23" onSelect={() => {}} />);
    const circles = screen.getAllByRole("button").map((b) => b.firstElementChild as HTMLElement);
    const filled = circles.filter((c) => c.className.includes("bg-primary"));
    expect(filled).toEqual([screen.getByRole("button", { name: "Round 23" }).firstElementChild]);
    expect(filled[0].className).toContain("rounded-full");
    expect(screen.getByRole("button", { name: "Round 1" }).className).not.toContain("border");
    // Unselected rounds only get a faint circle on hover, never the solid red one.
    const plain = screen.getByRole("button", { name: "Round 1" }).firstElementChild as HTMLElement;
    expect(plain.className.split(" ")).toContain("group-hover:bg-white/10");
    expect(filled[0].className).not.toContain("group-hover:bg-white/10");
  });
});
