// @vitest-environment happy-dom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { ToastProvider, useToast } from "@sharadox/interface-web-library/toast";

afterEach(cleanup);

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

function Trigger() {
  const { notify } = useToast();
  return (
    <>
      <button onClick={() => notify("Saved.")}>save</button>
      <button onClick={() => notify("Broken.", "error")}>fail</button>
      <button onClick={() => notify("Heads up.", "info")}>info</button>
    </>
  );
}

const setUp = () =>
  render(
    <ToastProvider label="Notifications" dismissLabel="Dismiss" duration={1000}>
      <Trigger />
    </ToastProvider>,
  );

test("shows each notification in the region, then lets it go after its time", () => {
  setUp();
  fireEvent.click(screen.getByText("save"));
  const region = screen.getByRole("region", { name: "Notifications" });
  expect(region.textContent).toContain("Saved.");
  expect(screen.getByRole("status").textContent).toContain("Saved.");
  act(() => void vi.advanceTimersByTime(1000));
  expect(region.textContent).toBe("");
});

test("errors are alerts that stay twice as long; hovering keeps one; the close button removes it", () => {
  setUp();
  fireEvent.click(screen.getByText("fail"));
  act(() => void vi.advanceTimersByTime(1500));
  const alert = screen.getByRole("alert");
  expect(alert.textContent).toContain("Broken.");
  fireEvent.mouseEnter(alert);
  act(() => void vi.advanceTimersByTime(5000));
  expect(screen.queryByRole("alert")).not.toBeNull();
  fireEvent.mouseLeave(alert);
  fireEvent.click(screen.getByRole("button", { name: "Dismiss" }));
  expect(screen.queryByRole("alert")).toBeNull();
});

test("keeps at most four, newest last; without a provider, notifying does nothing", () => {
  setUp();
  for (let index = 0; index < 5; index++) fireEvent.click(screen.getByText("info"));
  expect(screen.getAllByRole("status")).toHaveLength(4);
  render(<Trigger />);
  fireEvent.click(screen.getAllByText("save")[1]!);
});

test("while a dialog is open, the notifications show inside it (the last one open), and back in the page once it closes", async () => {
  vi.useRealTimers();
  function Page({ open }: { open: boolean }) {
    return (
      <ToastProvider label="Notifications" dismissLabel="Dismiss">
        <Trigger />
        <dialog open aria-label="Behind" />
        {open && <dialog open aria-label="Add Item" />}
      </ToastProvider>
    );
  }
  const regionIn = () => screen.getByRole("region", { name: "Notifications", hidden: true }).parentElement;
  const { rerender } = render(<Page open={false} />);
  const [behind] = document.querySelectorAll("dialog");
  // A dialog leaving no longer counts.
  await act(async () => behind!.setAttribute("data-closing", ""));
  expect(regionIn()!.tagName).not.toBe("DIALOG");
  await act(async () => rerender(<Page open />));
  fireEvent.click(screen.getByText("fail"));
  expect(regionIn()!.getAttribute("aria-label")).toBe("Add Item");
  expect(screen.getByRole("alert", { hidden: true }).textContent).toContain("Broken.");
  await act(async () => rerender(<Page open={false} />));
  expect(regionIn()!.tagName).not.toBe("DIALOG");
  expect(screen.getByRole("alert").textContent).toContain("Broken.");
});
