declare const Deno: {
  readonly args: string[];
  exit(code?: number): never;
  env: { get(name: string): string | undefined };
  test(name: string, fn: () => void | Promise<void>): void;
  serve(handler: (request: Request) => Promise<Response>): unknown;
};
