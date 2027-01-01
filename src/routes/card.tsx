import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  FileText,
  Github,
  Linkedin,
  Mail,
  MapPin,
  Phone,
  QrCode,
  Share2,
  UserPlus,
} from "lucide-react";
import { toast } from "sonner";

import { Navigation } from "@/components/portfolio/Navigation";
import { Footer } from "@/components/portfolio/Footer";
import { CommandPalette } from "@/components/portfolio/CommandPalette";
import { AskPiyushAI } from "@/components/portfolio/AskPiyushAI";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { GITHUB, LINKEDIN, PHONE, SITE_URL } from "@/lib/site";
import brandLogo from "@/assets/piyush-logo.png";

const CARD_URL = `${SITE_URL}/card`;

const CARD_TECHS = [
  { name: "AWS", src: "/tech-logos/aws.svg" },
  { name: "Microsoft Azure", src: "/tech-logos/azure.svg" },
  { name: "Linux", src: "/tech-logos/linux.svg" },
  { name: "Terraform", src: "/tech-logos/terraform.svg" },
  { name: "Docker", src: "/tech-logos/docker.svg" },
  { name: "Kubernetes", src: "/tech-logos/kubernetes.svg" },
  { name: "GitHub", src: "/tech-logos/github.svg" },
];

export const Route = createFileRoute("/card")({
  head: () => ({
    meta: [
      { title: "Piyush Prasad | Digital Business Card" },
      {
        name: "description",
        content:
          "Connect with Piyush Prasad, Cloud & DevOps Engineer. Save contact vCard, scan QR code, or view portfolio and résumé.",
      },
      { property: "og:type", content: "profile" },
      { property: "og:title", content: "Piyush Prasad | Digital Business Card" },
      {
        property: "og:description",
        content:
          "Connect with Piyush Prasad, Cloud & DevOps Engineer. Save contact vCard, scan QR code, or view portfolio and résumé.",
      },
      { property: "og:url", content: `${SITE_URL}/card` },
      { property: "og:image", content: `${SITE_URL}/og/portfolio-preview-v2.png` },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "Piyush Prasad | Digital Business Card" },
      {
        name: "twitter:description",
        content:
          "Connect with Piyush Prasad, Cloud & DevOps Engineer. Save contact vCard, scan QR code, or view portfolio and résumé.",
      },
      { name: "twitter:image", content: `${SITE_URL}/og/portfolio-preview-v2.png` },
    ],
    links: [{ rel: "canonical", href: `${SITE_URL}/card` }],
  }),
  component: DigitalBusinessCardPage,
});

