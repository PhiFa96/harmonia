import { accessServer } from './handler.ts';
Deno.serve(accessServer((key) => Deno.env.get(key)));
