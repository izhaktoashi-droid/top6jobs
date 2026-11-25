import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { LovableMark } from "@lovable.dev/cloud-auth-js/react";
import { lovable } from "@/integrations/lovable";
import { useAccount } from "@/components/account-session";
import { BackgroundArt } from "@/components/background-art";
import { Button } from "@/components/ui/button";
import { ArrowRight, ShieldCheck } from "lucide-react";

export const Route = createFileRoute("/auth")({
  head: () => ({ meta: [
    { title: "כניסה לאזור האישי – TOP6 פרסום משרות" },
    { name: "description", content: "כניסה מאובטחת לאזור האישי ולניהול משרות ב-TOP6." },
    { property: "og:title", content: "האזור האישי – TOP6" },
    { property: "og:description", content: "כניסה לחשבון האישי ב-TOP6 פרסום משרות." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
    { name: "robots", content: "noindex" },
  ] }), component: SignIn,
});

function SignIn() {
  const user = useAccount();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => { if (user) void navigate({ to: "/account", replace: true }); }, [user, navigate]);
  async function signIn(provider: "google" | "lovable") {
    setBusy(true); setError("");
    try {
      const result = await lovable.auth.signInWithOAuth(provider, { redirect_uri: `${window.location.origin}/auth` });
      if (result.error) setError("הכניסה לא הושלמה. אפשר לנסות שוב.");
      else if (!result.redirected) await navigate({ to: "/account" });
    } catch { setError("לא ניתן להתחבר כרגע. נסו שוב."); }
    finally { setBusy(false); }
  }
  return <main className="site-canvas relative isolate min-h-screen"><BackgroundArt />
    <div className="mx-auto max-w-6xl px-5 py-6"><Button asChild variant="ghost"><Link to="/"><ArrowRight />חזרה למשרות</Link></Button></div>
    <section className="mx-auto max-w-md px-6 py-14 text-center">
      <p className="font-display text-4xl">TOP<span className="text-primary">6</span></p>
      <ShieldCheck className="mx-auto my-6 size-10 text-primary" />
      <h1 className="font-display text-3xl">האזור האישי</h1>
      <div className="mt-8 space-y-3">
        <Button variant="outline" className="h-12 w-full" disabled={busy} onClick={() => signIn("google")}>
          <svg aria-hidden="true" viewBox="0 0 24 24"><path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"/><path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"/><path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"/></svg>
          המשך עם Google
        </Button>
        <Button variant="outline" className="h-12 w-full" disabled={busy} onClick={() => signIn("lovable")}><LovableMark />המשך עם Lovable</Button>
      </div>
      {error && <p role="alert" className="mt-4 text-sm text-destructive">{error}</p>}
    </section>
  </main>;
}