import { buttonVariants } from "@/components/ui/button";

describe("components/ui/button", () => {
  test("Link com a aparência `outline` tem borda visível", () => {
    const classes = buttonVariants({ variant: "outline" }).split(" ");

    expect(classes).toContain("border-input");
    expect(classes).not.toContain("border-transparent");
  });
});
