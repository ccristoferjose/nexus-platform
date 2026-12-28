import { describe, expect, it } from "vitest";
import { mainNavigation } from "@/config/navigation";
import { customerSegments } from "@/content/segments";
import {
  getServiceById,
  getServicesByCategory,
  serviceCategories,
  services,
} from "@/content/services";

function unique<T>(values: T[]): boolean {
  return new Set(values).size === values.length;
}

describe("service catalogue", () => {
  it("has the three confirmed categories and eight services", () => {
    expect(serviceCategories.map((c) => c.slug)).toEqual(["contabilidad", "asesoria", "gestiones"]);
    expect(services).toHaveLength(8);
  });

  it("gives every service a unique id, analytics id and SEO metadata", () => {
    expect(unique(services.map((s) => s.id))).toBe(true);
    expect(unique(services.map((s) => s.analyticsId))).toBe(true);
    expect(unique(services.map((s) => s.seo.title))).toBe(true);
    expect(unique(services.map((s) => s.seo.description))).toBe(true);
  });

  it("keeps ids consistent with category and slug", () => {
    for (const service of services) {
      expect(service.id).toBe(`${service.category}/${service.slug}`);
      expect(service.slug).toMatch(/^[a-z0-9-]+$/);
      expect(service.analyticsId).toMatch(/^[a-z0-9_]+$/);
    }
  });

  it("keeps meta descriptions within search-result length", () => {
    const all = [...services, ...serviceCategories];
    for (const entry of all) {
      expect(entry.seo.description.length, entry.seo.title).toBeGreaterThanOrEqual(70);
      expect(entry.seo.description.length, entry.seo.title).toBeLessThanOrEqual(170);
      expect(entry.seo.title.length, entry.seo.title).toBeLessThanOrEqual(65);
    }
  });

  it("provides complete page content for every service", () => {
    for (const service of services) {
      expect(service.overview.length, service.id).toBeGreaterThan(0);
      expect(service.audience.length, service.id).toBeGreaterThan(0);
      expect(service.problems.length, service.id).toBeGreaterThan(0);
      expect(service.benefits.length, service.id).toBeGreaterThan(0);
      expect(service.process.length, service.id).toBeGreaterThan(1);
    }
  });

  it("links related services to existing services other than itself", () => {
    for (const service of services) {
      expect(service.related.length, service.id).toBeGreaterThan(0);
      for (const id of service.related) {
        expect(id, service.id).not.toBe(service.id);
        expect(getServiceById(id), `${service.id} -> ${id}`).toBeDefined();
      }
    }
  });

  it("has services in every category", () => {
    for (const category of serviceCategories) {
      expect(getServicesByCategory(category.slug).length).toBeGreaterThan(0);
    }
  });
});

describe("customer segments", () => {
  it("reference existing services", () => {
    for (const segment of customerSegments) {
      for (const id of segment.services) expect(getServiceById(id), id).toBeDefined();
    }
  });
});

describe("navigation", () => {
  it("hides the blog link while no article is published", () => {
    expect(mainNavigation.map((item) => item.label)).toEqual([
      "Inicio",
      "Nosotros",
      "Servicios",
      "Contacto",
    ]);
  });
});
