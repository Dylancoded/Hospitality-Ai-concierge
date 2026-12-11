import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const projectRoot = resolve(import.meta.dirname, "../..");

describe("Firebase project configuration", () => {
  it("targets btd-experts and scopes brief and user access to their owner", () => {
    const aliases = JSON.parse(readFileSync(resolve(projectRoot, ".firebaserc"), "utf8"));
    const rules = readFileSync(resolve(projectRoot, "firestore.rules"), "utf8");
    expect(aliases.projects.default).toBe("btd-experts");
    expect(rules).toContain("match /briefs/{briefId}");
    expect(rules).toContain("allow create: if validBrief(request.resource.data);");
    expect(rules).toContain("data.userId == request.auth.uid");
    expect(rules).toContain("data.isGuest == true");
    expect(rules).toContain("request.auth.uid == resource.data.userId");
    expect(rules).toContain("allow read, delete: if isBriefOwner();");
    expect(rules).toContain("allow update: if isBriefOwner() && validBrief(request.resource.data);");
    expect(rules).toContain("match /users/{userId}");
    expect(rules).toContain("allow read, write: if request.auth != null && request.auth.uid == userId;");
    expect(rules).toContain("allow read, write: if false;");
  });

  it("declares the compound indexes used by customer and staff queries", () => {
    const config = JSON.parse(readFileSync(resolve(projectRoot, "firestore.indexes.json"), "utf8"));
    const collections = config.indexes.map((index: { collectionGroup: string }) => index.collectionGroup);
    expect(collections).toContain("conciergeRequests");
    expect(collections).toContain("orders");
  });
});
