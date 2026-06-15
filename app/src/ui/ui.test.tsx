import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { Button } from "./core/Button";
import { DicePool } from "./data/DicePool";
import { StatBlock } from "./data/StatBlock";

describe("component library", () => {
  it("renders a Button with its label", () => {
    render(<Button>Engage</Button>);
    expect(screen.getByRole("button", { name: "Engage" })).toBeInTheDocument();
  });

  it("DicePool shows the total successes (4–5=1, 6=2)", () => {
    // [4,6,2,5,6,3] → 6 successes
    render(<DicePool values={[4, 6, 2, 5, 6, 3]} />);
    expect(screen.getByText("6")).toBeInTheDocument();
    expect(screen.getByText("SUX")).toBeInTheDocument();
  });

  it("StatBlock derives the dice pool from the value", () => {
    render(<StatBlock abbr="STR" value={18} />);
    expect(screen.getByText("3d6")).toBeInTheDocument();
    expect(screen.getByText("18")).toBeInTheDocument();
  });
});
