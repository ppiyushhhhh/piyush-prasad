export type DnsRecordType = "A" | "AAAA" | "CNAME" | "MX" | "TXT";

export interface DnsRecord {
  id: string;
  type: DnsRecordType;
  name: string;
  value: string;
  ttl: number;
  priority?: number;
}

export interface RecordTypeInfo {
  type: DnsRecordType;
  label: string;
  explanation: string;
  example: string;
  placeholder: string;
}

export const PRACTICE_DOMAIN = "example.test";

export const DNS_RECORD_TYPES: DnsRecordType[] = ["A", "AAAA", "CNAME", "MX", "TXT"];

export const RECORD_TYPE_META: Record<DnsRecordType, RecordTypeInfo> = {
  A: {
    type: "A",
    label: "A (IPv4 Address)",
    explanation: "Connects a hostname directly to an IPv4 server address.",
    example: "192.0.2.25",
    placeholder: "e.g. 192.0.2.25",
  },
  AAAA: {
    type: "AAAA",
    label: "AAAA (IPv6 Address)",
    explanation: "Connects a hostname to a 128-bit IPv6 server address.",
    example: "2001:db8::10",
    placeholder: "e.g. 2001:db8::10",
  },
  CNAME: {
    type: "CNAME",
    label: "CNAME (Canonical Name)",
    explanation: "Aliases a subdomain to another domain name instead of an IP address.",
    example: "example.test",
    placeholder: "e.g. example.test",
  },
  MX: {
    type: "MX",
    label: "MX (Mail Exchange)",
    explanation: "Routes incoming email for a hostname to a mail server (lower priority goes first).",
    example: "mail.example.test (priority 10)",
    placeholder: "e.g. mail.example.test",
  },
  TXT: {
    type: "TXT",
    label: "TXT (Text)",
    explanation: "Stores text notes used for domain verification and email security like SPF.",
    example: "v=spf1 include:_spf.example.test ~all",
    placeholder: "e.g. v=spf1 -all",
  },
};

export const STARTER_DNS_RECORDS: DnsRecord[] = [
  {
    id: "starter-root-a",
    type: "A",
    name: PRACTICE_DOMAIN,
    value: "192.0.2.10",
    ttl: 300,
  },
  {
    id: "starter-www-cname",
    type: "CNAME",
    name: `www.${PRACTICE_DOMAIN}`,
    value: PRACTICE_DOMAIN,
    ttl: 300,
  },
];

const STANDARD_LABEL_REGEX = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/;
const UNDERSCORE_LABEL_REGEX = /^[a-z0-9_](?:[a-z0-9_-]{0,61}[a-z0-9_])?$/;

export type NormalizeNameResult =
  | { ok: true; fqdn: string; isRoot: boolean }
  | { ok: false; error: string };

/**
 * Normalizes @, short subdomain labels (e.g. "www", "app"), or full example.test hostnames.
 */
export function normalizeDnsName(
  rawInput: string,
  options?: { allowUnderscore?: boolean },
): NormalizeNameResult {
  const trimmed = rawInput.trim().toLowerCase().replace(/\.+$/, "");

  if (!trimmed) {
    return {
      ok: false,
      error: `Enter @ for ${PRACTICE_DOMAIN} or a short name like app or www.`,
    };
  }

  if (trimmed === "@" || trimmed === PRACTICE_DOMAIN) {
    return { ok: true, fqdn: PRACTICE_DOMAIN, isRoot: true };
  }

  if (trimmed.includes("@")) {
    return {
      ok: false,
      error: "Use @ by itself for the root domain, or enter a subdomain like app or mail.",
    };
  }

  const fqdn = trimmed.endsWith(`.${PRACTICE_DOMAIN}`) ? trimmed : `${trimmed}.${PRACTICE_DOMAIN}`;

  if (fqdn.length > 253) {
    return { ok: false, error: "Hostname is too long (maximum 253 characters)." };
  }

  const labels = fqdn.split(".");
  const labelPattern = options?.allowUnderscore ? UNDERSCORE_LABEL_REGEX : STANDARD_LABEL_REGEX;

  for (const label of labels) {
    if (!label) {
      return { ok: false, error: "Hostname cannot contain empty segments or consecutive dots." };
    }
    if (!labelPattern.test(label)) {
      return {
        ok: false,
        error:
          "Use letters, numbers, and hyphens between dots (labels cannot start or end with a hyphen).",
      };
    }
  }

  return { ok: true, fqdn, isRoot: fqdn === PRACTICE_DOMAIN };
}

