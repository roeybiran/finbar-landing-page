import type { APIRoute } from "astro";
import { serveFile } from "../release/r2";

export const prerender = false;

export const GET: APIRoute = ({ request }) => serveFile(request, "appcast.xml");
