import { describe, expect, it, afterEach } from "vitest";

import { isProposalDemoMode } from "@/lib/proposal/demo-mode";

describe("isProposalDemoMode", () => {
  const originalDemo = process.env.PROPOSAL_DEMO_MODE;
  const originalVercel = process.env.VERCEL;

  afterEach(() => {
    if (originalDemo === undefined) {
      delete process.env.PROPOSAL_DEMO_MODE;
    } else {
      process.env.PROPOSAL_DEMO_MODE = originalDemo;
    }
    if (originalVercel === undefined) {
      delete process.env.VERCEL;
    } else {
      process.env.VERCEL = originalVercel;
    }
  });

  it("PROPOSAL_DEMO_MODE=true のとき true", () => {
    process.env.PROPOSAL_DEMO_MODE = "true";
    delete process.env.VERCEL;
    expect(isProposalDemoMode()).toBe(true);
  });

  it("PROPOSAL_DEMO_MODE=false のとき VERCEL=1 でも false", () => {
    process.env.PROPOSAL_DEMO_MODE = "false";
    process.env.VERCEL = "1";
    expect(isProposalDemoMode()).toBe(false);
  });

  it("VERCEL=1 のとき true", () => {
    delete process.env.PROPOSAL_DEMO_MODE;
    process.env.VERCEL = "1";
    expect(isProposalDemoMode()).toBe(true);
  });

  it("ローカル通常時は false", () => {
    delete process.env.PROPOSAL_DEMO_MODE;
    delete process.env.VERCEL;
    expect(isProposalDemoMode()).toBe(false);
  });
});
