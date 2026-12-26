// @vitest-environment happy-dom
import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, expect, test } from "vitest";
import { Timeline } from "@sharadox/interface-web-library/timeline";

afterEach(cleanup);

test("a real list of events in order: each its time (a machine-readable time), title, details and tone", () => {
  render(
    <Timeline
      label="History"
      className="mine"
      items={[
        { key: "a", title: "Quotation Sent", time: "2026-12-01T10:00:00Z", timeText: "1 Dec, 10:00", tone: "accent" },
        {
          key: "b",
          title: "Quotation Accepted",
          time: "2026-12-02T09:30:00Z",
          timeText: "2 Dec, 09:30",
          description: "By Ana Silva.",
          icon: "check",
          tone: "success",
        },
        { key: "c", title: "Deposit Paid" },
      ]}
    />,
  );
  const list = screen.getByRole("list", { name: "History" });
  expect(list.tagName).toBe("OL");
  expect(list.className).toContain("mine");
  const items = within(list).getAllByRole("listitem");
  expect(items).toHaveLength(3);
  expect(items[0]!.dataset.tone).toBe("accent");
  const time = items[0]!.querySelector("time")!;
  expect(time.dateTime).toBe("2026-12-01T10:00:00Z");
  expect(time.textContent).toBe("1 Dec, 10:00");
  expect(within(items[1]!).getByText("By Ana Silva.")).toBeTruthy();
  expect(items[1]!.querySelector("svg")).toBeTruthy();
  expect(items[2]!.dataset.tone).toBe("neutral");
  expect(items[2]!.querySelector("time")).toBeNull();
  expect(items[2]!.querySelector("[data-part=dot]")).toBeTruthy();
});

test("a time without its words shows the time as given; the newest first when asked", () => {
  render(
    <Timeline
      label="History"
      reversed
      items={[
        { key: "a", title: "First", time: "2026-12-01" },
        { key: "b", title: "Second" },
      ]}
    />,
  );
  const items = screen.getAllByRole("listitem");
  expect(items[0]!.textContent).toContain("Second");
  expect(items[1]!.querySelector("time")!.textContent).toBe("2026-12-01");
});