/**
 * Returns a preview FQDN while the reader types without forcing errors on an empty field.
 */
export function previewDnsName(rawInput: string): string {
  const trimmed = rawInput.trim().toLowerCase().replace(/\.+$/, "");
  if (!trimmed || trimmed === "@" || trimmed === PRACTICE_DOMAIN) {
    return PRACTICE_DOMAIN;
  }
  return trimmed.endsWith(`.${PRACTICE_DOMAIN}`) ? trimmed : `${trimmed}.${PRACTICE_DOMAIN}`;
}

export function isValidIpv4(value: string): boolean {
  const parts = value.trim().split(".");
  if (parts.length !== 4) return false;
  return parts.every((part) => {
    if (!/^(?:0|[1-9]\d{0,2})$/.test(part)) return false;
    const num = Number(part);
    return num >= 0 && num <= 255;
  });
}

export function isValidIpv6(value: string): boolean {
  const addr = value.trim().toLowerCase();
  if (!addr || !/^[0-9a-f:]+$/.test(addr)) return false;

  const doubleColonParts = addr.split("::");
  if (doubleColonParts.length > 2) return false;

  const isHextet = (group: string) => /^[0-9a-f]{1,4}$/.test(group);

  if (doubleColonParts.length === 2) {
    const [leftRaw, rightRaw] = doubleColonParts;
    if (leftRaw.startsWith(":") || rightRaw.endsWith(":")) return false;
    const left = leftRaw ? leftRaw.split(":") : [];
    const right = rightRaw ? rightRaw.split(":") : [];
    if (left.some((g) => !isHextet(g)) || right.some((g) => !isHextet(g))) {
      return false;
    }
    return left.length + right.length < 8;
  }

  const groups = addr.split(":");
  return groups.length === 8 && groups.every(isHextet);
}

export function normalizeHostnameTarget(value: string): string {
  return value.trim().toLowerCase().replace(/\.+$/, "");
}

export function isValidHostnameTarget(value: string): boolean {
  const clean = normalizeHostnameTarget(value);
  if (!clean || clean.length > 253) return false;
  if (isValidIpv4(clean) || clean.includes(":")) return false;
  const labels = clean.split(".");
  if (labels.length < 2) return false;
  return labels.every((label) => STANDARD_LABEL_REGEX.test(label));
}

export interface DnsFormInput {
  type: DnsRecordType;
  name: string;
  value: string;
  priority: string;
  ttl: string;
}

export interface DnsFormErrors {
  name?: string;
  value?: string;
  priority?: string;
  ttl?: string;
}

