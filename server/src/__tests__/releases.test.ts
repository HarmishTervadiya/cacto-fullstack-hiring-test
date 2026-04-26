import { describe, it, expect, beforeAll, afterAll, beforeEach } from "bun:test";
import { app } from "../app.ts";
import { prisma } from "../lib/prisma.ts";

const baseUrl = "http://localhost:3002";
let server: ReturnType<typeof app.listen>;

beforeAll(() => {
  server = app.listen(3002);
});

afterAll(async () => {
  server.close();
});

beforeEach(async () => {

  await prisma.releaseStep.deleteMany();
  await prisma.release.deleteMany();
});

describe("GET /api/releases", () => {
  it("returns empty array when no releases exist", async () => {
    const res = await fetch(`${baseUrl}/api/releases`);
    const body = await res.json();
    expect(res.status).toBe(200);
    expect(body.success).toBe(true);
    expect(body.data).toEqual([]);
  });
});

describe("POST /api/releases", () => {
  it("creates a release with all steps", async () => {
    const res = await fetch(`${baseUrl}/api/releases`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "v1.0", dueDate: "2026-05-01T00:00:00Z" }),
    });
    const body = await res.json();
    expect(res.status).toBe(201);
    expect(body.success).toBe(true);
    expect(body.data.name).toBe("v1.0");
    expect(body.data.status).toBe("planned");
    expect(body.data.steps).toHaveLength(8);
    expect(body.data.steps.every((s: any) => s.completed === false)).toBe(true);
  });

  it("rejects missing name", async () => {
    const res = await fetch(`${baseUrl}/api/releases`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ dueDate: "2026-05-01T00:00:00Z" }),
    });
    const body = await res.json();
    expect(res.status).toBe(400);
    expect(body.success).toBe(false);
  });

  it("rejects missing dueDate", async () => {
    const res = await fetch(`${baseUrl}/api/releases`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "v1.0" }),
    });
    const body = await res.json();
    expect(res.status).toBe(400);
    expect(body.success).toBe(false);
  });
});

describe("PATCH /api/releases/:id", () => {
  it("updates additional info", async () => {
    const createRes = await fetch(`${baseUrl}/api/releases`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "v2.0", dueDate: "2026-06-01T00:00:00Z" }),
    });
    const created = (await createRes.json()).data;

    const res = await fetch(`${baseUrl}/api/releases/${created.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ additionalInfo: "Updated notes" }),
    });
    const body = await res.json();
    expect(res.status).toBe(200);
    expect(body.data.additionalInfo).toBe("Updated notes");
  });
});

describe("PATCH /api/releases/:id/steps/:stepKey", () => {
  it("toggles a step and updates status to ongoing", async () => {
    const createRes = await fetch(`${baseUrl}/api/releases`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "v3.0", dueDate: "2026-07-01T00:00:00Z" }),
    });
    const created = (await createRes.json()).data;

    const res = await fetch(`${baseUrl}/api/releases/${created.id}/steps/code_freeze`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ completed: true }),
    });
    const body = await res.json();
    expect(res.status).toBe(200);
    expect(body.data.status).toBe("ongoing");
  });
});

describe("DELETE /api/releases/:id", () => {
  it("deletes a release", async () => {
    const createRes = await fetch(`${baseUrl}/api/releases`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "v4.0", dueDate: "2026-08-01T00:00:00Z" }),
    });
    const created = (await createRes.json()).data;

    const delRes = await fetch(`${baseUrl}/api/releases/${created.id}`, {
      method: "DELETE",
    });
    expect(delRes.status).toBe(200);

    const listRes = await fetch(`${baseUrl}/api/releases`);
    const listBody = await listRes.json();
    expect(listBody.data).toHaveLength(0);
  });
});
