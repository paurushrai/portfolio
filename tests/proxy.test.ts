import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";
import { proxy } from "../proxy";

const ORIGIN = "https://example.test";

function request(path: string): { status: number; location: string | null } {
  const res = proxy(new NextRequest(`${ORIGIN}${path}`));
  return { status: res.status, location: res.headers.get("location") };
}

describe("proxy redirects", () => {
  it.each([
    ["/articles", "/blogs"],
    ["/de/articles", "/de/blogs"],
    ["/projects/fuelbuddy-web", "/projects/fuelbuddy-dubai-web"],
    ["/de/projects/fuelbuddy-web", "/de/projects/fuelbuddy-dubai-web"],
    ["/en", "/"],
    ["/en/about", "/about"],
  ])("should_redirect_permanently_when_path_is_%s", (from, to) => {
    expect(request(from)).toEqual({ status: 308, location: `${ORIGIN}${to}` });
  });

  it.each(["/", "/blogs", "/de/blogs", "/articles-archive", "/projects/metanotes", "/projects/constructor"])(
    "should_not_redirect_when_path_is_%s",
    (path) => {
      expect(request(path)).toEqual({ status: 200, location: null });
    },
  );
});
