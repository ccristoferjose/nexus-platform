"use client";

import { useEffect } from "react";
import { track } from "./tracking";

/** Emits `service_view` once when an individual service page is shown. */
export function TrackServiceView({
  serviceCategory,
  serviceType,
}: {
  serviceCategory: string;
  serviceType: string;
}) {
  useEffect(() => {
    track("service_view", { service_category: serviceCategory, service_type: serviceType });
  }, [serviceCategory, serviceType]);
  return null;
}
