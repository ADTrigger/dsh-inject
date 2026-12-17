/**
 * 配置读取/写入的共享逻辑。设置页与现场 dialog 共用同一个 configForms
 * 命名空间，因此这里只做「读快照」和「整组原子写入」两件事。
 */

import { normalizeConfig, normalizePreset, normalizeRule, normalizeTemplate, compileRule, applyRuleText, mapUnprotectedText } from "../schema.js";

export const EMPTY_CONFIG = { presets: [], templates: [], catalogUrl: "" };

export function readConfig(scope) {
  const value = scope.getSnapshot().value;
  return normalizeConfig({
    presets: Array.isArray(value?.presets) ? value.presets : undefined,
    templates: Array.isArray(value?.templates) ? value.templates : undefined,
    catalogUrl: typeof value?.catalogUrl === "string" ? value.catalogUrl : undefined
  });
}

export async function writeConfig(scope, config) {
  const ops = [
    { op: "set", path: ["presets"], value: config.presets },
    { op: "set", path: ["templates"], value: config.templates }
  ];
  if (typeof config.catalogUrl === "string") {
    ops.push({ op: "set", path: ["catalogUrl"], value: config.catalogUrl });
  }
  const accepted = await scope.mutate(ops);
  if (accepted === false) throw new Error("宿主拒绝了配置写入");
  return true;
}

export function newId(prefix) {
  return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
}

export function emptyRule() {
  return { id: newId("rule"), name: "", enabled: true, targets: ["user"], regex: false, pattern: "", flags: "g", replacement: "" };
}

export function emptyTurn(role = "user") {
  return { role, text: "" };
}

export function emptyPreset(id = "preset") {
  return { id, description: "", createMode: false, defaultEnabled: false, agentPresets: [], models: [], systemPrompt: "", rules: [], turns: [] };
}

/** 新建预设时给一个可读、可改的序号 id，而不是随机串。 */
export function nextPresetId(presets) {
  const used = new Set((presets ?? []).map(preset => preset.id));
  for (let n = 1; ; n += 1) {
    const id = `preset-${n}`;
    if (!used.has(id)) return id;
  }
}

export function emptyTemplate(name = "新模板") {
  return { id: newId("tpl"), name, messages: [] };
}

export function cloneRule(rule) {
  return {
    ...rule,
    id: newId("rule"),
    name: rule.name ? `${rule.name} (副本)` : ""
  };
}

export function clonePreset(preset) {
  return {
    ...preset,
    id: `${preset.id}-copy`,
    createMode: preset.createMode === true,
    defaultEnabled: preset.defaultEnabled === true,
    agentPresets: [...(preset.agentPresets ?? [])],
    models: [...(preset.models ?? [])],
    systemPrompt: preset.systemPrompt ?? "",
    rules: (preset.rules || []).map(r => ({ ...r, id: newId("rule") })),
    turns: (preset.turns || []).map(t => ({ ...t }))
  };
}

export function cloneTemplate(template) {
  return {
    ...template,
    id: newId("tpl"),
    name: `${template.name || "未命名模板"} (副本)`,
    messages: (template.messages || []).map(m => ({ ...m }))
  };
}

/** 导入 Keysmith 规则数组或规则包（支持 { from, to } 格式）。 */
export function parseKeysmithRules(rawJson) {
  try {
    const data = typeof rawJson === "string" ? JSON.parse(rawJson) : rawJson;
    const list = Array.isArray(data) ? data : (Array.isArray(data?.rules) ? data.rules : []);
    return list.map(normalizeRule).filter(r => r.pattern);
  } catch {
    return [];
  }
}

/** 导入完整预设对象或预设数组。 */
export function parsePresets(rawJson) {
  try {
    const data = typeof rawJson === "string" ? JSON.parse(rawJson) : rawJson;
    const list = Array.isArray(data) ? data : (Array.isArray(data?.presets) ? data.presets : (data && typeof data === "object" ? [data] : []));
    return list.map(normalizePreset).filter(p => p.id);
  } catch {
    return [];
  }
}

