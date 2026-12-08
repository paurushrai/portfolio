import { describe, expect, it } from "vitest";
import { navDirection } from "./nav-direction";

describe("navDirection", () => {
  it("should_go_forward_when_target_is_later_in_nav", () => {
    expect(navDirection("/", "/about")).toBe("forward");
    expect(navDirection("/about", "/blogs")).toBe("forward");
  });

  it("should_go_back_when_target_is_earlier_in_nav", () => {
    expect(navDirection("/contact", "/projects")).toBe("back");
    expect(navDirection("/projects", "/")).toBe("back");
  });

  it("should_use_section_order_when_leaving_a_detail_page", () => {
    expect(navDirection("/blogs/post", "/about")).toBe("back");
    expect(navDirection("/projects/metanotes", "/contact")).toBe("forward");
  });

  it("should_go_forward_when_going_deeper_or_to_a_sibling", () => {
    expect(navDirection("/projects", "/projects/metanotes")).toBe("forward");
    expect(navDirection("/projects/a", "/projects/b")).toBe("forward");
  });

  it("should_go_back_when_going_up_within_a_section", () => {
    expect(navDirection("/de/projects/metanotes", "/de/projects")).toBe("back");
  });

  it("should_ignore_locale_prefix_and_query_when_present", () => {
    expect(navDirection("/ja/blogs?tag=x", "/ja/about#top")).toBe("back");
  });

  it("should_rank_off_nav_pages_last_when_not_in_nav", () => {
    expect(navDirection("/contact", "/privacy")).toBe("forward");
    expect(navDirection("/privacy", "/")).toBe("back");
  });
});
