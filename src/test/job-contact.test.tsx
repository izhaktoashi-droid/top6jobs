import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { JobContact } from "@/components/job-contact";

const { rpc } = vi.hoisted(() => ({ rpc: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { rpc } }));

const job = { id: "test-job", title: "מפתח תוכנה", email: "careers@example.com" };
function mount() {
  return render(<QueryClientProvider client={new QueryClient()}><JobContact job={job} /></QueryClientProvider>);
}

describe("CV contact", () => {
  beforeEach(() => { rpc.mockReset(); rpc.mockResolvedValue({ data: 1, error: null }); });

  it("keeps the email absent until the CV button is clicked", () => {
    mount();
    expect(screen.queryByRole("link")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "שליחת קו״ח" }));
    expect(screen.getByRole("link").getAttribute("href")).toBe(`mailto:${job.email}?subject=${encodeURIComponent("קורות חיים – " + job.title)}`);
  });

  it("records one contact click for the selected job without recounting repeated clicks", async () => {
    mount();
    const button = screen.getByRole("button", { name: "שליחת קו״ח" });
    fireEvent.click(button);
    fireEvent.click(button);
    await waitFor(() => expect(rpc).toHaveBeenCalledTimes(1));
    expect(rpc).toHaveBeenCalledWith("increment_cv_contact_click", { p_job_id: "test-job" });
  });

  it("still reveals contact when counting fails", async () => {
    rpc.mockResolvedValue({ data: null, error: new Error("Unavailable") });
    mount();
    fireEvent.click(screen.getByRole("button", { name: "שליחת קו״ח" }));
    await waitFor(() => expect(screen.getByRole("link").getAttribute("href")).toContain(job.email));
  });
});