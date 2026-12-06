import { useMemo, useState, type FormEvent } from "react";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Globe,
  Info,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  XCircle,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DNS_RECORD_TYPES,
  PRACTICE_DOMAIN,
  RECORD_TYPE_META,
  STARTER_DNS_RECORDS,
  previewDnsName,
  resolveDnsLookup,
  validateDnsRecordInput,
  type DnsFormErrors,
  type DnsRecord,
  type DnsRecordType,
} from "@/lib/dns-playground";

const SELECT_CLASS_NAME =
  "flex h-9 w-full rounded-md border border-input bg-surface px-3 py-1.5 text-base md:text-sm text-text shadow-2xs transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring";

const TYPE_BADGE_STYLES: Record<DnsRecordType, string> = {
  A: "border-accent/30 bg-accent-soft text-accent",
  AAAA: "border-indigo-500/30 bg-indigo-500/10 text-indigo-700",
  CNAME: "border-sky-600/30 bg-sky-500/10 text-sky-700",
  MX: "border-amber-600/30 bg-amber-500/10 text-amber-800",
  TXT: "border-emerald-600/30 bg-emerald-500/10 text-emerald-700",
};

interface ActiveLookupQuery {
  hostname: string;
  type: DnsRecordType;
}

export function DnsPlayground() {
  const [records, setRecords] = useState<DnsRecord[]>(() => [...STARTER_DNS_RECORDS]);

  // Add record form state
  const [recordType, setRecordType] = useState<DnsRecordType>("A");
  const [recordName, setRecordName] = useState("");
  const [recordValue, setRecordValue] = useState("");
  const [recordPriority, setRecordPriority] = useState("10");
  const [recordTtl, setRecordTtl] = useState("300");
  const [formErrors, setFormErrors] = useState<DnsFormErrors>({});
  const [formNotice, setFormNotice] = useState<string | null>(null);

  // Lookup state
  const [lookupInput, setLookupInput] = useState("www");
  const [lookupType, setLookupType] = useState<DnsRecordType>("A");
  const [activeLookup, setActiveLookup] = useState<ActiveLookupQuery>({
    hostname: "www",
    type: "A",
  });

  const typeMeta = RECORD_TYPE_META[recordType];
  const namePreview = previewDnsName(recordName);
  const lookupPreview = previewDnsName(lookupInput);

  const lookupResult = useMemo(
    () => resolveDnsLookup(activeLookup.hostname, activeLookup.type, records),
    [activeLookup.hostname, activeLookup.type, records],
  );

  // Distinct hostnames in current records for quick-fill lookup chips
  const quickLookupHosts = useMemo(() => {
    const hosts = new Set<string>([PRACTICE_DOMAIN, `www.${PRACTICE_DOMAIN}`]);
    for (const rec of records) {
      hosts.add(rec.name);
    }
    return Array.from(hosts);
  }, [records]);

  const handleTypeChange = (nextType: DnsRecordType) => {
    setRecordType(nextType);
    setFormErrors((prev) => ({ ...prev, name: undefined, value: undefined, priority: undefined }));
    setFormNotice(null);
  };

  const handleAddRecord = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormNotice(null);

    const validation = validateDnsRecordInput(
      {
        type: recordType,
        name: recordName,
        value: recordValue,
        priority: recordPriority,
        ttl: recordTtl,
      },
      records,
    );

    if (!validation.valid) {
      setFormErrors(validation.errors);
      return;
    }

    const newRecord: DnsRecord = {
      id: `rec-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      ...validation.record,
    };

    setRecords((prev) => [...prev, newRecord]);
    setFormErrors({});
    setRecordName("");
    setRecordValue("");
    if (recordType === "MX") {
      setRecordPriority("10");
    }
    setFormNotice(`Added ${newRecord.type} record for ${newRecord.name}.`);
  };

  const handleDeleteRecord = (id: string) => {
    setRecords((prev) => prev.filter((r) => r.id !== id));
    setFormNotice(null);
    setFormErrors((prev) => ({ ...prev, name: undefined, value: undefined }));
  };

  const handleResetDemo = () => {
    setRecords([...STARTER_DNS_RECORDS]);
    setRecordType("A");
    setRecordName("");
    setRecordValue("");
    setRecordPriority("10");
    setRecordTtl("300");
    setFormErrors({});
    setFormNotice("Demo reset to the starter records.");
    setLookupInput("www");
    setLookupType("A");
    setActiveLookup({ hostname: "www", type: "A" });
  };

  const handleRunLookup = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setActiveLookup({
      hostname: lookupInput,
      type: lookupType,
    });
  };

  const handleQuickLookup = (host: string) => {
    setLookupInput(host);
    setActiveLookup({
      hostname: host,
      type: lookupType,
    });
  };

  return (
    <div
      className="my-6 border border-border bg-surface shadow-2xs rounded-xs overflow-hidden"
      aria-label="Try DNS Records interactive playground"
    >
      {/* Top Playground Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-surface-muted/70 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xs border border-accent/30 bg-accent/10 text-accent">
            <Globe className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="mono text-xs font-bold uppercase tracking-wider text-text">
                Try DNS Records
              </span>
              <Badge variant="outline" className="font-mono text-xs bg-surface border-border text-accent">
                {PRACTICE_DOMAIN}
              </Badge>
            </div>
            <p className="text-xs text-text-muted mt-0.5">
              All records are simulated locally — changes only affect this demo.
            </p>
          </div>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleResetDemo}
          className="bg-surface border-border text-text hover:border-accent hover:text-accent hover:bg-surface-muted/50"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Reset demo</span>
        </Button>
      </div>

      <div className="p-4 sm:p-6 space-y-6">
        {/* Guided Exercise */}
        <div className="border-l-4 border-accent bg-accent/5 px-4 py-3 rounded-r-xs">
          <div className="flex items-start gap-2.5">
            <Info className="h-4 w-4 text-accent shrink-0 mt-0.5" />
            <div className="text-sm text-text leading-relaxed">
              <span className="mono text-xs font-bold uppercase tracking-wide text-accent mr-2">
                Guided Exercise:
              </span>
              <span>
                Add an <strong className="font-mono">A</strong> record named{" "}
                <code className="font-mono font-semibold text-accent">app</code> with the value{" "}
                <code className="font-mono font-semibold">192.0.2.25</code>, then look up{" "}
                <code className="font-mono font-semibold">app.example.test</code>.
              </span>
            </div>
          </div>
        </div>

        {/* Add Record Form */}
        <section aria-labelledby="dns-add-heading" className="border border-border bg-surface-muted/35 p-4 sm:p-5 rounded-xs space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 id="dns-add-heading" className="text-base font-bold text-text">
              Add a DNS record
            </h3>
            <span className="text-xs font-mono text-text-muted">
              Zone: <strong className="text-text">{PRACTICE_DOMAIN}</strong>
            </span>
          </div>

          {/* Type Helper Callout */}
          <div className="border border-border bg-surface px-3.5 py-2.5 rounded-xs text-xs text-text-muted flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1.5">
            <span>
              <strong className="font-mono text-accent">{typeMeta.type}:</strong>{" "}
              {typeMeta.explanation}
            </span>
            <span className="font-mono text-text shrink-0">
              Example: <code className="bg-surface-muted px-1.5 py-0.5 rounded-2xs">{typeMeta.example}</code>
            </span>
          </div>

          <form onSubmit={handleAddRecord} noValidate className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-start">
              {/* Type */}
              <div className="sm:col-span-4 space-y-1.5">
                <Label htmlFor="dns-record-type" className="text-xs font-semibold text-text">
                  Type
                </Label>
                <select
                  id="dns-record-type"
                  value={recordType}
                  onChange={(e) => handleTypeChange(e.target.value as DnsRecordType)}
                  className={SELECT_CLASS_NAME}
                >
                  {DNS_RECORD_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>

              {/* Name */}
              <div className="sm:col-span-8 space-y-1.5">
                <Label htmlFor="dns-record-name" className="text-xs font-semibold text-text">
                  Name
                </Label>
                <Input
                  id="dns-record-name"
                  type="text"
                  value={recordName}
                  onChange={(e) => {
                    setRecordName(e.target.value);
                    if (formErrors.name) {
                      setFormErrors((prev) => ({ ...prev, name: undefined }));
                    }
                  }}
                  placeholder="@, www, app, or mail"
                  aria-invalid={Boolean(formErrors.name)}
                  aria-describedby={
                    formErrors.name ? "dns-record-name-error" : "dns-record-name-preview"
                  }
                  className={`bg-surface font-mono ${
                    formErrors.name ? "border-danger focus-visible:ring-danger" : ""
                  }`}
                />
                <p id="dns-record-name-preview" className="text-xs text-text-muted font-mono break-all">
                  {recordName.trim() ? (
                    <>
                      Full hostname:{" "}
                      <span className="text-text font-semibold">{namePreview}</span>
                    </>
                  ) : (
                    <>
                      Preview: <span className="text-text">@</span> &rarr; {PRACTICE_DOMAIN}
                    </>
                  )}
                </p>
                {formErrors.name && (
                  <p
                    id="dns-record-name-error"
                    role="alert"
                    className="text-xs text-danger font-medium flex items-start gap-1"
                  >
                    <AlertCircle className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                    <span>{formErrors.name}</span>
                  </p>
                )}
              </div>

              {/* Value */}
              <div className={`${recordType === "MX" ? "sm:col-span-6" : "sm:col-span-8"} space-y-1.5`}>
                <Label htmlFor="dns-record-value" className="text-xs font-semibold text-text">
                  Value
                </Label>
                <Input
                  id="dns-record-value"
                  type="text"
                  value={recordValue}
                  onChange={(e) => {
                    setRecordValue(e.target.value);
                    if (formErrors.value) {
                      setFormErrors((prev) => ({ ...prev, value: undefined }));
                    }
                  }}
                  placeholder={typeMeta.placeholder}
                  aria-invalid={Boolean(formErrors.value)}
                  aria-describedby={formErrors.value ? "dns-record-value-error" : undefined}
                  className={`bg-surface font-mono ${
                    formErrors.value ? "border-danger focus-visible:ring-danger" : ""
                  }`}
                />
                {formErrors.value && (
                  <p
                    id="dns-record-value-error"
                    role="alert"
                    className="text-xs text-danger font-medium flex items-start gap-1"
                  >
                    <AlertCircle className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                    <span>{formErrors.value}</span>
                  </p>
                )}
              </div>

              {/* Priority (MX only) */}
              {recordType === "MX" && (
                <div className="sm:col-span-3 space-y-1.5">
                  <Label htmlFor="dns-record-priority" className="text-xs font-semibold text-text">
                    Priority
                  </Label>
                  <Input
                    id="dns-record-priority"
                    type="number"
                    min={0}
                    max={65535}
                    step={1}
                    value={recordPriority}
                    onChange={(e) => {
                      setRecordPriority(e.target.value);
                      if (formErrors.priority) {
                        setFormErrors((prev) => ({ ...prev, priority: undefined }));
                      }
                    }}
                    aria-invalid={Boolean(formErrors.priority)}
                    aria-describedby={formErrors.priority ? "dns-record-priority-error" : undefined}
                    className={`bg-surface font-mono ${
                      formErrors.priority ? "border-danger focus-visible:ring-danger" : ""
                    }`}
                  />
                  {formErrors.priority && (
                    <p
                      id="dns-record-priority-error"
                      role="alert"
                      className="text-xs text-danger font-medium flex items-start gap-1"
                    >
                      <AlertCircle className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                      <span>{formErrors.priority}</span>
                    </p>
                  )}
                </div>
              )}

              {/* TTL (seconds) */}
              <div className={`${recordType === "MX" ? "sm:col-span-3" : "sm:col-span-4"} space-y-1.5`}>
                <Label htmlFor="dns-record-ttl" className="text-xs font-semibold text-text">
                  TTL (seconds)
                </Label>
                <Input
                  id="dns-record-ttl"
                  type="number"
                  min={1}
                  max={604800}
                  step={1}
                  value={recordTtl}
                  onChange={(e) => {
                    setRecordTtl(e.target.value);
                    if (formErrors.ttl) {
                      setFormErrors((prev) => ({ ...prev, ttl: undefined }));
                    }
                  }}
                  aria-invalid={Boolean(formErrors.ttl)}
                  aria-describedby={formErrors.ttl ? "dns-record-ttl-error" : undefined}
                  className={`bg-surface font-mono ${
                    formErrors.ttl ? "border-danger focus-visible:ring-danger" : ""
                  }`}
                />
                {formErrors.ttl && (
                  <p
                    id="dns-record-ttl-error"
                    role="alert"
                    className="text-xs text-danger font-medium flex items-start gap-1"
                  >
                    <AlertCircle className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                    <span>{formErrors.ttl}</span>
                  </p>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <div className="min-h-[20px]">
                {formNotice && (
                  <p role="status" className="text-xs text-emerald-700 font-medium flex items-center gap-1.5">
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                    <span>{formNotice}</span>
                  </p>
                )}
              </div>
              <Button type="submit" className="bg-accent text-text-on-accent hover:bg-accent-hover">
                <Plus className="h-4 w-4" />
                <span>Add record</span>
              </Button>
            </div>
          </form>
        </section>

        {/* DNS Zone Records Table */}
        <section aria-labelledby="dns-records-table-heading" className="space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 id="dns-records-table-heading" className="text-base font-bold text-text">
              Current DNS records
            </h3>
            <span className="text-xs font-mono text-text-muted">
              {records.length} {records.length === 1 ? "record" : "records"} active in demo
            </span>
          </div>

          <div className="border border-border bg-surface rounded-xs overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-surface-muted hover:bg-surface-muted border-b border-border">
                  <TableHead className="mono text-xs font-bold text-text px-3 py-2.5 whitespace-nowrap">
                    Type
                  </TableHead>
                  <TableHead className="mono text-xs font-bold text-text px-3 py-2.5 whitespace-nowrap">
                    Name
                  </TableHead>
                  <TableHead className="mono text-xs font-bold text-text px-3 py-2.5 whitespace-nowrap">
                    Value
                  </TableHead>
                  <TableHead className="mono text-xs font-bold text-text px-3 py-2.5 whitespace-nowrap">
                    TTL (seconds)
                  </TableHead>
                  <TableHead className="mono text-xs font-bold text-text px-3 py-2.5 text-right whitespace-nowrap">
                    Action
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {records.length === 0 ? (
                  <TableRow className="hover:bg-transparent">
                    <TableCell colSpan={5} className="p-6 text-center text-sm text-text-muted">
                      No DNS records in this demo zone. Add a record above or click{" "}
                      <strong>Reset demo</strong>.
                    </TableCell>
                  </TableRow>
                ) : (
                  records.map((record) => (
                    <TableRow key={record.id} className="border-b border-border hover:bg-surface-muted/40">
                      <TableCell className="px-3 py-2.5 align-middle whitespace-nowrap">
                        <span
                          className={`inline-flex items-center rounded-2xs border px-2 py-0.5 font-mono text-xs font-bold ${TYPE_BADGE_STYLES[record.type]}`}
                        >
                          {record.type}
                        </span>
                      </TableCell>
                      <TableCell className="px-3 py-2.5 align-middle font-mono text-xs sm:text-sm font-semibold text-text break-all min-w-[140px]">
                        {record.name}
                      </TableCell>
                      <TableCell className="px-3 py-2.5 align-middle font-mono text-xs sm:text-sm text-text break-all min-w-[160px]">
                        {record.type === "MX" ? (
                          <span className="inline-flex flex-wrap items-center gap-1.5">
                            <span className="inline-flex items-center rounded-2xs border border-amber-600/30 bg-amber-500/10 px-1.5 py-0.5 text-xs font-semibold text-amber-800">
                              Priority {record.priority ?? 10}
                            </span>
                            <span>{record.value}</span>
                          </span>
                        ) : (
                          record.value
                        )}
                      </TableCell>
                      <TableCell className="px-3 py-2.5 align-middle font-mono text-xs sm:text-sm text-text-muted whitespace-nowrap">
                        {record.ttl}
                      </TableCell>
                      <TableCell className="px-3 py-2.5 align-middle text-right whitespace-nowrap">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => handleDeleteRecord(record.id)}
                          aria-label={`Delete ${record.type} record for ${record.name} (${record.value})`}
                          className="h-8 border-border bg-surface text-text-muted hover:border-danger hover:text-danger hover:bg-danger/5"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>Delete</span>
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </section>

        {/* Try a Lookup Section */}
        <section
          aria-labelledby="dns-lookup-heading"
          className="border border-border bg-surface-muted/35 p-4 sm:p-5 rounded-xs space-y-4"
        >
          <div className="space-y-1">
            <h3 id="dns-lookup-heading" className="text-base font-bold text-text">
              Try a lookup
            </h3>
            <p className="text-xs sm:text-sm text-text-muted">
              Ask the simulated resolver what your current demo records return for a hostname and record type.
            </p>
          </div>

          <form onSubmit={handleRunLookup} noValidate className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
              <div className="sm:col-span-7 space-y-1.5">
                <Label htmlFor="dns-lookup-hostname" className="text-xs font-semibold text-text">
                  Hostname
                </Label>
                <Input
                  id="dns-lookup-hostname"
                  type="text"
                  value={lookupInput}
                  onChange={(e) => setLookupInput(e.target.value)}
                  placeholder="e.g. www, @, or app.example.test"
                  className="bg-surface font-mono"
                />
              </div>

              <div className="sm:col-span-2 space-y-1.5">
                <Label htmlFor="dns-lookup-type" className="text-xs font-semibold text-text">
                  Query type
                </Label>
                <select
                  id="dns-lookup-type"
                  value={lookupType}
                  onChange={(e) => {
                    const nextType = e.target.value as DnsRecordType;
                    setLookupType(nextType);
                    setActiveLookup({ hostname: lookupInput, type: nextType });
                  }}
                  className={SELECT_CLASS_NAME}
                >
                  {DNS_RECORD_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-3">
                <Button
                  type="submit"
                  className="w-full bg-accent text-text-on-accent hover:bg-accent-hover"
                >
                  <Search className="h-4 w-4" />
                  <span>Run lookup</span>
                </Button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs text-text-muted">
              <span className="font-mono">
                Querying:{" "}
                <strong className="text-text">{lookupInput.trim() ? lookupPreview : PRACTICE_DOMAIN}</strong>
              </span>
              <span className="text-border">•</span>
              <span>Quick try:</span>
              {quickLookupHosts.map((host) => (
                <button
                  key={host}
                  type="button"
                  onClick={() => handleQuickLookup(host)}
                  className="font-mono text-xs border border-border bg-surface px-2 py-0.5 rounded-2xs text-text hover:border-accent hover:text-accent transition-colors cursor-pointer"
                >
                  {host}
                </button>
              ))}
            </div>
          </form>

          {/* Lookup Answer Box */}
          <div
            aria-live="polite"
            className={`border p-4 rounded-xs bg-surface space-y-2.5 ${
              lookupResult.status === "resolved" || lookupResult.status === "external_cname"
                ? "border-emerald-500/40"
                : lookupResult.status === "loop" || lookupResult.status === "invalid"
                  ? "border-rose-500/40"
                  : "border-amber-500/40"
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                {lookupResult.status === "resolved" || lookupResult.status === "external_cname" ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                ) : lookupResult.status === "loop" || lookupResult.status === "invalid" ? (
                  <XCircle className="h-4 w-4 text-rose-600 shrink-0" />
                ) : (
                  <AlertCircle className="h-4 w-4 text-amber-600 shrink-0" />
                )}
                <span className="mono text-xs font-bold uppercase tracking-wide text-text">
                  {lookupResult.queryType} lookup for{" "}
                  <span className="lowercase">{lookupResult.queryHost || "(empty)"}</span>
                </span>
              </div>

              <span
                className={`mono text-xs font-bold px-2 py-0.5 rounded-2xs border ${
                  lookupResult.status === "resolved" || lookupResult.status === "external_cname"
                    ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700"
                    : lookupResult.status === "loop" || lookupResult.status === "invalid"
                      ? "border-rose-500/30 bg-rose-500/10 text-rose-700"
                      : "border-amber-500/30 bg-amber-500/10 text-amber-800"
                }`}
              >
                {lookupResult.status === "resolved"
                  ? "Resolved"
                  : lookupResult.status === "external_cname"
                    ? "External Alias"
                    : lookupResult.status === "loop"
                      ? "Alias Loop"
                      : lookupResult.status === "invalid"
                        ? "Invalid Hostname"
                        : "No Match"}
              </span>
            </div>

            <p className="text-sm font-semibold text-text leading-relaxed">
              {lookupResult.summary}
            </p>

            {lookupResult.steps.length > 0 && (
              <ol className="space-y-1.5 border-t border-border/70 pt-2.5 text-xs sm:text-sm text-text-muted">
                {lookupResult.steps.map((step, index) => (
                  <li key={index} className="flex items-start gap-2">
                    <ArrowRight className="h-3.5 w-3.5 text-accent shrink-0 mt-1" />
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            )}

            {lookupResult.hint && (
              <p className="text-xs text-text-muted bg-surface-muted/70 border border-border px-3 py-2 rounded-2xs">
                <strong>Tip:</strong> {lookupResult.hint}
              </p>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