export function validateDnsRecordInput(
  input: DnsFormInput,
  existingRecords: DnsRecord[],
): { valid: true; record: Omit<DnsRecord, "id"> } | { valid: false; errors: DnsFormErrors } {
  const errors: DnsFormErrors = {};

  const normalizedName = normalizeDnsName(input.name, {
    allowUnderscore: input.type === "TXT",
  });
  if (!normalizedName.ok) {
    errors.name = normalizedName.error;
  }

  const rawValue = input.value.trim();
  let normalizedValue = rawValue;

  switch (input.type) {
    case "A": {
      if (!isValidIpv4(rawValue)) {
        errors.value = "Enter a valid IPv4 address with 4 numbers from 0–255 (e.g. 192.0.2.25).";
      }
      break;
    }
    case "AAAA": {
      if (!isValidIpv6(rawValue)) {
        errors.value = "Enter a valid IPv6 address (e.g. 2001:db8::10).";
      } else {
        normalizedValue = rawValue.toLowerCase();
      }
      break;
    }
    case "CNAME": {
      const target = normalizeHostnameTarget(rawValue);
      if (!target) {
        errors.value = "Enter a target domain name (e.g. example.test).";
      } else if (isValidIpv4(target) || target.includes(":")) {
        errors.value = "CNAME values must be a domain name (like example.test), not an IP address.";
      } else if (!isValidHostnameTarget(target)) {
        errors.value = "Enter a valid target domain name (e.g. example.test or cdn.example.net).";
      } else if (normalizedName.ok && target === normalizedName.fqdn) {
        errors.value = "A CNAME record cannot point to itself.";
      } else {
        normalizedValue = target;
      }
      break;
    }
    case "MX": {
      const target = normalizeHostnameTarget(rawValue);
      if (!target) {
        errors.value = "Enter a mail server hostname (e.g. mail.example.test).";
      } else if (isValidIpv4(target) || target.includes(":")) {
        errors.value = "MX targets must be a mail server hostname, not an IP address.";
      } else if (!isValidHostnameTarget(target)) {
        errors.value = "Enter a valid mail server hostname (e.g. mail.example.test).";
      } else {
        normalizedValue = target;
      }
      break;
    }
    case "TXT": {
      const stripped = rawValue.replace(/^"(.*)"$/, "$1").trim();
      if (!stripped) {
        errors.value = "Enter text content for the TXT record (e.g. v=spf1 -all).";
      } else if (stripped.length > 512) {
        errors.value = "TXT value must be 512 characters or fewer.";
      } else {
        normalizedValue = stripped;
      }
      break;
    }
  }

  let priorityNum: number | undefined;
  if (input.type === "MX") {
    const trimmedPriority = input.priority.trim();
    if (!/^\d+$/.test(trimmedPriority)) {
      errors.priority = "Enter a whole number priority from 0 to 65535 (e.g. 10).";
    } else {
      const parsed = Number(trimmedPriority);
      if (parsed < 0 || parsed > 65535) {
        errors.priority = "Priority must be between 0 and 65535.";
      } else {
        priorityNum = parsed;
      }
    }
  }

  const trimmedTtl = input.ttl.trim();
  let ttlNum = 300;
  if (!/^\d+$/.test(trimmedTtl)) {
    errors.ttl = "Enter TTL as a whole number of seconds (e.g. 300).";
  } else {
    const parsedTtl = Number(trimmedTtl);
    if (parsedTtl < 1 || parsedTtl > 604800) {
      errors.ttl = "TTL must be between 1 and 604800 seconds.";
    } else {
      ttlNum = parsedTtl;
    }
  }

  if (normalizedName.ok) {
    const fqdn = normalizedName.fqdn;

    if (input.type === "CNAME") {
      if (normalizedName.isRoot) {
        errors.name =
          "CNAME records cannot be created on the root domain (@ / example.test). Use an A record for root or a subdomain like www.";
      } else {
        const conflictingRecord = existingRecords.find((r) => r.name === fqdn);
        if (conflictingRecord) {
          errors.name =
            conflictingRecord.type === "CNAME"
              ? `CNAME conflict: ${fqdn} already has a CNAME pointing to ${conflictingRecord.value}.`
              : `CNAME conflict: ${fqdn} already has a ${conflictingRecord.type} record. A hostname with a CNAME cannot share its name with other records.`;
        }
      }
    } else {
      const existingCname = existingRecords.find(
        (r) => r.name === fqdn && r.type === "CNAME",
      );
      if (existingCname) {
        errors.name = `CNAME conflict: ${fqdn} already has a CNAME pointing to ${existingCname.value}. Delete the CNAME first to add a ${input.type} record.`;
      }
    }

    if (!errors.value && !errors.name) {
      const isExactDuplicate = existingRecords.some((r) => {
        if (r.type !== input.type || r.name !== fqdn) return false;
        if (input.type === "TXT") {
          return r.value === normalizedValue;
        }
        if (input.type === "MX") {
          return r.value.toLowerCase() === normalizedValue.toLowerCase() && r.priority === priorityNum;
        }
        return r.value.toLowerCase() === normalizedValue.toLowerCase();
      });

      if (isExactDuplicate) {
        errors.value = `Duplicate record: this exact ${input.type} record already exists for ${fqdn}.`;
      }
    }
  }

  if (Object.keys(errors).length > 0 || !normalizedName.ok) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    record: {
      type: input.type,
      name: normalizedName.fqdn,
      value: normalizedValue,
      ttl: ttlNum,
      ...(priorityNum !== undefined ? { priority: priorityNum } : {}),
    },
  };
}

