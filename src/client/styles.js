/** dsh-inject 设置页与 dialog 样式体系。对齐 DSH 宿主（skill-manager）--dsw-* 设计令牌与深浅色主题。 */

const STYLE_ID = "dsh-inject-style";

const CSS = `
.dsh-inject {
  --inject-bg-base: var(--dsw-alias-bg-base, #111215);
  --inject-bg-card: var(--dsw-alias-bg-layer-2, rgba(255, 255, 255, 0.04));
  --inject-bg-subcard: var(--dsw-alias-bg-layer-1, rgba(255, 255, 255, 0.03));
  --inject-bg-active: var(--dsw-alias-bg-layer-3, rgba(255, 255, 255, 0.08));
  --inject-bg-input: var(--dsw-alias-bg-layer-1, #18191e);
  --inject-bg-modal: var(--dsw-alias-bg-layer-2, #1f2023);
  --inject-bg-hover: var(--dsw-alias-interactive-bg-hover, rgba(255, 255, 255, 0.06));

  --inject-border: var(--dsw-alias-border-l2, #494949);
  --inject-border-subtle: var(--dsw-alias-border-l1, #3a3a3a);
  --inject-border-strong: var(--dsw-alias-border-l3, #555555);
  --inject-border-focus: var(--dsw-alias-brand-primary, var(--dsw-static-deepseek-450, #4d6bfe));

  --inject-text-primary: var(--dsw-alias-label-primary, #eeeeee);
  --inject-text-secondary: var(--dsw-alias-label-secondary, #b9b9b9);
  --inject-text-tertiary: var(--dsw-alias-label-tertiary, #a0a0a0);

  --inject-brand: var(--dsw-alias-brand-primary, var(--dsw-static-deepseek-450, #4d6bfe));
  --inject-brand-bg: color-mix(in srgb, var(--inject-brand) 12%, transparent);
  --inject-brand-hover: color-mix(in srgb, var(--inject-brand) 20%, transparent);

  --inject-btn-bg: var(--dsw-alias-bg-layer-1, transparent);
  --inject-btn-hover: var(--dsw-alias-bg-layer-2, rgba(255, 255, 255, 0.06));
  --inject-btn-text: var(--dsw-alias-label-primary, #eeeeee);

  --inject-success: var(--dsw-alias-state-success-primary, #51b976);
  --inject-success-bg: color-mix(in srgb, var(--inject-success) 12%, transparent);
  --inject-warning: var(--dsw-alias-state-warn-primary, #f59e0b);
  --inject-warning-bg: color-mix(in srgb, var(--inject-warning) 12%, transparent);
  --inject-danger: var(--dsw-alias-state-error-primary, #ef7272);
  --inject-danger-bg: color-mix(in srgb, var(--inject-danger) 12%, transparent);
  --inject-purple: #a78bfa;
  --inject-purple-bg: color-mix(in srgb, #a78bfa 14%, transparent);

  color: var(--inject-text-primary);
  font-family: var(--dsw-font-family, inherit);
  line-height: 1.5;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  gap: 14px;
  width: 100%;
  min-width: 0;
  padding: 2px 0 36px;
}

/* 基础原子工具类 */
.dsh-inject * { box-sizing: border-box; }
.dsh-inject .row { display: flex; gap: 8px; align-items: center; }
.dsh-inject .row-wrap { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; }
.dsh-inject .col { display: flex; flex-direction: column; gap: 8px; }
.dsh-inject .grow { flex: 1 1 0; min-width: 0; }
.dsh-inject .shrink-0 { flex-shrink: 0; }

/* 头部卡片（对齐 .dssm-section-card） */
.dsh-inject .inject-header-card {
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 18px 20px;
  background: var(--inject-bg-card);
  border: 1px solid var(--inject-border-subtle);
  border-radius: var(--dsw-radius-lg, 16px);
}
.dsh-inject .inject-title-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
}
.dsh-inject .inject-title-left {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  min-width: 0;
}
.dsh-inject .inject-main-title {
  margin: 0;
  font-size: 24px;
  line-height: 32px;
  font-weight: 600;
  letter-spacing: -0.4px;
  color: var(--inject-text-primary);
}
.dsh-inject .inject-desc {
  margin: 0;
  font-size: 14px;
  line-height: 22px;
  color: var(--inject-text-tertiary);
}
.dsh-inject .inject-header-pills {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}
.dsh-inject .inject-pill-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 28px;
  padding: 0 10px;
  font-size: 12px;
  font-weight: 500;
  color: var(--inject-text-secondary);
  background: var(--inject-bg-subcard);
  border: 0.5px solid var(--inject-border);
  border-radius: var(--dsw-radius-sm, 8px);
  cursor: pointer;
  transition: background 0.15s ease, color 0.15s ease, border-color 0.15s ease;
}
.dsh-inject .inject-pill-btn:hover {
  background: var(--inject-bg-active);
  color: var(--inject-text-primary);
  border-color: var(--inject-border-strong);
}

/* 保存状态浮条 */
.dsh-inject .inject-save-status {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 6px 12px;
  border-radius: var(--dsw-radius-md, 12px);
  font-size: 12px;
  color: var(--inject-text-secondary);
  background: var(--inject-bg-modal);
  border: 0.5px solid var(--inject-border);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.28);
}
.dsh-inject .inject-save-status.dirty {
  border-color: var(--inject-brand);
  background: color-mix(in srgb, var(--inject-brand) 10%, var(--inject-bg-modal));
}
.dsh-inject .inject-save-status.error {
  border-color: var(--inject-danger);
  color: var(--inject-danger);
}
.dsh-inject .inject-save-dock {
  position: sticky;
  bottom: 12px;
  z-index: 30;
  display: flex;
  justify-content: center;
  padding: 4px 0;
  pointer-events: none;
}
.dsh-inject .inject-save-dock > * { pointer-events: auto; }
.dsh-inject .inject-save-state { font-weight: 500; }
.dsh-inject .inject-save-state.saved { color: var(--inject-text-tertiary); }

/* 导航分段 Tabs（对齐 .dssm-scope-tabs） */
.dsh-inject .inject-tab-row {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
}
.dsh-inject .inject-tabs {
  display: grid;
  grid-auto-flow: column;
  grid-auto-columns: minmax(0, 1fr);
  width: 100%;
  height: 32px;
  min-height: 32px;
  padding: 2px;
  border-radius: var(--dsw-radius-sm, 8px);
  border: 0.5px solid var(--inject-border);
  background: var(--inject-bg-subcard);
  gap: 2px;
}
.dsh-inject .inject-tab-btn {
  display: inline-flex !important;
  align-items: center;
  justify-content: center;
  gap: 6px;
  height: 26px;
  padding: 0 10px;
  font-size: 13px;
  line-height: 20px;
  font-weight: 500;
  border-radius: 6px;
  border: 0.5px solid transparent !important;
  background: transparent !important;
  color: var(--inject-text-secondary) !important;
  cursor: pointer;
  transition: color 0.15s ease, background 0.15s ease, border-color 0.15s ease;
  white-space: nowrap;
}
.dsh-inject .inject-tab-btn:hover {
  color: var(--inject-text-primary) !important;
}
.dsh-inject .inject-tab-btn.active {
  color: var(--inject-text-primary) !important;
  background: var(--inject-bg-active) !important;
  border-color: var(--inject-border-strong) !important;
  font-weight: 600;
  box-shadow: none;
}

/* 统计摘要条（对齐 .dssm-summary） */
.dsh-inject .inject-summary {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  overflow: hidden;
  border: 0.5px solid var(--inject-border);
  border-radius: var(--dsw-radius-lg, 16px);
  background: var(--inject-bg-subcard);
}
.dsh-inject .inject-stat {
  padding: 6px 12px;
  border-right: 0.5px solid var(--inject-border-subtle);
  font-size: 12px;
  line-height: 18px;
  color: var(--inject-text-secondary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.dsh-inject .inject-stat:last-child { border-right: 0; }
.dsh-inject .inject-stat strong {
  margin-right: 4px;
  color: var(--inject-text-primary);
  font-size: 14px;
  font-weight: 650;
  font-variant-numeric: tabular-nums;
}

/* 徽章 */
.dsh-inject .inject-badge {
  font-size: 11px;
  line-height: 16px;
  padding: 1px 7px;
  border-radius: 999px;
  background: var(--inject-bg-active);
  color: var(--inject-text-secondary);
  font-weight: 500;
}
.dsh-inject .inject-badge.purple {
  background: var(--inject-purple-bg);
  color: var(--inject-purple);
}
.dsh-inject .inject-tab-btn.active .inject-badge {
  background: var(--inject-brand-bg);
  color: var(--inject-brand);
}

/* 预设卡片（对齐 .dssm-source 外观：20px 大圆角、0.5px 细边框、透明底） */
.dsh-inject .inject-preset-card {
  border: 0.5px solid var(--inject-border);
  border-radius: var(--dsw-radius-xl, 20px);
  background: transparent;
  overflow: hidden;
  transition: border-color 0.15s ease;
}
.dsh-inject .inject-preset-card:hover {
  border-color: var(--inject-border-strong);
}
.dsh-inject .preset-head-bar {
  padding: 10px 14px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  background: transparent;
  cursor: pointer;
  user-select: none;
  flex-wrap: wrap;
}
.dsh-inject .preset-head-bar:hover {
  background: var(--inject-bg-hover);
}
.dsh-inject .preset-toggle-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: var(--inject-text-tertiary);
  transform: rotate(-90deg);
  transition: transform 0.16s ease, color 0.16s ease;
  flex-shrink: 0;
}
.dsh-inject .preset-toggle-icon.open {
  transform: rotate(0deg);
  color: var(--inject-text-primary);
}
.dsh-inject .preset-head-title {
  font-size: 14px;
  font-weight: 650;
  color: var(--inject-text-primary);
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  min-width: 0;
}
.dsh-inject .preset-head-meta {
  font-size: 12px;
  font-weight: 400;
  color: var(--inject-text-tertiary);
}
.dsh-inject .preset-head-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
}
.dsh-inject .preset-body {
  padding: 16px;
  border-top: 0.5px solid var(--inject-border-subtle);
  background: transparent;
}

/* 药丸开关 Toggle（对齐 skill-manager 右侧开关） */
.dsh-inject .inject-default-toggle {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 2px 6px;
  font-size: 12px;
  font-weight: 500;
  border-radius: 999px;
  cursor: pointer;
  color: var(--inject-text-secondary);
  user-select: none;
  transition: color 0.15s ease;
}
.dsh-inject .inject-default-toggle:hover {
  color: var(--inject-text-primary);
}
.dsh-inject .inject-default-toggle.on {
  color: var(--inject-text-primary);
}
.dsh-inject .inject-default-toggle input[type="checkbox"] {
  appearance: none;
  -webkit-appearance: none;
  position: relative;
  width: 30px;
  height: 17px;
  margin: 0;
  border-radius: 999px;
  background: var(--inject-bg-active);
  border: 0.5px solid var(--inject-border);
  cursor: pointer;
  transition: background 0.16s ease, border-color 0.16s ease;
  flex-shrink: 0;
}
.dsh-inject .inject-default-toggle input[type="checkbox"]::after {
  content: "";
  position: absolute;
  top: 2px;
  left: 2px;
  width: 11px;
  height: 11px;
  border-radius: 50%;
  background: var(--inject-text-secondary);
  transition: transform 0.16s ease, background 0.16s ease;
}
.dsh-inject .inject-default-toggle input[type="checkbox"]:checked {
  background: var(--inject-text-primary);
  border-color: var(--inject-text-primary);
}
.dsh-inject .inject-default-toggle input[type="checkbox"]:checked::after {
  transform: translateX(13px);
  background: var(--inject-bg-base);
}

/* 高级选项折叠区 */
.dsh-inject .inject-advanced-details {
  border: 0.5px solid var(--inject-border-subtle);
  border-radius: var(--dsw-radius-md, 12px);
  background: var(--inject-bg-subcard);
  overflow: hidden;
}
.dsh-inject .inject-advanced-summary {
  padding: 9px 12px;
  font-size: 12px;
  font-weight: 500;
  color: var(--inject-text-secondary);
  cursor: pointer;
  user-select: none;
  transition: background 0.15s ease;
}
.dsh-inject .inject-advanced-summary:hover {
  background: var(--inject-bg-hover);
  color: var(--inject-text-primary);
}
.dsh-inject .inject-advanced-body {
  padding: 12px;
  border-top: 0.5px solid var(--inject-border-subtle);
}

/* 子面板分组 */
.dsh-inject .inject-section-title {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 12px;
  font-weight: 600;
  color: var(--inject-text-secondary);
  margin: 16px 0 8px;
  letter-spacing: 0.2px;
}
.dsh-inject .inject-section-title:first-child { margin-top: 0; }

/* 替换规则卡片 */
.dsh-inject .inject-rule-card {
  border: 0.5px solid var(--inject-border-subtle);
  border-radius: var(--dsw-radius-md, 12px);
  background: var(--inject-bg-subcard);
  padding: 10px 12px;
  margin-bottom: 8px;
  transition: border-color 0.15s ease, opacity 0.15s ease;
}
.dsh-inject .inject-rule-card.disabled {
  opacity: 0.58;
  border-style: dashed;
}
.dsh-inject .inject-rule-card:hover {
  border-color: var(--inject-border);
}

/* 角色多选胶囊 (Role Chips) */
.dsh-inject .role-chips { display: flex; gap: 4px; align-items: center; flex-wrap: wrap; }
.dsh-inject .role-chip {
  font-size: 11px;
  padding: 2px 8px;
  border-radius: var(--dsw-radius-xs, 6px);
  font-weight: 500;
  border: 0.5px solid var(--inject-border);
  background: transparent;
  color: var(--inject-text-secondary);
  cursor: pointer;
  transition: all 0.15s ease;
  user-select: none;
}
.dsh-inject .role-chip:hover {
  border-color: var(--inject-border-strong);
  color: var(--inject-text-primary);
}
.dsh-inject .role-chip.selected {
  background: var(--inject-brand-bg);
  border-color: var(--inject-brand);
  color: var(--inject-brand);
  font-weight: 600;
}

/* 角色标签颜色徽章 (Role Badge) */
.dsh-inject .role-badge {
  font-size: 11px;
  padding: 2px 7px;
  border-radius: 999px;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
.dsh-inject .role-badge.system { background: var(--inject-brand-bg); color: var(--inject-brand); }
.dsh-inject .role-badge.user { background: var(--inject-success-bg); color: var(--inject-success); }
.dsh-inject .role-badge.assistant { background: var(--inject-purple-bg); color: var(--inject-purple); }
.dsh-inject .role-badge.tool { background: var(--inject-warning-bg); color: var(--inject-warning); }

/* 构造回合卡片 */
.dsh-inject .inject-turn-card {
  border: 0.5px solid var(--inject-border-subtle);
  border-radius: var(--dsw-radius-md, 12px);
  background: var(--inject-bg-subcard);
  padding: 10px 12px;
  margin-bottom: 8px;
}
.dsh-inject .inject-turn-textarea {
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 12.5px;
  line-height: 1.5;
  min-height: 76px;
  width: 100%;
}

/* 表单输入控件通用规范 */
.dsh-inject input[type="text"], .dsh-inject select, .dsh-inject textarea {
  font: inherit;
  font-size: 13px;
  color: var(--inject-text-primary);
  padding: 6px 10px;
  border-radius: var(--dsw-radius-sm, 8px);
  border: 0.5px solid var(--inject-border);
  background: var(--inject-bg-input);
  transition: border-color 0.15s ease, box-shadow 0.15s ease;
  outline: none;
  box-sizing: border-box;
}
.dsh-inject input[type="text"]:focus, .dsh-inject select:focus, .dsh-inject textarea:focus {
  border-color: var(--inject-border-focus);
  box-shadow: 0 0 0 2px var(--inject-brand-bg);
}
.dsh-inject input[type="text"].error {
  border-color: var(--inject-danger);
  box-shadow: 0 0 0 2px var(--inject-danger-bg);
}
.dsh-inject input::placeholder, .dsh-inject textarea::placeholder {
  color: var(--inject-text-tertiary);
  opacity: 0.85;
}
.dsh-inject select option, .dsh-inject select optgroup {
  background: var(--inject-bg-modal);
  color: var(--inject-text-primary);
}

/* 按钮（对齐 skill-manager 极简 0.5px 边框 + 深浅主题自适应） */
.dsh-inject button {
  font: inherit;
  font-size: 13px;
  font-weight: 500;
  padding: 5px 12px;
  border-radius: var(--dsw-radius-sm, 8px);
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  border: 0.5px solid var(--inject-border);
  background: var(--inject-btn-bg);
  color: var(--inject-btn-text);
  transition: background 0.15s ease, border-color 0.15s ease, color 0.15s ease;
  white-space: nowrap;
  user-select: none;
}
.dsh-inject button:hover:not(:disabled) {
  background: var(--inject-btn-hover);
  border-color: var(--inject-border-strong);
  color: var(--inject-text-primary);
}

.dsh-inject button.primary {
  background: var(--inject-brand) !important;
  border-color: var(--inject-brand) !important;
  color: #ffffff !important;
  font-weight: 600;
}
.dsh-inject button.primary:hover:not(:disabled) {
  filter: brightness(1.08);
}

.dsh-inject button.ghost {
  border-color: transparent !important;
  background: transparent !important;
  color: var(--inject-text-secondary) !important;
}
.dsh-inject button.ghost:hover:not(:disabled) {
  background: var(--inject-bg-hover) !important;
  color: var(--inject-text-primary) !important;
}

.dsh-inject button.danger {
  color: var(--inject-danger) !important;
  border-color: transparent !important;
  background: transparent !important;
}
.dsh-inject button.danger:hover:not(:disabled) {
  background: var(--inject-danger-bg) !important;
  border-color: var(--inject-danger) !important;
}
.dsh-inject button.danger-confirm {
  background: var(--inject-danger) !important;
  border-color: var(--inject-danger) !important;
  color: #ffffff !important;
  font-weight: 600;
}

.dsh-inject button.sm {
  padding: 3px 9px;
  font-size: 12px;
  border-radius: var(--dsw-radius-sm, 8px);
}
.dsh-inject button:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

/* 提示与报错 */
.dsh-inject .error-text {
  font-size: 11px;
  color: var(--inject-danger);
  margin-top: 3px;
  font-weight: 500;
}
.dsh-inject .hint-text,
.dsh-inject .hint {
  font-size: 12px;
  color: var(--inject-text-tertiary);
  margin: 4px 0;
}
.dsh-inject code {
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 11.5px;
  padding: 1px 5px;
  border-radius: var(--dsw-radius-xs, 4px);
  background: var(--inject-bg-active);
  color: var(--inject-text-secondary);
}

/* 空状态卡片 */
.dsh-inject .inject-empty-card {
  border: 0.5px solid var(--inject-border);
  border-radius: var(--dsw-radius-xl, 20px);
  background: transparent;
  text-align: center;
  padding: 32px 16px;
}

/* 表单字段与其标签 */
.dsh-inject .inject-field { display: inline-flex; align-items: center; gap: 6px; }
.dsh-inject .inject-field-label {
  font-size: 12px;
  font-weight: 600;
  color: var(--inject-text-secondary);
  white-space: nowrap;
}

/* 沙盒 Playground 面板 */
.dsh-inject .inject-playground-box {
  border: 0.5px solid var(--inject-border);
  border-radius: var(--dsw-radius-xl, 20px);
  background: transparent;
  padding: 18px;
}
.dsh-inject .inject-diff-col {
  border: 0.5px solid var(--inject-border-subtle);
  border-radius: var(--dsw-radius-md, 12px);
  background: var(--inject-bg-subcard);
  padding: 12px;
  min-height: 120px;
  font-size: 13px;
  line-height: 1.5;
  font-family: ui-monospace, SFMono-Regular, monospace;
  white-space: pre-wrap;
  word-break: break-all;
}

/* Keysmith 规则库卡片列表 */
.dsh-inject .inject-hub-list {
  border: 0.5px solid var(--inject-border);
  border-radius: var(--dsw-radius-xl, 20px);
  overflow: hidden;
  background: transparent;
  margin: 10px 0;
}
.dsh-inject .inject-hub-card {
  border-top: 0.5px solid var(--inject-border-subtle);
  padding: 12px 14px;
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 12px;
  transition: background 0.15s ease;
}
.dsh-inject .inject-hub-card:first-child { border-top: 0; }
.dsh-inject .inject-hub-card:hover {
  background: var(--inject-bg-hover);
}
.dsh-inject .inject-hub-card-main { display: flex; flex-direction: column; gap: 4px; flex: 1; min-width: 0; }
.dsh-inject .inject-hub-title-row { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.dsh-inject .inject-hub-title { font-size: 14px; font-weight: 650; color: var(--inject-text-primary); }
.dsh-inject .inject-hub-desc { font-size: 12px; color: var(--inject-text-tertiary); line-height: 1.45; }
.dsh-inject .inject-hub-meta { font-size: 11px; color: var(--inject-text-tertiary); display: flex; gap: 8px; align-items: center; flex-wrap: wrap; }
.dsh-inject .inject-hub-meta a { color: var(--inject-brand); text-decoration: none; }
.dsh-inject .inject-hub-meta a:hover { text-decoration: underline; }

/* 首次打开的导入引导 */
.dsh-inject .inject-guide {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 14px;
  border: 0.5px solid var(--inject-border);
  border-radius: var(--dsw-radius-lg, 16px);
  background: var(--inject-bg-subcard);
  padding: 12px 16px;
}
.dsh-inject .inject-guide-text { display: flex; flex-direction: column; gap: 3px; min-width: 0; }
.dsh-inject .inject-guide-text strong { font-size: 13px; color: var(--inject-text-primary); }
.dsh-inject .inject-guide-text p { margin: 0; font-size: 12px; line-height: 1.5; color: var(--inject-text-tertiary); }

/* 模态框通用 */
.dsh-inject-mask {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.55);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 3000;
  padding: 16px;
}
.dsh-inject-modal {
  background: var(--inject-bg-modal);
  color: var(--inject-text-primary);
  border: 0.5px solid var(--inject-border);
  border-radius: var(--dsw-radius-xl, 20px);
  width: min(760px, 100%);
  max-height: 88vh;
  overflow-y: auto;
  padding: 20px 22px;
  box-shadow: 0 24px 64px rgba(0, 0, 0, 0.55);
}

/* dialog 里刚插入的内容 */
.dsh-inject-queued {
  list-style: none;
  margin: 10px 0 0;
  padding: 8px 10px;
  border: 0.5px solid var(--inject-border-subtle);
  border-radius: var(--dsw-radius-md, 12px);
  background: var(--inject-bg-subcard);
  max-height: 160px;
  overflow-y: auto;
}
.dsh-inject-queued li {
  display: flex;
  gap: 8px;
  align-items: baseline;
  padding: 3px 0;
  font-size: 12px;
  color: var(--inject-text-secondary);
}
.dsh-inject-queued-role {
  flex: none;
  font-size: 10px;
  padding: 1px 6px;
  border-radius: 999px;
  background: var(--inject-bg-active);
  color: var(--inject-text-secondary);
}
.dsh-inject-queued-role.system { color: var(--inject-purple); background: var(--inject-purple-bg); }
.dsh-inject-queued-role.assistant { color: var(--inject-brand); background: var(--inject-brand-bg); }
.dsh-inject-queued-role.tool { color: var(--inject-warning); background: var(--inject-warning-bg); }
.dsh-inject-queued li span:last-child { min-width: 0; white-space: pre-wrap; word-break: break-word; }
`;

export function injectStyles(doc = document) {
  const existing = doc.getElementById(STYLE_ID);
  if (existing) {
    existing.textContent = CSS;
    return () => existing.remove();
  }
  const style = doc.createElement("style");
  style.id = STYLE_ID;
  style.setAttribute("data-plugin", "dsh-inject");
  style.textContent = CSS;
  doc.head.appendChild(style);
  return () => style.remove();
}
