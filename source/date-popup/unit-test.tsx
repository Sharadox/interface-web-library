// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useRef } from "react";
import { afterEach, expect, test, vi } from "vitest";
import { DatePopup } from "@sharadox/interface-web-library/date-popup";

afterEach(cleanup);

function Field({ onClose }: { onClose: (returnFocus: boolean) => void }) {
  const anchor = useRef<HTMLDivElement>(null);
  return (
    <div>
      <div ref={anchor}>
        <button>Inside</button>
        <DatePopup label="Choose a Date" anchor={anchor} onClose={onClose}>
          <button>Day</button>
        </DatePopup>
      </div>
      <button>Outside</button>
    </div>
  );
}

test("a labelled popup that Escape closes (focus going back) and a press outside closes", () => {
  const close = vi.fn();
  render(<Field onClose={close} />);
  const dialog = screen.getByRole("dialog", { name: "Choose a Date" });
  fireEvent.keyDown(screen.getByRole("button", { name: "Day" }), { key: "ArrowDown" });
  expect(close).not.toHaveBeenCalled();
  fireEvent.keyDown(dialog, { key: "Escape" });
  expect(close).toHaveBeenLastCalledWith(true);
  fireEvent.pointerDown(screen.getByRole("button", { name: "Inside" }));
  expect(close).toHaveBeenCalledTimes(1);
  fireEvent.pointerDown(screen.getByRole("button", { name: "Outside" }));
  expect(close).toHaveBeenLastCalledWith(false);
});
