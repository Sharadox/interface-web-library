// @vitest-environment happy-dom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, test } from "vitest";
import { Card } from "@sharadox/interface-web-library/card";

afterEach(cleanup);

test("a heading and description over its content; red for danger", () => {
  const { container, rerender } = render(
    <Card title="Emails" description="Where codes go." tone="danger">
      <p>Inside</p>
    </Card>,
  );
  expect(screen.getByRole("heading", { name: "Emails" })).toBeTruthy();
  expect(screen.getByText("Where codes go.")).toBeTruthy();
  expect(container.firstElementChild!.className).toContain("danger");
  rerender(<Card />);
  expect(container.firstElementChild!.children).toHaveLength(0);
});

test("an action (an Edit button) sits beside the content, in the middle of the card's height", () => {
  const { container } = render(
    <Card title="Name" description={null} tone="danger" action={<button type="button">Edit</button>}>
      <p>Ana</p>
    </Card>,
  );
  const card = container.firstElementChild!;
  expect(card.className).toContain("withAction");
  expect(card.className).toContain("danger");
  expect(card.className).toContain("twoRows");
  const [head, action, body] = Array.from(card.children);
  expect(head!.textContent).toBe("Name");
  expect(body!.textContent).toBe("Ana");
  expect(action!.className).toContain("action");
  expect(screen.getByRole("button", { name: "Edit" }).parentElement).toBe(action);
});

test("an action with only a heading, or only content, takes one row", () => {
  const { container, rerender } = render(
    <Card title="Name" description={null} action={<button type="button">Edit</button>} />,
  );
  const card = () => container.firstElementChild!;
  expect(card().className).not.toContain("twoRows");
  expect(card().children).toHaveLength(2);
  rerender(<Card action={<button type="button">Edit</button>}>Ana</Card>);
  expect(card().className).not.toContain("twoRows");
  expect(Array.from(card().children).map((child) => child.textContent)).toEqual(["Edit", "Ana"]);
});

test("its action (Add …) comes before what the card lists, as on a phone it shows: under the heading, over the list", () => {
  render(
    <Card title="Items" description="The catalogue." action={<button type="button">Add Item</button>}>
      <ul aria-label="List">
        <li>Velvet</li>
      </ul>
    </Card>,
  );
  const heading = screen.getByRole("heading", { name: "Items" });
  const add = screen.getByRole("button", { name: "Add Item" });
  const list = screen.getByRole("list", { name: "List" });
  const before = (first: Node, second: Node) =>
    Boolean(first.compareDocumentPosition(second) & Node.DOCUMENT_POSITION_FOLLOWING);
  expect(before(heading, add)).toBe(true);
  expect(before(screen.getByText("The catalogue."), add)).toBe(true);
  expect(before(add, list)).toBe(true);
});

test("a list's Add sits on the heading's line (actionPlace head), the list under both, over the card's width", () => {
  const { container } = render(
    <Card title="Payments" description="What was paid." actionPlace="head" action={<button type="button">Add</button>}>
      <ul aria-label="List" />
    </Card>,
  );
  const card = container.firstElementChild!;
  expect(card.className).toContain("actionHead");
  expect(card.className).not.toContain("twoRows");
  expect(Array.from(card.children).map((child) => child.className.split(" ").at(-1))).toEqual([
    "head",
    "action",
    "body",
  ]);
});

test("its edge catches the pointer's light: the card follows the pointer anywhere on the page", () => {
  const { container } = render(
    <Card title="Lit" description="Catches the light.">
      Inside
    </Card>,
  );
  const card = container.firstElementChild as HTMLElement;
  card.getBoundingClientRect = () => ({ left: 10, top: 20 }) as DOMRect;
  window.dispatchEvent(Object.assign(new Event("pointermove"), { clientX: 60, clientY: 70 }));
  expect(card.style.getPropertyValue("--pointer-x")).toBe("50px");
  expect(card.style.getPropertyValue("--pointer-y")).toBe("50px");
});

test("a titled card always says what it is: its description is required beside its title", () => {
  // @ts-expect-error A title without a description doesn't compile: every titled card says what it is.
  const missing = <Card title="Roles" />;
  const untitled = <Card>Ana</Card>;
  // A title that is the thing's own name (a person, a warehouse) says so with `description={null}`.
  const named = <Card title="Ana Silva" description={null} />;
  const { container } = render(
    <>
      {missing}
      {untitled}
      {named}
    </>,
  );
  expect(container.querySelectorAll("h2")).toHaveLength(2);
});

test("every card is marked data-card, so browser checks find its controls (with or without an action)", () => {
  const { container, rerender } = render(<Card title="Name" description={null} />);
  expect(container.firstElementChild!.hasAttribute("data-card")).toBe(true);
  rerender(<Card title="Name" description={null} action={<button type="button">Edit</button>} />);
  expect(container.firstElementChild!.hasAttribute("data-card")).toBe(true);
});

test("its action is a button group: too narrow for their words, its buttons show only their icons, never wrapping them", () => {
  render(<Card title="Workshop" description="40 Locations" action={<button type="button">Show Locations</button>} />);
  const action = screen.getByRole("button", { name: "Show Locations" }).parentElement!;
  expect(action.hasAttribute("data-button-group")).toBe(true);
  expect(action.hasAttribute("data-wrap")).toBe(false);
});
