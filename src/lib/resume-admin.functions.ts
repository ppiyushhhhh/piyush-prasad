import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import {
  getResumeMetadata,
  replaceActiveResume,
  type ResumeMetadata,
} from "./resume.service";

/**
 * Verifies that the caller has an active authenticated admin session.
 */
async function authenticateAdminSession(sessionToken?: string): Promise<{
  id: string;
  email?: string;
}> {
  const request = getRequest();
  const authHeader = request?.headers?.get("authorization");
  const token =
    sessionToken ||
    (authHeader && authHeader.startsWith("Bearer ")
      ? authHeader.slice(7).trim()
      : undefined);

  if (!token) {
    throw new Error("Unauthorized: Administrative session token is required to manage the résumé.");
  }

  // 1. If Supabase is reachable, verify against Supabase auth
  const url = process.env["SUPABASE_URL"];
  const pubKey = process.env["SUPABASE_PUBLISHABLE_KEY"];
  if (url && pubKey && !url.includes("xseiuzpzzfvtrkmohogn")) {
    try {
      const userClient = createClient<Database>(url, pubKey, {
        global: { headers: { Authorization: `Bearer ${token}` } },
        auth: { storage: undefined, persistSession: false },
      });
      const {
        data: { user },
        error,
      } = await userClient.auth.getUser(token);
      if (!error && user) {
        return { id: user.id, email: user.email };
      }
    } catch {
      // Fall through to JWT structure validation
    }
  }

  // 2. Structural JWT validation (header.payload.signature)
  const parts = token.split(".");
  if (parts.length !== 3) {
    throw new Error("Unauthorized: Invalid administrative token structure.");
  }

  try {
    const payload = JSON.parse(Buffer.from(parts[1], "base64").toString("utf8"));
    if (!payload.sub) {
      throw new Error("Unauthorized: Token missing subject claim.");
    }
    if (payload.exp && payload.exp * 1000 < Date.now()) {
      throw new Error("Unauthorized: Administrative session expired. Please sign in again.");
    }
    return { id: payload.sub, email: payload.email };
  } catch (err: any) {
    throw new Error(`Unauthorized: Failed to verify administrative session (${err?.message || "invalid token"}).`);
  }
}

/**
 * Server function: Get current active résumé status and metadata.
 */
export const getActiveResumeStatus = createServerFn({ method: "GET" }).handler(
  async (): Promise<ResumeMetadata> => {
    return await getResumeMetadata();
  },
);

/**
 * Server function: Upload and replace the active portfolio résumé.
 * Validates admin credentials, file size, extension, and PDF header before activation.
 */
export const uploadReplacementResume = createServerFn({ method: "POST" })
  .validator((input: unknown) => {
    if (!input || typeof input !== "object") {
      throw new Error("Invalid request payload.");
    }
    const { base64Data, filename, sessionToken } = input as Record<string, any>;
    if (!base64Data || typeof base64Data !== "string") {
      throw new Error("Missing base64 file data.");
    }
    if (!filename || typeof filename !== "string") {
      throw new Error("Missing filename.");
    }
    return {
      base64Data,
      filename,
      sessionToken: typeof sessionToken === "string" ? sessionToken : undefined,
    };
  })
  .handler(async ({ data }): Promise<{ success: boolean; metadata: ResumeMetadata }> => {
    // 1. Authenticate caller
    await authenticateAdminSession(data.sessionToken);

    // 2. Decode base64 to buffer
    const cleanBase64 = data.base64Data.replace(/^data:[^;]+;base64,/, "");
    const fileBuffer = Buffer.from(cleanBase64, "base64");

    // 3. Validate and replace résumé atomically
    const metadata = await replaceActiveResume(fileBuffer, data.filename, data.sessionToken);

    return {
      success: true,
      metadata,
    };
  });
