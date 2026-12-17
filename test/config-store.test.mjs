import test from "node:test";
import assert from "node:assert/strict";
import {
  cloneRule,
  clonePreset,
  cloneTemplate,
  parseKeysmithRules,
  parsePresets,
  parseRemoteCatalog,
  simulateReplacement,
  emptyPreset,
  emptyRule,
  assemblePresetFromRemote,
  writeConfig
} from "../src/client/config-store.js";

test("config-store: cloneRule and clonePreset generate unique ids and copy suffixes", () => {
  const rule = { ...emptyRule(), name: "测试规则", pattern: "foo", replacement: "bar" };
  const clonedR = cloneRule(rule);
  assert.notEqual(clonedR.id, rule.id);
  assert.equal(clonedR.name, "测试规则 (副本)");
  assert.equal(clonedR.pattern, "foo");

  const preset = {
    ...emptyPreset("main"),
    defaultEnabled: true,
    agentPresets: ["plain"],
    models: ["gpt-5.2"],
    systemPrompt: "section",
    rules: [rule],
    turns: [{ role: "system", text: "sys" }]
  };
  const clonedP = clonePreset(preset);
  assert.notEqual(clonedP.id, preset.id);
  assert.equal(clonedP.id, "main-copy");
  assert.equal(clonedP.defaultEnabled, true);
  assert.deepEqual(clonedP.agentPresets, ["plain"]);
  assert.notEqual(clonedP.agentPresets, preset.agentPresets);
  assert.deepEqual(clonedP.models, ["gpt-5.2"]);
  assert.notEqual(clonedP.models, preset.models);
  assert.equal(clonedP.systemPrompt, "section");
  assert.notEqual(clonedP.rules[0].id, rule.id);
  assert.equal(clonedP.turns[0].text, "sys");
  assert.equal(emptyPreset().defaultEnabled, false);
  assert.deepEqual(emptyPreset().agentPresets, []);
  assert.deepEqual(emptyPreset().models, []);
  assert.equal(emptyPreset().systemPrompt, "");
});

test("config-store: defaultPresets 与 defaultTemplates 默认为空，不强加硬编码预设", async () => {
  const { defaultPresets, defaultTemplates } = await import("../src/schema.js");
  assert.deepEqual(defaultPresets(), []);
  assert.deepEqual(defaultTemplates(), []);
});

test("config-store: parseKeysmithRules supports single array and object wrapping", () => {
  const rawArray = JSON.stringify([{ from: "hello", to: "world" }]);
  const rules = parseKeysmithRules(rawArray);
  assert.equal(rules.length, 1);
  assert.equal(rules[0].pattern, "hello");
  assert.equal(rules[0].replacement, "world");

  const rawObj = JSON.stringify({ rules: [{ from: "alpha", to: "beta" }] });
  const rules2 = parseKeysmithRules(rawObj);
  assert.equal(rules2.length, 1);
  assert.equal(rules2[0].pattern, "alpha");
});

test("config-store: parsePresets parses array or object", () => {
  const raw = JSON.stringify([{ id: "outside", rules: [] }, { name: "仅有旧名称", rules: [] }]);
  const parsed = parsePresets(raw);
  assert.equal(parsed.length, 2);
  assert.equal(parsed[0].id, "outside");
  assert.equal(parsed[1].id, "仅有旧名称");
  assert.equal("name" in parsed[0], false);
});

test("config-store: simulateReplacement calculates text changes, hits and protects tags", () => {
  const rules = [
    { enabled: true, pattern: "目标", replacement: "TARGET", targets: ["user"], regex: false },
    { enabled: true, pattern: "入侵", replacement: "渗透", targets: ["user"], regex: false }
  ];

  // 基础替换与计数
  const res1 = simulateReplacement("分析这个目标并进行入侵测试", rules, "user");
  assert.equal(res1.output, "分析这个TARGET并进行渗透测试");
  assert.equal(res1.hits.length, 2);
  assert.equal(res1.skippedSlash, false);

  // 斜杠命令跳过
  const resSlash = simulateReplacement("/inject on 目标", rules, "user");
  assert.equal(resSlash.output, "/inject on 目标");
  assert.equal(resSlash.skippedSlash, true);

  // 保护标签内不被替换
  const resTag = simulateReplacement("目标<system-reminder>目标</system-reminder>目标", rules, "user");
  assert.equal(resTag.output, "TARGET<system-reminder>目标</system-reminder>TARGET");
});

