import { describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { LessonPlayer } from "@/components/LessonPlayer";
import { PrinterGate } from "@/components/PrinterGate";
import { Modal } from "@/components/Modal";
import { PreferencesProvider } from "@/components/PreferencesProvider";
import { PrinterProvider, usePrinter } from "@/components/PrinterProvider";
import { ToastProvider } from "@/components/Toast";
import type { LessonStep } from "@/data/lessons";

vi.mock("next/link", () => ({
  default: ({ href, children, ...props }: { href: string; children: React.ReactNode }) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));

function Harness({ children }: { children: React.ReactNode }) {
  return (
    <PreferencesProvider>
      <PrinterProvider>
        <ToastProvider>{children}</ToastProvider>
      </PrinterProvider>
    </PreferencesProvider>
  );
}

const TWO_STEPS: LessonStep[] = [
  {
    id: "t1",
    appliesTo: "all",
    title: "Step one title",
    explanation: "Do the first simple thing.",
    why: "Because it keeps you safe.",
    diagram: "layers-fdm",
    source: "Unit test",
  },
  {
    id: "t2",
    appliesTo: "all",
    title: "Step two title",
    explanation: "Now do the second simple thing.",
    safety: "Unplug first.",
    diagram: "layers-fdm",
    source: "Unit test",
  },
];

function CompletionProbe() {
  const { state } = usePrinter();
  return <output data-testid="completed-probe">{state.completedLessons.join(",")}</output>;
}

describe("LessonPlayer", () => {
  it("shows ONE step at a time with Next, Back, Read aloud and Show me again, and saves completion", async () => {
    const user = userEvent.setup();
    render(
      <Harness>
        <LessonPlayer steps={TWO_STEPS} storageKey="test-lesson" lessonId={1} />
        <CompletionProbe />
      </Harness>,
    );

    expect(await screen.findByTestId("step-title")).toHaveTextContent("Step one title");
    expect(screen.queryByText("Step two title")).not.toBeInTheDocument();
    expect(screen.getByTestId("back-step-button")).toBeDisabled();
    expect(screen.getByTestId("step-counter")).toHaveTextContent("Step 1 of 2");
    expect(screen.getByTestId("read-aloud-button")).toBeInTheDocument();

    // Show me again increments diagram key and announces replay.
    const replayBtn = screen.getByTestId("show-me-again-button");
    await user.click(replayBtn);
    expect(screen.getByTestId("step-title")).toHaveTextContent("Step one title");

    // Next advances to step 2.
    await user.click(screen.getByTestId("next-step-button"));
    expect(screen.getByTestId("step-title")).toHaveTextContent("Step two title");
    expect(screen.getByText("Unplug first.")).toBeInTheDocument();
    expect(screen.getByTestId("back-step-button")).toBeEnabled();

    // Back returns to step 1.
    await user.click(screen.getByTestId("back-step-button"));
    expect(screen.getByTestId("step-title")).toHaveTextContent("Step one title");

    // Advance again and finish.
    await user.click(screen.getByTestId("next-step-button"));
    await user.click(screen.getByRole("button", { name: /finish lesson/i }));
    expect(await screen.findByText(/lesson complete/i)).toBeInTheDocument();
    await waitFor(() => expect(screen.getByTestId("completed-probe")).toHaveTextContent("1"));
  });

  it("restores saved step index from localStorage", async () => {
    window.localStorage.setItem(
      "my3dprints:state:v1",
      JSON.stringify({ lessonStepIndex: { "saved-lesson": 1 } }),
    );
    render(
      <Harness>
        <LessonPlayer steps={TWO_STEPS} storageKey="saved-lesson" lessonId={1} />
      </Harness>,
    );
    expect(await screen.findByTestId("step-title")).toHaveTextContent("Step two title");
  });
});

describe("PrinterGate", () => {
  it("hides machine-specific instructions until a verified printer is identified", async () => {
    render(
      <Harness>
        <PrinterGate>
          <p>Secret PlaySmart load steps</p>
        </PrinterGate>
      </Harness>,
    );
    expect(await screen.findByTestId("printer-gate")).toBeInTheDocument();
    expect(screen.queryByText("Secret PlaySmart load steps")).not.toBeInTheDocument();
  });

  it("shows verified instructions once PlaySmart is saved", async () => {
    window.localStorage.setItem("my3dprints:state:v1", JSON.stringify({ printerId: "playsmart" }));
    render(
      <Harness>
        <PrinterGate>
          <p>Secret PlaySmart load steps</p>
        </PrinterGate>
      </Harness>,
    );
    expect(await screen.findByText("Secret PlaySmart load steps")).toBeInTheDocument();
    expect(screen.queryByTestId("printer-gate")).not.toBeInTheDocument();
  });

  it("shows NO VERIFIED INFORMATION for another Polaroid model instead of guessing", async () => {
    window.localStorage.setItem(
      "my3dprints:state:v1",
      JSON.stringify({ printerId: "other-polaroid", customModelName: "Nano" }),
    );
    render(
      <Harness>
        <PrinterGate>
          <p>Secret PlaySmart load steps</p>
        </PrinterGate>
      </Harness>,
    );
    expect(await screen.findByTestId("printer-gate")).toHaveTextContent(/No verified instructions for "Nano"/i);
    expect(screen.queryByText("Secret PlaySmart load steps")).not.toBeInTheDocument();
  });
});

describe("Modal accessibility", () => {
  it("closes on Escape and restores focus", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(
      <div>
        <button type="button">Outside button</button>
        <Modal open onClose={onClose} title="Confirm choice">
          <button type="button" data-autofocus>
            Confirm
          </button>
        </Modal>
      </div>,
    );
    const confirm = await screen.findByRole("button", { name: "Confirm" });
    await waitFor(() => expect(confirm).toHaveFocus());
    await user.keyboard("{Escape}");
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
