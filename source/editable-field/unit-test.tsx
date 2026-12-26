// @vitest-environment happy-dom
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import { EditablePanel } from "@sharadox/interface-web-library/editable-field";
import type { EditablePanelProperties } from "@sharadox/interface-web-library/editable-field/type";
import { ToastProvider } from "@sharadox/interface-web-library/toast";

afterEach(cleanup);

const WORDS = { edit: "Edit", save: "Save", cancel: "Cancel", saving: "Saving…", saved: "Saved." };

const panel = (properties: Partial<EditablePanelProperties> & Pick<EditablePanelProperties, "onSave">) => (
  <ToastProvider label="Communications" dismissLabel="Dismiss">
    <EditablePanel
      words={WORDS}
      label="Name"
      view="Ana"
      fields={<input name="name" aria-label="New name" defaultValue="Ana" />}
      extra={<button>Other</button>}
      {...properties}
    />
  </ToastProvider>
);

test("read-only until Edit; Save shows the new value at once, marked as saving, then a communication", async () => {
  let finish: (value: string | null) => void = () => {};
  const save = vi.fn((form: FormData) => {
    expect(form.get("name")).toBe("Bea");
    return new Promise<string | null>((resolve) => (finish = resolve));
  });
  const { rerender } = render(panel({ onSave: save, preview: (form) => String(form.get("name")) }));
  expect(screen.queryByLabelText("New name")).toBeNull();
  expect(screen.getByText("Ana")).toBeTruthy();
  expect(screen.getByRole("button", { name: "Other" })).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Edit" }));
  fireEvent.change(screen.getByLabelText("New name"), { target: { value: "Bea" } });
  fireEvent.click(screen.getByRole("button", { name: "Save" }));
  expect(screen.queryByRole("textbox")).toBeNull();
  expect(screen.getByText("Bea")).toBeTruthy();
  expect(screen.getByRole("status").textContent).toBe("Saving…");
  expect(screen.queryByRole("button", { name: "Edit" })).toBeNull();
  await act(async () => finish(null));
  // Saved: the new value stays until the page's own value arrives.
  expect(screen.getByText("Bea")).toBeTruthy();
  expect(screen.getByRole("region", { name: "Communications" }).textContent).toContain("Saved.");
  rerender(panel({ onSave: save, preview: (form) => String(form.get("name")), view: "Bea" }));
  expect(screen.getByText("Bea")).toBeTruthy();
  rerender(panel({ onSave: save, preview: (form) => String(form.get("name")), view: "Cid" }));
  expect(screen.getByText("Cid")).toBeTruthy();
});

test("a refusal brings the form back with what was typed and the reason", async () => {
  let finish: (value: string | null) => void = () => {};
  render(
    panel({
      onSave: () => new Promise<string | null>((resolve) => (finish = resolve)),
      preview: (form) => String(form.get("name")),
    }),
  );
  fireEvent.click(screen.getByRole("button", { name: "Edit" }));
  fireEvent.change(screen.getByLabelText("New name"), { target: { value: "Bea" } });
  fireEvent.click(screen.getByRole("button", { name: "Save" }));
  await act(async () => finish("That name is taken."));
  const form = screen.getByLabelText("New name").closest("form")!;
  expect(within(form).getByRole("alert").textContent).toBe("That name is taken.");
  expect((screen.getByLabelText("New name") as HTMLInputElement).value).toBe("Bea");
  fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
  expect(screen.getByText("Ana")).toBeTruthy();
});

test("a refusal that belongs to no field shows once under the form, and as a notification", async () => {
  render(panel({ onSave: async () => "That didn't work." }));
  fireEvent.click(screen.getByRole("button", { name: "Edit" }));
  await act(async () => fireEvent.click(screen.getByRole("button", { name: "Save" })));
  const form = screen.getByRole("button", { name: "Save" }).closest("form")!;
  expect(within(form).getAllByText("That didn't work.")).toHaveLength(1);
  const notifications = screen.getByRole("region", { name: "Communications" });
  expect(within(notifications).getByRole("alert").textContent).toBe("That didn't work.");
});

test("a refusal placed on its field shows there only, never also under the form, and as a notification", async () => {
  render(
    panel({
      onSave: async () => "That name is taken.",
      refusalField: (refusal) => (refusal === "That name is taken." ? "name" : null),
      fields: (_saved, errorOn) => (
        <label>
          New name
          <input name="name" defaultValue="Ana" />
          {errorOn("name") && <span data-testid="name-error">{errorOn("name")}</span>}
          {errorOn("other")}
        </label>
      ),
    }),
  );
  fireEvent.click(screen.getByRole("button", { name: "Edit" }));
  await act(async () => fireEvent.click(screen.getByRole("button", { name: "Save" })));
  const form = screen.getByRole("button", { name: "Save" }).closest("form")!;
  expect(within(form).getAllByText("That name is taken.")).toHaveLength(1);
  expect(screen.getByTestId("name-error").textContent).toBe("That name is taken.");
  const notifications = screen.getByRole("region", { name: "Communications" });
  expect(within(notifications).getByRole("alert").textContent).toBe("That name is taken.");
});

