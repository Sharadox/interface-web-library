// @vitest-environment happy-dom
import { act, cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, expect, test } from "vitest";
import { Suspense, use } from "react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { Section, SectionAction } from "@sharadox/interface-web-library/section";

afterEach(cleanup);

test("a section: its heading, the line saying what it is, then its content, named by its heading", () => {
  render(
    <Section id="payments" title="Payments" description="What the client paid.">
      <p>Inside</p>
    </Section>,
  );
  const region = screen.getByRole("region", { name: "Payments" });
  expect(region.id).toBe("payments");
  expect(within(region).getByRole("heading", { level: 2, name: "Payments" })).toBeTruthy();
  expect(within(region).getByText("What the client paid.")).toBeTruthy();
  expect(region.lastElementChild!.textContent).toBe("Inside");
});

test("a sub-section is one level down, with the sub-heading's look", () => {
  render(
    <Section title="Lines" description="Each thing the client pays for." level={3}>
      <p>Inside</p>
    </Section>,
  );
  const heading = screen.getByRole("heading", { level: 3, name: "Lines" });
  expect(heading.className).toContain("subTitle");
});

test("its Add sits in its heading's row, after the heading and its line, before the content", () => {
  render(
    <Section title="Approvals" description="Choices to approve." action={<button type="button">Add Approval</button>}>
      <p>Inside</p>
    </Section>,
  );
  const add = screen.getByRole("button", { name: "Add Approval" });
  const head = screen.getByRole("heading", { name: "Approvals" }).closest("header")!;
  expect(head.contains(add)).toBe(true);
  expect(add.parentElement!.className).toContain("action");
});

test("an Add drawn deep inside the content (where its form's state lives) moves to the nearest section's heading row", async () => {
  render(
    <Section title="Payments" description="What the client paid.">
      <Section title="Payment Requests" description="What was asked." level={3}>
        <div>
          <SectionAction>
            <button type="button">Add Request</button>
          </SectionAction>
          <p>A request</p>
        </div>
      </Section>
    </Section>,
  );
  await act(async () => {});
  const add = screen.getByRole("button", { name: "Add Request" });
  const head = screen.getByRole("heading", { name: "Payment Requests" }).closest("header")!;
  expect(head.contains(add)).toBe(true);
  expect(screen.getByRole("heading", { name: "Payments" }).closest("header")!.contains(add)).toBe(false);
});

test("outside any section, an Add stays where it is drawn, at the row's end", () => {
  render(
    <SectionAction>
      <button type="button">Add Item</button>
    </SectionAction>,
  );
  expect(screen.getByRole("button", { name: "Add Item" }).parentElement!.className).toContain("inline");
});

test("a hidden title is said to screen readers only; the Add keeps its row", async () => {
  render(
    <Section title="Notes" description={null} hideTitle action={<button type="button">Add Note</button>}>
      <p>Inside</p>
    </Section>,
  );
  expect(screen.getByRole("region", { name: "Notes" })).toBeTruthy();
  expect(screen.queryByRole("heading", { name: "Notes" })).toBeNull();
  expect(screen.getByRole("button", { name: "Add Note" })).toBeTruthy();
});

test("an Add leaving with its content lets go of the row; the section never draws itself again for it", async () => {
  const { rerender } = render(
    <Section title="Payments" description="What the client paid.">
      <SectionAction>
        <button type="button">Add Request</button>
      </SectionAction>
    </Section>,
  );
  await act(async () => {});
  expect(screen.getByRole("button", { name: "Add Request" })).toBeTruthy();
  rerender(<Section title="Payments" description="What the client paid." />);
  expect(screen.queryByRole("button", { name: "Add Request" })).toBeNull();
});

test("a section drawn as a Suspense fallback still gets its Add in the heading's row", async () => {
  const View = ({ label }: { label: string }) => (
    <Section title="Warehouses" description="Every warehouse.">
      <SectionAction>
        <button type="button">{label}</button>
      </SectionAction>
    </Section>
  );
  const Loaded = ({ data }: { data: Promise<string> }) => <View label={use(data)} />;
  render(
    <Suspense fallback={<View label="Add Warehouse" />}>
      <Loaded data={new Promise(() => {})} />
    </Suspense>,
  );
  await act(async () => {});
  const head = screen.getByRole("heading", { name: "Warehouses" }).closest("header")!;
  expect(head.contains(screen.getByRole("button", { name: "Add Warehouse" }))).toBe(true);
});

// The server has no heading row to move an Add into, so it draws none there: the browser's first draw (hydration)
// must be the same, then move the Add. Drawing it at once was React's hydration error #418 on every page with one.
test("a page drawn on the server hydrates without a mismatch, then its Add moves to the heading's row", async () => {
  const page = (
    <Section title="Files" description="Photos of this job.">
      <Suspense fallback={<p>Loading</p>}>
        <div>
          <SectionAction>
            <button type="button">Add Files</button>
          </SectionAction>
          <p>room.png</p>
        </div>
      </Suspense>
    </Section>
  );
  const container = document.createElement("div");
  container.innerHTML = renderToString(page);
  document.body.append(container);
  const problems: unknown[] = [];
  await act(async () => {
    hydrateRoot(container, page, { onRecoverableError: (error) => problems.push(error) });
  });
  expect(problems).toEqual([]);
  const add = within(container).getByRole("button", { name: "Add Files" });
  expect(within(container).getByRole("heading", { name: "Files" }).closest("header")!.contains(add)).toBe(true);
  container.remove();
});
