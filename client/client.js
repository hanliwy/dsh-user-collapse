window.__ModuleLoader__.load({
	id: "dsh-user-collapse",
	factory: (require) => {
		var module = { exports: {} };
		var exports = module.exports;
		Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
		let react = require("react");
		let _deepseek_ai_dsh_client_ui_primitives = require("@deepseek-ai/dsh-client-ui-primitives");
		let react_jsx_runtime = require("react/jsx-runtime");
		//#region src/client/locales.ts
		/** Plugin dictionary: expand/collapse copy for the collapsible user bubble. */
		const NS = "dsh-user-collapse";
		const zh = {
			"userCollapse.expand": "展开（约 {lines} 行）",
			"userCollapse.collapse": "收起",
			"userCollapse.extraBlock": "附加内容块",
			"userCollapse.truncated": "已截断，共 {total} 项",
			"userCollapse.copy": "复制",
			"userCollapse.copied": "已复制",
			"userCollapse.date": "{m}月{d}日 {time}",
			"userCollapse.dateYear": "{y}年{m}月{d}日 {time}",
			"userCollapse.referenceSummary": "引用了 {labels}",
			"userCollapse.referenceSeparator": "、"
		};
		const en = {
			"userCollapse.expand": "Expand ({lines} lines)",
			"userCollapse.collapse": "Collapse",
			"userCollapse.extraBlock": "Extra block",
			"userCollapse.truncated": "Truncated, {total} items",
			"userCollapse.copy": "Copy",
			"userCollapse.copied": "Copied",
			"userCollapse.date": "{m}/{d} {time}",
			"userCollapse.dateYear": "{y}/{m}/{d} {time}",
			"userCollapse.referenceSummary": "References {labels}",
			"userCollapse.referenceSeparator": ", "
		};
		//#endregion
		//#region \0dsh-css:/Volumes/liujianzuo_ssd/syncthing_ljz/old/Untitled/devspace/dsh-user-collapse/src/client/CollapsibleUserBubble.module.css.mjs
		const css = ".z70D1q_userRow{flex-direction:column;align-items:flex-end;gap:6px;display:flex}.z70D1q_userStack{flex-direction:column;align-items:flex-end;gap:8px;min-width:0;max-width:min(525px,82%);display:flex}.z70D1q_bubbleShell{max-width:100%;position:relative}.z70D1q_bubble{background:var(--dsw-specific-bubble);max-width:100%;color:var(--dsw-alias-label-primary);border-radius:22px;padding:10px 16px;font-size:16px;line-height:24px}.z70D1q_bubble[data-collapsed]{max-height:192px;overflow:hidden}.z70D1q_fade{background:linear-gradient(transparent, var(--dsw-specific-bubble));pointer-events:none;border-radius:0 0 22px 22px;height:48px;position:absolute;bottom:0;left:0;right:0}.z70D1q_toggle{height:24px;color:var(--dsw-alias-label-tertiary);cursor:pointer;background:0 0;border:none;border-radius:12px;padding:0 10px;font-size:13px;line-height:24px}.z70D1q_toggle:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-secondary)}.z70D1q_toggle:focus-visible{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-secondary)}.z70D1q_refChip{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-secondary);vertical-align:baseline;border-radius:8px;align-items:center;margin:0 2px;padding:1px 8px;font-size:14px;line-height:22px;display:inline-flex}.z70D1q_referenceSummary{color:var(--dsw-alias-label-tertiary);font-size:12px;line-height:18px}.z70D1q_actions{align-items:center;gap:10px;height:28px;display:flex}.z70D1q_timeStart{color:var(--dsw-alias-label-tertiary);white-space:nowrap;padding-right:12px;font-size:14px;line-height:24px}@media (hover:hover){[data-time-hover-root] .z70D1q_timeStart{opacity:0;transition:opacity 80ms}[data-time-hover-root]:hover .z70D1q_timeStart,[data-time-hover-root]:focus-within .z70D1q_timeStart{opacity:1}}.z70D1q_action{width:28px;height:28px;color:var(--dsw-alias-label-tertiary);cursor:pointer;background:0 0;border:none;border-radius:28px;justify-content:center;align-items:center;padding:6px;display:inline-flex}.z70D1q_action:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-secondary)}";
		const tagId = "dsh-user-collapse/CollapsibleUserBubble.module.css";
		if (typeof document !== "undefined" && document.querySelector("style[data-plugin-css=" + JSON.stringify(tagId) + "]") === null) {
			const tag = document.createElement("style");
			tag.dataset.plugin = "dsh-user-collapse";
			tag.dataset.pluginCss = tagId;
			tag.textContent = css;
			document.head.appendChild(tag);
		}
		var CollapsibleUserBubble_module_css_default = {
			"bubbleShell": "z70D1q_bubbleShell",
			"refChip": "z70D1q_refChip",
			"fade": "z70D1q_fade",
			"referenceSummary": "z70D1q_referenceSummary",
			"toggle": "z70D1q_toggle",
			"action": "z70D1q_action",
			"bubble": "z70D1q_bubble",
			"actions": "z70D1q_actions",
			"userStack": "z70D1q_userStack",
			"timeStart": "z70D1q_timeStart",
			"userRow": "z70D1q_userRow"
		};
		//#endregion
		//#region src/client/CollapsibleUserBubble.tsx
		/**
		* Collapsible user/steering bubble: a takeover renderer for the
		* `conversation.chat.node` keys `user` and `steering`. Reproduces the
		* built-in right-aligned user bubble (plain text + reference chips + image
		* rail + JSON extra blocks + hover clock/copy actions) and adds a default
		* max height with an expand/collapse toggle for long messages.
		*/
		/** Bubble line height, used to estimate the line count for the toggle label. */
		const LINE_HEIGHT_PX = 24;
		/** Split user content blocks into joined text, image refs, and the rest. */
		function contentParts(content) {
			const texts = [];
			const images = [];
			const rest = [];
			for (const block of content) {
				const b = block;
				if (b.type === "text" && typeof b.text === "string") texts.push(b.text);
				else if (b.type === "image" && b.attachment !== void 0) images.push({ attachment: b.attachment });
				else rest.push(block);
			}
			return {
				text: texts.join(""),
				images,
				rest
			};
		}
		/**
		* Reference-token projection (plain `/name` and `@name` chips) matching the
		* built-in bubble's decoration language minus its icon glyphs, which are not
		* reachable from an external package. The logged text stays the only truth.
		*/
		function projectUserText(text, sessionLabels) {
			const ranges = [];
			for (const rawLabel of [...new Set(sessionLabels)].sort((a, b) => b.length - a.length)) {
				const label = `@${rawLabel}`;
				let start = text.indexOf(label);
				while (start >= 0) {
					ranges.push({
						start,
						end: start + label.length,
						label,
						kind: "session"
					});
					start = text.indexOf(label, start + label.length);
				}
			}
			const re = /(^|\s)(\/[\w-]+|@"[^"\n]+"|@[^\s]+)/gu;
			let m;
			while ((m = re.exec(text)) !== null) {
				const tokenStart = m.index + (m[1]?.length ?? 0);
				const rawLabel = m[2] ?? "";
				const label = rawLabel.startsWith("@\"") ? rawLabel : rawLabel.replace(/[.,;:!?，。；：！？]+$/gu, "");
				if (label.length <= 1) continue;
				ranges.push({
					start: tokenStart,
					end: tokenStart + label.length,
					label,
					kind: "plain"
				});
			}
			ranges.sort((a, b) => a.start - b.start || (a.kind === b.kind ? b.end - a.end : a.kind === "session" ? -1 : 1));
			const parts = [];
			let cursor = 0;
			for (const range of ranges) {
				if (range.start < cursor) continue;
				const { start: tokenStart, end, label } = range;
				if (tokenStart > cursor) parts.push(/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.MessageText, { text: text.slice(cursor, tokenStart) }, cursor));
				const displayLabel = label.startsWith("@") && !label.startsWith("@\"") ? label.slice(1) : label;
				parts.push(/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
					className: CollapsibleUserBubble_module_css_default.refChip,
					title: label,
					children: displayLabel
				}, tokenStart));
				cursor = end;
			}
			if (parts.length === 0) return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.MessageText, { text });
			if (cursor < text.length) parts.push(/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.MessageText, { text: text.slice(cursor) }, cursor));
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(react_jsx_runtime.Fragment, { children: parts });
		}
		function pad2(n) {
			return String(n).padStart(2, "0");
		}
		/** Compact hover clock: HH:mm today, `M月D日 HH:mm` this year, else with the year. */
		function formatClock(time, now, t) {
			const d = new Date(time);
			const n = new Date(now);
			const clock = `${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
			if (d.getFullYear() === n.getFullYear() && d.getMonth() === n.getMonth() && d.getDate() === n.getDate()) return clock;
			const params = {
				m: d.getMonth() + 1,
				d: d.getDate(),
				time: clock
			};
			return d.getFullYear() === n.getFullYear() ? t("userCollapse.date", params) : t("userCollapse.dateYear", {
				...params,
				y: d.getFullYear()
			});
		}
		/** Hover-revealed clock + copy row below the bubble (built-in action language). */
		function BubbleActions({ text, time, t }) {
			const [copied, setCopied] = (0, react.useState)(false);
			const timer = (0, react.useRef)(void 0);
			(0, react.useEffect)(() => () => {
				clearTimeout(timer.current);
			}, []);
			const onCopy = (0, react.useCallback)(() => {
				(0, _deepseek_ai_dsh_client_ui_primitives.writeClipboard)(text).then(() => {
					setCopied(true);
					clearTimeout(timer.current);
					timer.current = setTimeout(() => {
						setCopied(false);
					}, 1e3);
				});
			}, [text]);
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: CollapsibleUserBubble_module_css_default.actions,
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
					className: CollapsibleUserBubble_module_css_default.timeStart,
					children: formatClock(time, Date.now(), t)
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
					type: "button",
					className: CollapsibleUserBubble_module_css_default.action,
					onClick: onCopy,
					"aria-label": copied ? t("userCollapse.copied") : t("userCollapse.copy"),
					children: copied ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.IconCheckOutline16, {}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.IconCopyOutline16, {})
				})]
			});
		}
		/** Collapsible user/steering keyed Chat renderer. */
		const CollapsibleUserBubble = (0, react.memo)(function CollapsibleUserBubble({ node, renderMessageImages, t }) {
			const data = node.data;
			const { text, images, rest } = contentParts(data.content);
			const showBubble = text !== "" || rest.length > 0;
			const contentRef = (0, react.useRef)(null);
			const [overflows, setOverflows] = (0, react.useState)(false);
			const [lines, setLines] = (0, react.useState)(0);
			const [collapsed, setCollapsed] = (0, react.useState)(true);
			(0, react.useLayoutEffect)(() => {
				const el = contentRef.current;
				if (el === null) return;
				setOverflows(el.scrollHeight > 196);
				setLines(Math.max(1, Math.ceil(el.scrollHeight / LINE_HEIGHT_PX)));
			}, [data.content]);
			const showToggle = overflows && showBubble;
			const isCollapsed = showToggle && collapsed;
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: CollapsibleUserBubble_module_css_default.userRow,
				"data-time-hover-root": true,
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: CollapsibleUserBubble_module_css_default.userStack,
					children: [
						renderMessageImages({
							images,
							align: "end"
						}),
						showBubble && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: CollapsibleUserBubble_module_css_default.bubbleShell,
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								ref: contentRef,
								className: CollapsibleUserBubble_module_css_default.bubble,
								"data-collapsed": isCollapsed || void 0,
								children: [projectUserText(text, data.referenceLabels ?? []), rest.map((block, i) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.JsonBlock, {
									label: t("userCollapse.extraBlock"),
									payload: block,
									truncatedLabel: (total) => t("userCollapse.truncated", { total })
								}, i))]
							}), isCollapsed && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: CollapsibleUserBubble_module_css_default.fade,
								"aria-hidden": "true"
							})]
						}),
						data.referenceLabels !== void 0 && data.referenceLabels.length > 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: CollapsibleUserBubble_module_css_default.referenceSummary,
							children: t("userCollapse.referenceSummary", { labels: data.referenceLabels.join(t("userCollapse.referenceSeparator")) })
						}),
						showToggle && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							className: CollapsibleUserBubble_module_css_default.toggle,
							"aria-expanded": !isCollapsed,
							onClick: () => {
								setCollapsed((current) => !current);
							},
							children: isCollapsed ? t("userCollapse.expand", { lines }) : t("userCollapse.collapse")
						})
					]
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(BubbleActions, {
					text,
					time: data.time,
					t
				})]
			});
		});
		//#endregion
		//#region src/client/index.ts
		/**
		* dsh-user-collapse client: shadows the `conversation.chat.node` keyed
		* entries for `user` and `steering` with a collapsible bubble renderer
		* (priority -1 renders below the built-in priority-0 registration; removing
		* the plugin restores the built-in renderer). Built by tsdown into the
		* __ModuleLoader__ factory bundle at client/client.js; the only externals
		* are the loader module table's react and ui-primitives entries.
		*/
		const name = "dsh-user-collapse";
		const inject = ["slots", "locale"];
		function apply(ctx) {
			ctx.effect(() => ctx.locale.register(NS, {
				zh,
				en
			}), "dsh-user-collapse: dictionaries");
			const t = ctx.locale.bind(NS);
			for (const key of ["user", "steering"]) ctx.slots.inject("conversation.chat.node", () => ctx.slots.register({
				name: "conversation.chat.node",
				key,
				priority: -1,
				locale: NS,
				inject: () => ({ t })
			}, CollapsibleUserBubble));
		}
		//#endregion
		exports.apply = apply;
		exports.inject = inject;
		exports.name = name;
		return module.exports;
	}
});

//# sourceMappingURL=client.js.map