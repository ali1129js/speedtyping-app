import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axe from "axe-core";
import { afterEach, describe, expect, it } from "vitest";
import { App } from "../App";
import { CUSTOM_PASSAGE_ID } from "../lib/customText";
import { passageById } from "../lib/texts";

afterEach(() => {
  localStorage.clear();
});

// jsdom has no layout, so colour contrast cannot be judged here. Every other rule of these tags
// runs, and no rule is switched off to make the test pass.
const OPTIONS: axe.RunOptions = {
  runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21aa"] },
  rules: { "color-contrast": { enabled: false } },
};

async function violations(): Promise<string[]> {
  const results = await axe.run(document.body, OPTIONS);
  return results.violations.map(
    (v) => v.id + " (" + v.impact + "): " + v.nodes.map((n) => n.target.join(" ")).join(" | "),
  );
}

describe("axe: typing test and custom text form (TYP-08)", () => {
  it("finds no violations on the idle test", async () => {
    render(<App />);
    expect(screen.getByLabelText("Typing test")).toBeInTheDocument();
    expect(await violations()).toEqual([]);
  });

  it("finds no violations on the result after a run", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.selectOptions(screen.getByLabelText("Text"), "pangram");
    await user.type(screen.getByLabelText("Typing test"), passageById("pangram").text);
    expect(await screen.findByRole("region", { name: "Test result" })).toBeInTheDocument();
    expect(await violations()).toEqual([]);
  });

  it("finds no violations on the custom text form with a validation error", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.selectOptions(screen.getByLabelText("Text"), CUSTOM_PASSAGE_ID);
    await user.type(screen.getByLabelText("Custom text"), "too short");
    await user.click(screen.getByRole("button", { name: "Use this text" }));
    expect(screen.getByRole("alert")).toBeInTheDocument();
    expect(await violations()).toEqual([]);
  });
});
