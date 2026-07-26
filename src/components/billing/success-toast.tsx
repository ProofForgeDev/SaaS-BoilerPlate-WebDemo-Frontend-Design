"use client";

import * as React from "react";
import { toast } from "sonner";

/**
 * Reads the `?status=success` query param on mount and fires a success toast.
 * Uses window.location (not useSearchParams) to avoid a Suspense boundary.
 * Strips the param from the URL after firing so reloads don't re-toast.
 */
export function BillingSuccessToast() {
  React.useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const status = params.get("status");
    if (status === "success") {
      toast.success("Subscription updated!", {
        description: "Your plan change is now active.",
      });
    } else if (status === "canceled") {
      toast.info("Checkout was canceled.", {
        description: "No changes were made to your subscription.",
      });
    }
    if (status) {
      const url = new URL(window.location.href);
      url.searchParams.delete("status");
      window.history.replaceState({}, "", url.toString());
    }
  }, []);

  return null;
}
