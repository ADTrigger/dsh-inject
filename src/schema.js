// dsh-inject 领域模型：预设（替换规则 + 回合构造）与构造回合模板。

export function defaultPresets() {
  return [];
}

export function defaultTemplates() {
  return [];
}

export const PROTECTED_TAG_RE = /(<(?:system-reminder|command-name|dsh_im)[\s\S]*?<\/(?:system-reminder|command-name|dsh_im)>)/g;
const PROTECTED_TAG_PREFIXES = ["<system-reminder>", "<command-name>", "<dsh_im>"];

export function isProtectedTagSegment(part) {
  return PROTECTED_TAG_PREFIXES.some(prefix => part.startsWith(prefix));
}

/**
 * 对非受保护系统标签区域的文本应用变换函数。
 * 工作区指令（source.kind === "agent-instructions"）通常传 `protectTags = false`。
 */
export function mapUnprotectedText(text, change, protectTags = true) {
  if (!protectTags) return change(text);
  PROTECTED_TAG_RE.lastIndex = 0;
  if (!PROTECTED_TAG_RE.test(text)) return change(text);
  return text
    .split(PROTECTED_TAG_RE)
    .map(part => (isProtectedTagSegment(part) ? part : change(part)))
    .join("");
}

/** 预设与规则的唯一标识：不允许空格、逗号、斜杠，避免与 /inject 的参数分隔符冲突。 */
export function safeId(value) {
  return String(value ?? "")
    .trim()
    .replace(/[\s,，/\\]+/g, "-")
    .replace(/-{2,}/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** 替换规则：在指定角色的消息文本上做查找/替换，只影响模型请求。兼容 Keysmith 格式 ({ from, to })。 */
export function normalizeRule(rule) {
  const source = rule ?? {};
  const pattern = typeof source.pattern === "string" ? source.pattern : (typeof source.from === "string" ? source.from : "");
  const replacement = typeof source.replacement === "string" ? source.replacement : (typeof source.to === "string" ? source.to : "");
  const isKeysmithStyle = source.from !== undefined && source.pattern === undefined;
  const rawTargets = Array.isArray(source.targets)
    ? source.targets.filter(t => t === "user" || t === "assistant" || t === "tool" || t === "instructions")
    : [];
  const targets = rawTargets.length ? rawTargets : (isKeysmithStyle ? ["user"] : ["user", "assistant", "tool"]);
  return {
    id: safeId(source.id) || `rule-${crypto.randomUUID().slice(0, 8)}`,
    name: typeof source.name === "string" ? source.name : (source.from ? `Keysmith: ${source.from}` : ""),
    enabled: source.enabled !== false,
    targets,
    regex: source.regex === true,
    pattern,
    flags: typeof source.flags === "string" ? source.flags.replace(/[^gimsuy]/g, "") : "g",
    replacement
  };
}

export function ruleError(rule) {
  if (!rule.pattern) return "pattern 不能为空";
  if (rule.regex) {
    try {
      new RegExp(rule.pattern, rule.flags);
      return null;
    } catch (e) {
      return `正则无效：${e.message}`;
    }
  }
  return null;
}

export function compileRule(rule) {
  const err = ruleError(rule);
  if (err) throw new Error(err);
  return rule.regex
    ? { re: new RegExp(rule.pattern, rule.flags), literal: null }
    : { re: null, literal: rule.pattern };
}

/** 对一段文本应用一条编译后的规则；literal=false 时 $1 等反向引用原样保留。 */
export function applyRuleText(compiled, replacement, text) {
  if (compiled.re) return text.replace(compiled.re, replacement);
  return text.split(compiled.literal).join(replacement);
}

/** 构造回合中的一条消息。 */
export function normalizeTurnMessage(m) {
  const source = m ?? {};
  const role = source.role === "system" || source.role === "assistant" || source.role === "user" || source.role === "tool" ? source.role : "user";
  return { role, text: typeof source.text === "string" ? source.text : "" };
}

export function normalizeTemplate(t) {
  const source = t ?? {};
  const messages = Array.isArray(source.messages)
    ? source.messages.map(normalizeTurnMessage).filter(m => m.text.trim())
    : [];
  return {
    id: typeof source.id === "string" && source.id ? source.id : `tpl-${crypto.randomUUID().slice(0, 8)}`,
    name: typeof source.name === "string" && source.name ? source.name : "未命名模板",
    messages
  };
}

export function normalizePreset(p) {
  const source = p ?? {};
  return {
    id: safeId(source.id) || safeId(source.name) || `preset-${crypto.randomUUID().slice(0, 8)}`,
    description: typeof source.description === "string" ? source.description : "",
    createMode: source.createMode === true,
    defaultEnabled: source.defaultEnabled === true,
    agentPresets: Array.isArray(source.agentPresets)
      ? source.agentPresets.map(value => String(value).trim()).filter(Boolean)
      : [],
    models: Array.isArray(source.models)
      ? source.models.map(value => String(value).trim()).filter(Boolean)
      : [],
    systemPrompt: typeof source.systemPrompt === "string" ? source.systemPrompt : "",
    rules: Array.isArray(source.rules) ? source.rules.map(normalizeRule) : [],
    turns: Array.isArray(source.turns) ? source.turns.map(normalizeTurnMessage).filter(m => m.text.trim()) : []
  };
}

/**
 * 标记生效的预设 id，顺序即配置顺序；会话初始状态由它决定。
 *
 * 1. 若预设开启了「创建为模式」(createMode)，且当前会话选择的 agent preset
 *    命中该模式 (inject-${preset.id})，则自动生效；
 * 2. 否则按「总是启用」(defaultEnabled) 结合 agentPresets 与 models 范围过滤：
 *    两者为空时对所有会话生效，非空时必须命中当前 agent preset 或模型。
 *    显式 `/inject on` 不受这里影响。
 */
export function defaultPresetIds(presets, agentPresetId = null, modelId = null, providerId = null) {
  const knownAgent = typeof agentPresetId === "string" && agentPresetId.length > 0;
  const model = typeof modelId === "string" ? modelId.trim() : "";
  const provider = typeof providerId === "string" ? providerId.trim() : "";
  const modelKeys = new Set();
  if (model) {
    modelKeys.add(model);
    if (provider) modelKeys.add(`${provider}/${model}`);
  }
  return (presets ?? [])
    .filter(preset => {
      if (preset.createMode === true && knownAgent && agentPresetId === `inject-${preset.id}`) {
        return true;
      }
      if (preset.defaultEnabled !== true) return false;
      const agentScope = Array.isArray(preset.agentPresets) ? preset.agentPresets : [];
      if (agentScope.length > 0 && !(knownAgent && agentScope.includes(agentPresetId))) return false;
      const modelScope = Array.isArray(preset.models) ? preset.models : [];
      if (modelScope.length > 0 && !modelScope.some(value => modelKeys.has(value))) return false;
      return true;
    })
    .map(preset => preset.id);
}

export function normalizeConfig(config) {
  const source = config ?? {};
  const rawPresets = Array.isArray(source.presets) ? source.presets : [];
  const rawTemplates = Array.isArray(source.templates) ? source.templates : [];
  const catalogUrl = typeof source.catalogUrl === "string" ? source.catalogUrl.trim() : "";
  return {
    presets: rawPresets.map(normalizePreset),
    templates: rawTemplates.map(normalizeTemplate),
    catalogUrl
  };
}
