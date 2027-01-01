import { useEffect, useState, useCallback } from "react";
import {
  Search,
  Terminal,
  Folder,
  FolderGit2,
  Code2,
  Briefcase,
  Award,
  Mail,
  Phone,
  ExternalLink,
  Copy,
  Download,
  Github,
  Linkedin,
  FileText,
  Home,
  Sparkles,
  Network,
} from "lucide-react";
import { toast } from "sonner";
import {
  CommandDialog,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandSeparator,
  CommandShortcut,
} from "@/components/ui/command";
import { EMAIL, PHONE, GITHUB, LINKEDIN } from "@/lib/site";
import { INITIAL_PORTFOLIO_PROJECTS } from "@/lib/portfolio-projects";

export function CommandPalette() {
  const [open, setOpen] = useState(false);

  // Global keydown shortcut: Cmd+K / Ctrl+K
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((prev) => !prev);
      }
    };

    const handleOpenEvent = () => setOpen(true);

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("open-command-palette", handleOpenEvent);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("open-command-palette", handleOpenEvent);
    };
  }, []);

  const runCommand = useCallback((command: () => void) => {
    setOpen(false);
    command();
  }, []);

  const navigateTo = (hashOrUrl: string) => {
    if (hashOrUrl.startsWith("#")) {
      const el = document.getElementById(hashOrUrl.replace("#", ""));
      if (el) {
        el.scrollIntoView({ behavior: "smooth" });
      } else {
        window.location.hash = hashOrUrl;
      }
    } else {
      window.location.href = hashOrUrl;
    }
  };

  const copyToClipboard = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success(`${label} copied to clipboard!`, {
        description: text,
      });
    } catch {
      toast.error(`Could not copy ${label}`);
    }
  };

  const triggerDownloadResume = () => {
    const link = document.createElement("a");
    link.href = "/api/resume";
    link.download = "Piyush_Prasad_Resume.pdf";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("Downloading Piyush's Resume PDF");
  };

  const openAiChat = () => {
    // Open chat panel
    window.dispatchEvent(new CustomEvent("open-ai-chat"));
  };

  return (
    <CommandDialog open={open} onOpenChange={setOpen}>
      <CommandInput placeholder="Type a command or search sections, repositories, tech..." />
      <CommandList className="max-h-[380px] p-2">
        <CommandEmpty>No results found.</CommandEmpty>

        {/* Navigation Group */}
        <CommandGroup heading="Navigation">
          <CommandItem
            onSelect={() => runCommand(() => navigateTo("/#hero"))}
            className="cursor-pointer"
          >
            <Home className="mr-2 h-4 w-4 text-accent" />
            <span>Home / Overview</span>
            <CommandShortcut className="font-mono text-xs">#hero</CommandShortcut>
          </CommandItem>

          <CommandItem
            onSelect={() => runCommand(() => navigateTo("/#projects"))}
            className="cursor-pointer"
          >
            <FolderGit2 className="mr-2 h-4 w-4 text-accent" />
            <span>GitHub Projects (Infrastructure & Automation)</span>
            <CommandShortcut className="font-mono text-xs">#projects</CommandShortcut>
          </CommandItem>

          <CommandItem
            onSelect={() => runCommand(() => navigateTo("/projects"))}
            className="cursor-pointer"
          >
            <FolderGit2 className="mr-2 h-4 w-4 text-accent" />
            <span>All Engineering Projects</span>
            <CommandShortcut className="font-mono text-xs">/projects</CommandShortcut>
          </CommandItem>

          <CommandItem
            onSelect={() => runCommand(() => navigateTo("/projects?status=Production"))}
            className="cursor-pointer"
          >
            <Folder className="mr-2 h-4 w-4 text-accent" />
            <span>Production Deployments</span>
            <CommandShortcut className="font-mono text-xs">Production</CommandShortcut>
          </CommandItem>

          <CommandItem
            onSelect={() => runCommand(() => navigateTo("/projects?category=AWS+Hands-on+Lab"))}
            className="cursor-pointer"
          >
            <Sparkles className="mr-2 h-4 w-4 text-accent" />
            <span>AWS Hands-on Labs</span>
            <CommandShortcut className="font-mono text-xs">AWS Labs</CommandShortcut>
          </CommandItem>

          <CommandItem
            onSelect={() => runCommand(() => navigateTo("/#architecture"))}
            className="cursor-pointer"
          >
            <Network className="mr-2 h-4 w-4 text-accent" />
            <span>Live Infrastructure Status &amp; How It Runs</span>
            <CommandShortcut className="font-mono text-xs">#architecture</CommandShortcut>
          </CommandItem>

          <CommandItem
            onSelect={() => runCommand(() => navigateTo("/architecture"))}
            className="cursor-pointer"
          >
            <Network className="mr-2 h-4 w-4 text-accent" />
            <span>Infrastructure Architecture Explorer</span>
            <CommandShortcut className="font-mono text-xs">/architecture</CommandShortcut>
          </CommandItem>

          <CommandItem
            onSelect={() => runCommand(() => navigateTo("/deployments"))}
            className="cursor-pointer"
          >
            <Terminal className="mr-2 h-4 w-4 text-accent" />
            <span>View Deployment History</span>
            <CommandShortcut className="font-mono text-xs">/deployments</CommandShortcut>
          </CommandItem>

          <CommandItem
            onSelect={() => runCommand(() => navigateTo("/card"))}
            className="cursor-pointer"
          >
            <Sparkles className="mr-2 h-4 w-4 text-accent" />
            <span>Open Digital Business Card</span>
            <CommandShortcut className="font-mono text-xs">/card</CommandShortcut>
          </CommandItem>

          <CommandItem
            onSelect={() => runCommand(() => navigateTo("/recruiter"))}
            className="cursor-pointer"
          >
            <Briefcase className="mr-2 h-4 w-4 text-accent" />
            <span>Open Recruiter View</span>
            <CommandShortcut className="font-mono text-xs">/recruiter</CommandShortcut>
          </CommandItem>

          <CommandItem
            onSelect={() =>
              runCommand(() => {
                window.location.href = "/api/contact/vcard";
              })
            }
            className="cursor-pointer"
          >
            <Download className="mr-2 h-4 w-4 text-accent" />
            <span>Save Contact (Download vCard .vcf)</span>
            <CommandShortcut className="font-mono text-xs">vCard</CommandShortcut>
          </CommandItem>

          <CommandItem
            onSelect={() => runCommand(() => navigateTo("/architecture?mode=simulation"))}
            className="cursor-pointer"
          >
            <Sparkles className="mr-2 h-4 w-4 text-accent" />
            <span>Simulate Infrastructure Failure</span>
            <CommandShortcut className="font-mono text-xs">Simulator</CommandShortcut>
          </CommandItem>

          {[
            { id: "ec2-failure", label: "Simulate EC2 Failure" },
            { id: "db-failure", label: "Simulate Database Failure" },
            { id: "cicd-failure", label: "Simulate Deployment Failure" },
            { id: "high-cpu", label: "Simulate High CPU Utilization" },
            { id: "container-failure", label: "Simulate Container Failure" },
            { id: "ssl-expiration", label: "Simulate SSL Certificate Expiration" },
          ].map((sim) => (
            <CommandItem
              key={sim.id}
              onSelect={() =>
                runCommand(() => navigateTo(`/architecture?mode=simulation&scenario=${sim.id}`))
              }
              className="cursor-pointer"
            >
              <Terminal className="mr-2 h-4 w-4 text-accent" />
              <span>{sim.label}</span>
              <CommandShortcut className="font-mono text-xs">Sim</CommandShortcut>
            </CommandItem>
          ))}

          <CommandItem
            onSelect={() => runCommand(() => navigateTo("/github"))}
            className="cursor-pointer"
          >
            <Github className="mr-2 h-4 w-4 text-accent" />
            <span>GitHub Dashboard & All Repositories</span>
            <CommandShortcut className="font-mono text-xs">/github</CommandShortcut>
          </CommandItem>

          <CommandItem
            onSelect={() => runCommand(() => navigateTo("/#skills"))}
            className="cursor-pointer"
          >
            <Code2 className="mr-2 h-4 w-4 text-accent" />
            <span>Skills & Tech Stack</span>
            <CommandShortcut className="font-mono text-xs">#skills</CommandShortcut>
          </CommandItem>

          <CommandItem
            onSelect={() => runCommand(() => navigateTo("/#experience"))}
            className="cursor-pointer"
          >
            <Briefcase className="mr-2 h-4 w-4 text-accent" />
            <span>Experience & Career Timeline</span>
            <CommandShortcut className="font-mono text-xs">#experience</CommandShortcut>
          </CommandItem>

          <CommandItem
            onSelect={() => runCommand(() => navigateTo("/#certifications"))}
            className="cursor-pointer"
          >
            <Award className="mr-2 h-4 w-4 text-accent" />
            <span>Certifications & Credentials</span>
            <CommandShortcut className="font-mono text-xs">#certifications</CommandShortcut>
          </CommandItem>

          <CommandItem
            onSelect={() => runCommand(() => navigateTo("/blog"))}
            className="cursor-pointer"
          >
            <FileText className="mr-2 h-4 w-4 text-accent" />
            <span>Technical Blog & Learning Center</span>
            <CommandShortcut className="font-mono text-xs">/blog</CommandShortcut>
          </CommandItem>

          <CommandItem
            onSelect={() => runCommand(() => navigateTo("/#contact"))}
            className="cursor-pointer"
          >
            <Mail className="mr-2 h-4 w-4 text-accent" />
            <span>Contact & Get In Touch</span>
            <CommandShortcut className="font-mono text-xs">#contact</CommandShortcut>
          </CommandItem>
        </CommandGroup>

        <CommandSeparator className="my-1" />

        {/* Published Case Studies */}
        <CommandGroup heading="Engineering Case Studies">
          {INITIAL_PORTFOLIO_PROJECTS.filter((p) => p.is_published).map((project) => (
            <CommandItem
              key={project.slug}
              onSelect={() => runCommand(() => navigateTo(`/projects/${project.slug}`))}
              className="cursor-pointer"
            >
              <FolderGit2 className="mr-2 h-4 w-4 text-accent" />
              <div className="flex flex-col">
                <span className="font-medium">{project.title}</span>
                <span className="mono text-xs text-muted-foreground">
                  {project.category} · {project.status}
                </span>
              </div>
            </CommandItem>
          ))}
        </CommandGroup>

        <CommandSeparator className="my-1" />

        {/* Repositories Quick Jump */}
        <CommandGroup heading="GitHub Repositories">
          <CommandItem
            onSelect={() =>
              runCommand(() =>
                window.open("https://github.com/ppiyushhhhh/Kamlesh-Prasad", "_blank"),
              )
            }
            className="cursor-pointer"
          >
            <Terminal className="mr-2 h-4 w-4 text-text-muted" />
            <div className="flex flex-col">
              <span className="font-medium">Kamlesh-Prasad</span>
              <span className="mono text-xs text-muted-foreground">
                AWS EC2 · Nginx · Cloudflare · GitHub Actions
              </span>
            </div>
          </CommandItem>

          <CommandItem
            onSelect={() =>
              runCommand(() => window.open("https://github.com/ppiyushhhhh/onixmall", "_blank"))
            }
            className="cursor-pointer"
          >
            <Terminal className="mr-2 h-4 w-4 text-text-muted" />
            <div className="flex flex-col">
              <span className="font-medium">onixmall</span>
              <span className="mono text-xs text-muted-foreground">
                Prometheus · Grafana · Trivy · UFW · Certbot
              </span>
            </div>
          </CommandItem>

          <CommandItem
            onSelect={() =>
              runCommand(() =>
                window.open("https://github.com/ppiyushhhhh/sentinel-cloud-view", "_blank"),
              )
            }
            className="cursor-pointer"
          >
            <Terminal className="mr-2 h-4 w-4 text-text-muted" />
            <div className="flex flex-col">
              <span className="font-medium">sentinel-cloud-view</span>
              <span className="mono text-xs text-muted-foreground">
                Docker Fleet Telemetry · SQLite · Nginx · PM2
              </span>
            </div>
          </CommandItem>

          <CommandItem
            onSelect={() => runCommand(() => navigateTo("/github"))}
            className="cursor-pointer"
          >
            <Github className="mr-2 h-4 w-4 text-accent" />
            <div className="flex flex-col">
              <span className="font-medium text-accent">
                View All Repositories on GitHub Page →
              </span>
              <span className="mono text-xs text-muted-foreground">
                Search, filter by language, sort, and commits
              </span>
            </div>
          </CommandItem>
        </CommandGroup>

        <CommandSeparator className="my-1" />

        {/* Quick Actions */}
        <CommandGroup heading="Quick Actions & Contacts">
          <CommandItem
            onSelect={() => runCommand(() => copyToClipboard(EMAIL, "Email"))}
            className="cursor-pointer"
          >
            <Copy className="mr-2 h-4 w-4 text-accent" />
            <span>Copy Email Address ({EMAIL})</span>
            <CommandShortcut className="font-mono text-xs">Copy</CommandShortcut>
          </CommandItem>

          <CommandItem
            onSelect={() => runCommand(() => copyToClipboard(PHONE, "Phone"))}
            className="cursor-pointer"
          >
            <Phone className="mr-2 h-4 w-4 text-accent" />
            <span>Copy Phone Number ({PHONE})</span>
            <CommandShortcut className="font-mono text-xs">Copy</CommandShortcut>
          </CommandItem>

          <CommandItem
            onSelect={() => runCommand(triggerDownloadResume)}
            className="cursor-pointer"
          >
            <Download className="mr-2 h-4 w-4 text-accent" />
            <span>Download Resume PDF</span>
            <CommandShortcut className="font-mono text-xs">PDF</CommandShortcut>
          </CommandItem>

          <CommandItem
            onSelect={() => runCommand(() => navigateTo("/resume"))}
            className="cursor-pointer"
          >
            <FileText className="mr-2 h-4 w-4 text-accent" />
            <span>View Interactive Resume Page</span>
            <CommandShortcut className="font-mono text-xs">/resume</CommandShortcut>
          </CommandItem>

          <CommandItem onSelect={() => runCommand(openAiChat)} className="cursor-pointer">
            <Sparkles className="mr-2 h-4 w-4 text-highlight" />
            <span>Ask Piyush's AI Assistant</span>
            <CommandShortcut className="font-mono text-xs">AI Chat</CommandShortcut>
          </CommandItem>
        </CommandGroup>

        <CommandSeparator className="my-1" />

        {/* External Links */}
        <CommandGroup heading="External Links">
          <CommandItem
            onSelect={() => runCommand(() => window.open(GITHUB, "_blank"))}
            className="cursor-pointer"
          >
            <Github className="mr-2 h-4 w-4 text-text-muted" />
            <span>GitHub Profile (github.com/ppiyushhhhh)</span>
            <ExternalLink className="ml-auto h-3 w-3 text-muted-foreground" />
          </CommandItem>

          <CommandItem
            onSelect={() => runCommand(() => window.open(LINKEDIN, "_blank"))}
            className="cursor-pointer"
          >
            <Linkedin className="mr-2 h-4 w-4 text-[#0A66C2]" />
            <span>LinkedIn Profile (linkedin.com/in/ppiyushhhh)</span>
            <ExternalLink className="ml-auto h-3 w-3 text-muted-foreground" />
          </CommandItem>
        </CommandGroup>
      </CommandList>

      {/* Command Palette Keyboard Legend Footer */}
      <div className="flex items-center justify-between border-t border-border bg-surface-muted px-4 py-2.5 text-xs font-mono text-muted-foreground">
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1">
            <kbd className="rounded border border-border bg-surface px-1.5 py-0.5 text-xs shadow-2xs font-semibold">
              ↑↓
            </kbd>{" "}
            Navigate
          </span>
          <span className="flex items-center gap-1">
            <kbd className="rounded border border-border bg-surface px-1.5 py-0.5 text-xs shadow-2xs font-semibold">
              ↵
            </kbd>{" "}
            Select
          </span>
          <span className="flex items-center gap-1">
            <kbd className="rounded border border-border bg-surface px-1.5 py-0.5 text-xs shadow-2xs font-semibold">
              ESC
            </kbd>{" "}
            Close
          </span>
        </div>
        <span className="text-xs text-accent font-medium">PIYUSH PRASAD // CLI</span>
      </div>
    </CommandDialog>
  );
}
