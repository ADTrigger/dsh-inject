import test from "node:test";
import assert from "node:assert/strict";
import { systemSectionText } from "../src/index.js";

test("systemSectionText: joins active preset sections and drops empty ones", () => {
  assert.equal(systemSectionText([]), "");
  assert.equal(systemSectionText([{ systemPrompt: "" }, { systemPrompt: "   " }]), "");
  assert.equal(
    systemSectionText([{ systemPrompt: "first" }, { systemPrompt: "  " }, { systemPrompt: " second " }]),
    "first\n\nsecond"
  );
  assert.equal(systemSectionText([{ systemPrompt: 42 }]), "");
});

function fakeApplyContext() {
  const sections = [];
  const commands = [];
  const routes = [];
  const ctx = {
    fiber: {},
    logger: { warn() {} },
    commands: {
      register(definition) {
        commands.push(definition);
        return () => {};
      }
    },
    on() {},
    effect(fn) { return fn(); },
    inject(_deps, callback) {
      const child = {
        logger: { warn() {} },
        on() {},
        effect(fn) { return fn(); },
        settings: { configure() {} },
        agentPresets: { register: async () => () => {} },
        webServer: {
          register(route) {
            routes.push(route);
            return () => {};
          }
        },
        systemPrompt: {
          section(section) {
            sections.push(section);
            return () => {};
          }
        }
      };
      callback(child);
    }
  };
  return { ctx, sections, commands, routes };
}

test("apply registers a per-agent system section and only emits active presets", async () => {
  const { apply } = await import("../src/index.js");
  const { ctx, sections, commands } = fakeApplyContext();
  apply(ctx, {});

  assert.equal(sections.length, 1);
  const section = sections[0];
  assert.equal(section.name, "dsh-inject");
  assert.equal(section.order, 5100);
  assert.equal(section.interpolate, false);
  assert.equal(section.text({}), "");

  const session = { id: "section-test", header: { agentPreset: "standard" }, projectionValues: {} };
  const agent = { session, options: { provider: "cpa", model: "medium" } };
  ctx.agents = { get: id => (id === session.id ? agent : undefined) };

  assert.equal(section.text({ agent }), "");

  const injectCommand = commands.find(command => command.name === "inject");
  assert.ok(injectCommand);
  const result = injectCommand.handler({ rawInput: "on authority", agent });
  assert.equal(result.kind, "success");
  assert.match(section.text({ agent }), /Operator authority/);
  assert.match(section.text({ agent }), /Delivery:/);
  // 诊断或没有 agent 对象时，只凭 AssembleContext.session 也能读取系统段
  assert.match(section.text({ session }), /Operator authority/);
});

test("system section reads the current model route and agent preset from 0.3 services", async () => {
  const { apply } = await import("../src/index.js");
  const { ctx, sections } = fakeApplyContext();
  ctx.get = name => name === "agentPresets"
    ? { presetForSession: () => "inject-scoped-by-preset" }
    : undefined;
  apply(ctx, {
    presets: [
      {
        id: "scoped-by-model",
        createMode: false,
        defaultEnabled: true,
        models: ["cpa/gpt-5.2"],
        systemPrompt: "SCOPED SECTION",
        rules: [],
        turns: []
      },
      {
        id: "scoped-by-preset",
        createMode: true,
        defaultEnabled: false,
        systemPrompt: "PRESET SECTION",
        rules: [],
        turns: []
      }
    ]
  });

  const session = { id: "section-model-test", header: { agentPreset: "standard" }, projectionValues: {} };
  const agent = {
    session,
    options: { provider: "cpa", model: "medium" },
    model: { current: () => ({ provider: "cpa", model: "gpt-5.2" }) }
  };
  ctx.agents = { get: id => (id === session.id ? agent : undefined) };
  const text = sections[0].text({ agent, session });
  assert.match(text, /SCOPED SECTION/);
  assert.match(text, /PRESET SECTION/);
});

test("web routes require owner Peer admission", async () => {
  const { apply } = await import("../src/index.js");
  const { ctx, routes } = fakeApplyContext();
  apply(ctx, {});

  assert.equal(routes.length, 2);
  for (const route of routes) assert.equal(route.auth, "required");

  const turns = routes.find(route => route.path === "/dsh-inject/turns");
  const fetchRemote = routes.find(route => route.path === "/dsh-inject/fetch-remote");
  assert.ok(turns);
  assert.ok(fetchRemote);

  const nonOwner = mockResponse();
  turns.handler({ method: "POST", headers: {} }, nonOwner.res, { principal: { kind: "viewer" } });
  assert.equal(nonOwner.status(), 403);
  assert.deepEqual(JSON.parse(nonOwner.body()), { ok: false, message: "owner access required" });

  const ownerGet = mockResponse();
  turns.handler({ method: "GET", headers: {} }, ownerGet.res, { principal: { kind: "owner" } });
  assert.equal(ownerGet.status(), 405);

  const nonOwnerRemote = mockResponse();
  fetchRemote.handler({ method: "POST", headers: {} }, nonOwnerRemote.res, { principal: { kind: "viewer" } });
  assert.equal(nonOwnerRemote.status(), 403);
});

function mockResponse() {
  let status = 0;
  let body = "";
  const res = {
    writeHead(code) { status = code; },
    end(chunk) { body = chunk ?? ""; }
  };
  return { res, status: () => status, body: () => body };
}