test("without a preview, Save keeps the form with a loader; Cancel and Escape leave the value as it was", async () => {
  let finish: (value: string | null) => void = () => {};
  render(panel({ onSave: () => new Promise<string | null>((resolve) => (finish = resolve)) }));
  fireEvent.click(screen.getByRole("button", { name: "Edit" }));
  fireEvent.click(screen.getByRole("button", { name: "Save" }));
  expect(screen.getByRole("button", { name: "Saving…" }).getAttribute("aria-busy")).toBe("true");
  await act(async () => finish("A name has 1 to 50 characters."));
  const form = screen.getByLabelText("New name").closest("form")!;
  expect(within(form).getByRole("alert").textContent).toBe("A name has 1 to 50 characters.");
  fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
  expect(screen.queryByLabelText("New name")).toBeNull();
  expect(screen.getByText("Ana")).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Edit" }));
  fireEvent.keyDown(screen.getByLabelText("New name"), { key: "Enter" });
  fireEvent.keyDown(screen.getByLabelText("New name"), { key: "Escape" });
  expect(screen.queryByLabelText("New name")).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "Edit" }));
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    finish(null);
  });
  expect(screen.queryByLabelText("New name")).toBeNull();
});

test("the Edit button can say something else, or be drawn another way", () => {
  render(
    <EditablePanel
      words={WORDS}
      label="Aniversário"
      view="—"
      fields={null}
      onSave={async () => null}
      editLabel="Adicionar"
    />,
  );
  expect(screen.getByRole("button", { name: "Adicionar" })).toBeTruthy();
  cleanup();
  render(
    <EditablePanel
      words={WORDS}
      label="Name"
      view="Ana"
      fields={null}
      onSave={async () => null}
      editButton={({ children, onClick }) => (
        <button title="Not Allowed" onClick={onClick}>
          {children}
        </button>
      )}
    />,
  );
  expect(screen.getByRole("button", { name: "Edit" }).title).toBe("Not Allowed");
});

test("Edit straight after a save starts from the saved value, not the page's old one, until the page has its own", async () => {
  const fields = (saved: FormData | null) => (
    <input name="name" aria-label="New name" defaultValue={String(saved?.get("name") ?? "Ana")} />
  );
  const { rerender } = render(panel({ onSave: async () => null, preview: (form) => String(form.get("name")), fields }));
  fireEvent.click(screen.getByRole("button", { name: "Edit" }));
  fireEvent.change(screen.getByLabelText("New name"), { target: { value: "Bea" } });
  await act(async () => fireEvent.click(screen.getByRole("button", { name: "Save" })));
  fireEvent.click(screen.getByRole("button", { name: "Edit" }));
  expect((screen.getByLabelText("New name") as HTMLInputElement).value).toBe("Bea");
  fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
  rerender(panel({ onSave: async () => null, preview: (form) => String(form.get("name")), fields, view: "Cid" }));
  fireEvent.click(screen.getByRole("button", { name: "Edit" }));
  expect((screen.getByLabelText("New name") as HTMLInputElement).value).toBe("Ana");
});

test("a note under the value, and the action beside it", () => {
  const { container } = render(panel({ onSave: async () => null, note: <p>Optional.</p> }));
  expect(screen.getByText("Optional.")).toBeTruthy();
  const summary = container.querySelector("[data-part=summary]")!;
  expect(summary.lastElementChild!.textContent).toBe("OtherEdit");
});

test("titled (a card of several values): the title and Edit share one line, what it is under them, then the values", () => {
  const { container } = render(
    panel({
      onSave: async () => null,
      titled: true,
      label: "Dates and Priority",
      note: "When the job starts and must be done.",
      view: <dl>Starts 4 January</dl>,
    }),
  );
  const top = container.querySelector("[data-part=title-row]")!;
  expect(within(top as HTMLElement).getByRole("heading", { name: "Dates and Priority" })).toBeTruthy();
  expect(within(top as HTMLElement).getByRole("button", { name: "Edit" })).toBeTruthy();
  const order = [...container.querySelector("[data-part=summary]")!.children].map((child) => child.textContent);
  expect(order).toEqual(["Dates and PriorityOtherEdit", "When the job starts and must be done.", "Starts 4 January"]);
});

test("titled, editing keeps the title, and Save shows the new values at once, marked as saving", async () => {
  let answer: (value: null) => void = () => {};
  const save = vi.fn(() => new Promise<null>((resolve) => (answer = resolve)));
  render(panel({ onSave: save, titled: true, label: "Dates", preview: (form) => String(form.get("name")) }));
  fireEvent.click(screen.getByRole("button", { name: "Edit" }));
  expect(screen.getByRole("heading", { name: "Dates" })).toBeTruthy();
  fireEvent.change(screen.getByLabelText("New name"), { target: { value: "Rui" } });
  await act(async () => fireEvent.submit(screen.getByLabelText("New name").closest("form")!));
  expect(screen.getByText("Rui")).toBeTruthy();
  expect(screen.getAllByText("Saving…").length).toBeGreaterThan(0);
  await act(async () => answer(null));
});

test("its buttons are a button group: too narrow for their words, they show only their icons, never wrapping them", () => {
  render(panel({ onSave: async () => null }));
  const group = screen.getByRole("button", { name: "Edit" }).parentElement!;
  expect(group.hasAttribute("data-button-group")).toBe(true);
  expect(group.hasAttribute("data-wrap")).toBe(false);
});
