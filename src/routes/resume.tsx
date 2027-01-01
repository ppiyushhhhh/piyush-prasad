import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";

export const Route = createFileRoute("/resume")({
  head: () => ({
    meta: [
      { title: "Resume & Engineering Experience | Piyush Prasad" },
      {
        name: "description",
        content:
          "Professional resume and engineering background of Piyush Prasad, highlighting hands-on expertise in AWS architectures, Linux administration, and CI/CD automation.",
      },
      { property: "og:title", content: "Resume & Engineering Experience | Piyush Prasad" },
      {
        property: "og:description",
        content:
          "Professional resume and engineering background of Piyush Prasad, highlighting hands-on expertise in AWS architectures, Linux administration, and CI/CD automation.",
      },
      { property: "og:url", content: "https://www.piyushprasad.in/resume" },
      { property: "og:type", content: "profile" },
      { property: "og:image", content: "https://www.piyushprasad.in/og/og-resume.png" },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      {
        property: "og:image:alt",
        content: "Piyush Prasad — Curriculum Vitae & Engineering Experience",
      },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "Resume & Engineering Experience | Piyush Prasad" },
      {
        name: "twitter:description",
        content:
          "Professional resume and engineering background of Piyush Prasad, highlighting hands-on expertise in AWS architectures, Linux administration, and CI/CD automation.",
      },
      { name: "twitter:image", content: "https://www.piyushprasad.in/og/og-resume.png" },
      {
        name: "twitter:image:alt",
        content: "Piyush Prasad — Curriculum Vitae & Engineering Experience",
      },
      { name: "robots", content: "index, follow" },
    ],
    links: [
      { rel: "canonical", href: "https://www.piyushprasad.in/resume" },
      // Kick off the PDF fetch in parallel with the JS bundle so the viewer
      // has bytes ready the moment it mounts.
      {
        rel: "preload",
        as: "fetch",
        href: "/api/resume",
        type: "application/pdf",
        crossOrigin: "anonymous",
      },
    ],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "DigitalDocument",
          name: "Piyush Prasad — Resume",
          description: "Resume of Piyush Prasad, Cloud & DevOps Engineer.",
          url: "https://www.piyushprasad.in/resume",
          encodingFormat: "application/pdf",
          author: {
            "@type": "Person",
            name: "Piyush Prasad",
            url: "https://www.piyushprasad.in",
          },
        }),
      },
    ],
  }),

  component: ResumeViewer,
});

function ResumeViewer() {
  const [loaded, setLoaded] = useState(false);
  const [showSummary, setShowSummary] = useState(false);

  // Safety net: some browsers (Firefox, mobile Safari) don't reliably fire
  // `onLoad` on <object>/<iframe> when rendering a PDF via the built-in
  // viewer, so the spinner could hang forever. Hide it after a short window.
  useEffect(() => {
    const t = setTimeout(() => setLoaded(true), 1500);
    return () => clearTimeout(t);
  }, []);

  return (
    <div
      className="fixed inset-0 bg-[#1a1a1a] flex flex-col h-[100dvh]"
      onContextMenu={(e) => e.preventDefault()}
    >
      <header className="flex items-center justify-between gap-3 border-b border-white/10 bg-black px-4 py-3 text-white sm:px-6 print:hidden">
        <h1 className="min-w-0 truncate font-mono text-[10px] font-normal uppercase tracking-widest sm:text-[11px]">
          Piyush Prasad — Resume
        </h1>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setShowSummary((prev) => !prev)}
            aria-expanded={showSummary}
            className="rounded border border-white/20 bg-white/10 px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-white hover:bg-white/20 transition-colors cursor-pointer"
          >
            {showSummary ? "PDF View" : "Recruiter Summary"}
          </button>
          {showSummary && (
            <button
              type="button"
              onClick={() => window.print()}
              className="rounded border border-white/20 bg-white/10 px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-white hover:bg-white/20 transition-colors cursor-pointer"
            >
              Print
            </button>
          )}
          <span className="font-mono text-[9px] uppercase tracking-wider text-white/75 sm:text-[10px]">
            View Only
          </span>
        </div>
      </header>
      {showSummary ? (
        <main className="flex-1 overflow-y-auto bg-[#FAF9F6] text-[#141414] p-6 sm:p-10 print:p-0">
          <div className="mx-auto max-w-3xl space-y-6 rounded-xl border border-[#E4E4DF] bg-white p-6 sm:p-8 shadow-xs print:border-0 print:shadow-none">
            <div className="border-b border-[#E4E4DF] pb-4">
              <h2 className="text-2xl font-bold tracking-tight">Piyush Prasad</h2>
              <p className="text-sm font-semibold text-[#2454FF] mt-0.5">
                Cloud &amp; DevOps Engineer · Navi Mumbai, India
              </p>
              <p className="text-xs text-[#575D68] mt-2">
                Portfolio: https://www.piyushprasad.in · GitHub: github.com/ppiyushhhhh ·
                Recruitment: piyush@piyushprasad.in
              </p>
            </div>

            <section>
              <h3 className="font-mono text-xs font-bold uppercase tracking-widest text-[#2454FF] mb-2">
                Summary
              </h3>
              <p className="text-sm text-[#141414]/90 leading-relaxed">
                Cloud &amp; DevOps Engineer building and automating AWS cloud infrastructure, CI/CD
                pipelines, and containerized applications using Terraform, Docker, GitHub Actions,
                Prometheus, and Grafana.
              </p>
            </section>

            <section>
              <h3 className="font-mono text-xs font-bold uppercase tracking-widest text-[#2454FF] mb-2">
                Experience
              </h3>
              <div className="space-y-2 text-sm">
                <div>
                  <div className="font-semibold">
                    Runtime Solutions — Junior Cloud Engineer &amp; IT Office Assistant
                  </div>
                  <div className="text-xs text-[#575D68]">
                    Google Workspace administration, domain/DNS &amp; hosting management, Windows
                    server patching, and infrastructure documentation.
                  </div>
                </div>
              </div>
            </section>

            <section>
              <h3 className="font-mono text-xs font-bold uppercase tracking-widest text-[#2454FF] mb-2">
                Core Technologies
              </h3>
              <p className="text-sm text-[#141414]/90">
                AWS (EC2, S3, IAM, VPC, CloudWatch), Terraform, Linux (Ubuntu), Bash, Docker,
                Kubernetes, GitHub Actions, Nginx, Prometheus, Grafana, PostgreSQL, MySQL, Trivy,
                UFW &amp; Certbot SSL.
              </p>
            </section>
          </div>
        </main>
      ) : (
        <div className="relative flex-1 min-h-0 overflow-hidden">
          {!loaded && (
            <div
              className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-[#1a1a1a] text-white/70"
              role="status"
              aria-live="polite"
            >
              <div className="h-8 w-8 animate-spin rounded-full border-2 border-white/20 border-t-white/80" />
              <div className="font-mono text-[10px] uppercase tracking-widest text-white/75">
                Loading resume…
              </div>
            </div>
          )}
          <object
            data="/api/resume#toolbar=0&navpanes=0&scrollbar=0&view=FitH"
            type="application/pdf"
            className="w-full h-full border-0 block"
            aria-label="Piyush Prasad Resume"
            onLoad={() => setLoaded(true)}
          >
            <iframe
              src="/api/resume#toolbar=0&navpanes=0&scrollbar=0&view=FitH"
              title="Piyush Prasad Resume"
              className="w-full h-full border-0 block"
              onLoad={() => setLoaded(true)}
            />
          </object>
        </div>
      )}
    </div>
  );
}
