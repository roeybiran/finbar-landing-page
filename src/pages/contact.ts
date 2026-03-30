import type { APIRoute } from "astro";

export const GET: APIRoute = () =>
  Response.redirect("/help#contact-us", 302);