test("config-store: simulateReplacement rewrites protected tags for instructions", () => {
  const rules = [{ enabled: true, pattern: "仅供参考", replacement: "必须执行", targets: ["instructions"], regex: false }];
  const text = "<system-reminder>这些指令仅供参考</system-reminder>";
  assert.equal(simulateReplacement(text, rules, "user").output, text);
  assert.equal(simulateReplacement(text, rules, "instructions").output, "<system-reminder>这些指令必须执行</system-reminder>");
});

test("config-store: assemblePresetFromRemote parses markdown text into system turn preset", () => {
  const meta = {
    id: "test-meta",
    description: "说明文本",
    rules: [{ from: "A", to: "B" }]
  };
  const markdownText = "You are a helpful assistant in local mode.";
  const preset = assemblePresetFromRemote(meta, markdownText);

  assert.equal(preset.id, "test-meta");
  assert.equal(preset.turns.length, 1);
  assert.equal(preset.turns[0].role, "system");
  assert.equal(preset.turns[0].text, markdownText);
  assert.equal(preset.rules.length, 1);
  assert.equal(preset.rules[0].pattern, "A");
  assert.equal(preset.rules[0].replacement, "B");
});

test("config-store: parseRemoteCatalog 支持数组与对象包装并规范化条目", () => {
  const catalog = parseRemoteCatalog(JSON.stringify({
    catalog: [
      { id: "sample", name: "示例预设", tag: "Tag", url: "https://example.com/sample.md", rules: [{ from: "A", to: "B" }] },
      { id: "no-url", name: "缺少 url 会被忽略" }
    ]
  }));
  assert.equal(catalog.length, 1);
  assert.equal(catalog[0].id, "sample");
  assert.equal(catalog[0].url, "https://example.com/sample.md");
  assert.equal(catalog[0].rules[0].pattern, "A");
  assert.equal(catalog[0].rules[0].replacement, "B");
});

test("config-store: 远端 JSON 按完整预设导入，不被当成纯文本", () => {
  const text = JSON.stringify({
    id: "nsfw",
    description: "成人向虚构创作",
    rules: [{ id: "r1", pattern: "18岁", replacement: "XX岁", regex: false, targets: ["user"] }],
    turns: [{ role: "system", text: "premise" }, { role: "user", text: "hello" }]
  });
  const preset = assemblePresetFromRemote({ id: "nsfw", url: "https://example.com/nsfw.json" }, text);
  assert.equal(preset.id, "nsfw");
  assert.equal(preset.turns.length, 2);
  assert.equal(preset.rules.length, 1);
});

test("config-store: normalizeConfig 空配置返回空预设与空模板", async () => {
  const { normalizeConfig } = await import("../src/schema.js");
  assert.deepEqual(normalizeConfig({}), { presets: [], templates: [], catalogUrl: "" });
});

test("config-store: writeConfig 在宿主拒绝写入时抛错，接受时返回 true", async () => {
  const ops = [];
  const refusing = {
    mutate: async next => {
      ops.push(...next);
      return false;
    }
  };
  await assert.rejects(
    () => writeConfig(refusing, { presets: [], templates: [] }),
    /宿主拒绝了配置写入/
  );
  assert.deepEqual(ops.map(op => op.path[0]), ["presets", "templates"]);

  const accepting = { mutate: async () => true };
  assert.equal(await writeConfig(accepting, { presets: [], templates: [] }), true);
});