export interface LookupResult {
  status: "resolved" | "not_found" | "loop" | "external_cname" | "invalid";
  queryHost: string;
  queryType: DnsRecordType;
  summary: string;
  steps: string[];
  matchedRecords: DnsRecord[];
  hint?: string;
}

function formatMatchedValues(records: DnsRecord[]): string {
  return records
    .map((r) => (r.type === "MX" ? `${r.value} (priority ${r.priority ?? 10})` : r.value))
    .join(", ");
}

/**
 * Resolves a simulated DNS query against the current demo zone records.
 * Follows CNAME chains, catches alias loops, and explains each step in plain English.
 */
export function resolveDnsLookup(
  rawHostname: string,
  queryType: DnsRecordType,
  records: DnsRecord[],
): LookupResult {
  const normalized = normalizeDnsName(rawHostname, { allowUnderscore: true });
  if (!normalized.ok) {
    return {
      status: "invalid",
      queryHost: rawHostname.trim(),
      queryType,
      summary: normalized.error,
      steps: [],
      matchedRecords: [],
    };
  }

  const queryHost = normalized.fqdn;

  if (queryType === "CNAME") {
    const cnameMatches = records.filter((r) => r.name === queryHost && r.type === "CNAME");
    if (cnameMatches.length > 0) {
      const target = cnameMatches[0];
      return {
        status: "resolved",
        queryHost,
        queryType,
        summary: `${queryHost} is an alias (CNAME) pointing to ${target.value}.`,
        steps: [
          `Looked up CNAME for ${queryHost} and found ${target.value} (TTL ${target.ttl}s).`,
        ],
        matchedRecords: cnameMatches,
      };
    }

    const otherTypes = Array.from(
      new Set(records.filter((r) => r.name === queryHost).map((r) => r.type)),
    );
    return {
      status: "not_found",
      queryHost,
      queryType,
      summary: `No CNAME record found for ${queryHost}.`,
      steps: [`Checked ${queryHost} for a CNAME record, but none exists in the demo zone.`],
      matchedRecords: [],
      hint:
        otherTypes.length > 0
          ? `${queryHost} has ${otherTypes.join(", ")} record(s) directly — try querying ${otherTypes[0]} instead.`
          : undefined,
    };
  }

  const steps: string[] = [];
  const visited = new Set<string>([queryHost]);
  let currentHost = queryHost;
  const maxHops = 8;

  for (let hop = 0; hop < maxHops; hop++) {
    let directMatches = records.filter((r) => r.name === currentHost && r.type === queryType);
    if (queryType === "MX") {
      directMatches = [...directMatches].sort((a, b) => (a.priority ?? 10) - (b.priority ?? 10));
    }

    if (directMatches.length > 0) {
      const valueList = formatMatchedValues(directMatches);
      if (steps.length > 0) {
        steps.push(
          `Step ${steps.length + 1}: Looked up ${queryType} for ${currentHost} and found ${valueList} (TTL ${directMatches[0].ttl}s).`,
        );
        return {
          status: "resolved",
          queryHost,
          queryType,
          summary: `${queryHost} resolves to ${valueList} (after following CNAME to ${currentHost}).`,
          steps,
          matchedRecords: directMatches,
        };
      }

      const singularPlural =
        directMatches.length === 1
          ? `${queryType === "A" || queryType === "AAAA" ? "an" : "a"} ${queryType} record`
          : `${directMatches.length} ${queryType} records`;

      steps.push(
        `Step 1: Found ${singularPlural} directly on ${currentHost}: ${valueList} (TTL ${directMatches[0].ttl}s).`,
      );

      return {
        status: "resolved",
        queryHost,
        queryType,
        summary: `${queryHost} resolves directly to ${valueList}.`,
        steps,
        matchedRecords: directMatches,
        hint:
          queryType === "MX" && directMatches.length > 1
            ? "Mail servers try the lowest priority number first."
            : directMatches.length > 1 && (queryType === "A" || queryType === "AAAA")
              ? "Multiple IP records are all returned so traffic can be shared across servers."
              : undefined,
      };
    }

    const cnameRecord = records.find((r) => r.name === currentHost && r.type === "CNAME");
    if (cnameRecord) {
      const nextTarget = normalizeHostnameTarget(cnameRecord.value);
      steps.push(
        `Step ${steps.length + 1}: ${currentHost} has a CNAME record pointing to ${nextTarget} (TTL ${cnameRecord.ttl}s). Following the alias…`,
      );

      if (visited.has(nextTarget)) {
        const chain = [...visited, nextTarget].join(" → ");
        return {
          status: "loop",
          queryHost,
          queryType,
          summary: `Alias loop detected! ${currentHost} points back to ${nextTarget}, which was already visited.`,
          steps: [
            ...steps,
            `Stopped at ${nextTarget}: loop detected (${chain}). A CNAME chain must eventually reach a real destination record.`,
          ],
          matchedRecords: [],
          hint: "Break the loop by editing or deleting one of the CNAME records so it points to a host with an A/AAAA record.",
        };
      }

      const isInsideZone =
        nextTarget === PRACTICE_DOMAIN || nextTarget.endsWith(`.${PRACTICE_DOMAIN}`);
      if (!isInsideZone) {
        return {
          status: "external_cname",
          queryHost,
          queryType,
          summary: `${queryHost} aliases to external domain ${nextTarget} via CNAME.`,
          steps: [
            ...steps,
            `Resolution stops here because ${nextTarget} is outside this simulated ${PRACTICE_DOMAIN} zone.`,
          ],
          matchedRecords: [cnameRecord],
          hint: `In the real world, a DNS resolver would query the nameservers for ${nextTarget} next.`,
        };
      }

      visited.add(nextTarget);
      currentHost = nextTarget;
      continue;
    }

    const otherTypes = Array.from(
      new Set(records.filter((r) => r.name === currentHost).map((r) => r.type)),
    );

    if (steps.length > 0) {
      steps.push(
        `Step ${steps.length + 1}: Checked ${currentHost} for ${queryType} records, but none exist.`,
      );
      return {
        status: "not_found",
        queryHost,
        queryType,
        summary: `No match: followed CNAME to ${currentHost}, but ${currentHost} has no ${queryType} record.`,
        steps,
        matchedRecords: [],
        hint:
          otherTypes.length > 0
            ? `${currentHost} has ${otherTypes.join(", ")} record(s) instead.`
            : `Add an ${queryType} record for ${currentHost} to complete the chain.`,
      };
    }

    return {
      status: "not_found",
      queryHost,
      queryType,
      summary: `No match: there is no ${queryType} record (or CNAME alias) for ${queryHost}.`,
      steps: [`Checked the demo zone for ${queryHost} (${queryType}), and no matching record exists.`],
      matchedRecords: [],
      hint:
        otherTypes.length > 0
          ? `${queryHost} currently has ${otherTypes.join(", ")} record(s).`
          : undefined,
    };
  }

  return {
    status: "loop",
    queryHost,
    queryType,
    summary: `Lookup stopped after ${maxHops} CNAME hops to prevent an endless chain.`,
    steps,
    matchedRecords: [],
  };
}
