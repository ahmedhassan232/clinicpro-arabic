import { MetadataRoute } from "next";
import { PRODUCTS, SPECIALTIES, SOLUTIONS, BLOG, CASES } from "@/lib/content";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = "https://clinicpro.eg";
  const static_ = ["", "/about", "/contact", "/book-demo", "/faq", "/pricing", "/pricing/compare", "/pricing/faq", "/product", "/specialties", "/solutions", "/blog", "/case-studies", "/integrations", "/security", "/privacy", "/terms", "/refund-policy", "/support", "/help-center", "/careers", "/partners", "/download", "/download/doctor", "/download/patient", "/login", "/register"];
  const urls: MetadataRoute.Sitemap = static_.map((p) => ({ url: base + p, lastModified: new Date() }));
  PRODUCTS.forEach((p) => urls.push({ url: `${base}/product/${p.slug}` }));
  SPECIALTIES.forEach((s) => urls.push({ url: `${base}/specialties/${s.slug}` }));
  SOLUTIONS.forEach((s) => urls.push({ url: `${base}/solutions/${s.slug}` }));
  BLOG.forEach((b) => urls.push({ url: `${base}/blog/${b.slug}` }));
  CASES.forEach((c) => urls.push({ url: `${base}/case-studies/${c.slug}` }));
  return urls;
}
