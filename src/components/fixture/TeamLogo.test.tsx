import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { TeamLogo } from "./TeamLogo";

const portAdelaide = { id: 140, code: "PA", name: "Port Adelaide" };

describe("TeamLogo", () => {
  it("loads the logo from S3 by team code, with alt text (M4, O7)", () => {
    render(<TeamLogo team={portAdelaide} />);
    const logo = screen.getByRole("img", { name: "Port Adelaide logo" });
    expect(logo.tagName).toBe("IMG");
    expect(logo).toHaveAttribute(
      "src",
      "https://react-code-test.s3.ap-southeast-2.amazonaws.com/logos/PA.svg",
    );
  });

  it("shows a team-code badge with the same label when the logo fails (X5)", () => {
    render(<TeamLogo team={portAdelaide} />);
    fireEvent.error(screen.getByRole("img", { name: "Port Adelaide logo" }));

    const badge = screen.getByRole("img", { name: "Port Adelaide logo" });
    expect(badge.tagName).toBe("SPAN");
    expect(badge).toHaveTextContent("PA");
    expect(document.querySelector("img")).toBeNull();
  });

  it("keeps the same box size for the logo and the badge, so nothing shifts (X5)", () => {
    const { container } = render(<TeamLogo team={portAdelaide} />);
    const sizeClasses = () =>
      (container.firstElementChild?.className ?? "").split(" ").filter((c) => c.includes("size-"));
    const logoBox = sizeClasses();
    fireEvent.error(screen.getByRole("img"));
    const badgeBox = sizeClasses();

    expect(logoBox).toEqual(["size-14", "sm:size-16"]);
    expect(badgeBox).toEqual(logoBox);
  });
});