/** 在前端模拟规则替换，支持斜杠命令与受保护系统标签跳过，返回处理结果与命中统计。 */
export function simulateReplacement(text, rules, role = "user") {
  if (role === "user" && typeof text === "string" && text.trimStart().startsWith("/")) {
    return { output: text, hits: [], skippedSlash: true };
  }
  const activeRules = (rules || []).filter(r => r.enabled !== false && r.pattern && (r.targets || []).includes(role));
  const protectTags = role !== "instructions";
  let currentText = text || "";
  const hits = [];

  for (const rule of activeRules) {
    try {
      const compiled = compileRule(rule);
      let matchCount = 0;
      if (compiled.re) {
        const matches = currentText.match(compiled.re);
        matchCount = matches ? matches.length : 0;
      } else if (compiled.literal && currentText.includes(compiled.literal)) {
        matchCount = currentText.split(compiled.literal).length - 1;
      }
      if (matchCount > 0) {
        hits.push({ rule, count: matchCount });
        currentText = mapUnprotectedText(
          currentText,
          segment => applyRuleText(compiled, rule.replacement, segment),
          protectTags
        );
      }
    } catch {
      // 忽略单条规则编译错误
    }
  }

  return { output: currentText, hits, skippedSlash: false };
}

/** 解析远程预设目录 JSON（支持数组或 `{ catalog | presets: [...] }`）。 */
export function parseRemoteCatalog(rawJson) {
  const data = typeof rawJson === "string" ? JSON.parse(rawJson) : rawJson;
  const list = Array.isArray(data)
    ? data
    : (Array.isArray(data?.catalog) ? data.catalog : (Array.isArray(data?.presets) ? data.presets : []));
  return list
    .filter(item => item && typeof item === "object" && typeof item.url === "string" && item.url.trim())
    .map(item => ({
      id: typeof item.id === "string" && item.id.trim() ? item.id.trim() : newId("preset"),
      name: typeof item.name === "string" && item.name.trim() ? item.name.trim() : (item.id || "远程预设"),
      tag: typeof item.tag === "string" ? item.tag : "",
      author: typeof item.author === "string" ? item.author : "",
      license: typeof item.license === "string" ? item.license : "",
      repo: typeof item.repo === "string" ? item.repo : "",
      description: typeof item.description === "string" ? item.description : "",
      url: item.url.trim(),
      rules: Array.isArray(item.rules) ? item.rules.map(normalizeRule) : []
    }));
}

/** 从远程目录地址拉取并解析预设列表。 */
export async function fetchRemoteCatalog(url) {
  const text = await fetchRemoteText(url);
  return parseRemoteCatalog(text);
}

/** 从服务端代理抓取远程内容，若失败自动尝试前端直接 fetch 兜底。 */
export async function fetchRemoteText(url) {
  const resp = await fetch("/dsh-inject/fetch-remote", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ url })
  });
  const data = await resp.json().catch(() => ({}));
  if (!data?.ok || typeof data.text !== "string") {
    throw new Error(data?.message || `HTTP ${resp.status}`);
  }
  return data.text;
}

/** 将抓取到的远端内容（Markdown 或 JSON）装配为合规的预设对象。 */
export function assemblePresetFromRemote(meta, text) {
  const trimmed = text.trim();
  if (trimmed.startsWith("{") || trimmed.startsWith("[")) {
    try {
      const parsed = parsePresets(trimmed);
      if (parsed.length) return parsed[0];
    } catch {
      // 若不是预设格式则当纯文本处理
    }
  }

  // 默认作为 System 规约构造预设
  return normalizePreset({
    id: meta.id || newId("preset"),
    description: meta.description || `从 ${meta.url || "远程地址"} 实时拉取`,
    rules: (meta.rules || []).map(r => normalizeRule(r)),
    turns: [{ role: "system", text: trimmed }]
  });
}