function DigitalBusinessCardPage() {
  const [qrDataUrl, setQrDataUrl] = useState<string>("");
  const [qrSvg, setQrSvg] = useState<string>("");
  const [copied, setCopied] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [downloadingCard, setDownloadingCard] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const QRCode = await import("qrcode");
        const [pngUrl, svgText] = await Promise.all([
          QRCode.toDataURL(CARD_URL, {
            width: 512,
            margin: 4,
            errorCorrectionLevel: "M",
            color: { dark: "#141414", light: "#FFFFFF" },
          }),
          QRCode.toString(CARD_URL, {
            type: "svg",
            margin: 4,
            errorCorrectionLevel: "M",
            color: { dark: "#141414", light: "#FFFFFF" },
          }),
        ]);
        if (active) {
          setQrDataUrl(pngUrl);
          setQrSvg(svgText);
        }
      } catch {
        // fallback silently
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(CARD_URL);
      setCopied(true);
      toast.success("Card link copied.");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Could not copy link");
    }
  };

  const handleShare = async () => {
    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share({
          title: "Piyush Prasad | Cloud & DevOps Engineer",
          text: "Explore my professional profile, cloud engineering projects and contact details.",
          url: CARD_URL,
        });
        return;
      } catch (err) {
        if ((err as Error)?.name === "AbortError") return;
      }
    }
    setShareOpen(true);
  };

  const handleDownloadQrPng = () => {
    if (!qrDataUrl) return;
    const a = document.createElement("a");
    a.href = qrDataUrl;
    a.download = "Piyush-Prasad-QR.png";
    a.click();
  };

  const handleDownloadQrSvg = () => {
    if (!qrSvg) return;
    const blob = new Blob([qrSvg], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "Piyush-Prasad-QR.svg";
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadCardImage = async (orientation: "landscape" | "portrait") => {
    if (downloadingCard) return;
    setDownloadingCard(true);
    try {
      const width = orientation === "landscape" ? 1200 : 1080;
      const height = orientation === "landscape" ? 630 : 1350;
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      // Background
      ctx.fillStyle = "#FAF9F6";
      ctx.fillRect(0, 0, width, height);

      // Subtle border
      ctx.strokeStyle = "#E4E4DF";
      ctx.lineWidth = 4;
      ctx.strokeRect(24, 24, width - 48, height - 48);

      // Typography
      ctx.fillStyle = "#141414";
      ctx.font = "bold 56px Georgia, serif";
      ctx.fillText("Piyush Prasad", 72, orientation === "landscape" ? 160 : 480);

      ctx.fillStyle = "#2454FF";
      ctx.font = "bold 30px Inter, sans-serif";
      ctx.fillText("Cloud & DevOps Engineer", 72, orientation === "landscape" ? 215 : 535);

      ctx.fillStyle = "#575D68";
      ctx.font = "22px Inter, sans-serif";
      ctx.fillText("Navi Mumbai, Maharashtra, India", 72, orientation === "landscape" ? 265 : 585);
      ctx.fillText(
        "piyush@piyushprasad.in · www.piyushprasad.in",
        72,
        orientation === "landscape" ? 310 : 630,
      );

      // Draw QR code if ready
      if (qrDataUrl) {
        const qrImg = new Image();
        qrImg.src = qrDataUrl;
        await new Promise((res) => {
          qrImg.onload = res;
          qrImg.onerror = res;
        });
        const qrSize = orientation === "landscape" ? 200 : 280;
        const qrX = orientation === "landscape" ? width - qrSize - 80 : (width - qrSize) / 2;
        const qrY = orientation === "landscape" ? height - qrSize - 80 : height - qrSize - 120;
        ctx.fillStyle = "#FFFFFF";
        ctx.fillRect(qrX - 12, qrY - 12, qrSize + 24, qrSize + 24);
        ctx.drawImage(qrImg, qrX, qrY, qrSize, qrSize);
      }

      const dataUrl = canvas.toDataURL("image/png");
      const a = document.createElement("a");
      a.href = dataUrl;
      a.download =
        orientation === "landscape"
          ? "Piyush-Prasad-Business-Card.png"
          : "Piyush-Prasad-Business-Card-Portrait.png";
      a.click();
    } finally {
      setDownloadingCard(false);
    }
  };

  return (
    <div className="relative min-h-screen bg-background text-text selection:bg-accent selection:text-text-on-accent">
      <Navigation />

      <main className="relative z-10 pt-28 pb-24 px-4 sm:px-6">
        <div className="mx-auto max-w-[520px]">
          <div className="rounded-[12px] border border-border bg-surface p-6 sm:p-8 shadow-sm space-y-6">
            {/* Top Branding + Portrait */}
            <div className="flex items-start justify-between gap-4">
              <img src={brandLogo} alt="Piyush Prasad" className="h-8 w-auto object-contain" />
              <span className="mono text-[11px] font-semibold uppercase tracking-widest text-text-muted">
                Digital Card
              </span>
            </div>

            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5">
              <div className="h-28 w-24 shrink-0 overflow-hidden rounded-[10px] border-2 border-[#141414] bg-surface">
                <img
                  src="/images/piyush-prasad-portrait.jpg"
                  alt="Piyush Prasad"
                  className="h-full w-full object-cover object-top"
                />
              </div>

              <div className="text-center sm:text-left">
                <h1 className="font-serif text-3xl font-normal tracking-tight text-text">
                  Piyush Prasad
                </h1>
                <p className="text-sm sm:text-base font-semibold text-accent mt-0.5">
                  Cloud &amp; DevOps Engineer
                </p>
                <p className="mt-1 inline-flex items-center gap-1.5 text-xs text-text-muted">
                  <MapPin className="h-3.5 w-3.5 text-accent shrink-0" />
                  <span>Navi Mumbai, Maharashtra, India</span>
                </p>
                <p className="mt-2.5 text-xs sm:text-sm text-text-muted leading-relaxed">
                  Building and automating cloud infrastructure, deployment pipelines and monitoring
                  systems.
                </p>
              </div>
            </div>

            {/* 7 Technology Logos */}
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-1">
              {CARD_TECHS.map((tech) => (
                <div
                  key={tech.name}
                  title={tech.name}
                  aria-label={tech.name}
                  className="flex h-9 w-9 items-center justify-center rounded-[8px] border border-border bg-surface-muted p-1.5"
                >
                  <img src={tech.src} alt={tech.name} className="h-full w-full object-contain" />
                </div>
              ))}
            </div>

            {/* Primary & Secondary Actions */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <a
                href="/api/contact/vcard"
                download="Piyush-Prasad.vcf"
                className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-[6px] bg-accent px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-accent-hover transition-colors"
              >
                <UserPlus className="h-4 w-4" />
                <span>Save Contact</span>
              </a>
              <button
                type="button"
                onClick={handleShare}
                className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-[6px] border border-border bg-surface px-3.5 py-2 text-xs sm:text-sm font-semibold text-text hover:border-accent hover:text-accent transition-colors cursor-pointer"
              >
                <Share2 className="h-4 w-4" />
                <span>Share Card</span>
              </button>
              <Link
                to="/resume"
                className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-[6px] border border-border bg-surface px-3.5 py-2 text-xs sm:text-sm font-semibold text-text hover:border-accent hover:text-accent transition-colors"
              >
                <FileText className="h-4 w-4" />
                <span>View Résumé</span>
              </Link>
            </div>

            {/* Contact Links */}
            <div className="space-y-2 border-t border-border pt-4 text-xs sm:text-sm">
              <a
                href="mailto:piyush@piyushprasad.in"
                className="flex items-center justify-between rounded-[8px] border border-border bg-surface-muted/50 px-3.5 py-2.5 hover:border-accent transition-colors"
              >
                <span className="flex items-center gap-2 font-medium text-text">
                  <Mail className="h-4 w-4 text-accent" />
                  <span>piyush@piyushprasad.in</span>
                </span>
                <ExternalLink className="h-3.5 w-3.5 text-text-muted" />
              </a>
              <a
                href={`tel:${PHONE.replace(/\s+/g, "")}`}
                className="flex items-center justify-between rounded-[8px] border border-border bg-surface-muted/50 px-3.5 py-2.5 hover:border-accent transition-colors"
              >
                <span className="flex items-center gap-2 font-medium text-text">
                  <Phone className="h-4 w-4 text-accent" />
                  <span>{PHONE}</span>
                </span>
                <ExternalLink className="h-3.5 w-3.5 text-text-muted" />
              </a>
              <div className="grid grid-cols-3 gap-2 pt-1">
                <a
                  href={LINKEDIN}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 rounded-[8px] border border-border bg-surface px-3 py-2 text-xs font-semibold text-text hover:border-accent hover:text-accent transition-colors"
                >
                  <Linkedin className="h-3.5 w-3.5" />
                  <span>LinkedIn</span>
                </a>
                <a
                  href={GITHUB}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 rounded-[8px] border border-border bg-surface px-3 py-2 text-xs font-semibold text-text hover:border-accent hover:text-accent transition-colors"
                >
                  <Github className="h-3.5 w-3.5" />
                  <span>GitHub</span>
                </a>
                <Link
                  to="/"
                  className="inline-flex items-center justify-center gap-1.5 rounded-[8px] border border-border bg-surface px-3 py-2 text-xs font-semibold text-text hover:border-accent hover:text-accent transition-colors"
                >
                  <span>Portfolio</span>
                </Link>
              </div>
            </div>

            {/* QR Code Area */}
            <div className="border-t border-border pt-5 flex flex-col items-center text-center space-y-3">
              <div className="rounded-[10px] border border-border bg-white p-3">
                {qrDataUrl ? (
                  <img
                    src={qrDataUrl}
                    alt="QR code for https://www.piyushprasad.in/card"
                    className="h-40 w-40 object-contain"
                  />
                ) : (
                  <div className="flex h-40 w-40 items-center justify-center text-text-muted">
                    <QrCode className="h-8 w-8 animate-pulse" />
                  </div>
                )}
              </div>
              <p className="text-xs text-text-muted">Scan to view my digital business card.</p>
              <div className="mono text-xs font-semibold text-text">www.piyushprasad.in</div>

              <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={handleDownloadQrPng}
                  disabled={!qrDataUrl}
                  className="mono inline-flex items-center gap-1 rounded-[6px] border border-border bg-surface px-2.5 py-1.5 text-[11px] font-semibold text-text hover:border-accent cursor-pointer disabled:opacity-50"
                >
                  <Download className="h-3 w-3" />
                  <span>QR PNG</span>
                </button>
                <button
                  type="button"
                  onClick={handleDownloadQrSvg}
                  disabled={!qrSvg}
                  className="mono inline-flex items-center gap-1 rounded-[6px] border border-border bg-surface px-2.5 py-1.5 text-[11px] font-semibold text-text hover:border-accent cursor-pointer disabled:opacity-50"
                >
                  <Download className="h-3 w-3" />
                  <span>QR SVG</span>
                </button>
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="mono inline-flex items-center gap-1 rounded-[6px] border border-border bg-surface px-2.5 py-1.5 text-[11px] font-semibold text-text hover:border-accent cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="h-3 w-3 text-emerald-600" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" />
                      <span>Copy Card Link</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => handleDownloadCardImage("landscape")}
                  disabled={downloadingCard}
                  className="mono inline-flex items-center gap-1 rounded-[6px] border border-border bg-surface px-2.5 py-1.5 text-[11px] font-semibold text-text hover:border-accent cursor-pointer disabled:opacity-50"
                >
                  <Download className="h-3 w-3" />
                  <span>Card PNG</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Fallback Share Dialog */}
      <Dialog open={shareOpen} onOpenChange={setShareOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Share Digital Business Card</DialogTitle>
            <DialogDescription>
              Share Piyush Prasad&apos;s contact card via your preferred app.
            </DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-1 gap-2 pt-2 text-xs sm:text-sm">
            <button
              type="button"
              onClick={handleCopyLink}
              className="flex items-center justify-between rounded-[6px] border border-border bg-surface px-3.5 py-2.5 font-semibold hover:border-accent cursor-pointer"
            >
              <span>Copy Link</span>
              <Copy className="h-4 w-4 text-accent" />
            </button>
            <a
              href={`https://wa.me/?text=${encodeURIComponent(`Piyush Prasad — Cloud & DevOps Engineer: ${CARD_URL}`)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between rounded-[6px] border border-border bg-surface px-3.5 py-2.5 font-semibold hover:border-accent"
            >
              <span>WhatsApp</span>
              <ExternalLink className="h-4 w-4 text-accent" />
            </a>
            <a
              href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(CARD_URL)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between rounded-[6px] border border-border bg-surface px-3.5 py-2.5 font-semibold hover:border-accent"
            >
              <span>LinkedIn</span>
              <ExternalLink className="h-4 w-4 text-accent" />
            </a>
            <a
              href={`mailto:?subject=${encodeURIComponent("Piyush Prasad | Cloud & DevOps Engineer")}&body=${encodeURIComponent(`Digital Business Card: ${CARD_URL}`)}`}
              className="flex items-center justify-between rounded-[6px] border border-border bg-surface px-3.5 py-2.5 font-semibold hover:border-accent"
            >
              <span>Email</span>
              <Mail className="h-4 w-4 text-accent" />
            </a>
          </div>
        </DialogContent>
      </Dialog>

      <Footer />
      <CommandPalette />
      <AskPiyushAI />
    </div>
  );
}
