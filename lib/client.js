window.__ModuleLoader__.load({
	id: "dsh-plugin-mindgraph",
	factory: (require) => {
		var module = { exports: {} };
		var exports = module.exports;
		Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
		//#region \0rolldown/runtime.js
		var __create = Object.create;
		var __defProp = Object.defineProperty;
		var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
		var __getOwnPropNames = Object.getOwnPropertyNames;
		var __getProtoOf = Object.getPrototypeOf;
		var __hasOwnProp = Object.prototype.hasOwnProperty;
		var __commonJSMin = (cb, mod) => () => (mod || (cb((mod = { exports: {} }).exports, mod), cb = null), mod.exports);
		var __copyProps = (to, from, except, desc) => {
			if (from && typeof from === "object" || typeof from === "function") for (var keys = __getOwnPropNames(from), i = 0, n = keys.length, key; i < n; i++) {
				key = keys[i];
				if (!__hasOwnProp.call(to, key) && key !== except) __defProp(to, key, {
					get: ((k) => from[k]).bind(null, key),
					enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable
				});
			}
			return to;
		};
		var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", {
			value: mod,
			enumerable: true
		}) : target, mod));
		//#endregion
		let react = require("react");
		react = __toESM(react, 1);
		let react_dom = require("react-dom");
		let _deepseek_ai_dsh_client_store = require("@deepseek-ai/dsh-client-store");
		let _deepseek_ai_dsh_client_ui_primitives = require("@deepseek-ai/dsh-client-ui-primitives");
		let react_jsx_runtime = require("react/jsx-runtime");
		//#region ../../../node_modules/.pnpm/classcat@5.0.5/node_modules/classcat/index.js
		function cc(names) {
			if (typeof names === "string" || typeof names === "number") return "" + names;
			let out = "";
			if (Array.isArray(names)) {
				for (let i = 0, tmp; i < names.length; i++) if ((tmp = cc(names[i])) !== "") out += (out && " ") + tmp;
			} else for (let k in names) if (names[k]) out += (out && " ") + k;
			return out;
		}
		//#endregion
		//#region ../../../node_modules/.pnpm/use-sync-external-store@1.6.0_react@18.3.1/node_modules/use-sync-external-store/cjs/use-sync-external-store-shim.production.js
		/**
		* @license React
		* use-sync-external-store-shim.production.js
		*
		* Copyright (c) Meta Platforms, Inc. and affiliates.
		*
		* This source code is licensed under the MIT license found in the
		* LICENSE file in the root directory of this source tree.
		*/
		var require_use_sync_external_store_shim_production = /* @__PURE__ */ __commonJSMin(((exports) => {
			var React$5 = require("react");
			function is(x, y) {
				return x === y && (0 !== x || 1 / x === 1 / y) || x !== x && y !== y;
			}
			var objectIs = "function" === typeof Object.is ? Object.is : is, useState = React$5.useState, useEffect = React$5.useEffect, useLayoutEffect = React$5.useLayoutEffect, useDebugValue = React$5.useDebugValue;
			function useSyncExternalStore$2(subscribe, getSnapshot) {
				var value = getSnapshot(), _useState = useState({ inst: {
					value,
					getSnapshot
				} }), inst = _useState[0].inst, forceUpdate = _useState[1];
				useLayoutEffect(function() {
					inst.value = value;
					inst.getSnapshot = getSnapshot;
					checkIfSnapshotChanged(inst) && forceUpdate({ inst });
				}, [
					subscribe,
					value,
					getSnapshot
				]);
				useEffect(function() {
					checkIfSnapshotChanged(inst) && forceUpdate({ inst });
					return subscribe(function() {
						checkIfSnapshotChanged(inst) && forceUpdate({ inst });
					});
				}, [subscribe]);
				useDebugValue(value);
				return value;
			}
			function checkIfSnapshotChanged(inst) {
				var latestGetSnapshot = inst.getSnapshot;
				inst = inst.value;
				try {
					var nextValue = latestGetSnapshot();
					return !objectIs(inst, nextValue);
				} catch (error) {
					return !0;
				}
			}
			function useSyncExternalStore$1(subscribe, getSnapshot) {
				return getSnapshot();
			}
			var shim = "undefined" === typeof window || "undefined" === typeof window.document || "undefined" === typeof window.document.createElement ? useSyncExternalStore$1 : useSyncExternalStore$2;
			exports.useSyncExternalStore = void 0 !== React$5.useSyncExternalStore ? React$5.useSyncExternalStore : shim;
		}));
		//#endregion
		//#region ../../../node_modules/.pnpm/use-sync-external-store@1.6.0_react@18.3.1/node_modules/use-sync-external-store/shim/index.js
		var require_shim = /* @__PURE__ */ __commonJSMin(((exports, module) => {
			module.exports = require_use_sync_external_store_shim_production();
		}));
		//#endregion
		//#region ../../../node_modules/.pnpm/use-sync-external-store@1.6.0_react@18.3.1/node_modules/use-sync-external-store/cjs/use-sync-external-store-shim/with-selector.production.js
		/**
		* @license React
		* use-sync-external-store-shim/with-selector.production.js
		*
		* Copyright (c) Meta Platforms, Inc. and affiliates.
		*
		* This source code is licensed under the MIT license found in the
		* LICENSE file in the root directory of this source tree.
		*/
		var require_with_selector_production = /* @__PURE__ */ __commonJSMin(((exports) => {
			var React$4 = require("react"), shim = require_shim();
			function is(x, y) {
				return x === y && (0 !== x || 1 / x === 1 / y) || x !== x && y !== y;
			}
			var objectIs = "function" === typeof Object.is ? Object.is : is, useSyncExternalStore = shim.useSyncExternalStore, useRef = React$4.useRef, useEffect = React$4.useEffect, useMemo = React$4.useMemo, useDebugValue = React$4.useDebugValue;
			exports.useSyncExternalStoreWithSelector = function(subscribe, getSnapshot, getServerSnapshot, selector, isEqual) {
				var instRef = useRef(null);
				if (null === instRef.current) {
					var inst = {
						hasValue: !1,
						value: null
					};
					instRef.current = inst;
				} else inst = instRef.current;
				instRef = useMemo(function() {
					function memoizedSelector(nextSnapshot) {
						if (!hasMemo) {
							hasMemo = !0;
							memoizedSnapshot = nextSnapshot;
							nextSnapshot = selector(nextSnapshot);
							if (void 0 !== isEqual && inst.hasValue) {
								var currentSelection = inst.value;
								if (isEqual(currentSelection, nextSnapshot)) return memoizedSelection = currentSelection;
							}
							return memoizedSelection = nextSnapshot;
						}
						currentSelection = memoizedSelection;
						if (objectIs(memoizedSnapshot, nextSnapshot)) return currentSelection;
						var nextSelection = selector(nextSnapshot);
						if (void 0 !== isEqual && isEqual(currentSelection, nextSelection)) return memoizedSnapshot = nextSnapshot, currentSelection;
						memoizedSnapshot = nextSnapshot;
						return memoizedSelection = nextSelection;
					}
					var hasMemo = !1, memoizedSnapshot, memoizedSelection, maybeGetServerSnapshot = void 0 === getServerSnapshot ? null : getServerSnapshot;
					return [function() {
						return memoizedSelector(getSnapshot());
					}, null === maybeGetServerSnapshot ? void 0 : function() {
						return memoizedSelector(maybeGetServerSnapshot());
					}];
				}, [
					getSnapshot,
					getServerSnapshot,
					selector,
					isEqual
				]);
				var value = useSyncExternalStore(subscribe, instRef[0], instRef[1]);
				useEffect(function() {
					inst.hasValue = !0;
					inst.value = value;
				}, [value]);
				useDebugValue(value);
				return value;
			};
		}));
		//#endregion
		//#region ../../../node_modules/.pnpm/use-sync-external-store@1.6.0_react@18.3.1/node_modules/use-sync-external-store/shim/with-selector.js
		var require_with_selector = /* @__PURE__ */ __commonJSMin(((exports, module) => {
			module.exports = require_with_selector_production();
		}));
		//#endregion
		//#region ../../../node_modules/.pnpm/zustand@4.5.7_@types+react@18.3.31_immer@10.2.0_react@18.3.1/node_modules/zustand/esm/vanilla.mjs
		const createStoreImpl = (createState) => {
			let state;
			const listeners = /* @__PURE__ */ new Set();
			const setState = (partial, replace) => {
				const nextState = typeof partial === "function" ? partial(state) : partial;
				if (!Object.is(nextState, state)) {
					const previousState = state;
					state = (replace != null ? replace : typeof nextState !== "object" || nextState === null) ? nextState : Object.assign({}, state, nextState);
					listeners.forEach((listener) => listener(state, previousState));
				}
			};
			const getState = () => state;
			const getInitialState = () => initialState;
			const subscribe = (listener) => {
				listeners.add(listener);
				return () => listeners.delete(listener);
			};
			const destroy = () => {
				listeners.clear();
			};
			const api = {
				setState,
				getState,
				getInitialState,
				subscribe,
				destroy
			};
			const initialState = state = createState(setState, getState, api);
			return api;
		};
		const createStore = (createState) => createState ? createStoreImpl(createState) : createStoreImpl;
		//#endregion
		//#region ../../../node_modules/.pnpm/zustand@4.5.7_@types+react@18.3.31_immer@10.2.0_react@18.3.1/node_modules/zustand/esm/traditional.mjs
		var import_with_selector = /* @__PURE__ */ __toESM(require_with_selector(), 1);
		const { useDebugValue } = react.default;
		const { useSyncExternalStoreWithSelector } = import_with_selector.default;
		const identity$2 = (arg) => arg;
		function useStoreWithEqualityFn(api, selector = identity$2, equalityFn) {
			const slice = useSyncExternalStoreWithSelector(api.subscribe, api.getState, api.getServerState || api.getInitialState, selector, equalityFn);
			useDebugValue(slice);
			return slice;
		}
		const createWithEqualityFnImpl = (createState, defaultEqualityFn) => {
			const api = createStore(createState);
			const useBoundStoreWithEqualityFn = (selector, equalityFn = defaultEqualityFn) => useStoreWithEqualityFn(api, selector, equalityFn);
			Object.assign(useBoundStoreWithEqualityFn, api);
			return useBoundStoreWithEqualityFn;
		};
		const createWithEqualityFn = (createState, defaultEqualityFn) => createState ? createWithEqualityFnImpl(createState, defaultEqualityFn) : createWithEqualityFnImpl;
		//#endregion
		//#region ../../../node_modules/.pnpm/zustand@4.5.7_@types+react@18.3.31_immer@10.2.0_react@18.3.1/node_modules/zustand/esm/shallow.mjs
		function shallow$1(objA, objB) {
			if (Object.is(objA, objB)) return true;
			if (typeof objA !== "object" || objA === null || typeof objB !== "object" || objB === null) return false;
			if (objA instanceof Map && objB instanceof Map) {
				if (objA.size !== objB.size) return false;
				for (const [key, value] of objA) if (!Object.is(value, objB.get(key))) return false;
				return true;
			}
			if (objA instanceof Set && objB instanceof Set) {
				if (objA.size !== objB.size) return false;
				for (const value of objA) if (!objB.has(value)) return false;
				return true;
			}
			const keysA = Object.keys(objA);
			if (keysA.length !== Object.keys(objB).length) return false;
			for (const keyA of keysA) if (!Object.prototype.hasOwnProperty.call(objB, keyA) || !Object.is(objA[keyA], objB[keyA])) return false;
			return true;
		}
		//#endregion
		//#region ../../../node_modules/.pnpm/d3-dispatch@3.0.1/node_modules/d3-dispatch/src/dispatch.js
		var noop$1 = { value: () => {} };
		function dispatch() {
			for (var i = 0, n = arguments.length, _ = {}, t; i < n; ++i) {
				if (!(t = arguments[i] + "") || t in _ || /[\s.]/.test(t)) throw new Error("illegal type: " + t);
				_[t] = [];
			}
			return new Dispatch(_);
		}
		function Dispatch(_) {
			this._ = _;
		}
		function parseTypenames$1(typenames, types) {
			return typenames.trim().split(/^|\s+/).map(function(t) {
				var name = "", i = t.indexOf(".");
				if (i >= 0) name = t.slice(i + 1), t = t.slice(0, i);
				if (t && !types.hasOwnProperty(t)) throw new Error("unknown type: " + t);
				return {
					type: t,
					name
				};
			});
		}
		Dispatch.prototype = dispatch.prototype = {
			constructor: Dispatch,
			on: function(typename, callback) {
				var _ = this._, T = parseTypenames$1(typename + "", _), t, i = -1, n = T.length;
				if (arguments.length < 2) {
					while (++i < n) if ((t = (typename = T[i]).type) && (t = get$1(_[t], typename.name))) return t;
					return;
				}
				if (callback != null && typeof callback !== "function") throw new Error("invalid callback: " + callback);
				while (++i < n) if (t = (typename = T[i]).type) _[t] = set$1(_[t], typename.name, callback);
				else if (callback == null) for (t in _) _[t] = set$1(_[t], typename.name, null);
				return this;
			},
			copy: function() {
				var copy = {}, _ = this._;
				for (var t in _) copy[t] = _[t].slice();
				return new Dispatch(copy);
			},
			call: function(type, that) {
				if ((n = arguments.length - 2) > 0) for (var args = new Array(n), i = 0, n, t; i < n; ++i) args[i] = arguments[i + 2];
				if (!this._.hasOwnProperty(type)) throw new Error("unknown type: " + type);
				for (t = this._[type], i = 0, n = t.length; i < n; ++i) t[i].value.apply(that, args);
			},
			apply: function(type, that, args) {
				if (!this._.hasOwnProperty(type)) throw new Error("unknown type: " + type);
				for (var t = this._[type], i = 0, n = t.length; i < n; ++i) t[i].value.apply(that, args);
			}
		};
		function get$1(type, name) {
			for (var i = 0, n = type.length, c; i < n; ++i) if ((c = type[i]).name === name) return c.value;
		}
		function set$1(type, name, callback) {
			for (var i = 0, n = type.length; i < n; ++i) if (type[i].name === name) {
				type[i] = noop$1, type = type.slice(0, i).concat(type.slice(i + 1));
				break;
			}
			if (callback != null) type.push({
				name,
				value: callback
			});
			return type;
		}
		//#endregion
		//#region ../../../node_modules/.pnpm/d3-selection@3.0.0/node_modules/d3-selection/src/matcher.js
		function matcher_default(selector) {
			return function() {
				return this.matches(selector);
			};
		}
		function childMatcher(selector) {
			return function(node) {
				return node.matches(selector);
			};
		}
		var namespaces_default = {
			svg: "http://www.w3.org/2000/svg",
			xhtml: "http://www.w3.org/1999/xhtml",
			xlink: "http://www.w3.org/1999/xlink",
			xml: "http://www.w3.org/XML/1998/namespace",
			xmlns: "http://www.w3.org/2000/xmlns/"
		};
		//#endregion
		//#region ../../../node_modules/.pnpm/d3-selection@3.0.0/node_modules/d3-selection/src/namespace.js
		function namespace_default(name) {
			var prefix = name += "", i = prefix.indexOf(":");
			if (i >= 0 && (prefix = name.slice(0, i)) !== "xmlns") name = name.slice(i + 1);
			return namespaces_default.hasOwnProperty(prefix) ? {
				space: namespaces_default[prefix],
				local: name
			} : name;
		}
		//#endregion
		//#region ../../../node_modules/.pnpm/d3-selection@3.0.0/node_modules/d3-selection/src/sourceEvent.js
		function sourceEvent_default(event) {
			let sourceEvent;
			while (sourceEvent = event.sourceEvent) event = sourceEvent;
			return event;
		}
		//#endregion
		//#region ../../../node_modules/.pnpm/d3-selection@3.0.0/node_modules/d3-selection/src/pointer.js
		function pointer_default(event, node) {
			event = sourceEvent_default(event);
			if (node === void 0) node = event.currentTarget;
			if (node) {
				var svg = node.ownerSVGElement || node;
				if (svg.createSVGPoint) {
					var point = svg.createSVGPoint();
					point.x = event.clientX, point.y = event.clientY;
					point = point.matrixTransform(node.getScreenCTM().inverse());
					return [point.x, point.y];
				}
				if (node.getBoundingClientRect) {
					var rect = node.getBoundingClientRect();
					return [event.clientX - rect.left - node.clientLeft, event.clientY - rect.top - node.clientTop];
				}
			}
			return [event.pageX, event.pageY];
		}
		//#endregion
		//#region ../../../node_modules/.pnpm/d3-selection@3.0.0/node_modules/d3-selection/src/selector.js
		function none() {}
		function selector_default(selector) {
			return selector == null ? none : function() {
				return this.querySelector(selector);
			};
		}
		//#endregion
		//#region ../../../node_modules/.pnpm/d3-selection@3.0.0/node_modules/d3-selection/src/selection/select.js
		function select_default$2(select) {
			if (typeof select !== "function") select = selector_default(select);
			for (var groups = this._groups, m = groups.length, subgroups = new Array(m), j = 0; j < m; ++j) for (var group = groups[j], n = group.length, subgroup = subgroups[j] = new Array(n), node, subnode, i = 0; i < n; ++i) if ((node = group[i]) && (subnode = select.call(node, node.__data__, i, group))) {
				if ("__data__" in node) subnode.__data__ = node.__data__;
				subgroup[i] = subnode;
			}
			return new Selection$1(subgroups, this._parents);
		}
		//#endregion
		//#region ../../../node_modules/.pnpm/d3-selection@3.0.0/node_modules/d3-selection/src/array.js
		function array(x) {
			return x == null ? [] : Array.isArray(x) ? x : Array.from(x);
		}
		//#endregion
		//#region ../../../node_modules/.pnpm/d3-selection@3.0.0/node_modules/d3-selection/src/selectorAll.js
		function empty() {
			return [];
		}
		function selectorAll_default(selector) {
			return selector == null ? empty : function() {
				return this.querySelectorAll(selector);
			};
		}
		//#endregion
		//#region ../../../node_modules/.pnpm/d3-selection@3.0.0/node_modules/d3-selection/src/selection/selectAll.js
		function arrayAll(select) {
			return function() {
				return array(select.apply(this, arguments));
			};
		}
		function selectAll_default$1(select) {
			if (typeof select === "function") select = arrayAll(select);
			else select = selectorAll_default(select);
			for (var groups = this._groups, m = groups.length, subgroups = [], parents = [], j = 0; j < m; ++j) for (var group = groups[j], n = group.length, node, i = 0; i < n; ++i) if (node = group[i]) {
				subgroups.push(select.call(node, node.__data__, i, group));
				parents.push(node);
			}
			return new Selection$1(subgroups, parents);
		}
		//#endregion
		//#region ../../../node_modules/.pnpm/d3-selection@3.0.0/node_modules/d3-selection/src/selection/selectChild.js
		var find = Array.prototype.find;
		function childFind(match) {
			return function() {
				return find.call(this.children, match);
			};
		}
		function childFirst() {
			return this.firstElementChild;
		}
		function selectChild_default(match) {
			return this.select(match == null ? childFirst : childFind(typeof match === "function" ? match : childMatcher(match)));
		}
		//#endregion
		//#region ../../../node_modules/.pnpm/d3-selection@3.0.0/node_modules/d3-selection/src/selection/selectChildren.js
		var filter = Array.prototype.filter;
		function children() {
			return Array.from(this.children);
		}
		function childrenFilter(match) {
			return function() {
				return filter.call(this.children, match);
			};
		}
		function selectChildren_default(match) {
			return this.selectAll(match == null ? children : childrenFilter(typeof match === "function" ? match : childMatcher(match)));
		}
		//#endregion
		//#region ../../../node_modules/.pnpm/d3-selection@3.0.0/node_modules/d3-selection/src/selection/filter.js
		function filter_default$1(match) {
			if (typeof match !== "function") match = matcher_default(match);
			for (var groups = this._groups, m = groups.length, subgroups = new Array(m), j = 0; j < m; ++j) for (var group = groups[j], n = group.length, subgroup = subgroups[j] = [], node, i = 0; i < n; ++i) if ((node = group[i]) && match.call(node, node.__data__, i, group)) subgroup.push(node);
			return new Selection$1(subgroups, this._parents);
		}
		//#endregion
		//#region ../../../node_modules/.pnpm/d3-selection@3.0.0/node_modules/d3-selection/src/selection/sparse.js
		function sparse_default(update) {
			return new Array(update.length);
		}
		//#endregion
		//#region ../../../node_modules/.pnpm/d3-selection@3.0.0/node_modules/d3-selection/src/selection/enter.js
		function enter_default() {
			return new Selection$1(this._enter || this._groups.map(sparse_default), this._parents);
		}
		function EnterNode(parent, datum) {
			this.ownerDocument = parent.ownerDocument;
			this.namespaceURI = parent.namespaceURI;
			this._next = null;
			this._parent = parent;
			this.__data__ = datum;
		}
		EnterNode.prototype = {
			constructor: EnterNode,
			appendChild: function(child) {
				return this._parent.insertBefore(child, this._next);
			},
			insertBefore: function(child, next) {
				return this._parent.insertBefore(child, next);
			},
			querySelector: function(selector) {
				return this._parent.querySelector(selector);
			},
			querySelectorAll: function(selector) {
				return this._parent.querySelectorAll(selector);
			}
		};
		//#endregion
		//#region ../../../node_modules/.pnpm/d3-selection@3.0.0/node_modules/d3-selection/src/constant.js
		function constant_default$3(x) {
			return function() {
				return x;
			};
		}
		//#endregion
		//#region ../../../node_modules/.pnpm/d3-selection@3.0.0/node_modules/d3-selection/src/selection/data.js
		function bindIndex(parent, group, enter, update, exit, data) {
			var i = 0, node, groupLength = group.length, dataLength = data.length;
			for (; i < dataLength; ++i) if (node = group[i]) {
				node.__data__ = data[i];
				update[i] = node;
			} else enter[i] = new EnterNode(parent, data[i]);
			for (; i < groupLength; ++i) if (node = group[i]) exit[i] = node;
		}
		function bindKey(parent, group, enter, update, exit, data, key) {
			var i, node, nodeByKeyValue = /* @__PURE__ */ new Map(), groupLength = group.length, dataLength = data.length, keyValues = new Array(groupLength), keyValue;
			for (i = 0; i < groupLength; ++i) if (node = group[i]) {
				keyValues[i] = keyValue = key.call(node, node.__data__, i, group) + "";
				if (nodeByKeyValue.has(keyValue)) exit[i] = node;
				else nodeByKeyValue.set(keyValue, node);
			}
			for (i = 0; i < dataLength; ++i) {
				keyValue = key.call(parent, data[i], i, data) + "";
				if (node = nodeByKeyValue.get(keyValue)) {
					update[i] = node;
					node.__data__ = data[i];
					nodeByKeyValue.delete(keyValue);
				} else enter[i] = new EnterNode(parent, data[i]);
			}
			for (i = 0; i < groupLength; ++i) if ((node = group[i]) && nodeByKeyValue.get(keyValues[i]) === node) exit[i] = node;
		}
		function datum(node) {
			return node.__data__;
		}
		function data_default(value, key) {
			if (!arguments.length) return Array.from(this, datum);
			var bind = key ? bindKey : bindIndex, parents = this._parents, groups = this._groups;
			if (typeof value !== "function") value = constant_default$3(value);
			for (var m = groups.length, update = new Array(m), enter = new Array(m), exit = new Array(m), j = 0; j < m; ++j) {
				var parent = parents[j], group = groups[j], groupLength = group.length, data = arraylike(value.call(parent, parent && parent.__data__, j, parents)), dataLength = data.length, enterGroup = enter[j] = new Array(dataLength), updateGroup = update[j] = new Array(dataLength);
				bind(parent, group, enterGroup, updateGroup, exit[j] = new Array(groupLength), data, key);
				for (var i0 = 0, i1 = 0, previous, next; i0 < dataLength; ++i0) if (previous = enterGroup[i0]) {
					if (i0 >= i1) i1 = i0 + 1;
					while (!(next = updateGroup[i1]) && ++i1 < dataLength);
					previous._next = next || null;
				}
			}
			update = new Selection$1(update, parents);
			update._enter = enter;
			update._exit = exit;
			return update;
		}
		function arraylike(data) {
			return typeof data === "object" && "length" in data ? data : Array.from(data);
		}
		//#endregion
		//#region ../../../node_modules/.pnpm/d3-selection@3.0.0/node_modules/d3-selection/src/selection/exit.js
		function exit_default() {
			return new Selection$1(this._exit || this._groups.map(sparse_default), this._parents);
		}
		//#endregion
		//#region ../../../node_modules/.pnpm/d3-selection@3.0.0/node_modules/d3-selection/src/selection/join.js
		function join_default(onenter, onupdate, onexit) {
			var enter = this.enter(), update = this, exit = this.exit();
			if (typeof onenter === "function") {
				enter = onenter(enter);
				if (enter) enter = enter.selection();
			} else enter = enter.append(onenter + "");
			if (onupdate != null) {
				update = onupdate(update);
				if (update) update = update.selection();
			}
			if (onexit == null) exit.remove();
			else onexit(exit);
			return enter && update ? enter.merge(update).order() : update;
		}
		//#endregion
		//#region ../../../node_modules/.pnpm/d3-selection@3.0.0/node_modules/d3-selection/src/selection/merge.js
		function merge_default$1(context) {
			var selection = context.selection ? context.selection() : context;
			for (var groups0 = this._groups, groups1 = selection._groups, m0 = groups0.length, m1 = groups1.length, m = Math.min(m0, m1), merges = new Array(m0), j = 0; j < m; ++j) for (var group0 = groups0[j], group1 = groups1[j], n = group0.length, merge = merges[j] = new Array(n), node, i = 0; i < n; ++i) if (node = group0[i] || group1[i]) merge[i] = node;
			for (; j < m0; ++j) merges[j] = groups0[j];
			return new Selection$1(merges, this._parents);
		}
		//#endregion
		//#region ../../../node_modules/.pnpm/d3-selection@3.0.0/node_modules/d3-selection/src/selection/order.js
		function order_default() {
			for (var groups = this._groups, j = -1, m = groups.length; ++j < m;) for (var group = groups[j], i = group.length - 1, next = group[i], node; --i >= 0;) if (node = group[i]) {
				if (next && node.compareDocumentPosition(next) ^ 4) next.parentNode.insertBefore(node, next);
				next = node;
			}
			return this;
		}
		//#endregion
		//#region ../../../node_modules/.pnpm/d3-selection@3.0.0/node_modules/d3-selection/src/selection/sort.js
		function sort_default(compare) {
			if (!compare) compare = ascending;
			function compareNode(a, b) {
				return a && b ? compare(a.__data__, b.__data__) : !a - !b;
			}
			for (var groups = this._groups, m = groups.length, sortgroups = new Array(m), j = 0; j < m; ++j) {
				for (var group = groups[j], n = group.length, sortgroup = sortgroups[j] = new Array(n), node, i = 0; i < n; ++i) if (node = group[i]) sortgroup[i] = node;
				sortgroup.sort(compareNode);
			}
			return new Selection$1(sortgroups, this._parents).order();
		}
		function ascending(a, b) {
			return a < b ? -1 : a > b ? 1 : a >= b ? 0 : NaN;
		}
		//#endregion
		//#region ../../../node_modules/.pnpm/d3-selection@3.0.0/node_modules/d3-selection/src/selection/call.js
		function call_default() {
			var callback = arguments[0];
			arguments[0] = this;
			callback.apply(null, arguments);
			return this;
		}
		//#endregion
		//#region ../../../node_modules/.pnpm/d3-selection@3.0.0/node_modules/d3-selection/src/selection/nodes.js
		function nodes_default() {
			return Array.from(this);
		}
		//#endregion
		//#region ../../../node_modules/.pnpm/d3-selection@3.0.0/node_modules/d3-selection/src/selection/node.js
		function node_default() {
			for (var groups = this._groups, j = 0, m = groups.length; j < m; ++j) for (var group = groups[j], i = 0, n = group.length; i < n; ++i) {
				var node = group[i];
				if (node) return node;
			}
			return null;
		}
		//#endregion
		//#region ../../../node_modules/.pnpm/d3-selection@3.0.0/node_modules/d3-selection/src/selection/size.js
		function size_default() {
			let size = 0;
			for (const node of this) ++size;
			return size;
		}
		//#endregion
		//#region ../../../node_modules/.pnpm/d3-selection@3.0.0/node_modules/d3-selection/src/selection/empty.js
		function empty_default() {
			return !this.node();
		}
		//#endregion
		//#region ../../../node_modules/.pnpm/d3-selection@3.0.0/node_modules/d3-selection/src/selection/each.js
		function each_default(callback) {
			for (var groups = this._groups, j = 0, m = groups.length; j < m; ++j) for (var group = groups[j], i = 0, n = group.length, node; i < n; ++i) if (node = group[i]) callback.call(node, node.__data__, i, group);
			return this;
		}
		//#endregion
		//#region ../../../node_modules/.pnpm/d3-selection@3.0.0/node_modules/d3-selection/src/selection/attr.js
		function attrRemove$1(name) {
			return function() {
				this.removeAttribute(name);
			};
		}
		function attrRemoveNS$1(fullname) {
			return function() {
				this.removeAttributeNS(fullname.space, fullname.local);
			};
		}
		function attrConstant$1(name, value) {
			return function() {
				this.setAttribute(name, value);
			};
		}
		function attrConstantNS$1(fullname, value) {
			return function() {
				this.setAttributeNS(fullname.space, fullname.local, value);
			};
		}
		function attrFunction$1(name, value) {
			return function() {
				var v = value.apply(this, arguments);
				if (v == null) this.removeAttribute(name);
				else this.setAttribute(name, v);
			};
		}
		function attrFunctionNS$1(fullname, value) {
			return function() {
				var v = value.apply(this, arguments);
				if (v == null) this.removeAttributeNS(fullname.space, fullname.local);
				else this.setAttributeNS(fullname.space, fullname.local, v);
			};
		}
		function attr_default$1(name, value) {
			var fullname = namespace_default(name);
			if (arguments.length < 2) {
				var node = this.node();
				return fullname.local ? node.getAttributeNS(fullname.space, fullname.local) : node.getAttribute(fullname);
			}
			return this.each((value == null ? fullname.local ? attrRemoveNS$1 : attrRemove$1 : typeof value === "function" ? fullname.local ? attrFunctionNS$1 : attrFunction$1 : fullname.local ? attrConstantNS$1 : attrConstant$1)(fullname, value));
		}
		//#endregion
		//#region ../../../node_modules/.pnpm/d3-selection@3.0.0/node_modules/d3-selection/src/window.js
		function window_default(node) {
			return node.ownerDocument && node.ownerDocument.defaultView || node.document && node || node.defaultView;
		}
		//#endregion
		//#region ../../../node_modules/.pnpm/d3-selection@3.0.0/node_modules/d3-selection/src/selection/style.js
		function styleRemove$1(name) {
			return function() {
				this.style.removeProperty(name);
			};
		}
		function styleConstant$1(name, value, priority) {
			return function() {
				this.style.setProperty(name, value, priority);
			};
		}
		function styleFunction$1(name, value, priority) {
			return function() {
				var v = value.apply(this, arguments);
				if (v == null) this.style.removeProperty(name);
				else this.style.setProperty(name, v, priority);
			};
		}
		function style_default$1(name, value, priority) {
			return arguments.length > 1 ? this.each((value == null ? styleRemove$1 : typeof value === "function" ? styleFunction$1 : styleConstant$1)(name, value, priority == null ? "" : priority)) : styleValue(this.node(), name);
		}
		function styleValue(node, name) {
			return node.style.getPropertyValue(name) || window_default(node).getComputedStyle(node, null).getPropertyValue(name);
		}
		//#endregion
		//#region ../../../node_modules/.pnpm/d3-selection@3.0.0/node_modules/d3-selection/src/selection/property.js
		function propertyRemove(name) {
			return function() {
				delete this[name];
			};
		}
		function propertyConstant(name, value) {
			return function() {
				this[name] = value;
			};
		}
		function propertyFunction(name, value) {
			return function() {
				var v = value.apply(this, arguments);
				if (v == null) delete this[name];
				else this[name] = v;
			};
		}
		function property_default(name, value) {
			return arguments.length > 1 ? this.each((value == null ? propertyRemove : typeof value === "function" ? propertyFunction : propertyConstant)(name, value)) : this.node()[name];
		}
		//#endregion
		//#region ../../../node_modules/.pnpm/d3-selection@3.0.0/node_modules/d3-selection/src/selection/classed.js
		function classArray(string) {
			return string.trim().split(/^|\s+/);
		}
		function classList(node) {
			return node.classList || new ClassList(node);
		}
		function ClassList(node) {
			this._node = node;
			this._names = classArray(node.getAttribute("class") || "");
		}
		ClassList.prototype = {
			add: function(name) {
				if (this._names.indexOf(name) < 0) {
					this._names.push(name);
					this._node.setAttribute("class", this._names.join(" "));
				}
			},
			remove: function(name) {
				var i = this._names.indexOf(name);
				if (i >= 0) {
					this._names.splice(i, 1);
					this._node.setAttribute("class", this._names.join(" "));
				}
			},
			contains: function(name) {
				return this._names.indexOf(name) >= 0;
			}
		};
		function classedAdd(node, names) {
			var list = classList(node), i = -1, n = names.length;
			while (++i < n) list.add(names[i]);
		}
		function classedRemove(node, names) {
			var list = classList(node), i = -1, n = names.length;
			while (++i < n) list.remove(names[i]);
		}
		function classedTrue(names) {
			return function() {
				classedAdd(this, names);
			};
		}
		function classedFalse(names) {
			return function() {
				classedRemove(this, names);
			};
		}
		function classedFunction(names, value) {
			return function() {
				(value.apply(this, arguments) ? classedAdd : classedRemove)(this, names);
			};
		}
		function classed_default(name, value) {
			var names = classArray(name + "");
			if (arguments.length < 2) {
				var list = classList(this.node()), i = -1, n = names.length;
				while (++i < n) if (!list.contains(names[i])) return false;
				return true;
			}
			return this.each((typeof value === "function" ? classedFunction : value ? classedTrue : classedFalse)(names, value));
		}
		//#endregion
		//#region ../../../node_modules/.pnpm/d3-selection@3.0.0/node_modules/d3-selection/src/selection/text.js
		function textRemove() {
			this.textContent = "";
		}
		function textConstant$1(value) {
			return function() {
				this.textContent = value;
			};
		}
		function textFunction$1(value) {
			return function() {
				var v = value.apply(this, arguments);
				this.textContent = v == null ? "" : v;
			};
		}
		function text_default$1(value) {
			return arguments.length ? this.each(value == null ? textRemove : (typeof value === "function" ? textFunction$1 : textConstant$1)(value)) : this.node().textContent;
		}
		//#endregion
		//#region ../../../node_modules/.pnpm/d3-selection@3.0.0/node_modules/d3-selection/src/selection/html.js
		function htmlRemove() {
			this.innerHTML = "";
		}
		function htmlConstant(value) {
			return function() {
				this.innerHTML = value;
			};
		}
		function htmlFunction(value) {
			return function() {
				var v = value.apply(this, arguments);
				this.innerHTML = v == null ? "" : v;
			};
		}
		function html_default(value) {
			return arguments.length ? this.each(value == null ? htmlRemove : (typeof value === "function" ? htmlFunction : htmlConstant)(value)) : this.node().innerHTML;
		}
		//#endregion
		//#region ../../../node_modules/.pnpm/d3-selection@3.0.0/node_modules/d3-selection/src/selection/raise.js
		function raise() {
			if (this.nextSibling) this.parentNode.appendChild(this);
		}
		function raise_default() {
			return this.each(raise);
		}
		//#endregion
		//#region ../../../node_modules/.pnpm/d3-selection@3.0.0/node_modules/d3-selection/src/selection/lower.js
		function lower() {
			if (this.previousSibling) this.parentNode.insertBefore(this, this.parentNode.firstChild);
		}
		function lower_default() {
			return this.each(lower);
		}
		//#endregion
		//#region ../../../node_modules/.pnpm/d3-selection@3.0.0/node_modules/d3-selection/src/creator.js
		function creatorInherit(name) {
			return function() {
				var document = this.ownerDocument, uri = this.namespaceURI;
				return uri === "http://www.w3.org/1999/xhtml" && document.documentElement.namespaceURI === "http://www.w3.org/1999/xhtml" ? document.createElement(name) : document.createElementNS(uri, name);
			};
		}
		function creatorFixed(fullname) {
			return function() {
				return this.ownerDocument.createElementNS(fullname.space, fullname.local);
			};
		}
		function creator_default(name) {
			var fullname = namespace_default(name);
			return (fullname.local ? creatorFixed : creatorInherit)(fullname);
		}
		//#endregion
		//#region ../../../node_modules/.pnpm/d3-selection@3.0.0/node_modules/d3-selection/src/selection/append.js
		function append_default(name) {
			var create = typeof name === "function" ? name : creator_default(name);
			return this.select(function() {
				return this.appendChild(create.apply(this, arguments));
			});
		}
		//#endregion
		//#region ../../../node_modules/.pnpm/d3-selection@3.0.0/node_modules/d3-selection/src/selection/insert.js
		function constantNull() {
			return null;
		}
		function insert_default(name, before) {
			var create = typeof name === "function" ? name : creator_default(name), select = before == null ? constantNull : typeof before === "function" ? before : selector_default(before);
			return this.select(function() {
				return this.insertBefore(create.apply(this, arguments), select.apply(this, arguments) || null);
			});
		}
		//#endregion
		//#region ../../../node_modules/.pnpm/d3-selection@3.0.0/node_modules/d3-selection/src/selection/remove.js
		function remove() {
			var parent = this.parentNode;
			if (parent) parent.removeChild(this);
		}
		function remove_default$1() {
			return this.each(remove);
		}
		//#endregion
		//#region ../../../node_modules/.pnpm/d3-selection@3.0.0/node_modules/d3-selection/src/selection/clone.js
		function selection_cloneShallow() {
			var clone = this.cloneNode(false), parent = this.parentNode;
			return parent ? parent.insertBefore(clone, this.nextSibling) : clone;
		}
		function selection_cloneDeep() {
			var clone = this.cloneNode(true), parent = this.parentNode;
			return parent ? parent.insertBefore(clone, this.nextSibling) : clone;
		}
		function clone_default(deep) {
			return this.select(deep ? selection_cloneDeep : selection_cloneShallow);
		}
		//#endregion
		//#region ../../../node_modules/.pnpm/d3-selection@3.0.0/node_modules/d3-selection/src/selection/datum.js
		function datum_default(value) {
			return arguments.length ? this.property("__data__", value) : this.node().__data__;
		}
		//#endregion
		//#region ../../../node_modules/.pnpm/d3-selection@3.0.0/node_modules/d3-selection/src/selection/on.js
		function contextListener(listener) {
			return function(event) {
				listener.call(this, event, this.__data__);
			};
		}
		function parseTypenames(typenames) {
			return typenames.trim().split(/^|\s+/).map(function(t) {
				var name = "", i = t.indexOf(".");
				if (i >= 0) name = t.slice(i + 1), t = t.slice(0, i);
				return {
					type: t,
					name
				};
			});
		}
		function onRemove(typename) {
			return function() {
				var on = this.__on;
				if (!on) return;
				for (var j = 0, i = -1, m = on.length, o; j < m; ++j) if (o = on[j], (!typename.type || o.type === typename.type) && o.name === typename.name) this.removeEventListener(o.type, o.listener, o.options);
				else on[++i] = o;
				if (++i) on.length = i;
				else delete this.__on;
			};
		}
		function onAdd(typename, value, options) {
			return function() {
				var on = this.__on, o, listener = contextListener(value);
				if (on) {
					for (var j = 0, m = on.length; j < m; ++j) if ((o = on[j]).type === typename.type && o.name === typename.name) {
						this.removeEventListener(o.type, o.listener, o.options);
						this.addEventListener(o.type, o.listener = listener, o.options = options);
						o.value = value;
						return;
					}
				}
				this.addEventListener(typename.type, listener, options);
				o = {
					type: typename.type,
					name: typename.name,
					value,
					listener,
					options
				};
				if (!on) this.__on = [o];
				else on.push(o);
			};
		}
		function on_default$1(typename, value, options) {
			var typenames = parseTypenames(typename + ""), i, n = typenames.length, t;
			if (arguments.length < 2) {
				var on = this.node().__on;
				if (on) {
					for (var j = 0, m = on.length, o; j < m; ++j) for (i = 0, o = on[j]; i < n; ++i) if ((t = typenames[i]).type === o.type && t.name === o.name) return o.value;
				}
				return;
			}
			on = value ? onAdd : onRemove;
			for (i = 0; i < n; ++i) this.each(on(typenames[i], value, options));
			return this;
		}
		//#endregion
		//#region ../../../node_modules/.pnpm/d3-selection@3.0.0/node_modules/d3-selection/src/selection/dispatch.js
		function dispatchEvent(node, type, params) {
			var window = window_default(node), event = window.CustomEvent;
			if (typeof event === "function") event = new event(type, params);
			else {
				event = window.document.createEvent("Event");
				if (params) event.initEvent(type, params.bubbles, params.cancelable), event.detail = params.detail;
				else event.initEvent(type, false, false);
			}
			node.dispatchEvent(event);
		}
		function dispatchConstant(type, params) {
			return function() {
				return dispatchEvent(this, type, params);
			};
		}
		function dispatchFunction(type, params) {
			return function() {
				return dispatchEvent(this, type, params.apply(this, arguments));
			};
		}
		function dispatch_default(type, params) {
			return this.each((typeof params === "function" ? dispatchFunction : dispatchConstant)(type, params));
		}
		//#endregion
		//#region ../../../node_modules/.pnpm/d3-selection@3.0.0/node_modules/d3-selection/src/selection/iterator.js
		function* iterator_default() {
			for (var groups = this._groups, j = 0, m = groups.length; j < m; ++j) for (var group = groups[j], i = 0, n = group.length, node; i < n; ++i) if (node = group[i]) yield node;
		}
		//#endregion
		//#region ../../../node_modules/.pnpm/d3-selection@3.0.0/node_modules/d3-selection/src/selection/index.js
		var root = [null];
		function Selection$1(groups, parents) {
			this._groups = groups;
			this._parents = parents;
		}
		function selection() {
			return new Selection$1([[document.documentElement]], root);
		}
		function selection_selection() {
			return this;
		}
		Selection$1.prototype = selection.prototype = {
			constructor: Selection$1,
			select: select_default$2,
			selectAll: selectAll_default$1,
			selectChild: selectChild_default,
			selectChildren: selectChildren_default,
			filter: filter_default$1,
			data: data_default,
			enter: enter_default,
			exit: exit_default,
			join: join_default,
			merge: merge_default$1,
			selection: selection_selection,
			order: order_default,
			sort: sort_default,
			call: call_default,
			nodes: nodes_default,
			node: node_default,
			size: size_default,
			empty: empty_default,
			each: each_default,
			attr: attr_default$1,
			style: style_default$1,
			property: property_default,
			classed: classed_default,
			text: text_default$1,
			html: html_default,
			raise: raise_default,
			lower: lower_default,
			append: append_default,
			insert: insert_default,
			remove: remove_default$1,
			clone: clone_default,
			datum: datum_default,
			on: on_default$1,
			dispatch: dispatch_default,
			[Symbol.iterator]: iterator_default
		};
		//#endregion
		//#region ../../../node_modules/.pnpm/d3-selection@3.0.0/node_modules/d3-selection/src/select.js
		function select_default$1(selector) {
			return typeof selector === "string" ? new Selection$1([[document.querySelector(selector)]], [document.documentElement]) : new Selection$1([[selector]], root);
		}
		//#endregion
		//#region ../../../node_modules/.pnpm/d3-drag@3.0.0/node_modules/d3-drag/src/noevent.js
		const nonpassive = { passive: false };
		const nonpassivecapture = {
			capture: true,
			passive: false
		};
		function nopropagation$1(event) {
			event.stopImmediatePropagation();
		}
		function noevent_default$1(event) {
			event.preventDefault();
			event.stopImmediatePropagation();
		}
		//#endregion
		//#region ../../../node_modules/.pnpm/d3-drag@3.0.0/node_modules/d3-drag/src/nodrag.js
		function nodrag_default(view) {
			var root = view.document.documentElement, selection = select_default$1(view).on("dragstart.drag", noevent_default$1, nonpassivecapture);
			if ("onselectstart" in root) selection.on("selectstart.drag", noevent_default$1, nonpassivecapture);
			else {
				root.__noselect = root.style.MozUserSelect;
				root.style.MozUserSelect = "none";
			}
		}
		function yesdrag(view, noclick) {
			var root = view.document.documentElement, selection = select_default$1(view).on("dragstart.drag", null);
			if (noclick) {
				selection.on("click.drag", noevent_default$1, nonpassivecapture);
				setTimeout(function() {
					selection.on("click.drag", null);
				}, 0);
			}
			if ("onselectstart" in root) selection.on("selectstart.drag", null);
			else {
				root.style.MozUserSelect = root.__noselect;
				delete root.__noselect;
			}
		}
		//#endregion
		//#region ../../../node_modules/.pnpm/d3-drag@3.0.0/node_modules/d3-drag/src/constant.js
		var constant_default$2 = (x) => () => x;
		//#endregion
		//#region ../../../node_modules/.pnpm/d3-drag@3.0.0/node_modules/d3-drag/src/event.js
		function DragEvent(type, { sourceEvent, subject, target, identifier, active, x, y, dx, dy, dispatch }) {
			Object.defineProperties(this, {
				type: {
					value: type,
					enumerable: true,
					configurable: true
				},
				sourceEvent: {
					value: sourceEvent,
					enumerable: true,
					configurable: true
				},
				subject: {
					value: subject,
					enumerable: true,
					configurable: true
				},
				target: {
					value: target,
					enumerable: true,
					configurable: true
				},
				identifier: {
					value: identifier,
					enumerable: true,
					configurable: true
				},
				active: {
					value: active,
					enumerable: true,
					configurable: true
				},
				x: {
					value: x,
					enumerable: true,
					configurable: true
				},
				y: {
					value: y,
					enumerable: true,
					configurable: true
				},
				dx: {
					value: dx,
					enumerable: true,
					configurable: true
				},
				dy: {
					value: dy,
					enumerable: true,
					configurable: true
				},
				_: { value: dispatch }
			});
		}
		DragEvent.prototype.on = function() {
			var value = this._.on.apply(this._, arguments);
			return value === this._ ? this : value;
		};
		//#endregion
		//#region ../../../node_modules/.pnpm/d3-drag@3.0.0/node_modules/d3-drag/src/drag.js
		function defaultFilter$1(event) {
			return !event.ctrlKey && !event.button;
		}
		function defaultContainer() {
			return this.parentNode;
		}
		function defaultSubject(event, d) {
			return d == null ? {
				x: event.x,
				y: event.y
			} : d;
		}
		function defaultTouchable$1() {
			return navigator.maxTouchPoints || "ontouchstart" in this;
		}
		function drag_default() {
			var filter = defaultFilter$1, container = defaultContainer, subject = defaultSubject, touchable = defaultTouchable$1, gestures = {}, listeners = dispatch("start", "drag", "end"), active = 0, mousedownx, mousedowny, mousemoving, touchending, clickDistance2 = 0;
			function drag(selection) {
				selection.on("mousedown.drag", mousedowned).filter(touchable).on("touchstart.drag", touchstarted).on("touchmove.drag", touchmoved, nonpassive).on("touchend.drag touchcancel.drag", touchended).style("touch-action", "none").style("-webkit-tap-highlight-color", "rgba(0,0,0,0)");
			}
			function mousedowned(event, d) {
				if (touchending || !filter.call(this, event, d)) return;
				var gesture = beforestart(this, container.call(this, event, d), event, d, "mouse");
				if (!gesture) return;
				select_default$1(event.view).on("mousemove.drag", mousemoved, nonpassivecapture).on("mouseup.drag", mouseupped, nonpassivecapture);
				nodrag_default(event.view);
				nopropagation$1(event);
				mousemoving = false;
				mousedownx = event.clientX;
				mousedowny = event.clientY;
				gesture("start", event);
			}
			function mousemoved(event) {
				noevent_default$1(event);
				if (!mousemoving) {
					var dx = event.clientX - mousedownx, dy = event.clientY - mousedowny;
					mousemoving = dx * dx + dy * dy > clickDistance2;
				}
				gestures.mouse("drag", event);
			}
			function mouseupped(event) {
				select_default$1(event.view).on("mousemove.drag mouseup.drag", null);
				yesdrag(event.view, mousemoving);
				noevent_default$1(event);
				gestures.mouse("end", event);
			}
			function touchstarted(event, d) {
				if (!filter.call(this, event, d)) return;
				var touches = event.changedTouches, c = container.call(this, event, d), n = touches.length, i, gesture;
				for (i = 0; i < n; ++i) if (gesture = beforestart(this, c, event, d, touches[i].identifier, touches[i])) {
					nopropagation$1(event);
					gesture("start", event, touches[i]);
				}
			}
			function touchmoved(event) {
				var touches = event.changedTouches, n = touches.length, i, gesture;
				for (i = 0; i < n; ++i) if (gesture = gestures[touches[i].identifier]) {
					noevent_default$1(event);
					gesture("drag", event, touches[i]);
				}
			}
			function touchended(event) {
				var touches = event.changedTouches, n = touches.length, i, gesture;
				if (touchending) clearTimeout(touchending);
				touchending = setTimeout(function() {
					touchending = null;
				}, 500);
				for (i = 0; i < n; ++i) if (gesture = gestures[touches[i].identifier]) {
					nopropagation$1(event);
					gesture("end", event, touches[i]);
				}
			}
			function beforestart(that, container, event, d, identifier, touch) {
				var dispatch = listeners.copy(), p = pointer_default(touch || event, container), dx, dy, s;
				if ((s = subject.call(that, new DragEvent("beforestart", {
					sourceEvent: event,
					target: drag,
					identifier,
					active,
					x: p[0],
					y: p[1],
					dx: 0,
					dy: 0,
					dispatch
				}), d)) == null) return;
				dx = s.x - p[0] || 0;
				dy = s.y - p[1] || 0;
				return function gesture(type, event, touch) {
					var p0 = p, n;
					switch (type) {
						case "start":
							gestures[identifier] = gesture, n = active++;
							break;
						case "end": delete gestures[identifier], --active;
						case "drag":
							p = pointer_default(touch || event, container), n = active;
							break;
					}
					dispatch.call(type, that, new DragEvent(type, {
						sourceEvent: event,
						subject: s,
						target: drag,
						identifier,
						active: n,
						x: p[0] + dx,
						y: p[1] + dy,
						dx: p[0] - p0[0],
						dy: p[1] - p0[1],
						dispatch
					}), d);
				};
			}
			drag.filter = function(_) {
				return arguments.length ? (filter = typeof _ === "function" ? _ : constant_default$2(!!_), drag) : filter;
			};
			drag.container = function(_) {
				return arguments.length ? (container = typeof _ === "function" ? _ : constant_default$2(_), drag) : container;
			};
			drag.subject = function(_) {
				return arguments.length ? (subject = typeof _ === "function" ? _ : constant_default$2(_), drag) : subject;
			};
			drag.touchable = function(_) {
				return arguments.length ? (touchable = typeof _ === "function" ? _ : constant_default$2(!!_), drag) : touchable;
			};
			drag.on = function() {
				var value = listeners.on.apply(listeners, arguments);
				return value === listeners ? drag : value;
			};
			drag.clickDistance = function(_) {
				return arguments.length ? (clickDistance2 = (_ = +_) * _, drag) : Math.sqrt(clickDistance2);
			};
			return drag;
		}
		//#endregion
		//#region ../../../node_modules/.pnpm/d3-interpolate@3.0.1/node_modules/d3-interpolate/src/number.js
		function number_default(a, b) {
			return a = +a, b = +b, function(t) {
				return a * (1 - t) + b * t;
			};
		}
		//#endregion
		//#region ../../../node_modules/.pnpm/d3-interpolate@3.0.1/node_modules/d3-interpolate/src/string.js
		var reA = /[-+]?(?:\d+\.?\d*|\.?\d+)(?:[eE][-+]?\d+)?/g, reB = new RegExp(reA.source, "g");
		function zero(b) {
			return function() {
				return b;
			};
		}
		function one(b) {
			return function(t) {
				return b(t) + "";
			};
		}
		function string_default(a, b) {
			var bi = reA.lastIndex = reB.lastIndex = 0, am, bm, bs, i = -1, s = [], q = [];
			a = a + "", b = b + "";
			while ((am = reA.exec(a)) && (bm = reB.exec(b))) {
				if ((bs = bm.index) > bi) {
					bs = b.slice(bi, bs);
					if (s[i]) s[i] += bs;
					else s[++i] = bs;
				}
				if ((am = am[0]) === (bm = bm[0])) if (s[i]) s[i] += bm;
				else s[++i] = bm;
				else {
					s[++i] = null;
					q.push({
						i,
						x: number_default(am, bm)
					});
				}
				bi = reB.lastIndex;
			}
			if (bi < b.length) {
				bs = b.slice(bi);
				if (s[i]) s[i] += bs;
				else s[++i] = bs;
			}
			return s.length < 2 ? q[0] ? one(q[0].x) : zero(b) : (b = q.length, function(t) {
				for (var i = 0, o; i < b; ++i) s[(o = q[i]).i] = o.x(t);
				return s.join("");
			});
		}
		//#endregion
		//#region ../../../node_modules/.pnpm/d3-interpolate@3.0.1/node_modules/d3-interpolate/src/transform/decompose.js
		var degrees = 180 / Math.PI;
		var identity$1 = {
			translateX: 0,
			translateY: 0,
			rotate: 0,
			skewX: 0,
			scaleX: 1,
			scaleY: 1
		};
		function decompose_default(a, b, c, d, e, f) {
			var scaleX, scaleY, skewX;
			if (scaleX = Math.sqrt(a * a + b * b)) a /= scaleX, b /= scaleX;
			if (skewX = a * c + b * d) c -= a * skewX, d -= b * skewX;
			if (scaleY = Math.sqrt(c * c + d * d)) c /= scaleY, d /= scaleY, skewX /= scaleY;
			if (a * d < b * c) a = -a, b = -b, skewX = -skewX, scaleX = -scaleX;
			return {
				translateX: e,
				translateY: f,
				rotate: Math.atan2(b, a) * degrees,
				skewX: Math.atan(skewX) * degrees,
				scaleX,
				scaleY
			};
		}
		//#endregion
		//#region ../../../node_modules/.pnpm/d3-interpolate@3.0.1/node_modules/d3-interpolate/src/transform/parse.js
		var svgNode;
		function parseCss(value) {
			const m = new (typeof DOMMatrix === "function" ? DOMMatrix : WebKitCSSMatrix)(value + "");
			return m.isIdentity ? identity$1 : decompose_default(m.a, m.b, m.c, m.d, m.e, m.f);
		}
		function parseSvg(value) {
			if (value == null) return identity$1;
			if (!svgNode) svgNode = document.createElementNS("http://www.w3.org/2000/svg", "g");
			svgNode.setAttribute("transform", value);
			if (!(value = svgNode.transform.baseVal.consolidate())) return identity$1;
			value = value.matrix;
			return decompose_default(value.a, value.b, value.c, value.d, value.e, value.f);
		}
		//#endregion
		//#region ../../../node_modules/.pnpm/d3-interpolate@3.0.1/node_modules/d3-interpolate/src/transform/index.js
		function interpolateTransform(parse, pxComma, pxParen, degParen) {
			function pop(s) {
				return s.length ? s.pop() + " " : "";
			}
			function translate(xa, ya, xb, yb, s, q) {
				if (xa !== xb || ya !== yb) {
					var i = s.push("translate(", null, pxComma, null, pxParen);
					q.push({
						i: i - 4,
						x: number_default(xa, xb)
					}, {
						i: i - 2,
						x: number_default(ya, yb)
					});
				} else if (xb || yb) s.push("translate(" + xb + pxComma + yb + pxParen);
			}
			function rotate(a, b, s, q) {
				if (a !== b) {
					if (a - b > 180) b += 360;
					else if (b - a > 180) a += 360;
					q.push({
						i: s.push(pop(s) + "rotate(", null, degParen) - 2,
						x: number_default(a, b)
					});
				} else if (b) s.push(pop(s) + "rotate(" + b + degParen);
			}
			function skewX(a, b, s, q) {
				if (a !== b) q.push({
					i: s.push(pop(s) + "skewX(", null, degParen) - 2,
					x: number_default(a, b)
				});
				else if (b) s.push(pop(s) + "skewX(" + b + degParen);
			}
			function scale(xa, ya, xb, yb, s, q) {
				if (xa !== xb || ya !== yb) {
					var i = s.push(pop(s) + "scale(", null, ",", null, ")");
					q.push({
						i: i - 4,
						x: number_default(xa, xb)
					}, {
						i: i - 2,
						x: number_default(ya, yb)
					});
				} else if (xb !== 1 || yb !== 1) s.push(pop(s) + "scale(" + xb + "," + yb + ")");
			}
			return function(a, b) {
				var s = [], q = [];
				a = parse(a), b = parse(b);
				translate(a.translateX, a.translateY, b.translateX, b.translateY, s, q);
				rotate(a.rotate, b.rotate, s, q);
				skewX(a.skewX, b.skewX, s, q);
				scale(a.scaleX, a.scaleY, b.scaleX, b.scaleY, s, q);
				a = b = null;
				return function(t) {
					var i = -1, n = q.length, o;
					while (++i < n) s[(o = q[i]).i] = o.x(t);
					return s.join("");
				};
			};
		}
		var interpolateTransformCss = interpolateTransform(parseCss, "px, ", "px)", "deg)");
		var interpolateTransformSvg = interpolateTransform(parseSvg, ", ", ")", ")");
		//#endregion
		//#region ../../../node_modules/.pnpm/d3-interpolate@3.0.1/node_modules/d3-interpolate/src/zoom.js
		var epsilon2 = 1e-12;
		function cosh(x) {
			return ((x = Math.exp(x)) + 1 / x) / 2;
		}
		function sinh(x) {
			return ((x = Math.exp(x)) - 1 / x) / 2;
		}
		function tanh(x) {
			return ((x = Math.exp(2 * x)) - 1) / (x + 1);
		}
		var zoom_default$1 = (function zoomRho(rho, rho2, rho4) {
			function zoom(p0, p1) {
				var ux0 = p0[0], uy0 = p0[1], w0 = p0[2], ux1 = p1[0], uy1 = p1[1], w1 = p1[2], dx = ux1 - ux0, dy = uy1 - uy0, d2 = dx * dx + dy * dy, i, S;
				if (d2 < epsilon2) {
					S = Math.log(w1 / w0) / rho;
					i = function(t) {
						return [
							ux0 + t * dx,
							uy0 + t * dy,
							w0 * Math.exp(rho * t * S)
						];
					};
				} else {
					var d1 = Math.sqrt(d2), b0 = (w1 * w1 - w0 * w0 + rho4 * d2) / (2 * w0 * rho2 * d1), b1 = (w1 * w1 - w0 * w0 - rho4 * d2) / (2 * w1 * rho2 * d1), r0 = Math.log(Math.sqrt(b0 * b0 + 1) - b0);
					S = (Math.log(Math.sqrt(b1 * b1 + 1) - b1) - r0) / rho;
					i = function(t) {
						var s = t * S, coshr0 = cosh(r0), u = w0 / (rho2 * d1) * (coshr0 * tanh(rho * s + r0) - sinh(r0));
						return [
							ux0 + u * dx,
							uy0 + u * dy,
							w0 * coshr0 / cosh(rho * s + r0)
						];
					};
				}
				i.duration = S * 1e3 * rho / Math.SQRT2;
				return i;
			}
			zoom.rho = function(_) {
				var _1 = Math.max(.001, +_), _2 = _1 * _1;
				return zoomRho(_1, _2, _2 * _2);
			};
			return zoom;
		})(Math.SQRT2, 2, 4);
		//#endregion
		//#region ../../../node_modules/.pnpm/d3-color@3.1.0/node_modules/d3-color/src/define.js
		function define_default(constructor, factory, prototype) {
			constructor.prototype = factory.prototype = prototype;
			prototype.constructor = constructor;
		}
		function extend(parent, definition) {
			var prototype = Object.create(parent.prototype);
			for (var key in definition) prototype[key] = definition[key];
			return prototype;
		}
		//#endregion
		//#region ../../../node_modules/.pnpm/d3-color@3.1.0/node_modules/d3-color/src/color.js
		function Color() {}
		var darker = .7;
		var brighter = 1 / darker;
		var reI = "\\s*([+-]?\\d+)\\s*", reN = "\\s*([+-]?(?:\\d*\\.)?\\d+(?:[eE][+-]?\\d+)?)\\s*", reP = "\\s*([+-]?(?:\\d*\\.)?\\d+(?:[eE][+-]?\\d+)?)%\\s*", reHex = /^#([0-9a-f]{3,8})$/, reRgbInteger = new RegExp(`^rgb\\(${reI},${reI},${reI}\\)$`), reRgbPercent = new RegExp(`^rgb\\(${reP},${reP},${reP}\\)$`), reRgbaInteger = new RegExp(`^rgba\\(${reI},${reI},${reI},${reN}\\)$`), reRgbaPercent = new RegExp(`^rgba\\(${reP},${reP},${reP},${reN}\\)$`), reHslPercent = new RegExp(`^hsl\\(${reN},${reP},${reP}\\)$`), reHslaPercent = new RegExp(`^hsla\\(${reN},${reP},${reP},${reN}\\)$`);
		var named = {
			aliceblue: 15792383,
			antiquewhite: 16444375,
			aqua: 65535,
			aquamarine: 8388564,
			azure: 15794175,
			beige: 16119260,
			bisque: 16770244,
			black: 0,
			blanchedalmond: 16772045,
			blue: 255,
			blueviolet: 9055202,
			brown: 10824234,
			burlywood: 14596231,
			cadetblue: 6266528,
			chartreuse: 8388352,
			chocolate: 13789470,
			coral: 16744272,
			cornflowerblue: 6591981,
			cornsilk: 16775388,
			crimson: 14423100,
			cyan: 65535,
			darkblue: 139,
			darkcyan: 35723,
			darkgoldenrod: 12092939,
			darkgray: 11119017,
			darkgreen: 25600,
			darkgrey: 11119017,
			darkkhaki: 12433259,
			darkmagenta: 9109643,
			darkolivegreen: 5597999,
			darkorange: 16747520,
			darkorchid: 10040012,
			darkred: 9109504,
			darksalmon: 15308410,
			darkseagreen: 9419919,
			darkslateblue: 4734347,
			darkslategray: 3100495,
			darkslategrey: 3100495,
			darkturquoise: 52945,
			darkviolet: 9699539,
			deeppink: 16716947,
			deepskyblue: 49151,
			dimgray: 6908265,
			dimgrey: 6908265,
			dodgerblue: 2003199,
			firebrick: 11674146,
			floralwhite: 16775920,
			forestgreen: 2263842,
			fuchsia: 16711935,
			gainsboro: 14474460,
			ghostwhite: 16316671,
			gold: 16766720,
			goldenrod: 14329120,
			gray: 8421504,
			green: 32768,
			greenyellow: 11403055,
			grey: 8421504,
			honeydew: 15794160,
			hotpink: 16738740,
			indianred: 13458524,
			indigo: 4915330,
			ivory: 16777200,
			khaki: 15787660,
			lavender: 15132410,
			lavenderblush: 16773365,
			lawngreen: 8190976,
			lemonchiffon: 16775885,
			lightblue: 11393254,
			lightcoral: 15761536,
			lightcyan: 14745599,
			lightgoldenrodyellow: 16448210,
			lightgray: 13882323,
			lightgreen: 9498256,
			lightgrey: 13882323,
			lightpink: 16758465,
			lightsalmon: 16752762,
			lightseagreen: 2142890,
			lightskyblue: 8900346,
			lightslategray: 7833753,
			lightslategrey: 7833753,
			lightsteelblue: 11584734,
			lightyellow: 16777184,
			lime: 65280,
			limegreen: 3329330,
			linen: 16445670,
			magenta: 16711935,
			maroon: 8388608,
			mediumaquamarine: 6737322,
			mediumblue: 205,
			mediumorchid: 12211667,
			mediumpurple: 9662683,
			mediumseagreen: 3978097,
			mediumslateblue: 8087790,
			mediumspringgreen: 64154,
			mediumturquoise: 4772300,
			mediumvioletred: 13047173,
			midnightblue: 1644912,
			mintcream: 16121850,
			mistyrose: 16770273,
			moccasin: 16770229,
			navajowhite: 16768685,
			navy: 128,
			oldlace: 16643558,
			olive: 8421376,
			olivedrab: 7048739,
			orange: 16753920,
			orangered: 16729344,
			orchid: 14315734,
			palegoldenrod: 15657130,
			palegreen: 10025880,
			paleturquoise: 11529966,
			palevioletred: 14381203,
			papayawhip: 16773077,
			peachpuff: 16767673,
			peru: 13468991,
			pink: 16761035,
			plum: 14524637,
			powderblue: 11591910,
			purple: 8388736,
			rebeccapurple: 6697881,
			red: 16711680,
			rosybrown: 12357519,
			royalblue: 4286945,
			saddlebrown: 9127187,
			salmon: 16416882,
			sandybrown: 16032864,
			seagreen: 3050327,
			seashell: 16774638,
			sienna: 10506797,
			silver: 12632256,
			skyblue: 8900331,
			slateblue: 6970061,
			slategray: 7372944,
			slategrey: 7372944,
			snow: 16775930,
			springgreen: 65407,
			steelblue: 4620980,
			tan: 13808780,
			teal: 32896,
			thistle: 14204888,
			tomato: 16737095,
			turquoise: 4251856,
			violet: 15631086,
			wheat: 16113331,
			white: 16777215,
			whitesmoke: 16119285,
			yellow: 16776960,
			yellowgreen: 10145074
		};
		define_default(Color, color, {
			copy(channels) {
				return Object.assign(new this.constructor(), this, channels);
			},
			displayable() {
				return this.rgb().displayable();
			},
			hex: color_formatHex,
			formatHex: color_formatHex,
			formatHex8: color_formatHex8,
			formatHsl: color_formatHsl,
			formatRgb: color_formatRgb,
			toString: color_formatRgb
		});
		function color_formatHex() {
			return this.rgb().formatHex();
		}
		function color_formatHex8() {
			return this.rgb().formatHex8();
		}
		function color_formatHsl() {
			return hslConvert(this).formatHsl();
		}
		function color_formatRgb() {
			return this.rgb().formatRgb();
		}
		function color(format) {
			var m, l;
			format = (format + "").trim().toLowerCase();
			return (m = reHex.exec(format)) ? (l = m[1].length, m = parseInt(m[1], 16), l === 6 ? rgbn(m) : l === 3 ? new Rgb(m >> 8 & 15 | m >> 4 & 240, m >> 4 & 15 | m & 240, (m & 15) << 4 | m & 15, 1) : l === 8 ? rgba(m >> 24 & 255, m >> 16 & 255, m >> 8 & 255, (m & 255) / 255) : l === 4 ? rgba(m >> 12 & 15 | m >> 8 & 240, m >> 8 & 15 | m >> 4 & 240, m >> 4 & 15 | m & 240, ((m & 15) << 4 | m & 15) / 255) : null) : (m = reRgbInteger.exec(format)) ? new Rgb(m[1], m[2], m[3], 1) : (m = reRgbPercent.exec(format)) ? new Rgb(m[1] * 255 / 100, m[2] * 255 / 100, m[3] * 255 / 100, 1) : (m = reRgbaInteger.exec(format)) ? rgba(m[1], m[2], m[3], m[4]) : (m = reRgbaPercent.exec(format)) ? rgba(m[1] * 255 / 100, m[2] * 255 / 100, m[3] * 255 / 100, m[4]) : (m = reHslPercent.exec(format)) ? hsla(m[1], m[2] / 100, m[3] / 100, 1) : (m = reHslaPercent.exec(format)) ? hsla(m[1], m[2] / 100, m[3] / 100, m[4]) : named.hasOwnProperty(format) ? rgbn(named[format]) : format === "transparent" ? new Rgb(NaN, NaN, NaN, 0) : null;
		}
		function rgbn(n) {
			return new Rgb(n >> 16 & 255, n >> 8 & 255, n & 255, 1);
		}
		function rgba(r, g, b, a) {
			if (a <= 0) r = g = b = NaN;
			return new Rgb(r, g, b, a);
		}
		function rgbConvert(o) {
			if (!(o instanceof Color)) o = color(o);
			if (!o) return new Rgb();
			o = o.rgb();
			return new Rgb(o.r, o.g, o.b, o.opacity);
		}
		function rgb(r, g, b, opacity) {
			return arguments.length === 1 ? rgbConvert(r) : new Rgb(r, g, b, opacity == null ? 1 : opacity);
		}
		function Rgb(r, g, b, opacity) {
			this.r = +r;
			this.g = +g;
			this.b = +b;
			this.opacity = +opacity;
		}
		define_default(Rgb, rgb, extend(Color, {
			brighter(k) {
				k = k == null ? brighter : Math.pow(brighter, k);
				return new Rgb(this.r * k, this.g * k, this.b * k, this.opacity);
			},
			darker(k) {
				k = k == null ? darker : Math.pow(darker, k);
				return new Rgb(this.r * k, this.g * k, this.b * k, this.opacity);
			},
			rgb() {
				return this;
			},
			clamp() {
				return new Rgb(clampi(this.r), clampi(this.g), clampi(this.b), clampa(this.opacity));
			},
			displayable() {
				return -.5 <= this.r && this.r < 255.5 && -.5 <= this.g && this.g < 255.5 && -.5 <= this.b && this.b < 255.5 && 0 <= this.opacity && this.opacity <= 1;
			},
			hex: rgb_formatHex,
			formatHex: rgb_formatHex,
			formatHex8: rgb_formatHex8,
			formatRgb: rgb_formatRgb,
			toString: rgb_formatRgb
		}));
		function rgb_formatHex() {
			return `#${hex(this.r)}${hex(this.g)}${hex(this.b)}`;
		}
		function rgb_formatHex8() {
			return `#${hex(this.r)}${hex(this.g)}${hex(this.b)}${hex((isNaN(this.opacity) ? 1 : this.opacity) * 255)}`;
		}
		function rgb_formatRgb() {
			const a = clampa(this.opacity);
			return `${a === 1 ? "rgb(" : "rgba("}${clampi(this.r)}, ${clampi(this.g)}, ${clampi(this.b)}${a === 1 ? ")" : `, ${a})`}`;
		}
		function clampa(opacity) {
			return isNaN(opacity) ? 1 : Math.max(0, Math.min(1, opacity));
		}
		function clampi(value) {
			return Math.max(0, Math.min(255, Math.round(value) || 0));
		}
		function hex(value) {
			value = clampi(value);
			return (value < 16 ? "0" : "") + value.toString(16);
		}
		function hsla(h, s, l, a) {
			if (a <= 0) h = s = l = NaN;
			else if (l <= 0 || l >= 1) h = s = NaN;
			else if (s <= 0) h = NaN;
			return new Hsl(h, s, l, a);
		}
		function hslConvert(o) {
			if (o instanceof Hsl) return new Hsl(o.h, o.s, o.l, o.opacity);
			if (!(o instanceof Color)) o = color(o);
			if (!o) return new Hsl();
			if (o instanceof Hsl) return o;
			o = o.rgb();
			var r = o.r / 255, g = o.g / 255, b = o.b / 255, min = Math.min(r, g, b), max = Math.max(r, g, b), h = NaN, s = max - min, l = (max + min) / 2;
			if (s) {
				if (r === max) h = (g - b) / s + (g < b) * 6;
				else if (g === max) h = (b - r) / s + 2;
				else h = (r - g) / s + 4;
				s /= l < .5 ? max + min : 2 - max - min;
				h *= 60;
			} else s = l > 0 && l < 1 ? 0 : h;
			return new Hsl(h, s, l, o.opacity);
		}
		function hsl(h, s, l, opacity) {
			return arguments.length === 1 ? hslConvert(h) : new Hsl(h, s, l, opacity == null ? 1 : opacity);
		}
		function Hsl(h, s, l, opacity) {
			this.h = +h;
			this.s = +s;
			this.l = +l;
			this.opacity = +opacity;
		}
		define_default(Hsl, hsl, extend(Color, {
			brighter(k) {
				k = k == null ? brighter : Math.pow(brighter, k);
				return new Hsl(this.h, this.s, this.l * k, this.opacity);
			},
			darker(k) {
				k = k == null ? darker : Math.pow(darker, k);
				return new Hsl(this.h, this.s, this.l * k, this.opacity);
			},
			rgb() {
				var h = this.h % 360 + (this.h < 0) * 360, s = isNaN(h) || isNaN(this.s) ? 0 : this.s, l = this.l, m2 = l + (l < .5 ? l : 1 - l) * s, m1 = 2 * l - m2;
				return new Rgb(hsl2rgb(h >= 240 ? h - 240 : h + 120, m1, m2), hsl2rgb(h, m1, m2), hsl2rgb(h < 120 ? h + 240 : h - 120, m1, m2), this.opacity);
			},
			clamp() {
				return new Hsl(clamph(this.h), clampt(this.s), clampt(this.l), clampa(this.opacity));
			},
			displayable() {
				return (0 <= this.s && this.s <= 1 || isNaN(this.s)) && 0 <= this.l && this.l <= 1 && 0 <= this.opacity && this.opacity <= 1;
			},
			formatHsl() {
				const a = clampa(this.opacity);
				return `${a === 1 ? "hsl(" : "hsla("}${clamph(this.h)}, ${clampt(this.s) * 100}%, ${clampt(this.l) * 100}%${a === 1 ? ")" : `, ${a})`}`;
			}
		}));
		function clamph(value) {
			value = (value || 0) % 360;
			return value < 0 ? value + 360 : value;
		}
		function clampt(value) {
			return Math.max(0, Math.min(1, value || 0));
		}
		function hsl2rgb(h, m1, m2) {
			return (h < 60 ? m1 + (m2 - m1) * h / 60 : h < 180 ? m2 : h < 240 ? m1 + (m2 - m1) * (240 - h) / 60 : m1) * 255;
		}
		//#endregion
		//#region ../../../node_modules/.pnpm/d3-interpolate@3.0.1/node_modules/d3-interpolate/src/constant.js
		var constant_default$1 = (x) => () => x;
		//#endregion
		//#region ../../../node_modules/.pnpm/d3-interpolate@3.0.1/node_modules/d3-interpolate/src/color.js
		function linear(a, d) {
			return function(t) {
				return a + t * d;
			};
		}
		function exponential(a, b, y) {
			return a = Math.pow(a, y), b = Math.pow(b, y) - a, y = 1 / y, function(t) {
				return Math.pow(a + t * b, y);
			};
		}
		function gamma(y) {
			return (y = +y) === 1 ? nogamma : function(a, b) {
				return b - a ? exponential(a, b, y) : constant_default$1(isNaN(a) ? b : a);
			};
		}
		function nogamma(a, b) {
			var d = b - a;
			return d ? linear(a, d) : constant_default$1(isNaN(a) ? b : a);
		}
		//#endregion
		//#region ../../../node_modules/.pnpm/d3-interpolate@3.0.1/node_modules/d3-interpolate/src/rgb.js
		var rgb_default = (function rgbGamma(y) {
			var color = gamma(y);
			function rgb$1(start, end) {
				var r = color((start = rgb(start)).r, (end = rgb(end)).r), g = color(start.g, end.g), b = color(start.b, end.b), opacity = nogamma(start.opacity, end.opacity);
				return function(t) {
					start.r = r(t);
					start.g = g(t);
					start.b = b(t);
					start.opacity = opacity(t);
					return start + "";
				};
			}
			rgb$1.gamma = rgbGamma;
			return rgb$1;
		})(1);
		//#endregion
		//#region ../../../node_modules/.pnpm/d3-timer@3.0.1/node_modules/d3-timer/src/timer.js
		var frame = 0, timeout = 0, interval = 0, pokeDelay = 1e3, taskHead, taskTail, clockLast = 0, clockNow = 0, clockSkew = 0, clock = typeof performance === "object" && performance.now ? performance : Date, setFrame = typeof window === "object" && window.requestAnimationFrame ? window.requestAnimationFrame.bind(window) : function(f) {
			setTimeout(f, 17);
		};
		function now() {
			return clockNow || (setFrame(clearNow), clockNow = clock.now() + clockSkew);
		}
		function clearNow() {
			clockNow = 0;
		}
		function Timer() {
			this._call = this._time = this._next = null;
		}
		Timer.prototype = timer.prototype = {
			constructor: Timer,
			restart: function(callback, delay, time) {
				if (typeof callback !== "function") throw new TypeError("callback is not a function");
				time = (time == null ? now() : +time) + (delay == null ? 0 : +delay);
				if (!this._next && taskTail !== this) {
					if (taskTail) taskTail._next = this;
					else taskHead = this;
					taskTail = this;
				}
				this._call = callback;
				this._time = time;
				sleep();
			},
			stop: function() {
				if (this._call) {
					this._call = null;
					this._time = Infinity;
					sleep();
				}
			}
		};
		function timer(callback, delay, time) {
			var t = new Timer();
			t.restart(callback, delay, time);
			return t;
		}
		function timerFlush() {
			now();
			++frame;
			var t = taskHead, e;
			while (t) {
				if ((e = clockNow - t._time) >= 0) t._call.call(void 0, e);
				t = t._next;
			}
			--frame;
		}
		function wake() {
			clockNow = (clockLast = clock.now()) + clockSkew;
			frame = timeout = 0;
			try {
				timerFlush();
			} finally {
				frame = 0;
				nap();
				clockNow = 0;
			}
		}
		function poke() {
			var now = clock.now(), delay = now - clockLast;
			if (delay > pokeDelay) clockSkew -= delay, clockLast = now;
		}
		function nap() {
			var t0, t1 = taskHead, t2, time = Infinity;
			while (t1) if (t1._call) {
				if (time > t1._time) time = t1._time;
				t0 = t1, t1 = t1._next;
			} else {
				t2 = t1._next, t1._next = null;
				t1 = t0 ? t0._next = t2 : taskHead = t2;
			}
			taskTail = t0;
			sleep(time);
		}
		function sleep(time) {
			if (frame) return;
			if (timeout) timeout = clearTimeout(timeout);
			if (time - clockNow > 24) {
				if (time < Infinity) timeout = setTimeout(wake, time - clock.now() - clockSkew);
				if (interval) interval = clearInterval(interval);
			} else {
				if (!interval) clockLast = clock.now(), interval = setInterval(poke, pokeDelay);
				frame = 1, setFrame(wake);
			}
		}
		//#endregion
		//#region ../../../node_modules/.pnpm/d3-timer@3.0.1/node_modules/d3-timer/src/timeout.js
		function timeout_default(callback, delay, time) {
			var t = new Timer();
			delay = delay == null ? 0 : +delay;
			t.restart((elapsed) => {
				t.stop();
				callback(elapsed + delay);
			}, delay, time);
			return t;
		}
		//#endregion
		//#region ../../../node_modules/.pnpm/d3-transition@3.0.1_d3-selection@3.0.0/node_modules/d3-transition/src/transition/schedule.js
		var emptyOn = dispatch("start", "end", "cancel", "interrupt");
		var emptyTween = [];
		function schedule_default(node, name, id, index, group, timing) {
			var schedules = node.__transition;
			if (!schedules) node.__transition = {};
			else if (id in schedules) return;
			create(node, id, {
				name,
				index,
				group,
				on: emptyOn,
				tween: emptyTween,
				time: timing.time,
				delay: timing.delay,
				duration: timing.duration,
				ease: timing.ease,
				timer: null,
				state: 0
			});
		}
		function init(node, id) {
			var schedule = get(node, id);
			if (schedule.state > 0) throw new Error("too late; already scheduled");
			return schedule;
		}
		function set(node, id) {
			var schedule = get(node, id);
			if (schedule.state > 3) throw new Error("too late; already running");
			return schedule;
		}
		function get(node, id) {
			var schedule = node.__transition;
			if (!schedule || !(schedule = schedule[id])) throw new Error("transition not found");
			return schedule;
		}
		function create(node, id, self) {
			var schedules = node.__transition, tween;
			schedules[id] = self;
			self.timer = timer(schedule, 0, self.time);
			function schedule(elapsed) {
				self.state = 1;
				self.timer.restart(start, self.delay, self.time);
				if (self.delay <= elapsed) start(elapsed - self.delay);
			}
			function start(elapsed) {
				var i, j, n, o;
				if (self.state !== 1) return stop();
				for (i in schedules) {
					o = schedules[i];
					if (o.name !== self.name) continue;
					if (o.state === 3) return timeout_default(start);
					if (o.state === 4) {
						o.state = 6;
						o.timer.stop();
						o.on.call("interrupt", node, node.__data__, o.index, o.group);
						delete schedules[i];
					} else if (+i < id) {
						o.state = 6;
						o.timer.stop();
						o.on.call("cancel", node, node.__data__, o.index, o.group);
						delete schedules[i];
					}
				}
				timeout_default(function() {
					if (self.state === 3) {
						self.state = 4;
						self.timer.restart(tick, self.delay, self.time);
						tick(elapsed);
					}
				});
				self.state = 2;
				self.on.call("start", node, node.__data__, self.index, self.group);
				if (self.state !== 2) return;
				self.state = 3;
				tween = new Array(n = self.tween.length);
				for (i = 0, j = -1; i < n; ++i) if (o = self.tween[i].value.call(node, node.__data__, self.index, self.group)) tween[++j] = o;
				tween.length = j + 1;
			}
			function tick(elapsed) {
				var t = elapsed < self.duration ? self.ease.call(null, elapsed / self.duration) : (self.timer.restart(stop), self.state = 5, 1), i = -1, n = tween.length;
				while (++i < n) tween[i].call(node, t);
				if (self.state === 5) {
					self.on.call("end", node, node.__data__, self.index, self.group);
					stop();
				}
			}
			function stop() {
				self.state = 6;
				self.timer.stop();
				delete schedules[id];
				for (var i in schedules) return;
				delete node.__transition;
			}
		}
		//#endregion
		//#region ../../../node_modules/.pnpm/d3-transition@3.0.1_d3-selection@3.0.0/node_modules/d3-transition/src/interrupt.js
		function interrupt_default$1(node, name) {
			var schedules = node.__transition, schedule, active, empty = true, i;
			if (!schedules) return;
			name = name == null ? null : name + "";
			for (i in schedules) {
				if ((schedule = schedules[i]).name !== name) {
					empty = false;
					continue;
				}
				active = schedule.state > 2 && schedule.state < 5;
				schedule.state = 6;
				schedule.timer.stop();
				schedule.on.call(active ? "interrupt" : "cancel", node, node.__data__, schedule.index, schedule.group);
				delete schedules[i];
			}
			if (empty) delete node.__transition;
		}
		//#endregion
		//#region ../../../node_modules/.pnpm/d3-transition@3.0.1_d3-selection@3.0.0/node_modules/d3-transition/src/selection/interrupt.js
		function interrupt_default(name) {
			return this.each(function() {
				interrupt_default$1(this, name);
			});
		}
		//#endregion
		//#region ../../../node_modules/.pnpm/d3-transition@3.0.1_d3-selection@3.0.0/node_modules/d3-transition/src/transition/tween.js
		function tweenRemove(id, name) {
			var tween0, tween1;
			return function() {
				var schedule = set(this, id), tween = schedule.tween;
				if (tween !== tween0) {
					tween1 = tween0 = tween;
					for (var i = 0, n = tween1.length; i < n; ++i) if (tween1[i].name === name) {
						tween1 = tween1.slice();
						tween1.splice(i, 1);
						break;
					}
				}
				schedule.tween = tween1;
			};
		}
		function tweenFunction(id, name, value) {
			var tween0, tween1;
			if (typeof value !== "function") throw new Error();
			return function() {
				var schedule = set(this, id), tween = schedule.tween;
				if (tween !== tween0) {
					tween1 = (tween0 = tween).slice();
					for (var t = {
						name,
						value
					}, i = 0, n = tween1.length; i < n; ++i) if (tween1[i].name === name) {
						tween1[i] = t;
						break;
					}
					if (i === n) tween1.push(t);
				}
				schedule.tween = tween1;
			};
		}
		function tween_default(name, value) {
			var id = this._id;
			name += "";
			if (arguments.length < 2) {
				var tween = get(this.node(), id).tween;
				for (var i = 0, n = tween.length, t; i < n; ++i) if ((t = tween[i]).name === name) return t.value;
				return null;
			}
			return this.each((value == null ? tweenRemove : tweenFunction)(id, name, value));
		}
		function tweenValue(transition, name, value) {
			var id = transition._id;
			transition.each(function() {
				var schedule = set(this, id);
				(schedule.value || (schedule.value = {}))[name] = value.apply(this, arguments);
			});
			return function(node) {
				return get(node, id).value[name];
			};
		}
		//#endregion
		//#region ../../../node_modules/.pnpm/d3-transition@3.0.1_d3-selection@3.0.0/node_modules/d3-transition/src/transition/interpolate.js
		function interpolate_default(a, b) {
			var c;
			return (typeof b === "number" ? number_default : b instanceof color ? rgb_default : (c = color(b)) ? (b = c, rgb_default) : string_default)(a, b);
		}
		//#endregion
		//#region ../../../node_modules/.pnpm/d3-transition@3.0.1_d3-selection@3.0.0/node_modules/d3-transition/src/transition/attr.js
		function attrRemove(name) {
			return function() {
				this.removeAttribute(name);
			};
		}
		function attrRemoveNS(fullname) {
			return function() {
				this.removeAttributeNS(fullname.space, fullname.local);
			};
		}
		function attrConstant(name, interpolate, value1) {
			var string00, string1 = value1 + "", interpolate0;
			return function() {
				var string0 = this.getAttribute(name);
				return string0 === string1 ? null : string0 === string00 ? interpolate0 : interpolate0 = interpolate(string00 = string0, value1);
			};
		}
		function attrConstantNS(fullname, interpolate, value1) {
			var string00, string1 = value1 + "", interpolate0;
			return function() {
				var string0 = this.getAttributeNS(fullname.space, fullname.local);
				return string0 === string1 ? null : string0 === string00 ? interpolate0 : interpolate0 = interpolate(string00 = string0, value1);
			};
		}
		function attrFunction(name, interpolate, value) {
			var string00, string10, interpolate0;
			return function() {
				var string0, value1 = value(this), string1;
				if (value1 == null) return void this.removeAttribute(name);
				string0 = this.getAttribute(name);
				string1 = value1 + "";
				return string0 === string1 ? null : string0 === string00 && string1 === string10 ? interpolate0 : (string10 = string1, interpolate0 = interpolate(string00 = string0, value1));
			};
		}
		function attrFunctionNS(fullname, interpolate, value) {
			var string00, string10, interpolate0;
			return function() {
				var string0, value1 = value(this), string1;
				if (value1 == null) return void this.removeAttributeNS(fullname.space, fullname.local);
				string0 = this.getAttributeNS(fullname.space, fullname.local);
				string1 = value1 + "";
				return string0 === string1 ? null : string0 === string00 && string1 === string10 ? interpolate0 : (string10 = string1, interpolate0 = interpolate(string00 = string0, value1));
			};
		}
		function attr_default(name, value) {
			var fullname = namespace_default(name), i = fullname === "transform" ? interpolateTransformSvg : interpolate_default;
			return this.attrTween(name, typeof value === "function" ? (fullname.local ? attrFunctionNS : attrFunction)(fullname, i, tweenValue(this, "attr." + name, value)) : value == null ? (fullname.local ? attrRemoveNS : attrRemove)(fullname) : (fullname.local ? attrConstantNS : attrConstant)(fullname, i, value));
		}
		//#endregion
		//#region ../../../node_modules/.pnpm/d3-transition@3.0.1_d3-selection@3.0.0/node_modules/d3-transition/src/transition/attrTween.js
		function attrInterpolate(name, i) {
			return function(t) {
				this.setAttribute(name, i.call(this, t));
			};
		}
		function attrInterpolateNS(fullname, i) {
			return function(t) {
				this.setAttributeNS(fullname.space, fullname.local, i.call(this, t));
			};
		}
		function attrTweenNS(fullname, value) {
			var t0, i0;
			function tween() {
				var i = value.apply(this, arguments);
				if (i !== i0) t0 = (i0 = i) && attrInterpolateNS(fullname, i);
				return t0;
			}
			tween._value = value;
			return tween;
		}
		function attrTween(name, value) {
			var t0, i0;
			function tween() {
				var i = value.apply(this, arguments);
				if (i !== i0) t0 = (i0 = i) && attrInterpolate(name, i);
				return t0;
			}
			tween._value = value;
			return tween;
		}
		function attrTween_default(name, value) {
			var key = "attr." + name;
			if (arguments.length < 2) return (key = this.tween(key)) && key._value;
			if (value == null) return this.tween(key, null);
			if (typeof value !== "function") throw new Error();
			var fullname = namespace_default(name);
			return this.tween(key, (fullname.local ? attrTweenNS : attrTween)(fullname, value));
		}
		//#endregion
		//#region ../../../node_modules/.pnpm/d3-transition@3.0.1_d3-selection@3.0.0/node_modules/d3-transition/src/transition/delay.js
		function delayFunction(id, value) {
			return function() {
				init(this, id).delay = +value.apply(this, arguments);
			};
		}
		function delayConstant(id, value) {
			return value = +value, function() {
				init(this, id).delay = value;
			};
		}
		function delay_default(value) {
			var id = this._id;
			return arguments.length ? this.each((typeof value === "function" ? delayFunction : delayConstant)(id, value)) : get(this.node(), id).delay;
		}
		//#endregion
		//#region ../../../node_modules/.pnpm/d3-transition@3.0.1_d3-selection@3.0.0/node_modules/d3-transition/src/transition/duration.js
		function durationFunction(id, value) {
			return function() {
				set(this, id).duration = +value.apply(this, arguments);
			};
		}
		function durationConstant(id, value) {
			return value = +value, function() {
				set(this, id).duration = value;
			};
		}
		function duration_default(value) {
			var id = this._id;
			return arguments.length ? this.each((typeof value === "function" ? durationFunction : durationConstant)(id, value)) : get(this.node(), id).duration;
		}
		//#endregion
		//#region ../../../node_modules/.pnpm/d3-transition@3.0.1_d3-selection@3.0.0/node_modules/d3-transition/src/transition/ease.js
		function easeConstant(id, value) {
			if (typeof value !== "function") throw new Error();
			return function() {
				set(this, id).ease = value;
			};
		}
		function ease_default(value) {
			var id = this._id;
			return arguments.length ? this.each(easeConstant(id, value)) : get(this.node(), id).ease;
		}
		//#endregion
		//#region ../../../node_modules/.pnpm/d3-transition@3.0.1_d3-selection@3.0.0/node_modules/d3-transition/src/transition/easeVarying.js
		function easeVarying(id, value) {
			return function() {
				var v = value.apply(this, arguments);
				if (typeof v !== "function") throw new Error();
				set(this, id).ease = v;
			};
		}
		function easeVarying_default(value) {
			if (typeof value !== "function") throw new Error();
			return this.each(easeVarying(this._id, value));
		}
		//#endregion
		//#region ../../../node_modules/.pnpm/d3-transition@3.0.1_d3-selection@3.0.0/node_modules/d3-transition/src/transition/filter.js
		function filter_default(match) {
			if (typeof match !== "function") match = matcher_default(match);
			for (var groups = this._groups, m = groups.length, subgroups = new Array(m), j = 0; j < m; ++j) for (var group = groups[j], n = group.length, subgroup = subgroups[j] = [], node, i = 0; i < n; ++i) if ((node = group[i]) && match.call(node, node.__data__, i, group)) subgroup.push(node);
			return new Transition(subgroups, this._parents, this._name, this._id);
		}
		//#endregion
		//#region ../../../node_modules/.pnpm/d3-transition@3.0.1_d3-selection@3.0.0/node_modules/d3-transition/src/transition/merge.js
		function merge_default(transition) {
			if (transition._id !== this._id) throw new Error();
			for (var groups0 = this._groups, groups1 = transition._groups, m0 = groups0.length, m1 = groups1.length, m = Math.min(m0, m1), merges = new Array(m0), j = 0; j < m; ++j) for (var group0 = groups0[j], group1 = groups1[j], n = group0.length, merge = merges[j] = new Array(n), node, i = 0; i < n; ++i) if (node = group0[i] || group1[i]) merge[i] = node;
			for (; j < m0; ++j) merges[j] = groups0[j];
			return new Transition(merges, this._parents, this._name, this._id);
		}
		//#endregion
		//#region ../../../node_modules/.pnpm/d3-transition@3.0.1_d3-selection@3.0.0/node_modules/d3-transition/src/transition/on.js
		function start(name) {
			return (name + "").trim().split(/^|\s+/).every(function(t) {
				var i = t.indexOf(".");
				if (i >= 0) t = t.slice(0, i);
				return !t || t === "start";
			});
		}
		function onFunction(id, name, listener) {
			var on0, on1, sit = start(name) ? init : set;
			return function() {
				var schedule = sit(this, id), on = schedule.on;
				if (on !== on0) (on1 = (on0 = on).copy()).on(name, listener);
				schedule.on = on1;
			};
		}
		function on_default(name, listener) {
			var id = this._id;
			return arguments.length < 2 ? get(this.node(), id).on.on(name) : this.each(onFunction(id, name, listener));
		}
		//#endregion
		//#region ../../../node_modules/.pnpm/d3-transition@3.0.1_d3-selection@3.0.0/node_modules/d3-transition/src/transition/remove.js
		function removeFunction(id) {
			return function() {
				var parent = this.parentNode;
				for (var i in this.__transition) if (+i !== id) return;
				if (parent) parent.removeChild(this);
			};
		}
		function remove_default() {
			return this.on("end.remove", removeFunction(this._id));
		}
		//#endregion
		//#region ../../../node_modules/.pnpm/d3-transition@3.0.1_d3-selection@3.0.0/node_modules/d3-transition/src/transition/select.js
		function select_default(select) {
			var name = this._name, id = this._id;
			if (typeof select !== "function") select = selector_default(select);
			for (var groups = this._groups, m = groups.length, subgroups = new Array(m), j = 0; j < m; ++j) for (var group = groups[j], n = group.length, subgroup = subgroups[j] = new Array(n), node, subnode, i = 0; i < n; ++i) if ((node = group[i]) && (subnode = select.call(node, node.__data__, i, group))) {
				if ("__data__" in node) subnode.__data__ = node.__data__;
				subgroup[i] = subnode;
				schedule_default(subgroup[i], name, id, i, subgroup, get(node, id));
			}
			return new Transition(subgroups, this._parents, name, id);
		}
		//#endregion
		//#region ../../../node_modules/.pnpm/d3-transition@3.0.1_d3-selection@3.0.0/node_modules/d3-transition/src/transition/selectAll.js
		function selectAll_default(select) {
			var name = this._name, id = this._id;
			if (typeof select !== "function") select = selectorAll_default(select);
			for (var groups = this._groups, m = groups.length, subgroups = [], parents = [], j = 0; j < m; ++j) for (var group = groups[j], n = group.length, node, i = 0; i < n; ++i) if (node = group[i]) {
				for (var children = select.call(node, node.__data__, i, group), child, inherit = get(node, id), k = 0, l = children.length; k < l; ++k) if (child = children[k]) schedule_default(child, name, id, k, children, inherit);
				subgroups.push(children);
				parents.push(node);
			}
			return new Transition(subgroups, parents, name, id);
		}
		//#endregion
		//#region ../../../node_modules/.pnpm/d3-transition@3.0.1_d3-selection@3.0.0/node_modules/d3-transition/src/transition/selection.js
		var Selection = selection.prototype.constructor;
		function selection_default() {
			return new Selection(this._groups, this._parents);
		}
		//#endregion
		//#region ../../../node_modules/.pnpm/d3-transition@3.0.1_d3-selection@3.0.0/node_modules/d3-transition/src/transition/style.js
		function styleNull(name, interpolate) {
			var string00, string10, interpolate0;
			return function() {
				var string0 = styleValue(this, name), string1 = (this.style.removeProperty(name), styleValue(this, name));
				return string0 === string1 ? null : string0 === string00 && string1 === string10 ? interpolate0 : interpolate0 = interpolate(string00 = string0, string10 = string1);
			};
		}
		function styleRemove(name) {
			return function() {
				this.style.removeProperty(name);
			};
		}
		function styleConstant(name, interpolate, value1) {
			var string00, string1 = value1 + "", interpolate0;
			return function() {
				var string0 = styleValue(this, name);
				return string0 === string1 ? null : string0 === string00 ? interpolate0 : interpolate0 = interpolate(string00 = string0, value1);
			};
		}
		function styleFunction(name, interpolate, value) {
			var string00, string10, interpolate0;
			return function() {
				var string0 = styleValue(this, name), value1 = value(this), string1 = value1 + "";
				if (value1 == null) string1 = value1 = (this.style.removeProperty(name), styleValue(this, name));
				return string0 === string1 ? null : string0 === string00 && string1 === string10 ? interpolate0 : (string10 = string1, interpolate0 = interpolate(string00 = string0, value1));
			};
		}
		function styleMaybeRemove(id, name) {
			var on0, on1, listener0, key = "style." + name, event = "end." + key, remove;
			return function() {
				var schedule = set(this, id), on = schedule.on, listener = schedule.value[key] == null ? remove || (remove = styleRemove(name)) : void 0;
				if (on !== on0 || listener0 !== listener) (on1 = (on0 = on).copy()).on(event, listener0 = listener);
				schedule.on = on1;
			};
		}
		function style_default(name, value, priority) {
			var i = (name += "") === "transform" ? interpolateTransformCss : interpolate_default;
			return value == null ? this.styleTween(name, styleNull(name, i)).on("end.style." + name, styleRemove(name)) : typeof value === "function" ? this.styleTween(name, styleFunction(name, i, tweenValue(this, "style." + name, value))).each(styleMaybeRemove(this._id, name)) : this.styleTween(name, styleConstant(name, i, value), priority).on("end.style." + name, null);
		}
		//#endregion
		//#region ../../../node_modules/.pnpm/d3-transition@3.0.1_d3-selection@3.0.0/node_modules/d3-transition/src/transition/styleTween.js
		function styleInterpolate(name, i, priority) {
			return function(t) {
				this.style.setProperty(name, i.call(this, t), priority);
			};
		}
		function styleTween(name, value, priority) {
			var t, i0;
			function tween() {
				var i = value.apply(this, arguments);
				if (i !== i0) t = (i0 = i) && styleInterpolate(name, i, priority);
				return t;
			}
			tween._value = value;
			return tween;
		}
		function styleTween_default(name, value, priority) {
			var key = "style." + (name += "");
			if (arguments.length < 2) return (key = this.tween(key)) && key._value;
			if (value == null) return this.tween(key, null);
			if (typeof value !== "function") throw new Error();
			return this.tween(key, styleTween(name, value, priority == null ? "" : priority));
		}
		//#endregion
		//#region ../../../node_modules/.pnpm/d3-transition@3.0.1_d3-selection@3.0.0/node_modules/d3-transition/src/transition/text.js
		function textConstant(value) {
			return function() {
				this.textContent = value;
			};
		}
		function textFunction(value) {
			return function() {
				var value1 = value(this);
				this.textContent = value1 == null ? "" : value1;
			};
		}
		function text_default(value) {
			return this.tween("text", typeof value === "function" ? textFunction(tweenValue(this, "text", value)) : textConstant(value == null ? "" : value + ""));
		}
		//#endregion
		//#region ../../../node_modules/.pnpm/d3-transition@3.0.1_d3-selection@3.0.0/node_modules/d3-transition/src/transition/textTween.js
		function textInterpolate(i) {
			return function(t) {
				this.textContent = i.call(this, t);
			};
		}
		function textTween(value) {
			var t0, i0;
			function tween() {
				var i = value.apply(this, arguments);
				if (i !== i0) t0 = (i0 = i) && textInterpolate(i);
				return t0;
			}
			tween._value = value;
			return tween;
		}
		function textTween_default(value) {
			var key = "text";
			if (arguments.length < 1) return (key = this.tween(key)) && key._value;
			if (value == null) return this.tween(key, null);
			if (typeof value !== "function") throw new Error();
			return this.tween(key, textTween(value));
		}
		//#endregion
		//#region ../../../node_modules/.pnpm/d3-transition@3.0.1_d3-selection@3.0.0/node_modules/d3-transition/src/transition/transition.js
		function transition_default$1() {
			var name = this._name, id0 = this._id, id1 = newId();
			for (var groups = this._groups, m = groups.length, j = 0; j < m; ++j) for (var group = groups[j], n = group.length, node, i = 0; i < n; ++i) if (node = group[i]) {
				var inherit = get(node, id0);
				schedule_default(node, name, id1, i, group, {
					time: inherit.time + inherit.delay + inherit.duration,
					delay: 0,
					duration: inherit.duration,
					ease: inherit.ease
				});
			}
			return new Transition(groups, this._parents, name, id1);
		}
		//#endregion
		//#region ../../../node_modules/.pnpm/d3-transition@3.0.1_d3-selection@3.0.0/node_modules/d3-transition/src/transition/end.js
		function end_default() {
			var on0, on1, that = this, id = that._id, size = that.size();
			return new Promise(function(resolve, reject) {
				var cancel = { value: reject }, end = { value: function() {
					if (--size === 0) resolve();
				} };
				that.each(function() {
					var schedule = set(this, id), on = schedule.on;
					if (on !== on0) {
						on1 = (on0 = on).copy();
						on1._.cancel.push(cancel);
						on1._.interrupt.push(cancel);
						on1._.end.push(end);
					}
					schedule.on = on1;
				});
				if (size === 0) resolve();
			});
		}
		//#endregion
		//#region ../../../node_modules/.pnpm/d3-transition@3.0.1_d3-selection@3.0.0/node_modules/d3-transition/src/transition/index.js
		var id = 0;
		function Transition(groups, parents, name, id) {
			this._groups = groups;
			this._parents = parents;
			this._name = name;
			this._id = id;
		}
		function transition(name) {
			return selection().transition(name);
		}
		function newId() {
			return ++id;
		}
		var selection_prototype = selection.prototype;
		Transition.prototype = transition.prototype = {
			constructor: Transition,
			select: select_default,
			selectAll: selectAll_default,
			selectChild: selection_prototype.selectChild,
			selectChildren: selection_prototype.selectChildren,
			filter: filter_default,
			merge: merge_default,
			selection: selection_default,
			transition: transition_default$1,
			call: selection_prototype.call,
			nodes: selection_prototype.nodes,
			node: selection_prototype.node,
			size: selection_prototype.size,
			empty: selection_prototype.empty,
			each: selection_prototype.each,
			on: on_default,
			attr: attr_default,
			attrTween: attrTween_default,
			style: style_default,
			styleTween: styleTween_default,
			text: text_default,
			textTween: textTween_default,
			remove: remove_default,
			tween: tween_default,
			delay: delay_default,
			duration: duration_default,
			ease: ease_default,
			easeVarying: easeVarying_default,
			end: end_default,
			[Symbol.iterator]: selection_prototype[Symbol.iterator]
		};
		//#endregion
		//#region ../../../node_modules/.pnpm/d3-ease@3.0.1/node_modules/d3-ease/src/cubic.js
		function cubicInOut(t) {
			return ((t *= 2) <= 1 ? t * t * t : (t -= 2) * t * t + 2) / 2;
		}
		//#endregion
		//#region ../../../node_modules/.pnpm/d3-transition@3.0.1_d3-selection@3.0.0/node_modules/d3-transition/src/selection/transition.js
		var defaultTiming = {
			time: null,
			delay: 0,
			duration: 250,
			ease: cubicInOut
		};
		function inherit(node, id) {
			var timing;
			while (!(timing = node.__transition) || !(timing = timing[id])) if (!(node = node.parentNode)) throw new Error(`transition ${id} not found`);
			return timing;
		}
		function transition_default(name) {
			var id, timing;
			if (name instanceof Transition) id = name._id, name = name._name;
			else id = newId(), (timing = defaultTiming).time = now(), name = name == null ? null : name + "";
			for (var groups = this._groups, m = groups.length, j = 0; j < m; ++j) for (var group = groups[j], n = group.length, node, i = 0; i < n; ++i) if (node = group[i]) schedule_default(node, name, id, i, group, timing || inherit(node, id));
			return new Transition(groups, this._parents, name, id);
		}
		//#endregion
		//#region ../../../node_modules/.pnpm/d3-transition@3.0.1_d3-selection@3.0.0/node_modules/d3-transition/src/selection/index.js
		selection.prototype.interrupt = interrupt_default;
		selection.prototype.transition = transition_default;
		//#endregion
		//#region ../../../node_modules/.pnpm/d3-zoom@3.0.0/node_modules/d3-zoom/src/constant.js
		var constant_default = (x) => () => x;
		//#endregion
		//#region ../../../node_modules/.pnpm/d3-zoom@3.0.0/node_modules/d3-zoom/src/event.js
		function ZoomEvent(type, { sourceEvent, target, transform, dispatch }) {
			Object.defineProperties(this, {
				type: {
					value: type,
					enumerable: true,
					configurable: true
				},
				sourceEvent: {
					value: sourceEvent,
					enumerable: true,
					configurable: true
				},
				target: {
					value: target,
					enumerable: true,
					configurable: true
				},
				transform: {
					value: transform,
					enumerable: true,
					configurable: true
				},
				_: { value: dispatch }
			});
		}
		//#endregion
		//#region ../../../node_modules/.pnpm/d3-zoom@3.0.0/node_modules/d3-zoom/src/transform.js
		function Transform(k, x, y) {
			this.k = k;
			this.x = x;
			this.y = y;
		}
		Transform.prototype = {
			constructor: Transform,
			scale: function(k) {
				return k === 1 ? this : new Transform(this.k * k, this.x, this.y);
			},
			translate: function(x, y) {
				return x === 0 & y === 0 ? this : new Transform(this.k, this.x + this.k * x, this.y + this.k * y);
			},
			apply: function(point) {
				return [point[0] * this.k + this.x, point[1] * this.k + this.y];
			},
			applyX: function(x) {
				return x * this.k + this.x;
			},
			applyY: function(y) {
				return y * this.k + this.y;
			},
			invert: function(location) {
				return [(location[0] - this.x) / this.k, (location[1] - this.y) / this.k];
			},
			invertX: function(x) {
				return (x - this.x) / this.k;
			},
			invertY: function(y) {
				return (y - this.y) / this.k;
			},
			rescaleX: function(x) {
				return x.copy().domain(x.range().map(this.invertX, this).map(x.invert, x));
			},
			rescaleY: function(y) {
				return y.copy().domain(y.range().map(this.invertY, this).map(y.invert, y));
			},
			toString: function() {
				return "translate(" + this.x + "," + this.y + ") scale(" + this.k + ")";
			}
		};
		var identity = new Transform(1, 0, 0);
		transform.prototype = Transform.prototype;
		function transform(node) {
			while (!node.__zoom) if (!(node = node.parentNode)) return identity;
			return node.__zoom;
		}
		//#endregion
		//#region ../../../node_modules/.pnpm/d3-zoom@3.0.0/node_modules/d3-zoom/src/noevent.js
		function nopropagation(event) {
			event.stopImmediatePropagation();
		}
		function noevent_default(event) {
			event.preventDefault();
			event.stopImmediatePropagation();
		}
		//#endregion
		//#region ../../../node_modules/.pnpm/d3-zoom@3.0.0/node_modules/d3-zoom/src/zoom.js
		function defaultFilter(event) {
			return (!event.ctrlKey || event.type === "wheel") && !event.button;
		}
		function defaultExtent() {
			var e = this;
			if (e instanceof SVGElement) {
				e = e.ownerSVGElement || e;
				if (e.hasAttribute("viewBox")) {
					e = e.viewBox.baseVal;
					return [[e.x, e.y], [e.x + e.width, e.y + e.height]];
				}
				return [[0, 0], [e.width.baseVal.value, e.height.baseVal.value]];
			}
			return [[0, 0], [e.clientWidth, e.clientHeight]];
		}
		function defaultTransform() {
			return this.__zoom || identity;
		}
		function defaultWheelDelta(event) {
			return -event.deltaY * (event.deltaMode === 1 ? .05 : event.deltaMode ? 1 : .002) * (event.ctrlKey ? 10 : 1);
		}
		function defaultTouchable() {
			return navigator.maxTouchPoints || "ontouchstart" in this;
		}
		function defaultConstrain(transform, extent, translateExtent) {
			var dx0 = transform.invertX(extent[0][0]) - translateExtent[0][0], dx1 = transform.invertX(extent[1][0]) - translateExtent[1][0], dy0 = transform.invertY(extent[0][1]) - translateExtent[0][1], dy1 = transform.invertY(extent[1][1]) - translateExtent[1][1];
			return transform.translate(dx1 > dx0 ? (dx0 + dx1) / 2 : Math.min(0, dx0) || Math.max(0, dx1), dy1 > dy0 ? (dy0 + dy1) / 2 : Math.min(0, dy0) || Math.max(0, dy1));
		}
		function zoom_default() {
			var filter = defaultFilter, extent = defaultExtent, constrain = defaultConstrain, wheelDelta = defaultWheelDelta, touchable = defaultTouchable, scaleExtent = [0, Infinity], translateExtent = [[-Infinity, -Infinity], [Infinity, Infinity]], duration = 250, interpolate = zoom_default$1, listeners = dispatch("start", "zoom", "end"), touchstarting, touchfirst, touchending, touchDelay = 500, wheelDelay = 150, clickDistance2 = 0, tapDistance = 10;
			function zoom(selection) {
				selection.property("__zoom", defaultTransform).on("wheel.zoom", wheeled, { passive: false }).on("mousedown.zoom", mousedowned).on("dblclick.zoom", dblclicked).filter(touchable).on("touchstart.zoom", touchstarted).on("touchmove.zoom", touchmoved).on("touchend.zoom touchcancel.zoom", touchended).style("-webkit-tap-highlight-color", "rgba(0,0,0,0)");
			}
			zoom.transform = function(collection, transform, point, event) {
				var selection = collection.selection ? collection.selection() : collection;
				selection.property("__zoom", defaultTransform);
				if (collection !== selection) schedule(collection, transform, point, event);
				else selection.interrupt().each(function() {
					gesture(this, arguments).event(event).start().zoom(null, typeof transform === "function" ? transform.apply(this, arguments) : transform).end();
				});
			};
			zoom.scaleBy = function(selection, k, p, event) {
				zoom.scaleTo(selection, function() {
					return this.__zoom.k * (typeof k === "function" ? k.apply(this, arguments) : k);
				}, p, event);
			};
			zoom.scaleTo = function(selection, k, p, event) {
				zoom.transform(selection, function() {
					var e = extent.apply(this, arguments), t0 = this.__zoom, p0 = p == null ? centroid(e) : typeof p === "function" ? p.apply(this, arguments) : p, p1 = t0.invert(p0), k1 = typeof k === "function" ? k.apply(this, arguments) : k;
					return constrain(translate(scale(t0, k1), p0, p1), e, translateExtent);
				}, p, event);
			};
			zoom.translateBy = function(selection, x, y, event) {
				zoom.transform(selection, function() {
					return constrain(this.__zoom.translate(typeof x === "function" ? x.apply(this, arguments) : x, typeof y === "function" ? y.apply(this, arguments) : y), extent.apply(this, arguments), translateExtent);
				}, null, event);
			};
			zoom.translateTo = function(selection, x, y, p, event) {
				zoom.transform(selection, function() {
					var e = extent.apply(this, arguments), t = this.__zoom, p0 = p == null ? centroid(e) : typeof p === "function" ? p.apply(this, arguments) : p;
					return constrain(identity.translate(p0[0], p0[1]).scale(t.k).translate(typeof x === "function" ? -x.apply(this, arguments) : -x, typeof y === "function" ? -y.apply(this, arguments) : -y), e, translateExtent);
				}, p, event);
			};
			function scale(transform, k) {
				k = Math.max(scaleExtent[0], Math.min(scaleExtent[1], k));
				return k === transform.k ? transform : new Transform(k, transform.x, transform.y);
			}
			function translate(transform, p0, p1) {
				var x = p0[0] - p1[0] * transform.k, y = p0[1] - p1[1] * transform.k;
				return x === transform.x && y === transform.y ? transform : new Transform(transform.k, x, y);
			}
			function centroid(extent) {
				return [(+extent[0][0] + +extent[1][0]) / 2, (+extent[0][1] + +extent[1][1]) / 2];
			}
			function schedule(transition, transform, point, event) {
				transition.on("start.zoom", function() {
					gesture(this, arguments).event(event).start();
				}).on("interrupt.zoom end.zoom", function() {
					gesture(this, arguments).event(event).end();
				}).tween("zoom", function() {
					var that = this, args = arguments, g = gesture(that, args).event(event), e = extent.apply(that, args), p = point == null ? centroid(e) : typeof point === "function" ? point.apply(that, args) : point, w = Math.max(e[1][0] - e[0][0], e[1][1] - e[0][1]), a = that.__zoom, b = typeof transform === "function" ? transform.apply(that, args) : transform, i = interpolate(a.invert(p).concat(w / a.k), b.invert(p).concat(w / b.k));
					return function(t) {
						if (t === 1) t = b;
						else {
							var l = i(t), k = w / l[2];
							t = new Transform(k, p[0] - l[0] * k, p[1] - l[1] * k);
						}
						g.zoom(null, t);
					};
				});
			}
			function gesture(that, args, clean) {
				return !clean && that.__zooming || new Gesture(that, args);
			}
			function Gesture(that, args) {
				this.that = that;
				this.args = args;
				this.active = 0;
				this.sourceEvent = null;
				this.extent = extent.apply(that, args);
				this.taps = 0;
			}
			Gesture.prototype = {
				event: function(event) {
					if (event) this.sourceEvent = event;
					return this;
				},
				start: function() {
					if (++this.active === 1) {
						this.that.__zooming = this;
						this.emit("start");
					}
					return this;
				},
				zoom: function(key, transform) {
					if (this.mouse && key !== "mouse") this.mouse[1] = transform.invert(this.mouse[0]);
					if (this.touch0 && key !== "touch") this.touch0[1] = transform.invert(this.touch0[0]);
					if (this.touch1 && key !== "touch") this.touch1[1] = transform.invert(this.touch1[0]);
					this.that.__zoom = transform;
					this.emit("zoom");
					return this;
				},
				end: function() {
					if (--this.active === 0) {
						delete this.that.__zooming;
						this.emit("end");
					}
					return this;
				},
				emit: function(type) {
					var d = select_default$1(this.that).datum();
					listeners.call(type, this.that, new ZoomEvent(type, {
						sourceEvent: this.sourceEvent,
						target: zoom,
						type,
						transform: this.that.__zoom,
						dispatch: listeners
					}), d);
				}
			};
			function wheeled(event, ...args) {
				if (!filter.apply(this, arguments)) return;
				var g = gesture(this, args).event(event), t = this.__zoom, k = Math.max(scaleExtent[0], Math.min(scaleExtent[1], t.k * Math.pow(2, wheelDelta.apply(this, arguments)))), p = pointer_default(event);
				if (g.wheel) {
					if (g.mouse[0][0] !== p[0] || g.mouse[0][1] !== p[1]) g.mouse[1] = t.invert(g.mouse[0] = p);
					clearTimeout(g.wheel);
				} else if (t.k === k) return;
				else {
					g.mouse = [p, t.invert(p)];
					interrupt_default$1(this);
					g.start();
				}
				noevent_default(event);
				g.wheel = setTimeout(wheelidled, wheelDelay);
				g.zoom("mouse", constrain(translate(scale(t, k), g.mouse[0], g.mouse[1]), g.extent, translateExtent));
				function wheelidled() {
					g.wheel = null;
					g.end();
				}
			}
			function mousedowned(event, ...args) {
				if (touchending || !filter.apply(this, arguments)) return;
				var currentTarget = event.currentTarget, g = gesture(this, args, true).event(event), v = select_default$1(event.view).on("mousemove.zoom", mousemoved, true).on("mouseup.zoom", mouseupped, true), p = pointer_default(event, currentTarget), x0 = event.clientX, y0 = event.clientY;
				nodrag_default(event.view);
				nopropagation(event);
				g.mouse = [p, this.__zoom.invert(p)];
				interrupt_default$1(this);
				g.start();
				function mousemoved(event) {
					noevent_default(event);
					if (!g.moved) {
						var dx = event.clientX - x0, dy = event.clientY - y0;
						g.moved = dx * dx + dy * dy > clickDistance2;
					}
					g.event(event).zoom("mouse", constrain(translate(g.that.__zoom, g.mouse[0] = pointer_default(event, currentTarget), g.mouse[1]), g.extent, translateExtent));
				}
				function mouseupped(event) {
					v.on("mousemove.zoom mouseup.zoom", null);
					yesdrag(event.view, g.moved);
					noevent_default(event);
					g.event(event).end();
				}
			}
			function dblclicked(event, ...args) {
				if (!filter.apply(this, arguments)) return;
				var t0 = this.__zoom, p0 = pointer_default(event.changedTouches ? event.changedTouches[0] : event, this), p1 = t0.invert(p0), k1 = t0.k * (event.shiftKey ? .5 : 2), t1 = constrain(translate(scale(t0, k1), p0, p1), extent.apply(this, args), translateExtent);
				noevent_default(event);
				if (duration > 0) select_default$1(this).transition().duration(duration).call(schedule, t1, p0, event);
				else select_default$1(this).call(zoom.transform, t1, p0, event);
			}
			function touchstarted(event, ...args) {
				if (!filter.apply(this, arguments)) return;
				var touches = event.touches, n = touches.length, g = gesture(this, args, event.changedTouches.length === n).event(event), started, i, t, p;
				nopropagation(event);
				for (i = 0; i < n; ++i) {
					t = touches[i], p = pointer_default(t, this);
					p = [
						p,
						this.__zoom.invert(p),
						t.identifier
					];
					if (!g.touch0) g.touch0 = p, started = true, g.taps = 1 + !!touchstarting;
					else if (!g.touch1 && g.touch0[2] !== p[2]) g.touch1 = p, g.taps = 0;
				}
				if (touchstarting) touchstarting = clearTimeout(touchstarting);
				if (started) {
					if (g.taps < 2) touchfirst = p[0], touchstarting = setTimeout(function() {
						touchstarting = null;
					}, touchDelay);
					interrupt_default$1(this);
					g.start();
				}
			}
			function touchmoved(event, ...args) {
				if (!this.__zooming) return;
				var g = gesture(this, args).event(event), touches = event.changedTouches, n = touches.length, i, t, p, l;
				noevent_default(event);
				for (i = 0; i < n; ++i) {
					t = touches[i], p = pointer_default(t, this);
					if (g.touch0 && g.touch0[2] === t.identifier) g.touch0[0] = p;
					else if (g.touch1 && g.touch1[2] === t.identifier) g.touch1[0] = p;
				}
				t = g.that.__zoom;
				if (g.touch1) {
					var p0 = g.touch0[0], l0 = g.touch0[1], p1 = g.touch1[0], l1 = g.touch1[1], dp = (dp = p1[0] - p0[0]) * dp + (dp = p1[1] - p0[1]) * dp, dl = (dl = l1[0] - l0[0]) * dl + (dl = l1[1] - l0[1]) * dl;
					t = scale(t, Math.sqrt(dp / dl));
					p = [(p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2];
					l = [(l0[0] + l1[0]) / 2, (l0[1] + l1[1]) / 2];
				} else if (g.touch0) p = g.touch0[0], l = g.touch0[1];
				else return;
				g.zoom("touch", constrain(translate(t, p, l), g.extent, translateExtent));
			}
			function touchended(event, ...args) {
				if (!this.__zooming) return;
				var g = gesture(this, args).event(event), touches = event.changedTouches, n = touches.length, i, t;
				nopropagation(event);
				if (touchending) clearTimeout(touchending);
				touchending = setTimeout(function() {
					touchending = null;
				}, touchDelay);
				for (i = 0; i < n; ++i) {
					t = touches[i];
					if (g.touch0 && g.touch0[2] === t.identifier) delete g.touch0;
					else if (g.touch1 && g.touch1[2] === t.identifier) delete g.touch1;
				}
				if (g.touch1 && !g.touch0) g.touch0 = g.touch1, delete g.touch1;
				if (g.touch0) g.touch0[1] = this.__zoom.invert(g.touch0[0]);
				else {
					g.end();
					if (g.taps === 2) {
						t = pointer_default(t, this);
						if (Math.hypot(touchfirst[0] - t[0], touchfirst[1] - t[1]) < tapDistance) {
							var p = select_default$1(this).on("dblclick.zoom");
							if (p) p.apply(this, arguments);
						}
					}
				}
			}
			zoom.wheelDelta = function(_) {
				return arguments.length ? (wheelDelta = typeof _ === "function" ? _ : constant_default(+_), zoom) : wheelDelta;
			};
			zoom.filter = function(_) {
				return arguments.length ? (filter = typeof _ === "function" ? _ : constant_default(!!_), zoom) : filter;
			};
			zoom.touchable = function(_) {
				return arguments.length ? (touchable = typeof _ === "function" ? _ : constant_default(!!_), zoom) : touchable;
			};
			zoom.extent = function(_) {
				return arguments.length ? (extent = typeof _ === "function" ? _ : constant_default([[+_[0][0], +_[0][1]], [+_[1][0], +_[1][1]]]), zoom) : extent;
			};
			zoom.scaleExtent = function(_) {
				return arguments.length ? (scaleExtent[0] = +_[0], scaleExtent[1] = +_[1], zoom) : [scaleExtent[0], scaleExtent[1]];
			};
			zoom.translateExtent = function(_) {
				return arguments.length ? (translateExtent[0][0] = +_[0][0], translateExtent[1][0] = +_[1][0], translateExtent[0][1] = +_[0][1], translateExtent[1][1] = +_[1][1], zoom) : [[translateExtent[0][0], translateExtent[0][1]], [translateExtent[1][0], translateExtent[1][1]]];
			};
			zoom.constrain = function(_) {
				return arguments.length ? (constrain = _, zoom) : constrain;
			};
			zoom.duration = function(_) {
				return arguments.length ? (duration = +_, zoom) : duration;
			};
			zoom.interpolate = function(_) {
				return arguments.length ? (interpolate = _, zoom) : interpolate;
			};
			zoom.on = function() {
				var value = listeners.on.apply(listeners, arguments);
				return value === listeners ? zoom : value;
			};
			zoom.clickDistance = function(_) {
				return arguments.length ? (clickDistance2 = (_ = +_) * _, zoom) : Math.sqrt(clickDistance2);
			};
			zoom.tapDistance = function(_) {
				return arguments.length ? (tapDistance = +_, zoom) : tapDistance;
			};
			return zoom;
		}
		//#endregion
		//#region ../../../node_modules/.pnpm/@reactflow+core@11.11.4_@ty_a03262c435d8efbe4a03063fadbbbdcf/node_modules/@reactflow/core/dist/esm/index.mjs
		const StoreContext = (0, react.createContext)(null);
		const Provider$1 = StoreContext.Provider;
		const errorMessages = {
			error001: () => "[React Flow]: Seems like you have not used zustand provider as an ancestor. Help: https://reactflow.dev/error#001",
			error002: () => "It looks like you've created a new nodeTypes or edgeTypes object. If this wasn't on purpose please define the nodeTypes/edgeTypes outside of the component or memoize them.",
			error003: (nodeType) => `Node type "${nodeType}" not found. Using fallback type "default".`,
			error004: () => "The React Flow parent container needs a width and a height to render the graph.",
			error005: () => "Only child nodes can use a parent extent.",
			error006: () => "Can't create edge. An edge needs a source and a target.",
			error007: (id) => `The old edge with id=${id} does not exist.`,
			error009: (type) => `Marker type "${type}" doesn't exist.`,
			error008: (sourceHandle, edge) => `Couldn't create edge for ${!sourceHandle ? "source" : "target"} handle id: "${!sourceHandle ? edge.sourceHandle : edge.targetHandle}", edge id: ${edge.id}.`,
			error010: () => "Handle: No node id found. Make sure to only use a Handle inside a custom Node.",
			error011: (edgeType) => `Edge type "${edgeType}" not found. Using fallback type "default".`,
			error012: (id) => `Node with id "${id}" does not exist, it may have been removed. This can happen when a node is deleted before the "onNodeClick" handler is called.`
		};
		const zustandErrorMessage = errorMessages["error001"]();
		function useStore(selector, equalityFn) {
			const store = (0, react.useContext)(StoreContext);
			if (store === null) throw new Error(zustandErrorMessage);
			return useStoreWithEqualityFn(store, selector, equalityFn);
		}
		const useStoreApi = () => {
			const store = (0, react.useContext)(StoreContext);
			if (store === null) throw new Error(zustandErrorMessage);
			return (0, react.useMemo)(() => ({
				getState: store.getState,
				setState: store.setState,
				subscribe: store.subscribe,
				destroy: store.destroy
			}), [store]);
		};
		const selector$g = (s) => s.userSelectionActive ? "none" : "all";
		function Panel({ position, children, className, style, ...rest }) {
			const pointerEvents = useStore(selector$g);
			const positionClasses = `${position}`.split("-");
			return react.default.createElement("div", {
				className: cc([
					"react-flow__panel",
					className,
					...positionClasses
				]),
				style: {
					...style,
					pointerEvents
				},
				...rest
			}, children);
		}
		function Attribution({ proOptions, position = "bottom-right" }) {
			if (proOptions?.hideAttribution) return null;
			return react.default.createElement(Panel, {
				position,
				className: "react-flow__attribution",
				"data-message": "Please only hide this attribution when you are subscribed to React Flow Pro: https://reactflow.dev/pro"
			}, react.default.createElement("a", {
				href: "https://reactflow.dev",
				target: "_blank",
				rel: "noopener noreferrer",
				"aria-label": "React Flow attribution"
			}, "React Flow"));
		}
		const EdgeText = ({ x, y, label, labelStyle = {}, labelShowBg = true, labelBgStyle = {}, labelBgPadding = [2, 4], labelBgBorderRadius = 2, children, className, ...rest }) => {
			const edgeRef = (0, react.useRef)(null);
			const [edgeTextBbox, setEdgeTextBbox] = (0, react.useState)({
				x: 0,
				y: 0,
				width: 0,
				height: 0
			});
			const edgeTextClasses = cc(["react-flow__edge-textwrapper", className]);
			(0, react.useEffect)(() => {
				if (edgeRef.current) {
					const textBbox = edgeRef.current.getBBox();
					setEdgeTextBbox({
						x: textBbox.x,
						y: textBbox.y,
						width: textBbox.width,
						height: textBbox.height
					});
				}
			}, [label]);
			if (typeof label === "undefined" || !label) return null;
			return react.default.createElement("g", {
				transform: `translate(${x - edgeTextBbox.width / 2} ${y - edgeTextBbox.height / 2})`,
				className: edgeTextClasses,
				visibility: edgeTextBbox.width ? "visible" : "hidden",
				...rest
			}, labelShowBg && react.default.createElement("rect", {
				width: edgeTextBbox.width + 2 * labelBgPadding[0],
				x: -labelBgPadding[0],
				y: -labelBgPadding[1],
				height: edgeTextBbox.height + 2 * labelBgPadding[1],
				className: "react-flow__edge-textbg",
				style: labelBgStyle,
				rx: labelBgBorderRadius,
				ry: labelBgBorderRadius
			}), react.default.createElement("text", {
				className: "react-flow__edge-text",
				y: edgeTextBbox.height / 2,
				dy: "0.3em",
				ref: edgeRef,
				style: labelStyle
			}, label), children);
		};
		var EdgeText$1 = (0, react.memo)(EdgeText);
		const getDimensions = (node) => ({
			width: node.offsetWidth,
			height: node.offsetHeight
		});
		const clamp = (val, min = 0, max = 1) => Math.min(Math.max(val, min), max);
		const clampPosition = (position = {
			x: 0,
			y: 0
		}, extent) => ({
			x: clamp(position.x, extent[0][0], extent[1][0]),
			y: clamp(position.y, extent[0][1], extent[1][1])
		});
		const calcAutoPanVelocity = (value, min, max) => {
			if (value < min) return clamp(Math.abs(value - min), 1, 50) / 50;
			else if (value > max) return -clamp(Math.abs(value - max), 1, 50) / 50;
			return 0;
		};
		const calcAutoPan = (pos, bounds) => {
			return [calcAutoPanVelocity(pos.x, 35, bounds.width - 35) * 20, calcAutoPanVelocity(pos.y, 35, bounds.height - 35) * 20];
		};
		const getHostForElement = (element) => element.getRootNode?.() || window?.document;
		const getBoundsOfBoxes = (box1, box2) => ({
			x: Math.min(box1.x, box2.x),
			y: Math.min(box1.y, box2.y),
			x2: Math.max(box1.x2, box2.x2),
			y2: Math.max(box1.y2, box2.y2)
		});
		const rectToBox = ({ x, y, width, height }) => ({
			x,
			y,
			x2: x + width,
			y2: y + height
		});
		const boxToRect = ({ x, y, x2, y2 }) => ({
			x,
			y,
			width: x2 - x,
			height: y2 - y
		});
		const nodeToRect = (node) => ({
			...node.positionAbsolute || {
				x: 0,
				y: 0
			},
			width: node.width || 0,
			height: node.height || 0
		});
		const getBoundsOfRects = (rect1, rect2) => boxToRect(getBoundsOfBoxes(rectToBox(rect1), rectToBox(rect2)));
		const getOverlappingArea = (rectA, rectB) => {
			const xOverlap = Math.max(0, Math.min(rectA.x + rectA.width, rectB.x + rectB.width) - Math.max(rectA.x, rectB.x));
			const yOverlap = Math.max(0, Math.min(rectA.y + rectA.height, rectB.y + rectB.height) - Math.max(rectA.y, rectB.y));
			return Math.ceil(xOverlap * yOverlap);
		};
		const isRectObject = (obj) => isNumeric(obj.width) && isNumeric(obj.height) && isNumeric(obj.x) && isNumeric(obj.y);
		const isNumeric = (n) => !isNaN(n) && isFinite(n);
		const internalsSymbol = Symbol.for("internals");
		const elementSelectionKeys = [
			"Enter",
			" ",
			"Escape"
		];
		const devWarn = (id, message) => {};
		const isReactKeyboardEvent = (event) => "nativeEvent" in event;
		function isInputDOMNode(event) {
			const target = (isReactKeyboardEvent(event) ? event.nativeEvent : event).composedPath?.()?.[0] || event.target;
			return [
				"INPUT",
				"SELECT",
				"TEXTAREA"
			].includes(target?.nodeName) || target?.hasAttribute("contenteditable") || !!target?.closest(".nokey");
		}
		const isMouseEvent = (event) => "clientX" in event;
		const getEventPosition = (event, bounds) => {
			const isMouseTriggered = isMouseEvent(event);
			const evtX = isMouseTriggered ? event.clientX : event.touches?.[0].clientX;
			const evtY = isMouseTriggered ? event.clientY : event.touches?.[0].clientY;
			return {
				x: evtX - (bounds?.left ?? 0),
				y: evtY - (bounds?.top ?? 0)
			};
		};
		const isMacOs = () => typeof navigator !== "undefined" && navigator?.userAgent?.indexOf("Mac") >= 0;
		const BaseEdge = ({ id, path, labelX, labelY, label, labelStyle, labelShowBg, labelBgStyle, labelBgPadding, labelBgBorderRadius, style, markerEnd, markerStart, interactionWidth = 20 }) => {
			return react.default.createElement(react.default.Fragment, null, react.default.createElement("path", {
				id,
				style,
				d: path,
				fill: "none",
				className: "react-flow__edge-path",
				markerEnd,
				markerStart
			}), interactionWidth && react.default.createElement("path", {
				d: path,
				fill: "none",
				strokeOpacity: 0,
				strokeWidth: interactionWidth,
				className: "react-flow__edge-interaction"
			}), label && isNumeric(labelX) && isNumeric(labelY) ? react.default.createElement(EdgeText$1, {
				x: labelX,
				y: labelY,
				label,
				labelStyle,
				labelShowBg,
				labelBgStyle,
				labelBgPadding,
				labelBgBorderRadius
			}) : null);
		};
		BaseEdge.displayName = "BaseEdge";
		function getMouseHandler$1(id, getState, handler) {
			return handler === void 0 ? handler : (event) => {
				const edge = getState().edges.find((e) => e.id === id);
				if (edge) handler(event, { ...edge });
			};
		}
		function getEdgeCenter({ sourceX, sourceY, targetX, targetY }) {
			const xOffset = Math.abs(targetX - sourceX) / 2;
			const centerX = targetX < sourceX ? targetX + xOffset : targetX - xOffset;
			const yOffset = Math.abs(targetY - sourceY) / 2;
			return [
				centerX,
				targetY < sourceY ? targetY + yOffset : targetY - yOffset,
				xOffset,
				yOffset
			];
		}
		function getBezierEdgeCenter({ sourceX, sourceY, targetX, targetY, sourceControlX, sourceControlY, targetControlX, targetControlY }) {
			const centerX = sourceX * .125 + sourceControlX * .375 + targetControlX * .375 + targetX * .125;
			const centerY = sourceY * .125 + sourceControlY * .375 + targetControlY * .375 + targetY * .125;
			return [
				centerX,
				centerY,
				Math.abs(centerX - sourceX),
				Math.abs(centerY - sourceY)
			];
		}
		var ConnectionMode;
		(function(ConnectionMode) {
			ConnectionMode["Strict"] = "strict";
			ConnectionMode["Loose"] = "loose";
		})(ConnectionMode || (ConnectionMode = {}));
		var PanOnScrollMode;
		(function(PanOnScrollMode) {
			PanOnScrollMode["Free"] = "free";
			PanOnScrollMode["Vertical"] = "vertical";
			PanOnScrollMode["Horizontal"] = "horizontal";
		})(PanOnScrollMode || (PanOnScrollMode = {}));
		var SelectionMode;
		(function(SelectionMode) {
			SelectionMode["Partial"] = "partial";
			SelectionMode["Full"] = "full";
		})(SelectionMode || (SelectionMode = {}));
		var ConnectionLineType;
		(function(ConnectionLineType) {
			ConnectionLineType["Bezier"] = "default";
			ConnectionLineType["Straight"] = "straight";
			ConnectionLineType["Step"] = "step";
			ConnectionLineType["SmoothStep"] = "smoothstep";
			ConnectionLineType["SimpleBezier"] = "simplebezier";
		})(ConnectionLineType || (ConnectionLineType = {}));
		var MarkerType;
		(function(MarkerType) {
			MarkerType["Arrow"] = "arrow";
			MarkerType["ArrowClosed"] = "arrowclosed";
		})(MarkerType || (MarkerType = {}));
		var Position;
		(function(Position) {
			Position["Left"] = "left";
			Position["Top"] = "top";
			Position["Right"] = "right";
			Position["Bottom"] = "bottom";
		})(Position || (Position = {}));
		function getControl({ pos, x1, y1, x2, y2 }) {
			if (pos === Position.Left || pos === Position.Right) return [.5 * (x1 + x2), y1];
			return [x1, .5 * (y1 + y2)];
		}
		function getSimpleBezierPath({ sourceX, sourceY, sourcePosition = Position.Bottom, targetX, targetY, targetPosition = Position.Top }) {
			const [sourceControlX, sourceControlY] = getControl({
				pos: sourcePosition,
				x1: sourceX,
				y1: sourceY,
				x2: targetX,
				y2: targetY
			});
			const [targetControlX, targetControlY] = getControl({
				pos: targetPosition,
				x1: targetX,
				y1: targetY,
				x2: sourceX,
				y2: sourceY
			});
			const [labelX, labelY, offsetX, offsetY] = getBezierEdgeCenter({
				sourceX,
				sourceY,
				targetX,
				targetY,
				sourceControlX,
				sourceControlY,
				targetControlX,
				targetControlY
			});
			return [
				`M${sourceX},${sourceY} C${sourceControlX},${sourceControlY} ${targetControlX},${targetControlY} ${targetX},${targetY}`,
				labelX,
				labelY,
				offsetX,
				offsetY
			];
		}
		const SimpleBezierEdge = (0, react.memo)(({ sourceX, sourceY, targetX, targetY, sourcePosition = Position.Bottom, targetPosition = Position.Top, label, labelStyle, labelShowBg, labelBgStyle, labelBgPadding, labelBgBorderRadius, style, markerEnd, markerStart, interactionWidth }) => {
			const [path, labelX, labelY] = getSimpleBezierPath({
				sourceX,
				sourceY,
				sourcePosition,
				targetX,
				targetY,
				targetPosition
			});
			return react.default.createElement(BaseEdge, {
				path,
				labelX,
				labelY,
				label,
				labelStyle,
				labelShowBg,
				labelBgStyle,
				labelBgPadding,
				labelBgBorderRadius,
				style,
				markerEnd,
				markerStart,
				interactionWidth
			});
		});
		SimpleBezierEdge.displayName = "SimpleBezierEdge";
		const handleDirections = {
			[Position.Left]: {
				x: -1,
				y: 0
			},
			[Position.Right]: {
				x: 1,
				y: 0
			},
			[Position.Top]: {
				x: 0,
				y: -1
			},
			[Position.Bottom]: {
				x: 0,
				y: 1
			}
		};
		const getDirection = ({ source, sourcePosition = Position.Bottom, target }) => {
			if (sourcePosition === Position.Left || sourcePosition === Position.Right) return source.x < target.x ? {
				x: 1,
				y: 0
			} : {
				x: -1,
				y: 0
			};
			return source.y < target.y ? {
				x: 0,
				y: 1
			} : {
				x: 0,
				y: -1
			};
		};
		const distance = (a, b) => Math.sqrt(Math.pow(b.x - a.x, 2) + Math.pow(b.y - a.y, 2));
		function getPoints({ source, sourcePosition = Position.Bottom, target, targetPosition = Position.Top, center, offset }) {
			const sourceDir = handleDirections[sourcePosition];
			const targetDir = handleDirections[targetPosition];
			const sourceGapped = {
				x: source.x + sourceDir.x * offset,
				y: source.y + sourceDir.y * offset
			};
			const targetGapped = {
				x: target.x + targetDir.x * offset,
				y: target.y + targetDir.y * offset
			};
			const dir = getDirection({
				source: sourceGapped,
				sourcePosition,
				target: targetGapped
			});
			const dirAccessor = dir.x !== 0 ? "x" : "y";
			const currDir = dir[dirAccessor];
			let points = [];
			let centerX, centerY;
			const sourceGapOffset = {
				x: 0,
				y: 0
			};
			const targetGapOffset = {
				x: 0,
				y: 0
			};
			const [defaultCenterX, defaultCenterY, defaultOffsetX, defaultOffsetY] = getEdgeCenter({
				sourceX: source.x,
				sourceY: source.y,
				targetX: target.x,
				targetY: target.y
			});
			if (sourceDir[dirAccessor] * targetDir[dirAccessor] === -1) {
				centerX = center.x ?? defaultCenterX;
				centerY = center.y ?? defaultCenterY;
				const verticalSplit = [{
					x: centerX,
					y: sourceGapped.y
				}, {
					x: centerX,
					y: targetGapped.y
				}];
				const horizontalSplit = [{
					x: sourceGapped.x,
					y: centerY
				}, {
					x: targetGapped.x,
					y: centerY
				}];
				if (sourceDir[dirAccessor] === currDir) points = dirAccessor === "x" ? verticalSplit : horizontalSplit;
				else points = dirAccessor === "x" ? horizontalSplit : verticalSplit;
			} else {
				const sourceTarget = [{
					x: sourceGapped.x,
					y: targetGapped.y
				}];
				const targetSource = [{
					x: targetGapped.x,
					y: sourceGapped.y
				}];
				if (dirAccessor === "x") points = sourceDir.x === currDir ? targetSource : sourceTarget;
				else points = sourceDir.y === currDir ? sourceTarget : targetSource;
				if (sourcePosition === targetPosition) {
					const diff = Math.abs(source[dirAccessor] - target[dirAccessor]);
					if (diff <= offset) {
						const gapOffset = Math.min(offset - 1, offset - diff);
						if (sourceDir[dirAccessor] === currDir) sourceGapOffset[dirAccessor] = (sourceGapped[dirAccessor] > source[dirAccessor] ? -1 : 1) * gapOffset;
						else targetGapOffset[dirAccessor] = (targetGapped[dirAccessor] > target[dirAccessor] ? -1 : 1) * gapOffset;
					}
				}
				if (sourcePosition !== targetPosition) {
					const dirAccessorOpposite = dirAccessor === "x" ? "y" : "x";
					const isSameDir = sourceDir[dirAccessor] === targetDir[dirAccessorOpposite];
					const sourceGtTargetOppo = sourceGapped[dirAccessorOpposite] > targetGapped[dirAccessorOpposite];
					const sourceLtTargetOppo = sourceGapped[dirAccessorOpposite] < targetGapped[dirAccessorOpposite];
					if (sourceDir[dirAccessor] === 1 && (!isSameDir && sourceGtTargetOppo || isSameDir && sourceLtTargetOppo) || sourceDir[dirAccessor] !== 1 && (!isSameDir && sourceLtTargetOppo || isSameDir && sourceGtTargetOppo)) points = dirAccessor === "x" ? sourceTarget : targetSource;
				}
				const sourceGapPoint = {
					x: sourceGapped.x + sourceGapOffset.x,
					y: sourceGapped.y + sourceGapOffset.y
				};
				const targetGapPoint = {
					x: targetGapped.x + targetGapOffset.x,
					y: targetGapped.y + targetGapOffset.y
				};
				if (Math.max(Math.abs(sourceGapPoint.x - points[0].x), Math.abs(targetGapPoint.x - points[0].x)) >= Math.max(Math.abs(sourceGapPoint.y - points[0].y), Math.abs(targetGapPoint.y - points[0].y))) {
					centerX = (sourceGapPoint.x + targetGapPoint.x) / 2;
					centerY = points[0].y;
				} else {
					centerX = points[0].x;
					centerY = (sourceGapPoint.y + targetGapPoint.y) / 2;
				}
			}
			return [
				[
					source,
					{
						x: sourceGapped.x + sourceGapOffset.x,
						y: sourceGapped.y + sourceGapOffset.y
					},
					...points,
					{
						x: targetGapped.x + targetGapOffset.x,
						y: targetGapped.y + targetGapOffset.y
					},
					target
				],
				centerX,
				centerY,
				defaultOffsetX,
				defaultOffsetY
			];
		}
		function getBend(a, b, c, size) {
			const bendSize = Math.min(distance(a, b) / 2, distance(b, c) / 2, size);
			const { x, y } = b;
			if (a.x === x && x === c.x || a.y === y && y === c.y) return `L${x} ${y}`;
			if (a.y === y) {
				const xDir = a.x < c.x ? -1 : 1;
				const yDir = a.y < c.y ? 1 : -1;
				return `L ${x + bendSize * xDir},${y}Q ${x},${y} ${x},${y + bendSize * yDir}`;
			}
			const xDir = a.x < c.x ? 1 : -1;
			return `L ${x},${y + bendSize * (a.y < c.y ? -1 : 1)}Q ${x},${y} ${x + bendSize * xDir},${y}`;
		}
		function getSmoothStepPath({ sourceX, sourceY, sourcePosition = Position.Bottom, targetX, targetY, targetPosition = Position.Top, borderRadius = 5, centerX, centerY, offset = 20 }) {
			const [points, labelX, labelY, offsetX, offsetY] = getPoints({
				source: {
					x: sourceX,
					y: sourceY
				},
				sourcePosition,
				target: {
					x: targetX,
					y: targetY
				},
				targetPosition,
				center: {
					x: centerX,
					y: centerY
				},
				offset
			});
			return [
				points.reduce((res, p, i) => {
					let segment = "";
					if (i > 0 && i < points.length - 1) segment = getBend(points[i - 1], p, points[i + 1], borderRadius);
					else segment = `${i === 0 ? "M" : "L"}${p.x} ${p.y}`;
					res += segment;
					return res;
				}, ""),
				labelX,
				labelY,
				offsetX,
				offsetY
			];
		}
		const SmoothStepEdge = (0, react.memo)(({ sourceX, sourceY, targetX, targetY, label, labelStyle, labelShowBg, labelBgStyle, labelBgPadding, labelBgBorderRadius, style, sourcePosition = Position.Bottom, targetPosition = Position.Top, markerEnd, markerStart, pathOptions, interactionWidth }) => {
			const [path, labelX, labelY] = getSmoothStepPath({
				sourceX,
				sourceY,
				sourcePosition,
				targetX,
				targetY,
				targetPosition,
				borderRadius: pathOptions?.borderRadius,
				offset: pathOptions?.offset
			});
			return react.default.createElement(BaseEdge, {
				path,
				labelX,
				labelY,
				label,
				labelStyle,
				labelShowBg,
				labelBgStyle,
				labelBgPadding,
				labelBgBorderRadius,
				style,
				markerEnd,
				markerStart,
				interactionWidth
			});
		});
		SmoothStepEdge.displayName = "SmoothStepEdge";
		const StepEdge = (0, react.memo)((props) => react.default.createElement(SmoothStepEdge, {
			...props,
			pathOptions: (0, react.useMemo)(() => ({
				borderRadius: 0,
				offset: props.pathOptions?.offset
			}), [props.pathOptions?.offset])
		}));
		StepEdge.displayName = "StepEdge";
		function getStraightPath({ sourceX, sourceY, targetX, targetY }) {
			const [labelX, labelY, offsetX, offsetY] = getEdgeCenter({
				sourceX,
				sourceY,
				targetX,
				targetY
			});
			return [
				`M ${sourceX},${sourceY}L ${targetX},${targetY}`,
				labelX,
				labelY,
				offsetX,
				offsetY
			];
		}
		const StraightEdge = (0, react.memo)(({ sourceX, sourceY, targetX, targetY, label, labelStyle, labelShowBg, labelBgStyle, labelBgPadding, labelBgBorderRadius, style, markerEnd, markerStart, interactionWidth }) => {
			const [path, labelX, labelY] = getStraightPath({
				sourceX,
				sourceY,
				targetX,
				targetY
			});
			return react.default.createElement(BaseEdge, {
				path,
				labelX,
				labelY,
				label,
				labelStyle,
				labelShowBg,
				labelBgStyle,
				labelBgPadding,
				labelBgBorderRadius,
				style,
				markerEnd,
				markerStart,
				interactionWidth
			});
		});
		StraightEdge.displayName = "StraightEdge";
		function calculateControlOffset(distance, curvature) {
			if (distance >= 0) return .5 * distance;
			return curvature * 25 * Math.sqrt(-distance);
		}
		function getControlWithCurvature({ pos, x1, y1, x2, y2, c }) {
			switch (pos) {
				case Position.Left: return [x1 - calculateControlOffset(x1 - x2, c), y1];
				case Position.Right: return [x1 + calculateControlOffset(x2 - x1, c), y1];
				case Position.Top: return [x1, y1 - calculateControlOffset(y1 - y2, c)];
				case Position.Bottom: return [x1, y1 + calculateControlOffset(y2 - y1, c)];
			}
		}
		function getBezierPath({ sourceX, sourceY, sourcePosition = Position.Bottom, targetX, targetY, targetPosition = Position.Top, curvature = .25 }) {
			const [sourceControlX, sourceControlY] = getControlWithCurvature({
				pos: sourcePosition,
				x1: sourceX,
				y1: sourceY,
				x2: targetX,
				y2: targetY,
				c: curvature
			});
			const [targetControlX, targetControlY] = getControlWithCurvature({
				pos: targetPosition,
				x1: targetX,
				y1: targetY,
				x2: sourceX,
				y2: sourceY,
				c: curvature
			});
			const [labelX, labelY, offsetX, offsetY] = getBezierEdgeCenter({
				sourceX,
				sourceY,
				targetX,
				targetY,
				sourceControlX,
				sourceControlY,
				targetControlX,
				targetControlY
			});
			return [
				`M${sourceX},${sourceY} C${sourceControlX},${sourceControlY} ${targetControlX},${targetControlY} ${targetX},${targetY}`,
				labelX,
				labelY,
				offsetX,
				offsetY
			];
		}
		const BezierEdge = (0, react.memo)(({ sourceX, sourceY, targetX, targetY, sourcePosition = Position.Bottom, targetPosition = Position.Top, label, labelStyle, labelShowBg, labelBgStyle, labelBgPadding, labelBgBorderRadius, style, markerEnd, markerStart, pathOptions, interactionWidth }) => {
			const [path, labelX, labelY] = getBezierPath({
				sourceX,
				sourceY,
				sourcePosition,
				targetX,
				targetY,
				targetPosition,
				curvature: pathOptions?.curvature
			});
			return react.default.createElement(BaseEdge, {
				path,
				labelX,
				labelY,
				label,
				labelStyle,
				labelShowBg,
				labelBgStyle,
				labelBgPadding,
				labelBgBorderRadius,
				style,
				markerEnd,
				markerStart,
				interactionWidth
			});
		});
		BezierEdge.displayName = "BezierEdge";
		const NodeIdContext = (0, react.createContext)(null);
		const Provider = NodeIdContext.Provider;
		NodeIdContext.Consumer;
		const useNodeId = () => {
			return (0, react.useContext)(NodeIdContext);
		};
		const isEdge = (element) => "id" in element && "source" in element && "target" in element;
		const getEdgeId = ({ source, sourceHandle, target, targetHandle }) => `reactflow__edge-${source}${sourceHandle || ""}-${target}${targetHandle || ""}`;
		const getMarkerId = (marker, rfId) => {
			if (typeof marker === "undefined") return "";
			if (typeof marker === "string") return marker;
			return `${rfId ? `${rfId}__` : ""}${Object.keys(marker).sort().map((key) => `${key}=${marker[key]}`).join("&")}`;
		};
		const connectionExists = (edge, edges) => {
			return edges.some((el) => el.source === edge.source && el.target === edge.target && (el.sourceHandle === edge.sourceHandle || !el.sourceHandle && !edge.sourceHandle) && (el.targetHandle === edge.targetHandle || !el.targetHandle && !edge.targetHandle));
		};
		const addEdge = (edgeParams, edges) => {
			if (!edgeParams.source || !edgeParams.target) {
				errorMessages["error006"]();
				return edges;
			}
			let edge;
			if (isEdge(edgeParams)) edge = { ...edgeParams };
			else edge = {
				...edgeParams,
				id: getEdgeId(edgeParams)
			};
			if (connectionExists(edge, edges)) return edges;
			return edges.concat(edge);
		};
		const pointToRendererPoint = ({ x, y }, [tx, ty, tScale], snapToGrid, [snapX, snapY]) => {
			const position = {
				x: (x - tx) / tScale,
				y: (y - ty) / tScale
			};
			if (snapToGrid) return {
				x: snapX * Math.round(position.x / snapX),
				y: snapY * Math.round(position.y / snapY)
			};
			return position;
		};
		const rendererPointToPoint = ({ x, y }, [tx, ty, tScale]) => {
			return {
				x: x * tScale + tx,
				y: y * tScale + ty
			};
		};
		const getNodePositionWithOrigin = (node, nodeOrigin = [0, 0]) => {
			if (!node) return {
				x: 0,
				y: 0,
				positionAbsolute: {
					x: 0,
					y: 0
				}
			};
			const offsetX = (node.width ?? 0) * nodeOrigin[0];
			const offsetY = (node.height ?? 0) * nodeOrigin[1];
			const position = {
				x: node.position.x - offsetX,
				y: node.position.y - offsetY
			};
			return {
				...position,
				positionAbsolute: node.positionAbsolute ? {
					x: node.positionAbsolute.x - offsetX,
					y: node.positionAbsolute.y - offsetY
				} : position
			};
		};
		const getNodesBounds = (nodes, nodeOrigin = [0, 0]) => {
			if (nodes.length === 0) return {
				x: 0,
				y: 0,
				width: 0,
				height: 0
			};
			return boxToRect(nodes.reduce((currBox, node) => {
				const { x, y } = getNodePositionWithOrigin(node, nodeOrigin).positionAbsolute;
				return getBoundsOfBoxes(currBox, rectToBox({
					x,
					y,
					width: node.width || 0,
					height: node.height || 0
				}));
			}, {
				x: Infinity,
				y: Infinity,
				x2: -Infinity,
				y2: -Infinity
			}));
		};
		const getNodesInside = (nodeInternals, rect, [tx, ty, tScale] = [
			0,
			0,
			1
		], partially = false, excludeNonSelectableNodes = false, nodeOrigin = [0, 0]) => {
			const paneRect = {
				x: (rect.x - tx) / tScale,
				y: (rect.y - ty) / tScale,
				width: rect.width / tScale,
				height: rect.height / tScale
			};
			const visibleNodes = [];
			nodeInternals.forEach((node) => {
				const { width, height, selectable = true, hidden = false } = node;
				if (excludeNonSelectableNodes && !selectable || hidden) return false;
				const { positionAbsolute } = getNodePositionWithOrigin(node, nodeOrigin);
				const overlappingArea = getOverlappingArea(paneRect, {
					x: positionAbsolute.x,
					y: positionAbsolute.y,
					width: width || 0,
					height: height || 0
				});
				const notInitialized = typeof width === "undefined" || typeof height === "undefined" || width === null || height === null;
				const partiallyVisible = partially && overlappingArea > 0;
				const area = (width || 0) * (height || 0);
				if (notInitialized || partiallyVisible || overlappingArea >= area || node.dragging) visibleNodes.push(node);
			});
			return visibleNodes;
		};
		const getConnectedEdges = (nodes, edges) => {
			const nodeIds = nodes.map((node) => node.id);
			return edges.filter((edge) => nodeIds.includes(edge.source) || nodeIds.includes(edge.target));
		};
		const getViewportForBounds = (bounds, width, height, minZoom, maxZoom, padding = .1) => {
			const xZoom = width / (bounds.width * (1 + padding));
			const yZoom = height / (bounds.height * (1 + padding));
			const clampedZoom = clamp(Math.min(xZoom, yZoom), minZoom, maxZoom);
			const boundsCenterX = bounds.x + bounds.width / 2;
			const boundsCenterY = bounds.y + bounds.height / 2;
			return {
				x: width / 2 - boundsCenterX * clampedZoom,
				y: height / 2 - boundsCenterY * clampedZoom,
				zoom: clampedZoom
			};
		};
		const getD3Transition = (selection, duration = 0) => {
			return selection.transition().duration(duration);
		};
		function getHandles(node, handleBounds, type, currentHandle) {
			return (handleBounds[type] || []).reduce((res, h) => {
				if (`${node.id}-${h.id}-${type}` !== currentHandle) res.push({
					id: h.id || null,
					type,
					nodeId: node.id,
					x: (node.positionAbsolute?.x ?? 0) + h.x + h.width / 2,
					y: (node.positionAbsolute?.y ?? 0) + h.y + h.height / 2
				});
				return res;
			}, []);
		}
		function getClosestHandle(event, doc, pos, connectionRadius, handles, validator) {
			const { x, y } = getEventPosition(event);
			const handleBelow = doc.elementsFromPoint(x, y).find((el) => el.classList.contains("react-flow__handle"));
			if (handleBelow) {
				const handleNodeId = handleBelow.getAttribute("data-nodeid");
				if (handleNodeId) {
					const handleType = getHandleType(void 0, handleBelow);
					const handleId = handleBelow.getAttribute("data-handleid");
					const validHandleResult = validator({
						nodeId: handleNodeId,
						id: handleId,
						type: handleType
					});
					if (validHandleResult) {
						const handle = handles.find((h) => h.nodeId === handleNodeId && h.type === handleType && h.id === handleId);
						return {
							handle: {
								id: handleId,
								type: handleType,
								nodeId: handleNodeId,
								x: handle?.x || pos.x,
								y: handle?.y || pos.y
							},
							validHandleResult
						};
					}
				}
			}
			let closestHandles = [];
			let minDistance = Infinity;
			handles.forEach((handle) => {
				const distance = Math.sqrt((handle.x - pos.x) ** 2 + (handle.y - pos.y) ** 2);
				if (distance <= connectionRadius) {
					const validHandleResult = validator(handle);
					if (distance <= minDistance) {
						if (distance < minDistance) closestHandles = [{
							handle,
							validHandleResult
						}];
						else if (distance === minDistance) closestHandles.push({
							handle,
							validHandleResult
						});
						minDistance = distance;
					}
				}
			});
			if (!closestHandles.length) return {
				handle: null,
				validHandleResult: defaultResult()
			};
			if (closestHandles.length === 1) return closestHandles[0];
			const hasValidHandle = closestHandles.some(({ validHandleResult }) => validHandleResult.isValid);
			const hasTargetHandle = closestHandles.some(({ handle }) => handle.type === "target");
			return closestHandles.find(({ handle, validHandleResult }) => hasTargetHandle ? handle.type === "target" : hasValidHandle ? validHandleResult.isValid : true) || closestHandles[0];
		}
		const nullConnection = {
			source: null,
			target: null,
			sourceHandle: null,
			targetHandle: null
		};
		const defaultResult = () => ({
			handleDomNode: null,
			isValid: false,
			connection: nullConnection,
			endHandle: null
		});
		function isValidHandle(handle, connectionMode, fromNodeId, fromHandleId, fromType, isValidConnection, doc) {
			const isTarget = fromType === "target";
			const handleToCheck = doc.querySelector(`.react-flow__handle[data-id="${handle?.nodeId}-${handle?.id}-${handle?.type}"]`);
			const result = {
				...defaultResult(),
				handleDomNode: handleToCheck
			};
			if (handleToCheck) {
				const handleType = getHandleType(void 0, handleToCheck);
				const handleNodeId = handleToCheck.getAttribute("data-nodeid");
				const handleId = handleToCheck.getAttribute("data-handleid");
				const connectable = handleToCheck.classList.contains("connectable");
				const connectableEnd = handleToCheck.classList.contains("connectableend");
				const connection = {
					source: isTarget ? handleNodeId : fromNodeId,
					sourceHandle: isTarget ? handleId : fromHandleId,
					target: isTarget ? fromNodeId : handleNodeId,
					targetHandle: isTarget ? fromHandleId : handleId
				};
				result.connection = connection;
				if (connectable && connectableEnd && (connectionMode === ConnectionMode.Strict ? isTarget && handleType === "source" || !isTarget && handleType === "target" : handleNodeId !== fromNodeId || handleId !== fromHandleId)) {
					result.endHandle = {
						nodeId: handleNodeId,
						handleId,
						type: handleType
					};
					result.isValid = isValidConnection(connection);
				}
			}
			return result;
		}
		function getHandleLookup({ nodes, nodeId, handleId, handleType }) {
			return nodes.reduce((res, node) => {
				if (node[internalsSymbol]) {
					const { handleBounds } = node[internalsSymbol];
					let sourceHandles = [];
					let targetHandles = [];
					if (handleBounds) {
						sourceHandles = getHandles(node, handleBounds, "source", `${nodeId}-${handleId}-${handleType}`);
						targetHandles = getHandles(node, handleBounds, "target", `${nodeId}-${handleId}-${handleType}`);
					}
					res.push(...sourceHandles, ...targetHandles);
				}
				return res;
			}, []);
		}
		function getHandleType(edgeUpdaterType, handleDomNode) {
			if (edgeUpdaterType) return edgeUpdaterType;
			else if (handleDomNode?.classList.contains("target")) return "target";
			else if (handleDomNode?.classList.contains("source")) return "source";
			return null;
		}
		function resetRecentHandle(handleDomNode) {
			handleDomNode?.classList.remove("valid", "connecting", "react-flow__handle-valid", "react-flow__handle-connecting");
		}
		function getConnectionStatus(isInsideConnectionRadius, isHandleValid) {
			let connectionStatus = null;
			if (isHandleValid) connectionStatus = "valid";
			else if (isInsideConnectionRadius && !isHandleValid) connectionStatus = "invalid";
			return connectionStatus;
		}
		function handlePointerDown({ event, handleId, nodeId, onConnect, isTarget, getState, setState, isValidConnection, edgeUpdaterType, onReconnectEnd }) {
			const doc = getHostForElement(event.target);
			const { connectionMode, domNode, autoPanOnConnect, connectionRadius, onConnectStart, panBy, getNodes, cancelConnection } = getState();
			let autoPanId = 0;
			let closestHandle;
			const { x, y } = getEventPosition(event);
			const clickedHandle = doc?.elementFromPoint(x, y);
			const handleType = getHandleType(edgeUpdaterType, clickedHandle);
			const containerBounds = domNode?.getBoundingClientRect();
			if (!containerBounds || !handleType) return;
			let prevActiveHandle;
			let connectionPosition = getEventPosition(event, containerBounds);
			let autoPanStarted = false;
			let connection = null;
			let isValid = false;
			let handleDomNode = null;
			const handleLookup = getHandleLookup({
				nodes: getNodes(),
				nodeId,
				handleId,
				handleType
			});
			const autoPan = () => {
				if (!autoPanOnConnect) return;
				const [xMovement, yMovement] = calcAutoPan(connectionPosition, containerBounds);
				panBy({
					x: xMovement,
					y: yMovement
				});
				autoPanId = requestAnimationFrame(autoPan);
			};
			setState({
				connectionPosition,
				connectionStatus: null,
				connectionNodeId: nodeId,
				connectionHandleId: handleId,
				connectionHandleType: handleType,
				connectionStartHandle: {
					nodeId,
					handleId,
					type: handleType
				},
				connectionEndHandle: null
			});
			onConnectStart?.(event, {
				nodeId,
				handleId,
				handleType
			});
			function onPointerMove(event) {
				const { transform } = getState();
				connectionPosition = getEventPosition(event, containerBounds);
				const { handle, validHandleResult } = getClosestHandle(event, doc, pointToRendererPoint(connectionPosition, transform, false, [1, 1]), connectionRadius, handleLookup, (handle) => isValidHandle(handle, connectionMode, nodeId, handleId, isTarget ? "target" : "source", isValidConnection, doc));
				closestHandle = handle;
				if (!autoPanStarted) {
					autoPan();
					autoPanStarted = true;
				}
				handleDomNode = validHandleResult.handleDomNode;
				connection = validHandleResult.connection;
				isValid = validHandleResult.isValid;
				setState({
					connectionPosition: closestHandle && isValid ? rendererPointToPoint({
						x: closestHandle.x,
						y: closestHandle.y
					}, transform) : connectionPosition,
					connectionStatus: getConnectionStatus(!!closestHandle, isValid),
					connectionEndHandle: validHandleResult.endHandle
				});
				if (!closestHandle && !isValid && !handleDomNode) return resetRecentHandle(prevActiveHandle);
				if (connection.source !== connection.target && handleDomNode) {
					resetRecentHandle(prevActiveHandle);
					prevActiveHandle = handleDomNode;
					handleDomNode.classList.add("connecting", "react-flow__handle-connecting");
					handleDomNode.classList.toggle("valid", isValid);
					handleDomNode.classList.toggle("react-flow__handle-valid", isValid);
				}
			}
			function onPointerUp(event) {
				if ((closestHandle || handleDomNode) && connection && isValid) onConnect?.(connection);
				getState().onConnectEnd?.(event);
				if (edgeUpdaterType) onReconnectEnd?.(event);
				resetRecentHandle(prevActiveHandle);
				cancelConnection();
				cancelAnimationFrame(autoPanId);
				autoPanStarted = false;
				isValid = false;
				connection = null;
				handleDomNode = null;
				doc.removeEventListener("mousemove", onPointerMove);
				doc.removeEventListener("mouseup", onPointerUp);
				doc.removeEventListener("touchmove", onPointerMove);
				doc.removeEventListener("touchend", onPointerUp);
			}
			doc.addEventListener("mousemove", onPointerMove);
			doc.addEventListener("mouseup", onPointerUp);
			doc.addEventListener("touchmove", onPointerMove);
			doc.addEventListener("touchend", onPointerUp);
		}
		const alwaysValid = () => true;
		const selector$f = (s) => ({
			connectionStartHandle: s.connectionStartHandle,
			connectOnClick: s.connectOnClick,
			noPanClassName: s.noPanClassName
		});
		const connectingSelector = (nodeId, handleId, type) => (state) => {
			const { connectionStartHandle: startHandle, connectionEndHandle: endHandle, connectionClickStartHandle: clickHandle } = state;
			return {
				connecting: startHandle?.nodeId === nodeId && startHandle?.handleId === handleId && startHandle?.type === type || endHandle?.nodeId === nodeId && endHandle?.handleId === handleId && endHandle?.type === type,
				clickConnecting: clickHandle?.nodeId === nodeId && clickHandle?.handleId === handleId && clickHandle?.type === type
			};
		};
		const Handle = (0, react.forwardRef)(({ type = "source", position = Position.Top, isValidConnection, isConnectable = true, isConnectableStart = true, isConnectableEnd = true, id, onConnect, children, className, onMouseDown, onTouchStart, ...rest }, ref) => {
			const handleId = id || null;
			const isTarget = type === "target";
			const store = useStoreApi();
			const nodeId = useNodeId();
			const { connectOnClick, noPanClassName } = useStore(selector$f, shallow$1);
			const { connecting, clickConnecting } = useStore(connectingSelector(nodeId, handleId, type), shallow$1);
			if (!nodeId) store.getState().onError?.("010", errorMessages["error010"]());
			const onConnectExtended = (params) => {
				const { defaultEdgeOptions, onConnect: onConnectAction, hasDefaultEdges } = store.getState();
				const edgeParams = {
					...defaultEdgeOptions,
					...params
				};
				if (hasDefaultEdges) {
					const { edges, setEdges } = store.getState();
					setEdges(addEdge(edgeParams, edges));
				}
				onConnectAction?.(edgeParams);
				onConnect?.(edgeParams);
			};
			const onPointerDown = (event) => {
				if (!nodeId) return;
				const isMouseTriggered = isMouseEvent(event);
				if (isConnectableStart && (isMouseTriggered && event.button === 0 || !isMouseTriggered)) handlePointerDown({
					event,
					handleId,
					nodeId,
					onConnect: onConnectExtended,
					isTarget,
					getState: store.getState,
					setState: store.setState,
					isValidConnection: isValidConnection || store.getState().isValidConnection || alwaysValid
				});
				if (isMouseTriggered) onMouseDown?.(event);
				else onTouchStart?.(event);
			};
			const onClick = (event) => {
				const { onClickConnectStart, onClickConnectEnd, connectionClickStartHandle, connectionMode, isValidConnection: isValidConnectionStore } = store.getState();
				if (!nodeId || !connectionClickStartHandle && !isConnectableStart) return;
				if (!connectionClickStartHandle) {
					onClickConnectStart?.(event, {
						nodeId,
						handleId,
						handleType: type
					});
					store.setState({ connectionClickStartHandle: {
						nodeId,
						type,
						handleId
					} });
					return;
				}
				const doc = getHostForElement(event.target);
				const isValidConnectionHandler = isValidConnection || isValidConnectionStore || alwaysValid;
				const { connection, isValid } = isValidHandle({
					nodeId,
					id: handleId,
					type
				}, connectionMode, connectionClickStartHandle.nodeId, connectionClickStartHandle.handleId || null, connectionClickStartHandle.type, isValidConnectionHandler, doc);
				if (isValid) onConnectExtended(connection);
				onClickConnectEnd?.(event);
				store.setState({ connectionClickStartHandle: null });
			};
			return react.default.createElement("div", {
				"data-handleid": handleId,
				"data-nodeid": nodeId,
				"data-handlepos": position,
				"data-id": `${nodeId}-${handleId}-${type}`,
				className: cc([
					"react-flow__handle",
					`react-flow__handle-${position}`,
					"nodrag",
					noPanClassName,
					className,
					{
						source: !isTarget,
						target: isTarget,
						connectable: isConnectable,
						connectablestart: isConnectableStart,
						connectableend: isConnectableEnd,
						connecting: clickConnecting,
						connectionindicator: isConnectable && (isConnectableStart && !connecting || isConnectableEnd && connecting)
					}
				]),
				onMouseDown: onPointerDown,
				onTouchStart: onPointerDown,
				onClick: connectOnClick ? onClick : void 0,
				ref,
				...rest
			}, children);
		});
		Handle.displayName = "Handle";
		var Handle$1 = (0, react.memo)(Handle);
		const DefaultNode = ({ data, isConnectable, targetPosition = Position.Top, sourcePosition = Position.Bottom }) => {
			return react.default.createElement(react.default.Fragment, null, react.default.createElement(Handle$1, {
				type: "target",
				position: targetPosition,
				isConnectable
			}), data?.label, react.default.createElement(Handle$1, {
				type: "source",
				position: sourcePosition,
				isConnectable
			}));
		};
		DefaultNode.displayName = "DefaultNode";
		var DefaultNode$1 = (0, react.memo)(DefaultNode);
		const InputNode = ({ data, isConnectable, sourcePosition = Position.Bottom }) => react.default.createElement(react.default.Fragment, null, data?.label, react.default.createElement(Handle$1, {
			type: "source",
			position: sourcePosition,
			isConnectable
		}));
		InputNode.displayName = "InputNode";
		var InputNode$1 = (0, react.memo)(InputNode);
		const OutputNode = ({ data, isConnectable, targetPosition = Position.Top }) => react.default.createElement(react.default.Fragment, null, react.default.createElement(Handle$1, {
			type: "target",
			position: targetPosition,
			isConnectable
		}), data?.label);
		OutputNode.displayName = "OutputNode";
		var OutputNode$1 = (0, react.memo)(OutputNode);
		const GroupNode = () => null;
		GroupNode.displayName = "GroupNode";
		const selector$e = (s) => ({
			selectedNodes: s.getNodes().filter((n) => n.selected),
			selectedEdges: s.edges.filter((e) => e.selected).map((e) => ({ ...e }))
		});
		const selectId = (obj) => obj.id;
		function areEqual(a, b) {
			return shallow$1(a.selectedNodes.map(selectId), b.selectedNodes.map(selectId)) && shallow$1(a.selectedEdges.map(selectId), b.selectedEdges.map(selectId));
		}
		const SelectionListener = (0, react.memo)(({ onSelectionChange }) => {
			const store = useStoreApi();
			const { selectedNodes, selectedEdges } = useStore(selector$e, areEqual);
			(0, react.useEffect)(() => {
				const params = {
					nodes: selectedNodes,
					edges: selectedEdges
				};
				onSelectionChange?.(params);
				store.getState().onSelectionChange.forEach((fn) => fn(params));
			}, [
				selectedNodes,
				selectedEdges,
				onSelectionChange
			]);
			return null;
		});
		SelectionListener.displayName = "SelectionListener";
		const changeSelector = (s) => !!s.onSelectionChange;
		function Wrapper$1({ onSelectionChange }) {
			const storeHasSelectionChange = useStore(changeSelector);
			if (onSelectionChange || storeHasSelectionChange) return react.default.createElement(SelectionListener, { onSelectionChange });
			return null;
		}
		const selector$d = (s) => ({
			setNodes: s.setNodes,
			setEdges: s.setEdges,
			setDefaultNodesAndEdges: s.setDefaultNodesAndEdges,
			setMinZoom: s.setMinZoom,
			setMaxZoom: s.setMaxZoom,
			setTranslateExtent: s.setTranslateExtent,
			setNodeExtent: s.setNodeExtent,
			reset: s.reset
		});
		function useStoreUpdater(value, setStoreState) {
			(0, react.useEffect)(() => {
				if (typeof value !== "undefined") setStoreState(value);
			}, [value]);
		}
		function useDirectStoreUpdater(key, value, setState) {
			(0, react.useEffect)(() => {
				if (typeof value !== "undefined") setState({ [key]: value });
			}, [value]);
		}
		const StoreUpdater = ({ nodes, edges, defaultNodes, defaultEdges, onConnect, onConnectStart, onConnectEnd, onClickConnectStart, onClickConnectEnd, nodesDraggable, nodesConnectable, nodesFocusable, edgesFocusable, edgesUpdatable, elevateNodesOnSelect, minZoom, maxZoom, nodeExtent, onNodesChange, onEdgesChange, elementsSelectable, connectionMode, snapGrid, snapToGrid, translateExtent, connectOnClick, defaultEdgeOptions, fitView, fitViewOptions, onNodesDelete, onEdgesDelete, onNodeDrag, onNodeDragStart, onNodeDragStop, onSelectionDrag, onSelectionDragStart, onSelectionDragStop, noPanClassName, nodeOrigin, rfId, autoPanOnConnect, autoPanOnNodeDrag, onError, connectionRadius, isValidConnection, nodeDragThreshold }) => {
			const { setNodes, setEdges, setDefaultNodesAndEdges, setMinZoom, setMaxZoom, setTranslateExtent, setNodeExtent, reset } = useStore(selector$d, shallow$1);
			const store = useStoreApi();
			(0, react.useEffect)(() => {
				const edgesWithDefaults = defaultEdges?.map((e) => ({
					...e,
					...defaultEdgeOptions
				}));
				setDefaultNodesAndEdges(defaultNodes, edgesWithDefaults);
				return () => {
					reset();
				};
			}, []);
			useDirectStoreUpdater("defaultEdgeOptions", defaultEdgeOptions, store.setState);
			useDirectStoreUpdater("connectionMode", connectionMode, store.setState);
			useDirectStoreUpdater("onConnect", onConnect, store.setState);
			useDirectStoreUpdater("onConnectStart", onConnectStart, store.setState);
			useDirectStoreUpdater("onConnectEnd", onConnectEnd, store.setState);
			useDirectStoreUpdater("onClickConnectStart", onClickConnectStart, store.setState);
			useDirectStoreUpdater("onClickConnectEnd", onClickConnectEnd, store.setState);
			useDirectStoreUpdater("nodesDraggable", nodesDraggable, store.setState);
			useDirectStoreUpdater("nodesConnectable", nodesConnectable, store.setState);
			useDirectStoreUpdater("nodesFocusable", nodesFocusable, store.setState);
			useDirectStoreUpdater("edgesFocusable", edgesFocusable, store.setState);
			useDirectStoreUpdater("edgesUpdatable", edgesUpdatable, store.setState);
			useDirectStoreUpdater("elementsSelectable", elementsSelectable, store.setState);
			useDirectStoreUpdater("elevateNodesOnSelect", elevateNodesOnSelect, store.setState);
			useDirectStoreUpdater("snapToGrid", snapToGrid, store.setState);
			useDirectStoreUpdater("snapGrid", snapGrid, store.setState);
			useDirectStoreUpdater("onNodesChange", onNodesChange, store.setState);
			useDirectStoreUpdater("onEdgesChange", onEdgesChange, store.setState);
			useDirectStoreUpdater("connectOnClick", connectOnClick, store.setState);
			useDirectStoreUpdater("fitViewOnInit", fitView, store.setState);
			useDirectStoreUpdater("fitViewOnInitOptions", fitViewOptions, store.setState);
			useDirectStoreUpdater("onNodesDelete", onNodesDelete, store.setState);
			useDirectStoreUpdater("onEdgesDelete", onEdgesDelete, store.setState);
			useDirectStoreUpdater("onNodeDrag", onNodeDrag, store.setState);
			useDirectStoreUpdater("onNodeDragStart", onNodeDragStart, store.setState);
			useDirectStoreUpdater("onNodeDragStop", onNodeDragStop, store.setState);
			useDirectStoreUpdater("onSelectionDrag", onSelectionDrag, store.setState);
			useDirectStoreUpdater("onSelectionDragStart", onSelectionDragStart, store.setState);
			useDirectStoreUpdater("onSelectionDragStop", onSelectionDragStop, store.setState);
			useDirectStoreUpdater("noPanClassName", noPanClassName, store.setState);
			useDirectStoreUpdater("nodeOrigin", nodeOrigin, store.setState);
			useDirectStoreUpdater("rfId", rfId, store.setState);
			useDirectStoreUpdater("autoPanOnConnect", autoPanOnConnect, store.setState);
			useDirectStoreUpdater("autoPanOnNodeDrag", autoPanOnNodeDrag, store.setState);
			useDirectStoreUpdater("onError", onError, store.setState);
			useDirectStoreUpdater("connectionRadius", connectionRadius, store.setState);
			useDirectStoreUpdater("isValidConnection", isValidConnection, store.setState);
			useDirectStoreUpdater("nodeDragThreshold", nodeDragThreshold, store.setState);
			useStoreUpdater(nodes, setNodes);
			useStoreUpdater(edges, setEdges);
			useStoreUpdater(minZoom, setMinZoom);
			useStoreUpdater(maxZoom, setMaxZoom);
			useStoreUpdater(translateExtent, setTranslateExtent);
			useStoreUpdater(nodeExtent, setNodeExtent);
			return null;
		};
		const style = { display: "none" };
		const ariaLiveStyle = {
			position: "absolute",
			width: 1,
			height: 1,
			margin: -1,
			border: 0,
			padding: 0,
			overflow: "hidden",
			clip: "rect(0px, 0px, 0px, 0px)",
			clipPath: "inset(100%)"
		};
		const ARIA_NODE_DESC_KEY = "react-flow__node-desc";
		const ARIA_EDGE_DESC_KEY = "react-flow__edge-desc";
		const ARIA_LIVE_MESSAGE = "react-flow__aria-live";
		const selector$c = (s) => s.ariaLiveMessage;
		function AriaLiveMessage({ rfId }) {
			const ariaLiveMessage = useStore(selector$c);
			return react.default.createElement("div", {
				id: `${ARIA_LIVE_MESSAGE}-${rfId}`,
				"aria-live": "assertive",
				"aria-atomic": "true",
				style: ariaLiveStyle
			}, ariaLiveMessage);
		}
		function A11yDescriptions({ rfId, disableKeyboardA11y }) {
			return react.default.createElement(react.default.Fragment, null, react.default.createElement("div", {
				id: `${ARIA_NODE_DESC_KEY}-${rfId}`,
				style
			}, "Press enter or space to select a node.", !disableKeyboardA11y && "You can then use the arrow keys to move the node around.", " Press delete to remove it and escape to cancel.", " "), react.default.createElement("div", {
				id: `${ARIA_EDGE_DESC_KEY}-${rfId}`,
				style
			}, "Press enter or space to select an edge. You can then press delete to remove it or escape to cancel."), !disableKeyboardA11y && react.default.createElement(AriaLiveMessage, { rfId }));
		}
		var useKeyPress = (keyCode = null, options = { actInsideInputWithModifier: true }) => {
			const [keyPressed, setKeyPressed] = (0, react.useState)(false);
			const modifierPressed = (0, react.useRef)(false);
			const pressedKeys = (0, react.useRef)(/* @__PURE__ */ new Set([]));
			const [keyCodes, keysToWatch] = (0, react.useMemo)(() => {
				if (keyCode !== null) {
					const keys = (Array.isArray(keyCode) ? keyCode : [keyCode]).filter((kc) => typeof kc === "string").map((kc) => kc.split("+"));
					return [keys, keys.reduce((res, item) => res.concat(...item), [])];
				}
				return [[], []];
			}, [keyCode]);
			(0, react.useEffect)(() => {
				const doc = typeof document !== "undefined" ? document : null;
				const target = options?.target || doc;
				if (keyCode !== null) {
					const downHandler = (event) => {
						modifierPressed.current = event.ctrlKey || event.metaKey || event.shiftKey;
						if ((!modifierPressed.current || modifierPressed.current && !options.actInsideInputWithModifier) && isInputDOMNode(event)) return false;
						const keyOrCode = useKeyOrCode(event.code, keysToWatch);
						pressedKeys.current.add(event[keyOrCode]);
						if (isMatchingKey(keyCodes, pressedKeys.current, false)) {
							event.preventDefault();
							setKeyPressed(true);
						}
					};
					const upHandler = (event) => {
						if ((!modifierPressed.current || modifierPressed.current && !options.actInsideInputWithModifier) && isInputDOMNode(event)) return false;
						const keyOrCode = useKeyOrCode(event.code, keysToWatch);
						if (isMatchingKey(keyCodes, pressedKeys.current, true)) {
							setKeyPressed(false);
							pressedKeys.current.clear();
						} else pressedKeys.current.delete(event[keyOrCode]);
						if (event.key === "Meta") pressedKeys.current.clear();
						modifierPressed.current = false;
					};
					const resetHandler = () => {
						pressedKeys.current.clear();
						setKeyPressed(false);
					};
					target?.addEventListener("keydown", downHandler);
					target?.addEventListener("keyup", upHandler);
					window.addEventListener("blur", resetHandler);
					return () => {
						target?.removeEventListener("keydown", downHandler);
						target?.removeEventListener("keyup", upHandler);
						window.removeEventListener("blur", resetHandler);
					};
				}
			}, [keyCode, setKeyPressed]);
			return keyPressed;
		};
		function isMatchingKey(keyCodes, pressedKeys, isUp) {
			return keyCodes.filter((keys) => isUp || keys.length === pressedKeys.size).some((keys) => keys.every((k) => pressedKeys.has(k)));
		}
		function useKeyOrCode(eventCode, keysToWatch) {
			return keysToWatch.includes(eventCode) ? "code" : "key";
		}
		function calculateXYZPosition(node, nodeInternals, result, nodeOrigin) {
			const parentId = node.parentNode || node.parentId;
			if (!parentId) return result;
			const parentNode = nodeInternals.get(parentId);
			const parentNodePosition = getNodePositionWithOrigin(parentNode, nodeOrigin);
			return calculateXYZPosition(parentNode, nodeInternals, {
				x: (result.x ?? 0) + parentNodePosition.x,
				y: (result.y ?? 0) + parentNodePosition.y,
				z: (parentNode[internalsSymbol]?.z ?? 0) > (result.z ?? 0) ? parentNode[internalsSymbol]?.z ?? 0 : result.z ?? 0
			}, nodeOrigin);
		}
		function updateAbsoluteNodePositions(nodeInternals, nodeOrigin, parentNodes) {
			nodeInternals.forEach((node) => {
				const parentId = node.parentNode || node.parentId;
				if (parentId && !nodeInternals.has(parentId)) throw new Error(`Parent node ${parentId} not found`);
				if (parentId || parentNodes?.[node.id]) {
					const { x, y, z } = calculateXYZPosition(node, nodeInternals, {
						...node.position,
						z: node[internalsSymbol]?.z ?? 0
					}, nodeOrigin);
					node.positionAbsolute = {
						x,
						y
					};
					node[internalsSymbol].z = z;
					if (parentNodes?.[node.id]) node[internalsSymbol].isParent = true;
				}
			});
		}
		function createNodeInternals(nodes, nodeInternals, nodeOrigin, elevateNodesOnSelect) {
			const nextNodeInternals = /* @__PURE__ */ new Map();
			const parentNodes = {};
			const selectedNodeZ = elevateNodesOnSelect ? 1e3 : 0;
			nodes.forEach((node) => {
				const z = (isNumeric(node.zIndex) ? node.zIndex : 0) + (node.selected ? selectedNodeZ : 0);
				const currInternals = nodeInternals.get(node.id);
				const internals = {
					...node,
					positionAbsolute: {
						x: node.position.x,
						y: node.position.y
					}
				};
				const parentId = node.parentNode || node.parentId;
				if (parentId) parentNodes[parentId] = true;
				const resetHandleBounds = currInternals?.type && currInternals?.type !== node.type;
				Object.defineProperty(internals, internalsSymbol, {
					enumerable: false,
					value: {
						handleBounds: resetHandleBounds ? void 0 : currInternals?.[internalsSymbol]?.handleBounds,
						z
					}
				});
				nextNodeInternals.set(node.id, internals);
			});
			updateAbsoluteNodePositions(nextNodeInternals, nodeOrigin, parentNodes);
			return nextNodeInternals;
		}
		function fitView(get, options = {}) {
			const { getNodes, width, height, minZoom, maxZoom, d3Zoom, d3Selection, fitViewOnInitDone, fitViewOnInit, nodeOrigin } = get();
			const isInitialFitView = options.initial && !fitViewOnInitDone && fitViewOnInit;
			if (d3Zoom && d3Selection && (isInitialFitView || !options.initial)) {
				const nodes = getNodes().filter((n) => {
					const isVisible = options.includeHiddenNodes ? n.width && n.height : !n.hidden;
					if (options.nodes?.length) return isVisible && options.nodes.some((optionNode) => optionNode.id === n.id);
					return isVisible;
				});
				const nodesInitialized = nodes.every((n) => n.width && n.height);
				if (nodes.length > 0 && nodesInitialized) {
					const { x, y, zoom } = getViewportForBounds(getNodesBounds(nodes, nodeOrigin), width, height, options.minZoom ?? minZoom, options.maxZoom ?? maxZoom, options.padding ?? .1);
					const nextTransform = identity.translate(x, y).scale(zoom);
					if (typeof options.duration === "number" && options.duration > 0) d3Zoom.transform(getD3Transition(d3Selection, options.duration), nextTransform);
					else d3Zoom.transform(d3Selection, nextTransform);
					return true;
				}
			}
			return false;
		}
		function handleControlledNodeSelectionChange(nodeChanges, nodeInternals) {
			nodeChanges.forEach((change) => {
				const node = nodeInternals.get(change.id);
				if (node) nodeInternals.set(node.id, {
					...node,
					[internalsSymbol]: node[internalsSymbol],
					selected: change.selected
				});
			});
			return new Map(nodeInternals);
		}
		function handleControlledEdgeSelectionChange(edgeChanges, edges) {
			return edges.map((e) => {
				const change = edgeChanges.find((change) => change.id === e.id);
				if (change) e.selected = change.selected;
				return e;
			});
		}
		function updateNodesAndEdgesSelections({ changedNodes, changedEdges, get, set }) {
			const { nodeInternals, edges, onNodesChange, onEdgesChange, hasDefaultNodes, hasDefaultEdges } = get();
			if (changedNodes?.length) {
				if (hasDefaultNodes) set({ nodeInternals: handleControlledNodeSelectionChange(changedNodes, nodeInternals) });
				onNodesChange?.(changedNodes);
			}
			if (changedEdges?.length) {
				if (hasDefaultEdges) set({ edges: handleControlledEdgeSelectionChange(changedEdges, edges) });
				onEdgesChange?.(changedEdges);
			}
		}
		const noop = () => {};
		const initialViewportHelper = {
			zoomIn: noop,
			zoomOut: noop,
			zoomTo: noop,
			getZoom: () => 1,
			setViewport: noop,
			getViewport: () => ({
				x: 0,
				y: 0,
				zoom: 1
			}),
			fitView: () => false,
			setCenter: noop,
			fitBounds: noop,
			project: (position) => position,
			screenToFlowPosition: (position) => position,
			flowToScreenPosition: (position) => position,
			viewportInitialized: false
		};
		const selector$b = (s) => ({
			d3Zoom: s.d3Zoom,
			d3Selection: s.d3Selection
		});
		const useViewportHelper = () => {
			const store = useStoreApi();
			const { d3Zoom, d3Selection } = useStore(selector$b, shallow$1);
			return (0, react.useMemo)(() => {
				if (d3Selection && d3Zoom) return {
					zoomIn: (options) => d3Zoom.scaleBy(getD3Transition(d3Selection, options?.duration), 1.2),
					zoomOut: (options) => d3Zoom.scaleBy(getD3Transition(d3Selection, options?.duration), 1 / 1.2),
					zoomTo: (zoomLevel, options) => d3Zoom.scaleTo(getD3Transition(d3Selection, options?.duration), zoomLevel),
					getZoom: () => store.getState().transform[2],
					setViewport: (transform, options) => {
						const [x, y, zoom] = store.getState().transform;
						const nextTransform = identity.translate(transform.x ?? x, transform.y ?? y).scale(transform.zoom ?? zoom);
						d3Zoom.transform(getD3Transition(d3Selection, options?.duration), nextTransform);
					},
					getViewport: () => {
						const [x, y, zoom] = store.getState().transform;
						return {
							x,
							y,
							zoom
						};
					},
					fitView: (options) => fitView(store.getState, options),
					setCenter: (x, y, options) => {
						const { width, height, maxZoom } = store.getState();
						const nextZoom = typeof options?.zoom !== "undefined" ? options.zoom : maxZoom;
						const centerX = width / 2 - x * nextZoom;
						const centerY = height / 2 - y * nextZoom;
						const transform = identity.translate(centerX, centerY).scale(nextZoom);
						d3Zoom.transform(getD3Transition(d3Selection, options?.duration), transform);
					},
					fitBounds: (bounds, options) => {
						const { width, height, minZoom, maxZoom } = store.getState();
						const { x, y, zoom } = getViewportForBounds(bounds, width, height, minZoom, maxZoom, options?.padding ?? .1);
						const transform = identity.translate(x, y).scale(zoom);
						d3Zoom.transform(getD3Transition(d3Selection, options?.duration), transform);
					},
					project: (position) => {
						const { transform, snapToGrid, snapGrid } = store.getState();
						console.warn("[DEPRECATED] `project` is deprecated. Instead use `screenToFlowPosition`. There is no need to subtract the react flow bounds anymore! https://reactflow.dev/api-reference/types/react-flow-instance#screen-to-flow-position");
						return pointToRendererPoint(position, transform, snapToGrid, snapGrid);
					},
					screenToFlowPosition: (position) => {
						const { transform, snapToGrid, snapGrid, domNode } = store.getState();
						if (!domNode) return position;
						const { x: domX, y: domY } = domNode.getBoundingClientRect();
						return pointToRendererPoint({
							x: position.x - domX,
							y: position.y - domY
						}, transform, snapToGrid, snapGrid);
					},
					flowToScreenPosition: (position) => {
						const { transform, domNode } = store.getState();
						if (!domNode) return position;
						const { x: domX, y: domY } = domNode.getBoundingClientRect();
						const rendererPosition = rendererPointToPoint(position, transform);
						return {
							x: rendererPosition.x + domX,
							y: rendererPosition.y + domY
						};
					},
					viewportInitialized: true
				};
				return initialViewportHelper;
			}, [d3Zoom, d3Selection]);
		};
		function useReactFlow() {
			const viewportHelper = useViewportHelper();
			const store = useStoreApi();
			const getNodes = (0, react.useCallback)(() => {
				return store.getState().getNodes().map((n) => ({ ...n }));
			}, []);
			const getNode = (0, react.useCallback)((id) => {
				return store.getState().nodeInternals.get(id);
			}, []);
			const getEdges = (0, react.useCallback)(() => {
				const { edges = [] } = store.getState();
				return edges.map((e) => ({ ...e }));
			}, []);
			const getEdge = (0, react.useCallback)((id) => {
				const { edges = [] } = store.getState();
				return edges.find((e) => e.id === id);
			}, []);
			const setNodes = (0, react.useCallback)((payload) => {
				const { getNodes, setNodes, hasDefaultNodes, onNodesChange } = store.getState();
				const nodes = getNodes();
				const nextNodes = typeof payload === "function" ? payload(nodes) : payload;
				if (hasDefaultNodes) setNodes(nextNodes);
				else if (onNodesChange) onNodesChange(nextNodes.length === 0 ? nodes.map((node) => ({
					type: "remove",
					id: node.id
				})) : nextNodes.map((node) => ({
					item: node,
					type: "reset"
				})));
			}, []);
			const setEdges = (0, react.useCallback)((payload) => {
				const { edges = [], setEdges, hasDefaultEdges, onEdgesChange } = store.getState();
				const nextEdges = typeof payload === "function" ? payload(edges) : payload;
				if (hasDefaultEdges) setEdges(nextEdges);
				else if (onEdgesChange) onEdgesChange(nextEdges.length === 0 ? edges.map((edge) => ({
					type: "remove",
					id: edge.id
				})) : nextEdges.map((edge) => ({
					item: edge,
					type: "reset"
				})));
			}, []);
			const addNodes = (0, react.useCallback)((payload) => {
				const nodes = Array.isArray(payload) ? payload : [payload];
				const { getNodes, setNodes, hasDefaultNodes, onNodesChange } = store.getState();
				if (hasDefaultNodes) setNodes([...getNodes(), ...nodes]);
				else if (onNodesChange) onNodesChange(nodes.map((node) => ({
					item: node,
					type: "add"
				})));
			}, []);
			const addEdges = (0, react.useCallback)((payload) => {
				const nextEdges = Array.isArray(payload) ? payload : [payload];
				const { edges = [], setEdges, hasDefaultEdges, onEdgesChange } = store.getState();
				if (hasDefaultEdges) setEdges([...edges, ...nextEdges]);
				else if (onEdgesChange) onEdgesChange(nextEdges.map((edge) => ({
					item: edge,
					type: "add"
				})));
			}, []);
			const toObject = (0, react.useCallback)(() => {
				const { getNodes, edges = [], transform } = store.getState();
				const [x, y, zoom] = transform;
				return {
					nodes: getNodes().map((n) => ({ ...n })),
					edges: edges.map((e) => ({ ...e })),
					viewport: {
						x,
						y,
						zoom
					}
				};
			}, []);
			const deleteElements = (0, react.useCallback)(({ nodes: nodesDeleted, edges: edgesDeleted }) => {
				const { nodeInternals, getNodes, edges, hasDefaultNodes, hasDefaultEdges, onNodesDelete, onEdgesDelete, onNodesChange, onEdgesChange } = store.getState();
				const nodeIds = (nodesDeleted || []).map((node) => node.id);
				const edgeIds = (edgesDeleted || []).map((edge) => edge.id);
				const nodesToRemove = getNodes().reduce((res, node) => {
					const parentId = node.parentNode || node.parentId;
					const parentHit = !nodeIds.includes(node.id) && parentId && res.find((n) => n.id === parentId);
					if ((typeof node.deletable === "boolean" ? node.deletable : true) && (nodeIds.includes(node.id) || parentHit)) res.push(node);
					return res;
				}, []);
				const deletableEdges = edges.filter((e) => typeof e.deletable === "boolean" ? e.deletable : true);
				const initialHitEdges = deletableEdges.filter((e) => edgeIds.includes(e.id));
				if (nodesToRemove || initialHitEdges) {
					const connectedEdges = getConnectedEdges(nodesToRemove, deletableEdges);
					const edgesToRemove = [...initialHitEdges, ...connectedEdges];
					const edgeIdsToRemove = edgesToRemove.reduce((res, edge) => {
						if (!res.includes(edge.id)) res.push(edge.id);
						return res;
					}, []);
					if (hasDefaultEdges || hasDefaultNodes) {
						if (hasDefaultEdges) store.setState({ edges: edges.filter((e) => !edgeIdsToRemove.includes(e.id)) });
						if (hasDefaultNodes) {
							nodesToRemove.forEach((node) => {
								nodeInternals.delete(node.id);
							});
							store.setState({ nodeInternals: new Map(nodeInternals) });
						}
					}
					if (edgeIdsToRemove.length > 0) {
						onEdgesDelete?.(edgesToRemove);
						if (onEdgesChange) onEdgesChange(edgeIdsToRemove.map((id) => ({
							id,
							type: "remove"
						})));
					}
					if (nodesToRemove.length > 0) {
						onNodesDelete?.(nodesToRemove);
						if (onNodesChange) onNodesChange(nodesToRemove.map((n) => ({
							id: n.id,
							type: "remove"
						})));
					}
				}
			}, []);
			const getNodeRect = (0, react.useCallback)((nodeOrRect) => {
				const isRect = isRectObject(nodeOrRect);
				const node = isRect ? null : store.getState().nodeInternals.get(nodeOrRect.id);
				if (!isRect && !node) return [
					null,
					null,
					isRect
				];
				return [
					isRect ? nodeOrRect : nodeToRect(node),
					node,
					isRect
				];
			}, []);
			const getIntersectingNodes = (0, react.useCallback)((nodeOrRect, partially = true, nodes) => {
				const [nodeRect, node, isRect] = getNodeRect(nodeOrRect);
				if (!nodeRect) return [];
				return (nodes || store.getState().getNodes()).filter((n) => {
					if (!isRect && (n.id === node.id || !n.positionAbsolute)) return false;
					const overlappingArea = getOverlappingArea(nodeToRect(n), nodeRect);
					return partially && overlappingArea > 0 || overlappingArea >= nodeRect.width * nodeRect.height;
				});
			}, []);
			const isNodeIntersecting = (0, react.useCallback)((nodeOrRect, area, partially = true) => {
				const [nodeRect] = getNodeRect(nodeOrRect);
				if (!nodeRect) return false;
				const overlappingArea = getOverlappingArea(nodeRect, area);
				return partially && overlappingArea > 0 || overlappingArea >= nodeRect.width * nodeRect.height;
			}, []);
			return (0, react.useMemo)(() => {
				return {
					...viewportHelper,
					getNodes,
					getNode,
					getEdges,
					getEdge,
					setNodes,
					setEdges,
					addNodes,
					addEdges,
					toObject,
					deleteElements,
					getIntersectingNodes,
					isNodeIntersecting
				};
			}, [
				viewportHelper,
				getNodes,
				getNode,
				getEdges,
				getEdge,
				setNodes,
				setEdges,
				addNodes,
				addEdges,
				toObject,
				deleteElements,
				getIntersectingNodes,
				isNodeIntersecting
			]);
		}
		const deleteKeyOptions = { actInsideInputWithModifier: false };
		var useGlobalKeyHandler = ({ deleteKeyCode, multiSelectionKeyCode }) => {
			const store = useStoreApi();
			const { deleteElements } = useReactFlow();
			const deleteKeyPressed = useKeyPress(deleteKeyCode, deleteKeyOptions);
			const multiSelectionKeyPressed = useKeyPress(multiSelectionKeyCode);
			(0, react.useEffect)(() => {
				if (deleteKeyPressed) {
					const { edges, getNodes } = store.getState();
					deleteElements({
						nodes: getNodes().filter((node) => node.selected),
						edges: edges.filter((edge) => edge.selected)
					});
					store.setState({ nodesSelectionActive: false });
				}
			}, [deleteKeyPressed]);
			(0, react.useEffect)(() => {
				store.setState({ multiSelectionActive: multiSelectionKeyPressed });
			}, [multiSelectionKeyPressed]);
		};
		function useResizeHandler(rendererNode) {
			const store = useStoreApi();
			(0, react.useEffect)(() => {
				let resizeObserver;
				const updateDimensions = () => {
					if (!rendererNode.current) return;
					const size = getDimensions(rendererNode.current);
					if (size.height === 0 || size.width === 0) store.getState().onError?.("004", errorMessages["error004"]());
					store.setState({
						width: size.width || 500,
						height: size.height || 500
					});
				};
				updateDimensions();
				window.addEventListener("resize", updateDimensions);
				if (rendererNode.current) {
					resizeObserver = new ResizeObserver(() => updateDimensions());
					resizeObserver.observe(rendererNode.current);
				}
				return () => {
					window.removeEventListener("resize", updateDimensions);
					if (resizeObserver && rendererNode.current) resizeObserver.unobserve(rendererNode.current);
				};
			}, []);
		}
		const containerStyle = {
			position: "absolute",
			width: "100%",
			height: "100%",
			top: 0,
			left: 0
		};
		const viewChanged = (prevViewport, eventTransform) => prevViewport.x !== eventTransform.x || prevViewport.y !== eventTransform.y || prevViewport.zoom !== eventTransform.k;
		const eventToFlowTransform = (eventTransform) => ({
			x: eventTransform.x,
			y: eventTransform.y,
			zoom: eventTransform.k
		});
		const isWrappedWithClass = (event, className) => event.target.closest(`.${className}`);
		const isRightClickPan = (panOnDrag, usedButton) => usedButton === 2 && Array.isArray(panOnDrag) && panOnDrag.includes(2);
		const wheelDelta = (event) => {
			const factor = event.ctrlKey && isMacOs() ? 10 : 1;
			return -event.deltaY * (event.deltaMode === 1 ? .05 : event.deltaMode ? 1 : .002) * factor;
		};
		const selector$a = (s) => ({
			d3Zoom: s.d3Zoom,
			d3Selection: s.d3Selection,
			d3ZoomHandler: s.d3ZoomHandler,
			userSelectionActive: s.userSelectionActive
		});
		const ZoomPane = ({ onMove, onMoveStart, onMoveEnd, onPaneContextMenu, zoomOnScroll = true, zoomOnPinch = true, panOnScroll = false, panOnScrollSpeed = .5, panOnScrollMode = PanOnScrollMode.Free, zoomOnDoubleClick = true, elementsSelectable, panOnDrag = true, defaultViewport, translateExtent, minZoom, maxZoom, zoomActivationKeyCode, preventScrolling = true, children, noWheelClassName, noPanClassName }) => {
			const timerId = (0, react.useRef)();
			const store = useStoreApi();
			const isZoomingOrPanning = (0, react.useRef)(false);
			const zoomedWithRightMouseButton = (0, react.useRef)(false);
			const zoomPane = (0, react.useRef)(null);
			const prevTransform = (0, react.useRef)({
				x: 0,
				y: 0,
				zoom: 0
			});
			const { d3Zoom, d3Selection, d3ZoomHandler, userSelectionActive } = useStore(selector$a, shallow$1);
			const zoomActivationKeyPressed = useKeyPress(zoomActivationKeyCode);
			const mouseButton = (0, react.useRef)(0);
			const isPanScrolling = (0, react.useRef)(false);
			const panScrollTimeout = (0, react.useRef)();
			useResizeHandler(zoomPane);
			(0, react.useEffect)(() => {
				if (zoomPane.current) {
					const bbox = zoomPane.current.getBoundingClientRect();
					const d3ZoomInstance = zoom_default().scaleExtent([minZoom, maxZoom]).translateExtent(translateExtent);
					const selection = select_default$1(zoomPane.current).call(d3ZoomInstance);
					const updatedTransform = identity.translate(defaultViewport.x, defaultViewport.y).scale(clamp(defaultViewport.zoom, minZoom, maxZoom));
					const extent = [[0, 0], [bbox.width, bbox.height]];
					const constrainedTransform = d3ZoomInstance.constrain()(updatedTransform, extent, translateExtent);
					d3ZoomInstance.transform(selection, constrainedTransform);
					d3ZoomInstance.wheelDelta(wheelDelta);
					store.setState({
						d3Zoom: d3ZoomInstance,
						d3Selection: selection,
						d3ZoomHandler: selection.on("wheel.zoom"),
						transform: [
							constrainedTransform.x,
							constrainedTransform.y,
							constrainedTransform.k
						],
						domNode: zoomPane.current.closest(".react-flow")
					});
				}
			}, []);
			(0, react.useEffect)(() => {
				if (d3Selection && d3Zoom) {
					if (panOnScroll && !zoomActivationKeyPressed && !userSelectionActive) d3Selection.on("wheel.zoom", (event) => {
						if (isWrappedWithClass(event, noWheelClassName)) return false;
						event.preventDefault();
						event.stopImmediatePropagation();
						const currentZoom = d3Selection.property("__zoom").k || 1;
						if (event.ctrlKey && zoomOnPinch) {
							const point = pointer_default(event);
							const pinchDelta = wheelDelta(event);
							const zoom = currentZoom * Math.pow(2, pinchDelta);
							d3Zoom.scaleTo(d3Selection, zoom, point, event);
							return;
						}
						const deltaNormalize = event.deltaMode === 1 ? 20 : 1;
						let deltaX = panOnScrollMode === PanOnScrollMode.Vertical ? 0 : event.deltaX * deltaNormalize;
						let deltaY = panOnScrollMode === PanOnScrollMode.Horizontal ? 0 : event.deltaY * deltaNormalize;
						if (!isMacOs() && event.shiftKey && panOnScrollMode !== PanOnScrollMode.Vertical) {
							deltaX = event.deltaY * deltaNormalize;
							deltaY = 0;
						}
						d3Zoom.translateBy(d3Selection, -(deltaX / currentZoom) * panOnScrollSpeed, -(deltaY / currentZoom) * panOnScrollSpeed, { internal: true });
						const nextViewport = eventToFlowTransform(d3Selection.property("__zoom"));
						const { onViewportChangeStart, onViewportChange, onViewportChangeEnd } = store.getState();
						clearTimeout(panScrollTimeout.current);
						if (!isPanScrolling.current) {
							isPanScrolling.current = true;
							onMoveStart?.(event, nextViewport);
							onViewportChangeStart?.(nextViewport);
						}
						if (isPanScrolling.current) {
							onMove?.(event, nextViewport);
							onViewportChange?.(nextViewport);
							panScrollTimeout.current = setTimeout(() => {
								onMoveEnd?.(event, nextViewport);
								onViewportChangeEnd?.(nextViewport);
								isPanScrolling.current = false;
							}, 150);
						}
					}, { passive: false });
					else if (typeof d3ZoomHandler !== "undefined") d3Selection.on("wheel.zoom", function(event, d) {
						if (!preventScrolling && event.type === "wheel" && !event.ctrlKey || isWrappedWithClass(event, noWheelClassName)) return null;
						event.preventDefault();
						d3ZoomHandler.call(this, event, d);
					}, { passive: false });
				}
			}, [
				userSelectionActive,
				panOnScroll,
				panOnScrollMode,
				d3Selection,
				d3Zoom,
				d3ZoomHandler,
				zoomActivationKeyPressed,
				zoomOnPinch,
				preventScrolling,
				noWheelClassName,
				onMoveStart,
				onMove,
				onMoveEnd
			]);
			(0, react.useEffect)(() => {
				if (d3Zoom) d3Zoom.on("start", (event) => {
					if (!event.sourceEvent || event.sourceEvent.internal) return null;
					mouseButton.current = event.sourceEvent?.button;
					const { onViewportChangeStart } = store.getState();
					const flowTransform = eventToFlowTransform(event.transform);
					isZoomingOrPanning.current = true;
					prevTransform.current = flowTransform;
					if (event.sourceEvent?.type === "mousedown") store.setState({ paneDragging: true });
					onViewportChangeStart?.(flowTransform);
					onMoveStart?.(event.sourceEvent, flowTransform);
				});
			}, [d3Zoom, onMoveStart]);
			(0, react.useEffect)(() => {
				if (d3Zoom) {
					if (userSelectionActive && !isZoomingOrPanning.current) d3Zoom.on("zoom", null);
					else if (!userSelectionActive) d3Zoom.on("zoom", (event) => {
						const { onViewportChange } = store.getState();
						store.setState({ transform: [
							event.transform.x,
							event.transform.y,
							event.transform.k
						] });
						zoomedWithRightMouseButton.current = !!(onPaneContextMenu && isRightClickPan(panOnDrag, mouseButton.current ?? 0));
						if ((onMove || onViewportChange) && !event.sourceEvent?.internal) {
							const flowTransform = eventToFlowTransform(event.transform);
							onViewportChange?.(flowTransform);
							onMove?.(event.sourceEvent, flowTransform);
						}
					});
				}
			}, [
				userSelectionActive,
				d3Zoom,
				onMove,
				panOnDrag,
				onPaneContextMenu
			]);
			(0, react.useEffect)(() => {
				if (d3Zoom) d3Zoom.on("end", (event) => {
					if (!event.sourceEvent || event.sourceEvent.internal) return null;
					const { onViewportChangeEnd } = store.getState();
					isZoomingOrPanning.current = false;
					store.setState({ paneDragging: false });
					if (onPaneContextMenu && isRightClickPan(panOnDrag, mouseButton.current ?? 0) && !zoomedWithRightMouseButton.current) onPaneContextMenu(event.sourceEvent);
					zoomedWithRightMouseButton.current = false;
					if ((onMoveEnd || onViewportChangeEnd) && viewChanged(prevTransform.current, event.transform)) {
						const flowTransform = eventToFlowTransform(event.transform);
						prevTransform.current = flowTransform;
						clearTimeout(timerId.current);
						timerId.current = setTimeout(() => {
							onViewportChangeEnd?.(flowTransform);
							onMoveEnd?.(event.sourceEvent, flowTransform);
						}, panOnScroll ? 150 : 0);
					}
				});
			}, [
				d3Zoom,
				panOnScroll,
				panOnDrag,
				onMoveEnd,
				onPaneContextMenu
			]);
			(0, react.useEffect)(() => {
				if (d3Zoom) d3Zoom.filter((event) => {
					const zoomScroll = zoomActivationKeyPressed || zoomOnScroll;
					const pinchZoom = zoomOnPinch && event.ctrlKey;
					if ((panOnDrag === true || Array.isArray(panOnDrag) && panOnDrag.includes(1)) && event.button === 1 && event.type === "mousedown" && (isWrappedWithClass(event, "react-flow__node") || isWrappedWithClass(event, "react-flow__edge"))) return true;
					if (!panOnDrag && !zoomScroll && !panOnScroll && !zoomOnDoubleClick && !zoomOnPinch) return false;
					if (userSelectionActive) return false;
					if (!zoomOnDoubleClick && event.type === "dblclick") return false;
					if (isWrappedWithClass(event, noWheelClassName) && event.type === "wheel") return false;
					if (isWrappedWithClass(event, noPanClassName) && (event.type !== "wheel" || panOnScroll && event.type === "wheel" && !zoomActivationKeyPressed)) return false;
					if (!zoomOnPinch && event.ctrlKey && event.type === "wheel") return false;
					if (!zoomScroll && !panOnScroll && !pinchZoom && event.type === "wheel") return false;
					if (!panOnDrag && (event.type === "mousedown" || event.type === "touchstart")) return false;
					if (Array.isArray(panOnDrag) && !panOnDrag.includes(event.button) && event.type === "mousedown") return false;
					const buttonAllowed = Array.isArray(panOnDrag) && panOnDrag.includes(event.button) || !event.button || event.button <= 1;
					return (!event.ctrlKey || event.type === "wheel") && buttonAllowed;
				});
			}, [
				userSelectionActive,
				d3Zoom,
				zoomOnScroll,
				zoomOnPinch,
				panOnScroll,
				zoomOnDoubleClick,
				panOnDrag,
				elementsSelectable,
				zoomActivationKeyPressed
			]);
			return react.default.createElement("div", {
				className: "react-flow__renderer",
				ref: zoomPane,
				style: containerStyle
			}, children);
		};
		const selector$9 = (s) => ({
			userSelectionActive: s.userSelectionActive,
			userSelectionRect: s.userSelectionRect
		});
		function UserSelection() {
			const { userSelectionActive, userSelectionRect } = useStore(selector$9, shallow$1);
			if (!(userSelectionActive && userSelectionRect)) return null;
			return react.default.createElement("div", {
				className: "react-flow__selection react-flow__container",
				style: {
					width: userSelectionRect.width,
					height: userSelectionRect.height,
					transform: `translate(${userSelectionRect.x}px, ${userSelectionRect.y}px)`
				}
			});
		}
		function handleParentExpand(res, updateItem) {
			const parentId = updateItem.parentNode || updateItem.parentId;
			const parent = res.find((e) => e.id === parentId);
			if (parent) {
				const extendWidth = updateItem.position.x + updateItem.width - parent.width;
				const extendHeight = updateItem.position.y + updateItem.height - parent.height;
				if (extendWidth > 0 || extendHeight > 0 || updateItem.position.x < 0 || updateItem.position.y < 0) {
					parent.style = { ...parent.style };
					parent.style.width = parent.style.width ?? parent.width;
					parent.style.height = parent.style.height ?? parent.height;
					if (extendWidth > 0) parent.style.width += extendWidth;
					if (extendHeight > 0) parent.style.height += extendHeight;
					if (updateItem.position.x < 0) {
						const xDiff = Math.abs(updateItem.position.x);
						parent.position.x = parent.position.x - xDiff;
						parent.style.width += xDiff;
						updateItem.position.x = 0;
					}
					if (updateItem.position.y < 0) {
						const yDiff = Math.abs(updateItem.position.y);
						parent.position.y = parent.position.y - yDiff;
						parent.style.height += yDiff;
						updateItem.position.y = 0;
					}
					parent.width = parent.style.width;
					parent.height = parent.style.height;
				}
			}
		}
		function applyChanges(changes, elements) {
			if (changes.some((c) => c.type === "reset")) return changes.filter((c) => c.type === "reset").map((c) => c.item);
			const initElements = changes.filter((c) => c.type === "add").map((c) => c.item);
			return elements.reduce((res, item) => {
				const currentChanges = changes.filter((c) => c.id === item.id);
				if (currentChanges.length === 0) {
					res.push(item);
					return res;
				}
				const updateItem = { ...item };
				for (const currentChange of currentChanges) if (currentChange) switch (currentChange.type) {
					case "select":
						updateItem.selected = currentChange.selected;
						break;
					case "position":
						if (typeof currentChange.position !== "undefined") updateItem.position = currentChange.position;
						if (typeof currentChange.positionAbsolute !== "undefined") updateItem.positionAbsolute = currentChange.positionAbsolute;
						if (typeof currentChange.dragging !== "undefined") updateItem.dragging = currentChange.dragging;
						if (updateItem.expandParent) handleParentExpand(res, updateItem);
						break;
					case "dimensions":
						if (typeof currentChange.dimensions !== "undefined") {
							updateItem.width = currentChange.dimensions.width;
							updateItem.height = currentChange.dimensions.height;
						}
						if (typeof currentChange.updateStyle !== "undefined") updateItem.style = {
							...updateItem.style || {},
							...currentChange.dimensions
						};
						if (typeof currentChange.resizing === "boolean") updateItem.resizing = currentChange.resizing;
						if (updateItem.expandParent) handleParentExpand(res, updateItem);
						break;
					case "remove": return res;
				}
				res.push(updateItem);
				return res;
			}, initElements);
		}
		function applyNodeChanges(changes, nodes) {
			return applyChanges(changes, nodes);
		}
		function applyEdgeChanges(changes, edges) {
			return applyChanges(changes, edges);
		}
		const createSelectionChange = (id, selected) => ({
			id,
			type: "select",
			selected
		});
		function getSelectionChanges(items, selectedIds) {
			return items.reduce((res, item) => {
				const willBeSelected = selectedIds.includes(item.id);
				if (!item.selected && willBeSelected) {
					item.selected = true;
					res.push(createSelectionChange(item.id, true));
				} else if (item.selected && !willBeSelected) {
					item.selected = false;
					res.push(createSelectionChange(item.id, false));
				}
				return res;
			}, []);
		}
		/**
		* The user selection rectangle gets displayed when a user drags the mouse while pressing shift
		*/
		const wrapHandler = (handler, containerRef) => {
			return (event) => {
				if (event.target !== containerRef.current) return;
				handler?.(event);
			};
		};
		const selector$8 = (s) => ({
			userSelectionActive: s.userSelectionActive,
			elementsSelectable: s.elementsSelectable,
			dragging: s.paneDragging
		});
		const Pane = (0, react.memo)(({ isSelecting, selectionMode = SelectionMode.Full, panOnDrag, onSelectionStart, onSelectionEnd, onPaneClick, onPaneContextMenu, onPaneScroll, onPaneMouseEnter, onPaneMouseMove, onPaneMouseLeave, children }) => {
			const container = (0, react.useRef)(null);
			const store = useStoreApi();
			const prevSelectedNodesCount = (0, react.useRef)(0);
			const prevSelectedEdgesCount = (0, react.useRef)(0);
			const containerBounds = (0, react.useRef)();
			const { userSelectionActive, elementsSelectable, dragging } = useStore(selector$8, shallow$1);
			const resetUserSelection = () => {
				store.setState({
					userSelectionActive: false,
					userSelectionRect: null
				});
				prevSelectedNodesCount.current = 0;
				prevSelectedEdgesCount.current = 0;
			};
			const onClick = (event) => {
				onPaneClick?.(event);
				store.getState().resetSelectedElements();
				store.setState({ nodesSelectionActive: false });
			};
			const onContextMenu = (event) => {
				if (Array.isArray(panOnDrag) && panOnDrag?.includes(2)) {
					event.preventDefault();
					return;
				}
				onPaneContextMenu?.(event);
			};
			const onWheel = onPaneScroll ? (event) => onPaneScroll(event) : void 0;
			const onMouseDown = (event) => {
				const { resetSelectedElements, domNode } = store.getState();
				containerBounds.current = domNode?.getBoundingClientRect();
				if (!elementsSelectable || !isSelecting || event.button !== 0 || event.target !== container.current || !containerBounds.current) return;
				const { x, y } = getEventPosition(event, containerBounds.current);
				resetSelectedElements();
				store.setState({ userSelectionRect: {
					width: 0,
					height: 0,
					startX: x,
					startY: y,
					x,
					y
				} });
				onSelectionStart?.(event);
			};
			const onMouseMove = (event) => {
				const { userSelectionRect, nodeInternals, edges, transform, onNodesChange, onEdgesChange, nodeOrigin, getNodes } = store.getState();
				if (!isSelecting || !containerBounds.current || !userSelectionRect) return;
				store.setState({
					userSelectionActive: true,
					nodesSelectionActive: false
				});
				const mousePos = getEventPosition(event, containerBounds.current);
				const startX = userSelectionRect.startX ?? 0;
				const startY = userSelectionRect.startY ?? 0;
				const nextUserSelectRect = {
					...userSelectionRect,
					x: mousePos.x < startX ? mousePos.x : startX,
					y: mousePos.y < startY ? mousePos.y : startY,
					width: Math.abs(mousePos.x - startX),
					height: Math.abs(mousePos.y - startY)
				};
				const nodes = getNodes();
				const selectedNodes = getNodesInside(nodeInternals, nextUserSelectRect, transform, selectionMode === SelectionMode.Partial, true, nodeOrigin);
				const selectedEdgeIds = getConnectedEdges(selectedNodes, edges).map((e) => e.id);
				const selectedNodeIds = selectedNodes.map((n) => n.id);
				if (prevSelectedNodesCount.current !== selectedNodeIds.length) {
					prevSelectedNodesCount.current = selectedNodeIds.length;
					const changes = getSelectionChanges(nodes, selectedNodeIds);
					if (changes.length) onNodesChange?.(changes);
				}
				if (prevSelectedEdgesCount.current !== selectedEdgeIds.length) {
					prevSelectedEdgesCount.current = selectedEdgeIds.length;
					const changes = getSelectionChanges(edges, selectedEdgeIds);
					if (changes.length) onEdgesChange?.(changes);
				}
				store.setState({ userSelectionRect: nextUserSelectRect });
			};
			const onMouseUp = (event) => {
				if (event.button !== 0) return;
				const { userSelectionRect } = store.getState();
				if (!userSelectionActive && userSelectionRect && event.target === container.current) onClick?.(event);
				store.setState({ nodesSelectionActive: prevSelectedNodesCount.current > 0 });
				resetUserSelection();
				onSelectionEnd?.(event);
			};
			const onMouseLeave = (event) => {
				if (userSelectionActive) {
					store.setState({ nodesSelectionActive: prevSelectedNodesCount.current > 0 });
					onSelectionEnd?.(event);
				}
				resetUserSelection();
			};
			const hasActiveSelection = elementsSelectable && (isSelecting || userSelectionActive);
			return react.default.createElement("div", {
				className: cc(["react-flow__pane", {
					dragging,
					selection: isSelecting
				}]),
				onClick: hasActiveSelection ? void 0 : wrapHandler(onClick, container),
				onContextMenu: wrapHandler(onContextMenu, container),
				onWheel: wrapHandler(onWheel, container),
				onMouseEnter: hasActiveSelection ? void 0 : onPaneMouseEnter,
				onMouseDown: hasActiveSelection ? onMouseDown : void 0,
				onMouseMove: hasActiveSelection ? onMouseMove : onPaneMouseMove,
				onMouseUp: hasActiveSelection ? onMouseUp : void 0,
				onMouseLeave: hasActiveSelection ? onMouseLeave : onPaneMouseLeave,
				ref: container,
				style: containerStyle
			}, children, react.default.createElement(UserSelection, null));
		});
		Pane.displayName = "Pane";
		function isParentSelected(node, nodeInternals) {
			const parentId = node.parentNode || node.parentId;
			if (!parentId) return false;
			const parentNode = nodeInternals.get(parentId);
			if (!parentNode) return false;
			if (parentNode.selected) return true;
			return isParentSelected(parentNode, nodeInternals);
		}
		function hasSelector(target, selector, nodeRef) {
			let current = target;
			do {
				if (current?.matches(selector)) return true;
				if (current === nodeRef.current) return false;
				current = current.parentElement;
			} while (current);
			return false;
		}
		function getDragItems(nodeInternals, nodesDraggable, mousePos, nodeId) {
			return Array.from(nodeInternals.values()).filter((n) => (n.selected || n.id === nodeId) && (!n.parentNode || n.parentId || !isParentSelected(n, nodeInternals)) && (n.draggable || nodesDraggable && typeof n.draggable === "undefined")).map((n) => ({
				id: n.id,
				position: n.position || {
					x: 0,
					y: 0
				},
				positionAbsolute: n.positionAbsolute || {
					x: 0,
					y: 0
				},
				distance: {
					x: mousePos.x - (n.positionAbsolute?.x ?? 0),
					y: mousePos.y - (n.positionAbsolute?.y ?? 0)
				},
				delta: {
					x: 0,
					y: 0
				},
				extent: n.extent,
				parentNode: n.parentNode || n.parentId,
				parentId: n.parentNode || n.parentId,
				width: n.width,
				height: n.height,
				expandParent: n.expandParent
			}));
		}
		function clampNodeExtent(node, extent) {
			if (!extent || extent === "parent") return extent;
			return [extent[0], [extent[1][0] - (node.width || 0), extent[1][1] - (node.height || 0)]];
		}
		function calcNextPosition(node, nextPosition, nodeInternals, nodeExtent, nodeOrigin = [0, 0], onError) {
			const clampedNodeExtent = clampNodeExtent(node, node.extent || nodeExtent);
			let currentExtent = clampedNodeExtent;
			const parentId = node.parentNode || node.parentId;
			if (node.extent === "parent" && !node.expandParent) if (parentId && node.width && node.height) {
				const parent = nodeInternals.get(parentId);
				const { x: parentX, y: parentY } = getNodePositionWithOrigin(parent, nodeOrigin).positionAbsolute;
				currentExtent = parent && isNumeric(parentX) && isNumeric(parentY) && isNumeric(parent.width) && isNumeric(parent.height) ? [[parentX + node.width * nodeOrigin[0], parentY + node.height * nodeOrigin[1]], [parentX + parent.width - node.width + node.width * nodeOrigin[0], parentY + parent.height - node.height + node.height * nodeOrigin[1]]] : currentExtent;
			} else {
				onError?.("005", errorMessages["error005"]());
				currentExtent = clampedNodeExtent;
			}
			else if (node.extent && parentId && node.extent !== "parent") {
				const { x: parentX, y: parentY } = getNodePositionWithOrigin(nodeInternals.get(parentId), nodeOrigin).positionAbsolute;
				currentExtent = [[node.extent[0][0] + parentX, node.extent[0][1] + parentY], [node.extent[1][0] + parentX, node.extent[1][1] + parentY]];
			}
			let parentPosition = {
				x: 0,
				y: 0
			};
			if (parentId) parentPosition = getNodePositionWithOrigin(nodeInternals.get(parentId), nodeOrigin).positionAbsolute;
			const positionAbsolute = currentExtent && currentExtent !== "parent" ? clampPosition(nextPosition, currentExtent) : nextPosition;
			return {
				position: {
					x: positionAbsolute.x - parentPosition.x,
					y: positionAbsolute.y - parentPosition.y
				},
				positionAbsolute
			};
		}
		function getEventHandlerParams({ nodeId, dragItems, nodeInternals }) {
			const extentedDragItems = dragItems.map((n) => {
				return {
					...nodeInternals.get(n.id),
					position: n.position,
					positionAbsolute: n.positionAbsolute
				};
			});
			return [nodeId ? extentedDragItems.find((n) => n.id === nodeId) : extentedDragItems[0], extentedDragItems];
		}
		const getHandleBounds = (selector, nodeElement, zoom, nodeOrigin) => {
			const handles = nodeElement.querySelectorAll(selector);
			if (!handles || !handles.length) return null;
			const handlesArray = Array.from(handles);
			const nodeBounds = nodeElement.getBoundingClientRect();
			const nodeOffset = {
				x: nodeBounds.width * nodeOrigin[0],
				y: nodeBounds.height * nodeOrigin[1]
			};
			return handlesArray.map((handle) => {
				const handleBounds = handle.getBoundingClientRect();
				return {
					id: handle.getAttribute("data-handleid"),
					position: handle.getAttribute("data-handlepos"),
					x: (handleBounds.left - nodeBounds.left - nodeOffset.x) / zoom,
					y: (handleBounds.top - nodeBounds.top - nodeOffset.y) / zoom,
					...getDimensions(handle)
				};
			});
		};
		function getMouseHandler(id, getState, handler) {
			return handler === void 0 ? handler : (event) => {
				const node = getState().nodeInternals.get(id);
				if (node) handler(event, { ...node });
			};
		}
		function handleNodeClick({ id, store, unselect = false, nodeRef }) {
			const { addSelectedNodes, unselectNodesAndEdges, multiSelectionActive, nodeInternals, onError } = store.getState();
			const node = nodeInternals.get(id);
			if (!node) {
				onError?.("012", errorMessages["error012"](id));
				return;
			}
			store.setState({ nodesSelectionActive: false });
			if (!node.selected) addSelectedNodes([id]);
			else if (unselect || node.selected && multiSelectionActive) {
				unselectNodesAndEdges({
					nodes: [node],
					edges: []
				});
				requestAnimationFrame(() => nodeRef?.current?.blur());
			}
		}
		function useGetPointerPosition() {
			const store = useStoreApi();
			return (0, react.useCallback)(({ sourceEvent }) => {
				const { transform, snapGrid, snapToGrid } = store.getState();
				const x = sourceEvent.touches ? sourceEvent.touches[0].clientX : sourceEvent.clientX;
				const y = sourceEvent.touches ? sourceEvent.touches[0].clientY : sourceEvent.clientY;
				const pointerPos = {
					x: (x - transform[0]) / transform[2],
					y: (y - transform[1]) / transform[2]
				};
				return {
					xSnapped: snapToGrid ? snapGrid[0] * Math.round(pointerPos.x / snapGrid[0]) : pointerPos.x,
					ySnapped: snapToGrid ? snapGrid[1] * Math.round(pointerPos.y / snapGrid[1]) : pointerPos.y,
					...pointerPos
				};
			}, []);
		}
		function wrapSelectionDragFunc(selectionFunc) {
			return (event, _, nodes) => selectionFunc?.(event, nodes);
		}
		function useDrag({ nodeRef, disabled = false, noDragClassName, handleSelector, nodeId, isSelectable, selectNodesOnDrag }) {
			const store = useStoreApi();
			const [dragging, setDragging] = (0, react.useState)(false);
			const dragItems = (0, react.useRef)([]);
			const lastPos = (0, react.useRef)({
				x: null,
				y: null
			});
			const autoPanId = (0, react.useRef)(0);
			const containerBounds = (0, react.useRef)(null);
			const mousePosition = (0, react.useRef)({
				x: 0,
				y: 0
			});
			const dragEvent = (0, react.useRef)(null);
			const autoPanStarted = (0, react.useRef)(false);
			const dragStarted = (0, react.useRef)(false);
			const abortDrag = (0, react.useRef)(false);
			const getPointerPosition = useGetPointerPosition();
			(0, react.useEffect)(() => {
				if (nodeRef?.current) {
					const selection = select_default$1(nodeRef.current);
					const updateNodes = ({ x, y }) => {
						const { nodeInternals, onNodeDrag, onSelectionDrag, updateNodePositions, nodeExtent, snapGrid, snapToGrid, nodeOrigin, onError } = store.getState();
						lastPos.current = {
							x,
							y
						};
						let hasChange = false;
						let nodesBox = {
							x: 0,
							y: 0,
							x2: 0,
							y2: 0
						};
						if (dragItems.current.length > 1 && nodeExtent) nodesBox = rectToBox(getNodesBounds(dragItems.current, nodeOrigin));
						dragItems.current = dragItems.current.map((n) => {
							const nextPosition = {
								x: x - n.distance.x,
								y: y - n.distance.y
							};
							if (snapToGrid) {
								nextPosition.x = snapGrid[0] * Math.round(nextPosition.x / snapGrid[0]);
								nextPosition.y = snapGrid[1] * Math.round(nextPosition.y / snapGrid[1]);
							}
							const adjustedNodeExtent = [[nodeExtent[0][0], nodeExtent[0][1]], [nodeExtent[1][0], nodeExtent[1][1]]];
							if (dragItems.current.length > 1 && nodeExtent && !n.extent) {
								adjustedNodeExtent[0][0] = n.positionAbsolute.x - nodesBox.x + nodeExtent[0][0];
								adjustedNodeExtent[1][0] = n.positionAbsolute.x + (n.width ?? 0) - nodesBox.x2 + nodeExtent[1][0];
								adjustedNodeExtent[0][1] = n.positionAbsolute.y - nodesBox.y + nodeExtent[0][1];
								adjustedNodeExtent[1][1] = n.positionAbsolute.y + (n.height ?? 0) - nodesBox.y2 + nodeExtent[1][1];
							}
							const updatedPos = calcNextPosition(n, nextPosition, nodeInternals, adjustedNodeExtent, nodeOrigin, onError);
							hasChange = hasChange || n.position.x !== updatedPos.position.x || n.position.y !== updatedPos.position.y;
							n.position = updatedPos.position;
							n.positionAbsolute = updatedPos.positionAbsolute;
							return n;
						});
						if (!hasChange) return;
						updateNodePositions(dragItems.current, true, true);
						setDragging(true);
						const onDrag = nodeId ? onNodeDrag : wrapSelectionDragFunc(onSelectionDrag);
						if (onDrag && dragEvent.current) {
							const [currentNode, nodes] = getEventHandlerParams({
								nodeId,
								dragItems: dragItems.current,
								nodeInternals
							});
							onDrag(dragEvent.current, currentNode, nodes);
						}
					};
					const autoPan = () => {
						if (!containerBounds.current) return;
						const [xMovement, yMovement] = calcAutoPan(mousePosition.current, containerBounds.current);
						if (xMovement !== 0 || yMovement !== 0) {
							const { transform, panBy } = store.getState();
							lastPos.current.x = (lastPos.current.x ?? 0) - xMovement / transform[2];
							lastPos.current.y = (lastPos.current.y ?? 0) - yMovement / transform[2];
							if (panBy({
								x: xMovement,
								y: yMovement
							})) updateNodes(lastPos.current);
						}
						autoPanId.current = requestAnimationFrame(autoPan);
					};
					const startDrag = (event) => {
						const { nodeInternals, multiSelectionActive, nodesDraggable, unselectNodesAndEdges, onNodeDragStart, onSelectionDragStart } = store.getState();
						dragStarted.current = true;
						const onStart = nodeId ? onNodeDragStart : wrapSelectionDragFunc(onSelectionDragStart);
						if ((!selectNodesOnDrag || !isSelectable) && !multiSelectionActive && nodeId) {
							if (!nodeInternals.get(nodeId)?.selected) unselectNodesAndEdges();
						}
						if (nodeId && isSelectable && selectNodesOnDrag) handleNodeClick({
							id: nodeId,
							store,
							nodeRef
						});
						const pointerPos = getPointerPosition(event);
						lastPos.current = pointerPos;
						dragItems.current = getDragItems(nodeInternals, nodesDraggable, pointerPos, nodeId);
						if (onStart && dragItems.current) {
							const [currentNode, nodes] = getEventHandlerParams({
								nodeId,
								dragItems: dragItems.current,
								nodeInternals
							});
							onStart(event.sourceEvent, currentNode, nodes);
						}
					};
					if (disabled) selection.on(".drag", null);
					else {
						const dragHandler = drag_default().on("start", (event) => {
							const { domNode, nodeDragThreshold } = store.getState();
							if (nodeDragThreshold === 0) startDrag(event);
							abortDrag.current = false;
							lastPos.current = getPointerPosition(event);
							containerBounds.current = domNode?.getBoundingClientRect() || null;
							mousePosition.current = getEventPosition(event.sourceEvent, containerBounds.current);
						}).on("drag", (event) => {
							const pointerPos = getPointerPosition(event);
							const { autoPanOnNodeDrag, nodeDragThreshold } = store.getState();
							if (event.sourceEvent.type === "touchmove" && event.sourceEvent.touches.length > 1) abortDrag.current = true;
							if (abortDrag.current) return;
							if (!autoPanStarted.current && dragStarted.current && autoPanOnNodeDrag) {
								autoPanStarted.current = true;
								autoPan();
							}
							if (!dragStarted.current) {
								const x = pointerPos.xSnapped - (lastPos?.current?.x ?? 0);
								const y = pointerPos.ySnapped - (lastPos?.current?.y ?? 0);
								if (Math.sqrt(x * x + y * y) > nodeDragThreshold) startDrag(event);
							}
							if ((lastPos.current.x !== pointerPos.xSnapped || lastPos.current.y !== pointerPos.ySnapped) && dragItems.current && dragStarted.current) {
								dragEvent.current = event.sourceEvent;
								mousePosition.current = getEventPosition(event.sourceEvent, containerBounds.current);
								updateNodes(pointerPos);
							}
						}).on("end", (event) => {
							if (!dragStarted.current || abortDrag.current) return;
							setDragging(false);
							autoPanStarted.current = false;
							dragStarted.current = false;
							cancelAnimationFrame(autoPanId.current);
							if (dragItems.current) {
								const { updateNodePositions, nodeInternals, onNodeDragStop, onSelectionDragStop } = store.getState();
								const onStop = nodeId ? onNodeDragStop : wrapSelectionDragFunc(onSelectionDragStop);
								updateNodePositions(dragItems.current, false, false);
								if (onStop) {
									const [currentNode, nodes] = getEventHandlerParams({
										nodeId,
										dragItems: dragItems.current,
										nodeInternals
									});
									onStop(event.sourceEvent, currentNode, nodes);
								}
							}
						}).filter((event) => {
							const target = event.target;
							return !event.button && (!noDragClassName || !hasSelector(target, `.${noDragClassName}`, nodeRef)) && (!handleSelector || hasSelector(target, handleSelector, nodeRef));
						});
						selection.call(dragHandler);
						return () => {
							selection.on(".drag", null);
						};
					}
				}
			}, [
				nodeRef,
				disabled,
				noDragClassName,
				handleSelector,
				isSelectable,
				store,
				nodeId,
				selectNodesOnDrag,
				getPointerPosition
			]);
			return dragging;
		}
		function useUpdateNodePositions() {
			const store = useStoreApi();
			return (0, react.useCallback)((params) => {
				const { nodeInternals, nodeExtent, updateNodePositions, getNodes, snapToGrid, snapGrid, onError, nodesDraggable } = store.getState();
				const selectedNodes = getNodes().filter((n) => n.selected && (n.draggable || nodesDraggable && typeof n.draggable === "undefined"));
				const xVelo = snapToGrid ? snapGrid[0] : 5;
				const yVelo = snapToGrid ? snapGrid[1] : 5;
				const factor = params.isShiftPressed ? 4 : 1;
				const positionDiffX = params.x * xVelo * factor;
				const positionDiffY = params.y * yVelo * factor;
				updateNodePositions(selectedNodes.map((n) => {
					if (n.positionAbsolute) {
						const nextPosition = {
							x: n.positionAbsolute.x + positionDiffX,
							y: n.positionAbsolute.y + positionDiffY
						};
						if (snapToGrid) {
							nextPosition.x = snapGrid[0] * Math.round(nextPosition.x / snapGrid[0]);
							nextPosition.y = snapGrid[1] * Math.round(nextPosition.y / snapGrid[1]);
						}
						const { positionAbsolute, position } = calcNextPosition(n, nextPosition, nodeInternals, nodeExtent, void 0, onError);
						n.position = position;
						n.positionAbsolute = positionAbsolute;
					}
					return n;
				}), true, false);
			}, []);
		}
		const arrowKeyDiffs = {
			ArrowUp: {
				x: 0,
				y: -1
			},
			ArrowDown: {
				x: 0,
				y: 1
			},
			ArrowLeft: {
				x: -1,
				y: 0
			},
			ArrowRight: {
				x: 1,
				y: 0
			}
		};
		var wrapNode = (NodeComponent) => {
			const NodeWrapper = ({ id, type, data, xPos, yPos, xPosOrigin, yPosOrigin, selected, onClick, onMouseEnter, onMouseMove, onMouseLeave, onContextMenu, onDoubleClick, style, className, isDraggable, isSelectable, isConnectable, isFocusable, selectNodesOnDrag, sourcePosition, targetPosition, hidden, resizeObserver, dragHandle, zIndex, isParent, noDragClassName, noPanClassName, initialized, disableKeyboardA11y, ariaLabel, rfId, hasHandleBounds }) => {
				const store = useStoreApi();
				const nodeRef = (0, react.useRef)(null);
				const prevNodeRef = (0, react.useRef)(null);
				const prevSourcePosition = (0, react.useRef)(sourcePosition);
				const prevTargetPosition = (0, react.useRef)(targetPosition);
				const prevType = (0, react.useRef)(type);
				const hasPointerEvents = isSelectable || isDraggable || onClick || onMouseEnter || onMouseMove || onMouseLeave;
				const updatePositions = useUpdateNodePositions();
				const onMouseEnterHandler = getMouseHandler(id, store.getState, onMouseEnter);
				const onMouseMoveHandler = getMouseHandler(id, store.getState, onMouseMove);
				const onMouseLeaveHandler = getMouseHandler(id, store.getState, onMouseLeave);
				const onContextMenuHandler = getMouseHandler(id, store.getState, onContextMenu);
				const onDoubleClickHandler = getMouseHandler(id, store.getState, onDoubleClick);
				const onSelectNodeHandler = (event) => {
					const { nodeDragThreshold } = store.getState();
					if (isSelectable && (!selectNodesOnDrag || !isDraggable || nodeDragThreshold > 0)) handleNodeClick({
						id,
						store,
						nodeRef
					});
					if (onClick) {
						const node = store.getState().nodeInternals.get(id);
						if (node) onClick(event, { ...node });
					}
				};
				const onKeyDown = (event) => {
					if (isInputDOMNode(event)) return;
					if (disableKeyboardA11y) return;
					if (elementSelectionKeys.includes(event.key) && isSelectable) handleNodeClick({
						id,
						store,
						unselect: event.key === "Escape",
						nodeRef
					});
					else if (isDraggable && selected && Object.prototype.hasOwnProperty.call(arrowKeyDiffs, event.key)) {
						store.setState({ ariaLiveMessage: `Moved selected node ${event.key.replace("Arrow", "").toLowerCase()}. New position, x: ${~~xPos}, y: ${~~yPos}` });
						updatePositions({
							x: arrowKeyDiffs[event.key].x,
							y: arrowKeyDiffs[event.key].y,
							isShiftPressed: event.shiftKey
						});
					}
				};
				(0, react.useEffect)(() => {
					return () => {
						if (prevNodeRef.current) {
							resizeObserver?.unobserve(prevNodeRef.current);
							prevNodeRef.current = null;
						}
					};
				}, []);
				(0, react.useEffect)(() => {
					if (nodeRef.current && !hidden) {
						const currNode = nodeRef.current;
						if (!initialized || !hasHandleBounds || prevNodeRef.current !== currNode) {
							if (prevNodeRef.current) resizeObserver?.unobserve(prevNodeRef.current);
							resizeObserver?.observe(currNode);
							prevNodeRef.current = currNode;
						}
					}
				}, [
					hidden,
					initialized,
					hasHandleBounds
				]);
				(0, react.useEffect)(() => {
					const typeChanged = prevType.current !== type;
					const sourcePosChanged = prevSourcePosition.current !== sourcePosition;
					const targetPosChanged = prevTargetPosition.current !== targetPosition;
					if (nodeRef.current && (typeChanged || sourcePosChanged || targetPosChanged)) {
						if (typeChanged) prevType.current = type;
						if (sourcePosChanged) prevSourcePosition.current = sourcePosition;
						if (targetPosChanged) prevTargetPosition.current = targetPosition;
						store.getState().updateNodeDimensions([{
							id,
							nodeElement: nodeRef.current,
							forceUpdate: true
						}]);
					}
				}, [
					id,
					type,
					sourcePosition,
					targetPosition
				]);
				const dragging = useDrag({
					nodeRef,
					disabled: hidden || !isDraggable,
					noDragClassName,
					handleSelector: dragHandle,
					nodeId: id,
					isSelectable,
					selectNodesOnDrag
				});
				if (hidden) return null;
				return react.default.createElement("div", {
					className: cc([
						"react-flow__node",
						`react-flow__node-${type}`,
						{ [noPanClassName]: isDraggable },
						className,
						{
							selected,
							selectable: isSelectable,
							parent: isParent,
							dragging
						}
					]),
					ref: nodeRef,
					style: {
						zIndex,
						transform: `translate(${xPosOrigin}px,${yPosOrigin}px)`,
						pointerEvents: hasPointerEvents ? "all" : "none",
						visibility: initialized ? "visible" : "hidden",
						...style
					},
					"data-id": id,
					"data-testid": `rf__node-${id}`,
					onMouseEnter: onMouseEnterHandler,
					onMouseMove: onMouseMoveHandler,
					onMouseLeave: onMouseLeaveHandler,
					onContextMenu: onContextMenuHandler,
					onClick: onSelectNodeHandler,
					onDoubleClick: onDoubleClickHandler,
					onKeyDown: isFocusable ? onKeyDown : void 0,
					tabIndex: isFocusable ? 0 : void 0,
					role: isFocusable ? "button" : void 0,
					"aria-describedby": disableKeyboardA11y ? void 0 : `${ARIA_NODE_DESC_KEY}-${rfId}`,
					"aria-label": ariaLabel
				}, react.default.createElement(Provider, { value: id }, react.default.createElement(NodeComponent, {
					id,
					data,
					type,
					xPos,
					yPos,
					selected,
					isConnectable,
					sourcePosition,
					targetPosition,
					dragging,
					dragHandle,
					zIndex
				})));
			};
			NodeWrapper.displayName = "NodeWrapper";
			return (0, react.memo)(NodeWrapper);
		};
		/**
		* The nodes selection rectangle gets displayed when a user
		* made a selection with on or several nodes
		*/
		const selector$7 = (s) => {
			return {
				...getNodesBounds(s.getNodes().filter((n) => n.selected), s.nodeOrigin),
				transformString: `translate(${s.transform[0]}px,${s.transform[1]}px) scale(${s.transform[2]})`,
				userSelectionActive: s.userSelectionActive
			};
		};
		function NodesSelection({ onSelectionContextMenu, noPanClassName, disableKeyboardA11y }) {
			const store = useStoreApi();
			const { width, height, x: left, y: top, transformString, userSelectionActive } = useStore(selector$7, shallow$1);
			const updatePositions = useUpdateNodePositions();
			const nodeRef = (0, react.useRef)(null);
			(0, react.useEffect)(() => {
				if (!disableKeyboardA11y) nodeRef.current?.focus({ preventScroll: true });
			}, [disableKeyboardA11y]);
			useDrag({ nodeRef });
			if (userSelectionActive || !width || !height) return null;
			const onContextMenu = onSelectionContextMenu ? (event) => {
				onSelectionContextMenu(event, store.getState().getNodes().filter((n) => n.selected));
			} : void 0;
			const onKeyDown = (event) => {
				if (Object.prototype.hasOwnProperty.call(arrowKeyDiffs, event.key)) updatePositions({
					x: arrowKeyDiffs[event.key].x,
					y: arrowKeyDiffs[event.key].y,
					isShiftPressed: event.shiftKey
				});
			};
			return react.default.createElement("div", {
				className: cc([
					"react-flow__nodesselection",
					"react-flow__container",
					noPanClassName
				]),
				style: { transform: transformString }
			}, react.default.createElement("div", {
				ref: nodeRef,
				className: "react-flow__nodesselection-rect",
				onContextMenu,
				tabIndex: disableKeyboardA11y ? void 0 : -1,
				onKeyDown: disableKeyboardA11y ? void 0 : onKeyDown,
				style: {
					width,
					height,
					top,
					left
				}
			}));
		}
		var NodesSelection$1 = (0, react.memo)(NodesSelection);
		const selector$6 = (s) => s.nodesSelectionActive;
		const FlowRenderer = ({ children, onPaneClick, onPaneMouseEnter, onPaneMouseMove, onPaneMouseLeave, onPaneContextMenu, onPaneScroll, deleteKeyCode, onMove, onMoveStart, onMoveEnd, selectionKeyCode, selectionOnDrag, selectionMode, onSelectionStart, onSelectionEnd, multiSelectionKeyCode, panActivationKeyCode, zoomActivationKeyCode, elementsSelectable, zoomOnScroll, zoomOnPinch, panOnScroll: _panOnScroll, panOnScrollSpeed, panOnScrollMode, zoomOnDoubleClick, panOnDrag: _panOnDrag, defaultViewport, translateExtent, minZoom, maxZoom, preventScrolling, onSelectionContextMenu, noWheelClassName, noPanClassName, disableKeyboardA11y }) => {
			const nodesSelectionActive = useStore(selector$6);
			const selectionKeyPressed = useKeyPress(selectionKeyCode);
			const panActivationKeyPressed = useKeyPress(panActivationKeyCode);
			const panOnDrag = panActivationKeyPressed || _panOnDrag;
			const panOnScroll = panActivationKeyPressed || _panOnScroll;
			const isSelecting = selectionKeyPressed || selectionOnDrag && panOnDrag !== true;
			useGlobalKeyHandler({
				deleteKeyCode,
				multiSelectionKeyCode
			});
			return react.default.createElement(ZoomPane, {
				onMove,
				onMoveStart,
				onMoveEnd,
				onPaneContextMenu,
				elementsSelectable,
				zoomOnScroll,
				zoomOnPinch,
				panOnScroll,
				panOnScrollSpeed,
				panOnScrollMode,
				zoomOnDoubleClick,
				panOnDrag: !selectionKeyPressed && panOnDrag,
				defaultViewport,
				translateExtent,
				minZoom,
				maxZoom,
				zoomActivationKeyCode,
				preventScrolling,
				noWheelClassName,
				noPanClassName
			}, react.default.createElement(Pane, {
				onSelectionStart,
				onSelectionEnd,
				onPaneClick,
				onPaneMouseEnter,
				onPaneMouseMove,
				onPaneMouseLeave,
				onPaneContextMenu,
				onPaneScroll,
				panOnDrag,
				isSelecting: !!isSelecting,
				selectionMode
			}, children, nodesSelectionActive && react.default.createElement(NodesSelection$1, {
				onSelectionContextMenu,
				noPanClassName,
				disableKeyboardA11y
			})));
		};
		FlowRenderer.displayName = "FlowRenderer";
		var FlowRenderer$1 = (0, react.memo)(FlowRenderer);
		function useVisibleNodes(onlyRenderVisible) {
			return useStore((0, react.useCallback)((s) => onlyRenderVisible ? getNodesInside(s.nodeInternals, {
				x: 0,
				y: 0,
				width: s.width,
				height: s.height
			}, s.transform, true) : s.getNodes(), [onlyRenderVisible]));
		}
		function createNodeTypes(nodeTypes) {
			const standardTypes = {
				input: wrapNode(nodeTypes.input || InputNode$1),
				default: wrapNode(nodeTypes.default || DefaultNode$1),
				output: wrapNode(nodeTypes.output || OutputNode$1),
				group: wrapNode(nodeTypes.group || GroupNode)
			};
			const specialTypes = Object.keys(nodeTypes).filter((k) => ![
				"input",
				"default",
				"output",
				"group"
			].includes(k)).reduce((res, key) => {
				res[key] = wrapNode(nodeTypes[key] || DefaultNode$1);
				return res;
			}, {});
			return {
				...standardTypes,
				...specialTypes
			};
		}
		const getPositionWithOrigin = ({ x, y, width, height, origin }) => {
			if (!width || !height) return {
				x,
				y
			};
			if (origin[0] < 0 || origin[1] < 0 || origin[0] > 1 || origin[1] > 1) return {
				x,
				y
			};
			return {
				x: x - width * origin[0],
				y: y - height * origin[1]
			};
		};
		const selector$5 = (s) => ({
			nodesDraggable: s.nodesDraggable,
			nodesConnectable: s.nodesConnectable,
			nodesFocusable: s.nodesFocusable,
			elementsSelectable: s.elementsSelectable,
			updateNodeDimensions: s.updateNodeDimensions,
			onError: s.onError
		});
		const NodeRenderer = (props) => {
			const { nodesDraggable, nodesConnectable, nodesFocusable, elementsSelectable, updateNodeDimensions, onError } = useStore(selector$5, shallow$1);
			const nodes = useVisibleNodes(props.onlyRenderVisibleElements);
			const resizeObserverRef = (0, react.useRef)();
			const resizeObserver = (0, react.useMemo)(() => {
				if (typeof ResizeObserver === "undefined") return null;
				const observer = new ResizeObserver((entries) => {
					updateNodeDimensions(entries.map((entry) => ({
						id: entry.target.getAttribute("data-id"),
						nodeElement: entry.target,
						forceUpdate: true
					})));
				});
				resizeObserverRef.current = observer;
				return observer;
			}, []);
			(0, react.useEffect)(() => {
				return () => {
					resizeObserverRef?.current?.disconnect();
				};
			}, []);
			return react.default.createElement("div", {
				className: "react-flow__nodes",
				style: containerStyle
			}, nodes.map((node) => {
				let nodeType = node.type || "default";
				if (!props.nodeTypes[nodeType]) {
					onError?.("003", errorMessages["error003"](nodeType));
					nodeType = "default";
				}
				const NodeComponent = props.nodeTypes[nodeType] || props.nodeTypes.default;
				const isDraggable = !!(node.draggable || nodesDraggable && typeof node.draggable === "undefined");
				const isSelectable = !!(node.selectable || elementsSelectable && typeof node.selectable === "undefined");
				const isConnectable = !!(node.connectable || nodesConnectable && typeof node.connectable === "undefined");
				const isFocusable = !!(node.focusable || nodesFocusable && typeof node.focusable === "undefined");
				const clampedPosition = props.nodeExtent ? clampPosition(node.positionAbsolute, props.nodeExtent) : node.positionAbsolute;
				const posX = clampedPosition?.x ?? 0;
				const posY = clampedPosition?.y ?? 0;
				const posOrigin = getPositionWithOrigin({
					x: posX,
					y: posY,
					width: node.width ?? 0,
					height: node.height ?? 0,
					origin: props.nodeOrigin
				});
				return react.default.createElement(NodeComponent, {
					key: node.id,
					id: node.id,
					className: node.className,
					style: node.style,
					type: nodeType,
					data: node.data,
					sourcePosition: node.sourcePosition || Position.Bottom,
					targetPosition: node.targetPosition || Position.Top,
					hidden: node.hidden,
					xPos: posX,
					yPos: posY,
					xPosOrigin: posOrigin.x,
					yPosOrigin: posOrigin.y,
					selectNodesOnDrag: props.selectNodesOnDrag,
					onClick: props.onNodeClick,
					onMouseEnter: props.onNodeMouseEnter,
					onMouseMove: props.onNodeMouseMove,
					onMouseLeave: props.onNodeMouseLeave,
					onContextMenu: props.onNodeContextMenu,
					onDoubleClick: props.onNodeDoubleClick,
					selected: !!node.selected,
					isDraggable,
					isSelectable,
					isConnectable,
					isFocusable,
					resizeObserver,
					dragHandle: node.dragHandle,
					zIndex: node[internalsSymbol]?.z ?? 0,
					isParent: !!node[internalsSymbol]?.isParent,
					noDragClassName: props.noDragClassName,
					noPanClassName: props.noPanClassName,
					initialized: !!node.width && !!node.height,
					rfId: props.rfId,
					disableKeyboardA11y: props.disableKeyboardA11y,
					ariaLabel: node.ariaLabel,
					hasHandleBounds: !!node[internalsSymbol]?.handleBounds
				});
			}));
		};
		NodeRenderer.displayName = "NodeRenderer";
		var NodeRenderer$1 = (0, react.memo)(NodeRenderer);
		const shiftX = (x, shift, position) => {
			if (position === Position.Left) return x - shift;
			if (position === Position.Right) return x + shift;
			return x;
		};
		const shiftY = (y, shift, position) => {
			if (position === Position.Top) return y - shift;
			if (position === Position.Bottom) return y + shift;
			return y;
		};
		const EdgeUpdaterClassName = "react-flow__edgeupdater";
		const EdgeAnchor = ({ position, centerX, centerY, radius = 10, onMouseDown, onMouseEnter, onMouseOut, type }) => react.default.createElement("circle", {
			onMouseDown,
			onMouseEnter,
			onMouseOut,
			className: cc([EdgeUpdaterClassName, `${EdgeUpdaterClassName}-${type}`]),
			cx: shiftX(centerX, radius, position),
			cy: shiftY(centerY, radius, position),
			r: radius,
			stroke: "transparent",
			fill: "transparent"
		});
		const alwaysValidConnection = () => true;
		var wrapEdge = (EdgeComponent) => {
			const EdgeWrapper = ({ id, className, type, data, onClick, onEdgeDoubleClick, selected, animated, label, labelStyle, labelShowBg, labelBgStyle, labelBgPadding, labelBgBorderRadius, style, source, target, sourceX, sourceY, targetX, targetY, sourcePosition, targetPosition, elementsSelectable, hidden, sourceHandleId, targetHandleId, onContextMenu, onMouseEnter, onMouseMove, onMouseLeave, reconnectRadius, onReconnect, onReconnectStart, onReconnectEnd, markerEnd, markerStart, rfId, ariaLabel, isFocusable, isReconnectable, pathOptions, interactionWidth, disableKeyboardA11y }) => {
				const edgeRef = (0, react.useRef)(null);
				const [updateHover, setUpdateHover] = (0, react.useState)(false);
				const [updating, setUpdating] = (0, react.useState)(false);
				const store = useStoreApi();
				const markerStartUrl = (0, react.useMemo)(() => `url('#${getMarkerId(markerStart, rfId)}')`, [markerStart, rfId]);
				const markerEndUrl = (0, react.useMemo)(() => `url('#${getMarkerId(markerEnd, rfId)}')`, [markerEnd, rfId]);
				if (hidden) return null;
				const onEdgeClick = (event) => {
					const { edges, addSelectedEdges, unselectNodesAndEdges, multiSelectionActive } = store.getState();
					const edge = edges.find((e) => e.id === id);
					if (!edge) return;
					if (elementsSelectable) {
						store.setState({ nodesSelectionActive: false });
						if (edge.selected && multiSelectionActive) {
							unselectNodesAndEdges({
								nodes: [],
								edges: [edge]
							});
							edgeRef.current?.blur();
						} else addSelectedEdges([id]);
					}
					if (onClick) onClick(event, edge);
				};
				const onEdgeDoubleClickHandler = getMouseHandler$1(id, store.getState, onEdgeDoubleClick);
				const onEdgeContextMenu = getMouseHandler$1(id, store.getState, onContextMenu);
				const onEdgeMouseEnter = getMouseHandler$1(id, store.getState, onMouseEnter);
				const onEdgeMouseMove = getMouseHandler$1(id, store.getState, onMouseMove);
				const onEdgeMouseLeave = getMouseHandler$1(id, store.getState, onMouseLeave);
				const handleEdgeUpdater = (event, isSourceHandle) => {
					if (event.button !== 0) return;
					const { edges, isValidConnection: isValidConnectionStore } = store.getState();
					const nodeId = isSourceHandle ? target : source;
					const handleId = (isSourceHandle ? targetHandleId : sourceHandleId) || null;
					const handleType = isSourceHandle ? "target" : "source";
					const isValidConnection = isValidConnectionStore || alwaysValidConnection;
					const isTarget = isSourceHandle;
					const edge = edges.find((e) => e.id === id);
					setUpdating(true);
					onReconnectStart?.(event, edge, handleType);
					const _onReconnectEnd = (evt) => {
						setUpdating(false);
						onReconnectEnd?.(evt, edge, handleType);
					};
					const onConnectEdge = (connection) => onReconnect?.(edge, connection);
					handlePointerDown({
						event,
						handleId,
						nodeId,
						onConnect: onConnectEdge,
						isTarget,
						getState: store.getState,
						setState: store.setState,
						isValidConnection,
						edgeUpdaterType: handleType,
						onReconnectEnd: _onReconnectEnd
					});
				};
				const onEdgeUpdaterSourceMouseDown = (event) => handleEdgeUpdater(event, true);
				const onEdgeUpdaterTargetMouseDown = (event) => handleEdgeUpdater(event, false);
				const onEdgeUpdaterMouseEnter = () => setUpdateHover(true);
				const onEdgeUpdaterMouseOut = () => setUpdateHover(false);
				const inactive = !elementsSelectable && !onClick;
				const onKeyDown = (event) => {
					if (!disableKeyboardA11y && elementSelectionKeys.includes(event.key) && elementsSelectable) {
						const { unselectNodesAndEdges, addSelectedEdges, edges } = store.getState();
						if (event.key === "Escape") {
							edgeRef.current?.blur();
							unselectNodesAndEdges({ edges: [edges.find((e) => e.id === id)] });
						} else addSelectedEdges([id]);
					}
				};
				return react.default.createElement("g", {
					className: cc([
						"react-flow__edge",
						`react-flow__edge-${type}`,
						className,
						{
							selected,
							animated,
							inactive,
							updating: updateHover
						}
					]),
					onClick: onEdgeClick,
					onDoubleClick: onEdgeDoubleClickHandler,
					onContextMenu: onEdgeContextMenu,
					onMouseEnter: onEdgeMouseEnter,
					onMouseMove: onEdgeMouseMove,
					onMouseLeave: onEdgeMouseLeave,
					onKeyDown: isFocusable ? onKeyDown : void 0,
					tabIndex: isFocusable ? 0 : void 0,
					role: isFocusable ? "button" : "img",
					"data-testid": `rf__edge-${id}`,
					"aria-label": ariaLabel === null ? void 0 : ariaLabel ? ariaLabel : `Edge from ${source} to ${target}`,
					"aria-describedby": isFocusable ? `${ARIA_EDGE_DESC_KEY}-${rfId}` : void 0,
					ref: edgeRef
				}, !updating && react.default.createElement(EdgeComponent, {
					id,
					source,
					target,
					selected,
					animated,
					label,
					labelStyle,
					labelShowBg,
					labelBgStyle,
					labelBgPadding,
					labelBgBorderRadius,
					data,
					style,
					sourceX,
					sourceY,
					targetX,
					targetY,
					sourcePosition,
					targetPosition,
					sourceHandleId,
					targetHandleId,
					markerStart: markerStartUrl,
					markerEnd: markerEndUrl,
					pathOptions,
					interactionWidth
				}), isReconnectable && react.default.createElement(react.default.Fragment, null, (isReconnectable === "source" || isReconnectable === true) && react.default.createElement(EdgeAnchor, {
					position: sourcePosition,
					centerX: sourceX,
					centerY: sourceY,
					radius: reconnectRadius,
					onMouseDown: onEdgeUpdaterSourceMouseDown,
					onMouseEnter: onEdgeUpdaterMouseEnter,
					onMouseOut: onEdgeUpdaterMouseOut,
					type: "source"
				}), (isReconnectable === "target" || isReconnectable === true) && react.default.createElement(EdgeAnchor, {
					position: targetPosition,
					centerX: targetX,
					centerY: targetY,
					radius: reconnectRadius,
					onMouseDown: onEdgeUpdaterTargetMouseDown,
					onMouseEnter: onEdgeUpdaterMouseEnter,
					onMouseOut: onEdgeUpdaterMouseOut,
					type: "target"
				})));
			};
			EdgeWrapper.displayName = "EdgeWrapper";
			return (0, react.memo)(EdgeWrapper);
		};
		function createEdgeTypes(edgeTypes) {
			const standardTypes = {
				default: wrapEdge(edgeTypes.default || BezierEdge),
				straight: wrapEdge(edgeTypes.bezier || StraightEdge),
				step: wrapEdge(edgeTypes.step || StepEdge),
				smoothstep: wrapEdge(edgeTypes.step || SmoothStepEdge),
				simplebezier: wrapEdge(edgeTypes.simplebezier || SimpleBezierEdge)
			};
			const specialTypes = Object.keys(edgeTypes).filter((k) => !["default", "bezier"].includes(k)).reduce((res, key) => {
				res[key] = wrapEdge(edgeTypes[key] || BezierEdge);
				return res;
			}, {});
			return {
				...standardTypes,
				...specialTypes
			};
		}
		function getHandlePosition(position, nodeRect, handle = null) {
			const x = (handle?.x || 0) + nodeRect.x;
			const y = (handle?.y || 0) + nodeRect.y;
			const width = handle?.width || nodeRect.width;
			const height = handle?.height || nodeRect.height;
			switch (position) {
				case Position.Top: return {
					x: x + width / 2,
					y
				};
				case Position.Right: return {
					x: x + width,
					y: y + height / 2
				};
				case Position.Bottom: return {
					x: x + width / 2,
					y: y + height
				};
				case Position.Left: return {
					x,
					y: y + height / 2
				};
			}
		}
		function getHandle(bounds, handleId) {
			if (!bounds) return null;
			if (bounds.length === 1 || !handleId) return bounds[0];
			else if (handleId) return bounds.find((d) => d.id === handleId) || null;
			return null;
		}
		const getEdgePositions = (sourceNodeRect, sourceHandle, sourcePosition, targetNodeRect, targetHandle, targetPosition) => {
			const sourceHandlePos = getHandlePosition(sourcePosition, sourceNodeRect, sourceHandle);
			const targetHandlePos = getHandlePosition(targetPosition, targetNodeRect, targetHandle);
			return {
				sourceX: sourceHandlePos.x,
				sourceY: sourceHandlePos.y,
				targetX: targetHandlePos.x,
				targetY: targetHandlePos.y
			};
		};
		function isEdgeVisible({ sourcePos, targetPos, sourceWidth, sourceHeight, targetWidth, targetHeight, width, height, transform }) {
			const edgeBox = {
				x: Math.min(sourcePos.x, targetPos.x),
				y: Math.min(sourcePos.y, targetPos.y),
				x2: Math.max(sourcePos.x + sourceWidth, targetPos.x + targetWidth),
				y2: Math.max(sourcePos.y + sourceHeight, targetPos.y + targetHeight)
			};
			if (edgeBox.x === edgeBox.x2) edgeBox.x2 += 1;
			if (edgeBox.y === edgeBox.y2) edgeBox.y2 += 1;
			const viewBox = rectToBox({
				x: (0 - transform[0]) / transform[2],
				y: (0 - transform[1]) / transform[2],
				width: width / transform[2],
				height: height / transform[2]
			});
			const xOverlap = Math.max(0, Math.min(viewBox.x2, edgeBox.x2) - Math.max(viewBox.x, edgeBox.x));
			const yOverlap = Math.max(0, Math.min(viewBox.y2, edgeBox.y2) - Math.max(viewBox.y, edgeBox.y));
			return Math.ceil(xOverlap * yOverlap) > 0;
		}
		function getNodeData(node) {
			const handleBounds = node?.[internalsSymbol]?.handleBounds || null;
			const isValid = handleBounds && node?.width && node?.height && typeof node?.positionAbsolute?.x !== "undefined" && typeof node?.positionAbsolute?.y !== "undefined";
			return [
				{
					x: node?.positionAbsolute?.x || 0,
					y: node?.positionAbsolute?.y || 0,
					width: node?.width || 0,
					height: node?.height || 0
				},
				handleBounds,
				!!isValid
			];
		}
		const defaultEdgeTree = [{
			level: 0,
			isMaxLevel: true,
			edges: []
		}];
		function groupEdgesByZLevel(edges, nodeInternals, elevateEdgesOnSelect = false) {
			let maxLevel = -1;
			const levelLookup = edges.reduce((tree, edge) => {
				const hasZIndex = isNumeric(edge.zIndex);
				let z = hasZIndex ? edge.zIndex : 0;
				if (elevateEdgesOnSelect) {
					const targetNode = nodeInternals.get(edge.target);
					const sourceNode = nodeInternals.get(edge.source);
					const edgeOrConnectedNodeSelected = edge.selected || targetNode?.selected || sourceNode?.selected;
					const selectedZIndex = Math.max(sourceNode?.[internalsSymbol]?.z || 0, targetNode?.[internalsSymbol]?.z || 0, 1e3);
					z = (hasZIndex ? edge.zIndex : 0) + (edgeOrConnectedNodeSelected ? selectedZIndex : 0);
				}
				if (tree[z]) tree[z].push(edge);
				else tree[z] = [edge];
				maxLevel = z > maxLevel ? z : maxLevel;
				return tree;
			}, {});
			const edgeTree = Object.entries(levelLookup).map(([key, edges]) => {
				const level = +key;
				return {
					edges,
					level,
					isMaxLevel: level === maxLevel
				};
			});
			if (edgeTree.length === 0) return defaultEdgeTree;
			return edgeTree;
		}
		function useVisibleEdges(onlyRenderVisible, nodeInternals, elevateEdgesOnSelect) {
			return groupEdgesByZLevel(useStore((0, react.useCallback)((s) => {
				if (!onlyRenderVisible) return s.edges;
				return s.edges.filter((e) => {
					const sourceNode = nodeInternals.get(e.source);
					const targetNode = nodeInternals.get(e.target);
					return sourceNode?.width && sourceNode?.height && targetNode?.width && targetNode?.height && isEdgeVisible({
						sourcePos: sourceNode.positionAbsolute || {
							x: 0,
							y: 0
						},
						targetPos: targetNode.positionAbsolute || {
							x: 0,
							y: 0
						},
						sourceWidth: sourceNode.width,
						sourceHeight: sourceNode.height,
						targetWidth: targetNode.width,
						targetHeight: targetNode.height,
						width: s.width,
						height: s.height,
						transform: s.transform
					});
				});
			}, [onlyRenderVisible, nodeInternals])), nodeInternals, elevateEdgesOnSelect);
		}
		const ArrowSymbol = ({ color = "none", strokeWidth = 1 }) => {
			return react.default.createElement("polyline", {
				style: {
					stroke: color,
					strokeWidth
				},
				strokeLinecap: "round",
				strokeLinejoin: "round",
				fill: "none",
				points: "-5,-4 0,0 -5,4"
			});
		};
		const ArrowClosedSymbol = ({ color = "none", strokeWidth = 1 }) => {
			return react.default.createElement("polyline", {
				style: {
					stroke: color,
					fill: color,
					strokeWidth
				},
				strokeLinecap: "round",
				strokeLinejoin: "round",
				points: "-5,-4 0,0 -5,4 -5,-4"
			});
		};
		const MarkerSymbols = {
			[MarkerType.Arrow]: ArrowSymbol,
			[MarkerType.ArrowClosed]: ArrowClosedSymbol
		};
		function useMarkerSymbol(type) {
			const store = useStoreApi();
			return (0, react.useMemo)(() => {
				if (!Object.prototype.hasOwnProperty.call(MarkerSymbols, type)) {
					store.getState().onError?.("009", errorMessages["error009"](type));
					return null;
				}
				return MarkerSymbols[type];
			}, [type]);
		}
		const Marker = ({ id, type, color, width = 12.5, height = 12.5, markerUnits = "strokeWidth", strokeWidth, orient = "auto-start-reverse" }) => {
			const Symbol = useMarkerSymbol(type);
			if (!Symbol) return null;
			return react.default.createElement("marker", {
				className: "react-flow__arrowhead",
				id,
				markerWidth: `${width}`,
				markerHeight: `${height}`,
				viewBox: "-10 -10 20 20",
				markerUnits,
				orient,
				refX: "0",
				refY: "0"
			}, react.default.createElement(Symbol, {
				color,
				strokeWidth
			}));
		};
		const markerSelector = ({ defaultColor, rfId }) => (s) => {
			const ids = [];
			return s.edges.reduce((markers, edge) => {
				[edge.markerStart, edge.markerEnd].forEach((marker) => {
					if (marker && typeof marker === "object") {
						const markerId = getMarkerId(marker, rfId);
						if (!ids.includes(markerId)) {
							markers.push({
								id: markerId,
								color: marker.color || defaultColor,
								...marker
							});
							ids.push(markerId);
						}
					}
				});
				return markers;
			}, []).sort((a, b) => a.id.localeCompare(b.id));
		};
		const MarkerDefinitions = ({ defaultColor, rfId }) => {
			const markers = useStore((0, react.useCallback)(markerSelector({
				defaultColor,
				rfId
			}), [defaultColor, rfId]), (a, b) => !(a.length !== b.length || a.some((m, i) => m.id !== b[i].id)));
			return react.default.createElement("defs", null, markers.map((marker) => react.default.createElement(Marker, {
				id: marker.id,
				key: marker.id,
				type: marker.type,
				color: marker.color,
				width: marker.width,
				height: marker.height,
				markerUnits: marker.markerUnits,
				strokeWidth: marker.strokeWidth,
				orient: marker.orient
			})));
		};
		MarkerDefinitions.displayName = "MarkerDefinitions";
		var MarkerDefinitions$1 = (0, react.memo)(MarkerDefinitions);
		const selector$4 = (s) => ({
			nodesConnectable: s.nodesConnectable,
			edgesFocusable: s.edgesFocusable,
			edgesUpdatable: s.edgesUpdatable,
			elementsSelectable: s.elementsSelectable,
			width: s.width,
			height: s.height,
			connectionMode: s.connectionMode,
			nodeInternals: s.nodeInternals,
			onError: s.onError
		});
		const EdgeRenderer = ({ defaultMarkerColor, onlyRenderVisibleElements, elevateEdgesOnSelect, rfId, edgeTypes, noPanClassName, onEdgeContextMenu, onEdgeMouseEnter, onEdgeMouseMove, onEdgeMouseLeave, onEdgeClick, onEdgeDoubleClick, onReconnect, onReconnectStart, onReconnectEnd, reconnectRadius, children, disableKeyboardA11y }) => {
			const { edgesFocusable, edgesUpdatable, elementsSelectable, width, height, connectionMode, nodeInternals, onError } = useStore(selector$4, shallow$1);
			const edgeTree = useVisibleEdges(onlyRenderVisibleElements, nodeInternals, elevateEdgesOnSelect);
			if (!width) return null;
			return react.default.createElement(react.default.Fragment, null, edgeTree.map(({ level, edges, isMaxLevel }) => react.default.createElement("svg", {
				key: level,
				style: { zIndex: level },
				width,
				height,
				className: "react-flow__edges react-flow__container"
			}, isMaxLevel && react.default.createElement(MarkerDefinitions$1, {
				defaultColor: defaultMarkerColor,
				rfId
			}), react.default.createElement("g", null, edges.map((edge) => {
				const [sourceNodeRect, sourceHandleBounds, sourceIsValid] = getNodeData(nodeInternals.get(edge.source));
				const [targetNodeRect, targetHandleBounds, targetIsValid] = getNodeData(nodeInternals.get(edge.target));
				if (!sourceIsValid || !targetIsValid) return null;
				let edgeType = edge.type || "default";
				if (!edgeTypes[edgeType]) {
					onError?.("011", errorMessages["error011"](edgeType));
					edgeType = "default";
				}
				const EdgeComponent = edgeTypes[edgeType] || edgeTypes.default;
				const targetNodeHandles = connectionMode === ConnectionMode.Strict ? targetHandleBounds.target : (targetHandleBounds.target ?? []).concat(targetHandleBounds.source ?? []);
				const sourceHandle = getHandle(sourceHandleBounds.source, edge.sourceHandle);
				const targetHandle = getHandle(targetNodeHandles, edge.targetHandle);
				const sourcePosition = sourceHandle?.position || Position.Bottom;
				const targetPosition = targetHandle?.position || Position.Top;
				const isFocusable = !!(edge.focusable || edgesFocusable && typeof edge.focusable === "undefined");
				const edgeReconnectable = edge.reconnectable || edge.updatable;
				const isReconnectable = typeof onReconnect !== "undefined" && (edgeReconnectable || edgesUpdatable && typeof edgeReconnectable === "undefined");
				if (!sourceHandle || !targetHandle) {
					onError?.("008", errorMessages["error008"](sourceHandle, edge));
					return null;
				}
				const { sourceX, sourceY, targetX, targetY } = getEdgePositions(sourceNodeRect, sourceHandle, sourcePosition, targetNodeRect, targetHandle, targetPosition);
				return react.default.createElement(EdgeComponent, {
					key: edge.id,
					id: edge.id,
					className: cc([edge.className, noPanClassName]),
					type: edgeType,
					data: edge.data,
					selected: !!edge.selected,
					animated: !!edge.animated,
					hidden: !!edge.hidden,
					label: edge.label,
					labelStyle: edge.labelStyle,
					labelShowBg: edge.labelShowBg,
					labelBgStyle: edge.labelBgStyle,
					labelBgPadding: edge.labelBgPadding,
					labelBgBorderRadius: edge.labelBgBorderRadius,
					style: edge.style,
					source: edge.source,
					target: edge.target,
					sourceHandleId: edge.sourceHandle,
					targetHandleId: edge.targetHandle,
					markerEnd: edge.markerEnd,
					markerStart: edge.markerStart,
					sourceX,
					sourceY,
					targetX,
					targetY,
					sourcePosition,
					targetPosition,
					elementsSelectable,
					onContextMenu: onEdgeContextMenu,
					onMouseEnter: onEdgeMouseEnter,
					onMouseMove: onEdgeMouseMove,
					onMouseLeave: onEdgeMouseLeave,
					onClick: onEdgeClick,
					onEdgeDoubleClick,
					onReconnect,
					onReconnectStart,
					onReconnectEnd,
					reconnectRadius,
					rfId,
					ariaLabel: edge.ariaLabel,
					isFocusable,
					isReconnectable,
					pathOptions: "pathOptions" in edge ? edge.pathOptions : void 0,
					interactionWidth: edge.interactionWidth,
					disableKeyboardA11y
				});
			})))), children);
		};
		EdgeRenderer.displayName = "EdgeRenderer";
		var EdgeRenderer$1 = (0, react.memo)(EdgeRenderer);
		const selector$3 = (s) => `translate(${s.transform[0]}px,${s.transform[1]}px) scale(${s.transform[2]})`;
		function Viewport({ children }) {
			const transform = useStore(selector$3);
			return react.default.createElement("div", {
				className: "react-flow__viewport react-flow__container",
				style: { transform }
			}, children);
		}
		function useOnInitHandler(onInit) {
			const rfInstance = useReactFlow();
			const isInitialized = (0, react.useRef)(false);
			(0, react.useEffect)(() => {
				if (!isInitialized.current && rfInstance.viewportInitialized && onInit) {
					setTimeout(() => onInit(rfInstance), 1);
					isInitialized.current = true;
				}
			}, [onInit, rfInstance.viewportInitialized]);
		}
		const oppositePosition = {
			[Position.Left]: Position.Right,
			[Position.Right]: Position.Left,
			[Position.Top]: Position.Bottom,
			[Position.Bottom]: Position.Top
		};
		const ConnectionLine = ({ nodeId, handleType, style, type = ConnectionLineType.Bezier, CustomComponent, connectionStatus }) => {
			const { fromNode, handleId, toX, toY, connectionMode } = useStore((0, react.useCallback)((s) => ({
				fromNode: s.nodeInternals.get(nodeId),
				handleId: s.connectionHandleId,
				toX: (s.connectionPosition.x - s.transform[0]) / s.transform[2],
				toY: (s.connectionPosition.y - s.transform[1]) / s.transform[2],
				connectionMode: s.connectionMode
			}), [nodeId]), shallow$1);
			const fromHandleBounds = fromNode?.[internalsSymbol]?.handleBounds;
			let handleBounds = fromHandleBounds?.[handleType];
			if (connectionMode === ConnectionMode.Loose) handleBounds = handleBounds ? handleBounds : fromHandleBounds?.[handleType === "source" ? "target" : "source"];
			if (!fromNode || !handleBounds) return null;
			const fromHandle = handleId ? handleBounds.find((d) => d.id === handleId) : handleBounds[0];
			const fromHandleX = fromHandle ? fromHandle.x + fromHandle.width / 2 : (fromNode.width ?? 0) / 2;
			const fromHandleY = fromHandle ? fromHandle.y + fromHandle.height / 2 : fromNode.height ?? 0;
			const fromX = (fromNode.positionAbsolute?.x ?? 0) + fromHandleX;
			const fromY = (fromNode.positionAbsolute?.y ?? 0) + fromHandleY;
			const fromPosition = fromHandle?.position;
			const toPosition = fromPosition ? oppositePosition[fromPosition] : null;
			if (!fromPosition || !toPosition) return null;
			if (CustomComponent) return react.default.createElement(CustomComponent, {
				connectionLineType: type,
				connectionLineStyle: style,
				fromNode,
				fromHandle,
				fromX,
				fromY,
				toX,
				toY,
				fromPosition,
				toPosition,
				connectionStatus
			});
			let dAttr = "";
			const pathParams = {
				sourceX: fromX,
				sourceY: fromY,
				sourcePosition: fromPosition,
				targetX: toX,
				targetY: toY,
				targetPosition: toPosition
			};
			if (type === ConnectionLineType.Bezier) [dAttr] = getBezierPath(pathParams);
			else if (type === ConnectionLineType.Step) [dAttr] = getSmoothStepPath({
				...pathParams,
				borderRadius: 0
			});
			else if (type === ConnectionLineType.SmoothStep) [dAttr] = getSmoothStepPath(pathParams);
			else if (type === ConnectionLineType.SimpleBezier) [dAttr] = getSimpleBezierPath(pathParams);
			else dAttr = `M${fromX},${fromY} ${toX},${toY}`;
			return react.default.createElement("path", {
				d: dAttr,
				fill: "none",
				className: "react-flow__connection-path",
				style
			});
		};
		ConnectionLine.displayName = "ConnectionLine";
		const selector$2$1 = (s) => ({
			nodeId: s.connectionNodeId,
			handleType: s.connectionHandleType,
			nodesConnectable: s.nodesConnectable,
			connectionStatus: s.connectionStatus,
			width: s.width,
			height: s.height
		});
		function ConnectionLineWrapper({ containerStyle, style, type, component }) {
			const { nodeId, handleType, nodesConnectable, width, height, connectionStatus } = useStore(selector$2$1, shallow$1);
			if (!!!(nodeId && handleType && width && nodesConnectable)) return null;
			return react.default.createElement("svg", {
				style: containerStyle,
				width,
				height,
				className: "react-flow__edges react-flow__connectionline react-flow__container"
			}, react.default.createElement("g", { className: cc(["react-flow__connection", connectionStatus]) }, react.default.createElement(ConnectionLine, {
				nodeId,
				handleType,
				style,
				type,
				CustomComponent: component,
				connectionStatus
			})));
		}
		function useNodeOrEdgeTypes(nodeOrEdgeTypes, createTypes) {
			(0, react.useRef)(null);
			useStoreApi();
			return (0, react.useMemo)(() => {
				return createTypes(nodeOrEdgeTypes);
			}, [nodeOrEdgeTypes]);
		}
		const GraphView = ({ nodeTypes, edgeTypes, onMove, onMoveStart, onMoveEnd, onInit, onNodeClick, onEdgeClick, onNodeDoubleClick, onEdgeDoubleClick, onNodeMouseEnter, onNodeMouseMove, onNodeMouseLeave, onNodeContextMenu, onSelectionContextMenu, onSelectionStart, onSelectionEnd, connectionLineType, connectionLineStyle, connectionLineComponent, connectionLineContainerStyle, selectionKeyCode, selectionOnDrag, selectionMode, multiSelectionKeyCode, panActivationKeyCode, zoomActivationKeyCode, deleteKeyCode, onlyRenderVisibleElements, elementsSelectable, selectNodesOnDrag, defaultViewport, translateExtent, minZoom, maxZoom, preventScrolling, defaultMarkerColor, zoomOnScroll, zoomOnPinch, panOnScroll, panOnScrollSpeed, panOnScrollMode, zoomOnDoubleClick, panOnDrag, onPaneClick, onPaneMouseEnter, onPaneMouseMove, onPaneMouseLeave, onPaneScroll, onPaneContextMenu, onEdgeContextMenu, onEdgeMouseEnter, onEdgeMouseMove, onEdgeMouseLeave, onReconnect, onReconnectStart, onReconnectEnd, reconnectRadius, noDragClassName, noWheelClassName, noPanClassName, elevateEdgesOnSelect, disableKeyboardA11y, nodeOrigin, nodeExtent, rfId }) => {
			const nodeTypesWrapped = useNodeOrEdgeTypes(nodeTypes, createNodeTypes);
			const edgeTypesWrapped = useNodeOrEdgeTypes(edgeTypes, createEdgeTypes);
			useOnInitHandler(onInit);
			return react.default.createElement(FlowRenderer$1, {
				onPaneClick,
				onPaneMouseEnter,
				onPaneMouseMove,
				onPaneMouseLeave,
				onPaneContextMenu,
				onPaneScroll,
				deleteKeyCode,
				selectionKeyCode,
				selectionOnDrag,
				selectionMode,
				onSelectionStart,
				onSelectionEnd,
				multiSelectionKeyCode,
				panActivationKeyCode,
				zoomActivationKeyCode,
				elementsSelectable,
				onMove,
				onMoveStart,
				onMoveEnd,
				zoomOnScroll,
				zoomOnPinch,
				zoomOnDoubleClick,
				panOnScroll,
				panOnScrollSpeed,
				panOnScrollMode,
				panOnDrag,
				defaultViewport,
				translateExtent,
				minZoom,
				maxZoom,
				onSelectionContextMenu,
				preventScrolling,
				noDragClassName,
				noWheelClassName,
				noPanClassName,
				disableKeyboardA11y
			}, react.default.createElement(Viewport, null, react.default.createElement(EdgeRenderer$1, {
				edgeTypes: edgeTypesWrapped,
				onEdgeClick,
				onEdgeDoubleClick,
				onlyRenderVisibleElements,
				onEdgeContextMenu,
				onEdgeMouseEnter,
				onEdgeMouseMove,
				onEdgeMouseLeave,
				onReconnect,
				onReconnectStart,
				onReconnectEnd,
				reconnectRadius,
				defaultMarkerColor,
				noPanClassName,
				elevateEdgesOnSelect: !!elevateEdgesOnSelect,
				disableKeyboardA11y,
				rfId
			}, react.default.createElement(ConnectionLineWrapper, {
				style: connectionLineStyle,
				type: connectionLineType,
				component: connectionLineComponent,
				containerStyle: connectionLineContainerStyle
			})), react.default.createElement("div", { className: "react-flow__edgelabel-renderer" }), react.default.createElement(NodeRenderer$1, {
				nodeTypes: nodeTypesWrapped,
				onNodeClick,
				onNodeDoubleClick,
				onNodeMouseEnter,
				onNodeMouseMove,
				onNodeMouseLeave,
				onNodeContextMenu,
				selectNodesOnDrag,
				onlyRenderVisibleElements,
				noPanClassName,
				noDragClassName,
				disableKeyboardA11y,
				nodeOrigin,
				nodeExtent,
				rfId
			})));
		};
		GraphView.displayName = "GraphView";
		var GraphView$1 = (0, react.memo)(GraphView);
		const infiniteExtent = [[Number.NEGATIVE_INFINITY, Number.NEGATIVE_INFINITY], [Number.POSITIVE_INFINITY, Number.POSITIVE_INFINITY]];
		const initialState = {
			rfId: "1",
			width: 0,
			height: 0,
			transform: [
				0,
				0,
				1
			],
			nodeInternals: /* @__PURE__ */ new Map(),
			edges: [],
			onNodesChange: null,
			onEdgesChange: null,
			hasDefaultNodes: false,
			hasDefaultEdges: false,
			d3Zoom: null,
			d3Selection: null,
			d3ZoomHandler: void 0,
			minZoom: .5,
			maxZoom: 2,
			translateExtent: infiniteExtent,
			nodeExtent: infiniteExtent,
			nodesSelectionActive: false,
			userSelectionActive: false,
			userSelectionRect: null,
			connectionNodeId: null,
			connectionHandleId: null,
			connectionHandleType: "source",
			connectionPosition: {
				x: 0,
				y: 0
			},
			connectionStatus: null,
			connectionMode: ConnectionMode.Strict,
			domNode: null,
			paneDragging: false,
			noPanClassName: "nopan",
			nodeOrigin: [0, 0],
			nodeDragThreshold: 0,
			snapGrid: [15, 15],
			snapToGrid: false,
			nodesDraggable: true,
			nodesConnectable: true,
			nodesFocusable: true,
			edgesFocusable: true,
			edgesUpdatable: true,
			elementsSelectable: true,
			elevateNodesOnSelect: true,
			fitViewOnInit: false,
			fitViewOnInitDone: false,
			fitViewOnInitOptions: void 0,
			onSelectionChange: [],
			multiSelectionActive: false,
			connectionStartHandle: null,
			connectionEndHandle: null,
			connectionClickStartHandle: null,
			connectOnClick: true,
			ariaLiveMessage: "",
			autoPanOnConnect: true,
			autoPanOnNodeDrag: true,
			connectionRadius: 20,
			onError: devWarn,
			isValidConnection: void 0
		};
		const createRFStore = () => createWithEqualityFn((set, get) => ({
			...initialState,
			setNodes: (nodes) => {
				const { nodeInternals, nodeOrigin, elevateNodesOnSelect } = get();
				set({ nodeInternals: createNodeInternals(nodes, nodeInternals, nodeOrigin, elevateNodesOnSelect) });
			},
			getNodes: () => {
				return Array.from(get().nodeInternals.values());
			},
			setEdges: (edges) => {
				const { defaultEdgeOptions = {} } = get();
				set({ edges: edges.map((e) => ({
					...defaultEdgeOptions,
					...e
				})) });
			},
			setDefaultNodesAndEdges: (nodes, edges) => {
				const hasDefaultNodes = typeof nodes !== "undefined";
				const hasDefaultEdges = typeof edges !== "undefined";
				set({
					nodeInternals: hasDefaultNodes ? createNodeInternals(nodes, /* @__PURE__ */ new Map(), get().nodeOrigin, get().elevateNodesOnSelect) : /* @__PURE__ */ new Map(),
					edges: hasDefaultEdges ? edges : [],
					hasDefaultNodes,
					hasDefaultEdges
				});
			},
			updateNodeDimensions: (updates) => {
				const { onNodesChange, nodeInternals, fitViewOnInit, fitViewOnInitDone, fitViewOnInitOptions, domNode, nodeOrigin } = get();
				const viewportNode = domNode?.querySelector(".react-flow__viewport");
				if (!viewportNode) return;
				const style = window.getComputedStyle(viewportNode);
				const { m22: zoom } = new window.DOMMatrixReadOnly(style.transform);
				const changes = updates.reduce((res, update) => {
					const node = nodeInternals.get(update.id);
					if (node?.hidden) nodeInternals.set(node.id, {
						...node,
						[internalsSymbol]: {
							...node[internalsSymbol],
							handleBounds: void 0
						}
					});
					else if (node) {
						const dimensions = getDimensions(update.nodeElement);
						if (!!(dimensions.width && dimensions.height && (node.width !== dimensions.width || node.height !== dimensions.height || update.forceUpdate))) {
							nodeInternals.set(node.id, {
								...node,
								[internalsSymbol]: {
									...node[internalsSymbol],
									handleBounds: {
										source: getHandleBounds(".source", update.nodeElement, zoom, nodeOrigin),
										target: getHandleBounds(".target", update.nodeElement, zoom, nodeOrigin)
									}
								},
								...dimensions
							});
							res.push({
								id: node.id,
								type: "dimensions",
								dimensions
							});
						}
					}
					return res;
				}, []);
				updateAbsoluteNodePositions(nodeInternals, nodeOrigin);
				const nextFitViewOnInitDone = fitViewOnInitDone || fitViewOnInit && !fitViewOnInitDone && fitView(get, {
					initial: true,
					...fitViewOnInitOptions
				});
				set({
					nodeInternals: new Map(nodeInternals),
					fitViewOnInitDone: nextFitViewOnInitDone
				});
				if (changes?.length > 0) onNodesChange?.(changes);
			},
			updateNodePositions: (nodeDragItems, positionChanged = true, dragging = false) => {
				const { triggerNodeChanges } = get();
				triggerNodeChanges(nodeDragItems.map((node) => {
					const change = {
						id: node.id,
						type: "position",
						dragging
					};
					if (positionChanged) {
						change.positionAbsolute = node.positionAbsolute;
						change.position = node.position;
					}
					return change;
				}));
			},
			triggerNodeChanges: (changes) => {
				const { onNodesChange, nodeInternals, hasDefaultNodes, nodeOrigin, getNodes, elevateNodesOnSelect } = get();
				if (changes?.length) {
					if (hasDefaultNodes) set({ nodeInternals: createNodeInternals(applyNodeChanges(changes, getNodes()), nodeInternals, nodeOrigin, elevateNodesOnSelect) });
					onNodesChange?.(changes);
				}
			},
			addSelectedNodes: (selectedNodeIds) => {
				const { multiSelectionActive, edges, getNodes } = get();
				let changedNodes;
				let changedEdges = null;
				if (multiSelectionActive) changedNodes = selectedNodeIds.map((nodeId) => createSelectionChange(nodeId, true));
				else {
					changedNodes = getSelectionChanges(getNodes(), selectedNodeIds);
					changedEdges = getSelectionChanges(edges, []);
				}
				updateNodesAndEdgesSelections({
					changedNodes,
					changedEdges,
					get,
					set
				});
			},
			addSelectedEdges: (selectedEdgeIds) => {
				const { multiSelectionActive, edges, getNodes } = get();
				let changedEdges;
				let changedNodes = null;
				if (multiSelectionActive) changedEdges = selectedEdgeIds.map((edgeId) => createSelectionChange(edgeId, true));
				else {
					changedEdges = getSelectionChanges(edges, selectedEdgeIds);
					changedNodes = getSelectionChanges(getNodes(), []);
				}
				updateNodesAndEdgesSelections({
					changedNodes,
					changedEdges,
					get,
					set
				});
			},
			unselectNodesAndEdges: ({ nodes, edges } = {}) => {
				const { edges: storeEdges, getNodes } = get();
				const nodesToUnselect = nodes ? nodes : getNodes();
				const edgesToUnselect = edges ? edges : storeEdges;
				updateNodesAndEdgesSelections({
					changedNodes: nodesToUnselect.map((n) => {
						n.selected = false;
						return createSelectionChange(n.id, false);
					}),
					changedEdges: edgesToUnselect.map((edge) => createSelectionChange(edge.id, false)),
					get,
					set
				});
			},
			setMinZoom: (minZoom) => {
				const { d3Zoom, maxZoom } = get();
				d3Zoom?.scaleExtent([minZoom, maxZoom]);
				set({ minZoom });
			},
			setMaxZoom: (maxZoom) => {
				const { d3Zoom, minZoom } = get();
				d3Zoom?.scaleExtent([minZoom, maxZoom]);
				set({ maxZoom });
			},
			setTranslateExtent: (translateExtent) => {
				get().d3Zoom?.translateExtent(translateExtent);
				set({ translateExtent });
			},
			resetSelectedElements: () => {
				const { edges, getNodes } = get();
				updateNodesAndEdgesSelections({
					changedNodes: getNodes().filter((e) => e.selected).map((n) => createSelectionChange(n.id, false)),
					changedEdges: edges.filter((e) => e.selected).map((e) => createSelectionChange(e.id, false)),
					get,
					set
				});
			},
			setNodeExtent: (nodeExtent) => {
				const { nodeInternals } = get();
				nodeInternals.forEach((node) => {
					node.positionAbsolute = clampPosition(node.position, nodeExtent);
				});
				set({
					nodeExtent,
					nodeInternals: new Map(nodeInternals)
				});
			},
			panBy: (delta) => {
				const { transform, width, height, d3Zoom, d3Selection, translateExtent } = get();
				if (!d3Zoom || !d3Selection || !delta.x && !delta.y) return false;
				const nextTransform = identity.translate(transform[0] + delta.x, transform[1] + delta.y).scale(transform[2]);
				const extent = [[0, 0], [width, height]];
				const constrainedTransform = d3Zoom?.constrain()(nextTransform, extent, translateExtent);
				d3Zoom.transform(d3Selection, constrainedTransform);
				return transform[0] !== constrainedTransform.x || transform[1] !== constrainedTransform.y || transform[2] !== constrainedTransform.k;
			},
			cancelConnection: () => set({
				connectionNodeId: initialState.connectionNodeId,
				connectionHandleId: initialState.connectionHandleId,
				connectionHandleType: initialState.connectionHandleType,
				connectionStatus: initialState.connectionStatus,
				connectionStartHandle: initialState.connectionStartHandle,
				connectionEndHandle: initialState.connectionEndHandle
			}),
			reset: () => set({ ...initialState })
		}), Object.is);
		const ReactFlowProvider = ({ children }) => {
			const storeRef = (0, react.useRef)(null);
			if (!storeRef.current) storeRef.current = createRFStore();
			return react.default.createElement(Provider$1, { value: storeRef.current }, children);
		};
		ReactFlowProvider.displayName = "ReactFlowProvider";
		const Wrapper = ({ children }) => {
			if ((0, react.useContext)(StoreContext)) return react.default.createElement(react.default.Fragment, null, children);
			return react.default.createElement(ReactFlowProvider, null, children);
		};
		Wrapper.displayName = "ReactFlowWrapper";
		const defaultNodeTypes = {
			input: InputNode$1,
			default: DefaultNode$1,
			output: OutputNode$1,
			group: GroupNode
		};
		const defaultEdgeTypes = {
			default: BezierEdge,
			straight: StraightEdge,
			step: StepEdge,
			smoothstep: SmoothStepEdge,
			simplebezier: SimpleBezierEdge
		};
		const initNodeOrigin = [0, 0];
		const initSnapGrid = [15, 15];
		const initDefaultViewport = {
			x: 0,
			y: 0,
			zoom: 1
		};
		const wrapperStyle = {
			width: "100%",
			height: "100%",
			overflow: "hidden",
			position: "relative",
			zIndex: 0
		};
		const ReactFlow = (0, react.forwardRef)(({ nodes, edges, defaultNodes, defaultEdges, className, nodeTypes = defaultNodeTypes, edgeTypes = defaultEdgeTypes, onNodeClick, onEdgeClick, onInit, onMove, onMoveStart, onMoveEnd, onConnect, onConnectStart, onConnectEnd, onClickConnectStart, onClickConnectEnd, onNodeMouseEnter, onNodeMouseMove, onNodeMouseLeave, onNodeContextMenu, onNodeDoubleClick, onNodeDragStart, onNodeDrag, onNodeDragStop, onNodesDelete, onEdgesDelete, onSelectionChange, onSelectionDragStart, onSelectionDrag, onSelectionDragStop, onSelectionContextMenu, onSelectionStart, onSelectionEnd, connectionMode = ConnectionMode.Strict, connectionLineType = ConnectionLineType.Bezier, connectionLineStyle, connectionLineComponent, connectionLineContainerStyle, deleteKeyCode = "Backspace", selectionKeyCode = "Shift", selectionOnDrag = false, selectionMode = SelectionMode.Full, panActivationKeyCode = "Space", multiSelectionKeyCode = isMacOs() ? "Meta" : "Control", zoomActivationKeyCode = isMacOs() ? "Meta" : "Control", snapToGrid = false, snapGrid = initSnapGrid, onlyRenderVisibleElements = false, selectNodesOnDrag = true, nodesDraggable, nodesConnectable, nodesFocusable, nodeOrigin = initNodeOrigin, edgesFocusable, edgesUpdatable, elementsSelectable, defaultViewport = initDefaultViewport, minZoom = .5, maxZoom = 2, translateExtent = infiniteExtent, preventScrolling = true, nodeExtent, defaultMarkerColor = "#b1b1b7", zoomOnScroll = true, zoomOnPinch = true, panOnScroll = false, panOnScrollSpeed = .5, panOnScrollMode = PanOnScrollMode.Free, zoomOnDoubleClick = true, panOnDrag = true, onPaneClick, onPaneMouseEnter, onPaneMouseMove, onPaneMouseLeave, onPaneScroll, onPaneContextMenu, children, onEdgeContextMenu, onEdgeDoubleClick, onEdgeMouseEnter, onEdgeMouseMove, onEdgeMouseLeave, onEdgeUpdate, onEdgeUpdateStart, onEdgeUpdateEnd, onReconnect, onReconnectStart, onReconnectEnd, reconnectRadius = 10, edgeUpdaterRadius = 10, onNodesChange, onEdgesChange, noDragClassName = "nodrag", noWheelClassName = "nowheel", noPanClassName = "nopan", fitView = false, fitViewOptions, connectOnClick = true, attributionPosition, proOptions, defaultEdgeOptions, elevateNodesOnSelect = true, elevateEdgesOnSelect = false, disableKeyboardA11y = false, autoPanOnConnect = true, autoPanOnNodeDrag = true, connectionRadius = 20, isValidConnection, onError, style, id, nodeDragThreshold, ...rest }, ref) => {
			const rfId = id || "1";
			return react.default.createElement("div", {
				...rest,
				style: {
					...style,
					...wrapperStyle
				},
				ref,
				className: cc(["react-flow", className]),
				"data-testid": "rf__wrapper",
				id
			}, react.default.createElement(Wrapper, null, react.default.createElement(GraphView$1, {
				onInit,
				onMove,
				onMoveStart,
				onMoveEnd,
				onNodeClick,
				onEdgeClick,
				onNodeMouseEnter,
				onNodeMouseMove,
				onNodeMouseLeave,
				onNodeContextMenu,
				onNodeDoubleClick,
				nodeTypes,
				edgeTypes,
				connectionLineType,
				connectionLineStyle,
				connectionLineComponent,
				connectionLineContainerStyle,
				selectionKeyCode,
				selectionOnDrag,
				selectionMode,
				deleteKeyCode,
				multiSelectionKeyCode,
				panActivationKeyCode,
				zoomActivationKeyCode,
				onlyRenderVisibleElements,
				selectNodesOnDrag,
				defaultViewport,
				translateExtent,
				minZoom,
				maxZoom,
				preventScrolling,
				zoomOnScroll,
				zoomOnPinch,
				zoomOnDoubleClick,
				panOnScroll,
				panOnScrollSpeed,
				panOnScrollMode,
				panOnDrag,
				onPaneClick,
				onPaneMouseEnter,
				onPaneMouseMove,
				onPaneMouseLeave,
				onPaneScroll,
				onPaneContextMenu,
				onSelectionContextMenu,
				onSelectionStart,
				onSelectionEnd,
				onEdgeContextMenu,
				onEdgeDoubleClick,
				onEdgeMouseEnter,
				onEdgeMouseMove,
				onEdgeMouseLeave,
				onReconnect: onReconnect ?? onEdgeUpdate,
				onReconnectStart: onReconnectStart ?? onEdgeUpdateStart,
				onReconnectEnd: onReconnectEnd ?? onEdgeUpdateEnd,
				reconnectRadius: reconnectRadius ?? edgeUpdaterRadius,
				defaultMarkerColor,
				noDragClassName,
				noWheelClassName,
				noPanClassName,
				elevateEdgesOnSelect,
				rfId,
				disableKeyboardA11y,
				nodeOrigin,
				nodeExtent
			}), react.default.createElement(StoreUpdater, {
				nodes,
				edges,
				defaultNodes,
				defaultEdges,
				onConnect,
				onConnectStart,
				onConnectEnd,
				onClickConnectStart,
				onClickConnectEnd,
				nodesDraggable,
				nodesConnectable,
				nodesFocusable,
				edgesFocusable,
				edgesUpdatable,
				elementsSelectable,
				elevateNodesOnSelect,
				minZoom,
				maxZoom,
				nodeExtent,
				onNodesChange,
				onEdgesChange,
				snapToGrid,
				snapGrid,
				connectionMode,
				translateExtent,
				connectOnClick,
				defaultEdgeOptions,
				fitView,
				fitViewOptions,
				onNodesDelete,
				onEdgesDelete,
				onNodeDragStart,
				onNodeDrag,
				onNodeDragStop,
				onSelectionDrag,
				onSelectionDragStart,
				onSelectionDragStop,
				noPanClassName,
				nodeOrigin,
				rfId,
				autoPanOnConnect,
				autoPanOnNodeDrag,
				onError,
				connectionRadius,
				isValidConnection,
				nodeDragThreshold
			}), react.default.createElement(Wrapper$1, { onSelectionChange }), children, react.default.createElement(Attribution, {
				proOptions,
				position: attributionPosition
			}), react.default.createElement(A11yDescriptions, {
				rfId,
				disableKeyboardA11y
			})));
		});
		ReactFlow.displayName = "ReactFlow";
		const selector$1$2 = (s) => s.domNode?.querySelector(".react-flow__edgelabel-renderer");
		function EdgeLabelRenderer({ children }) {
			const edgeLabelRenderer = useStore(selector$1$2);
			if (!edgeLabelRenderer) return null;
			return (0, react_dom.createPortal)(children, edgeLabelRenderer);
		}
		//#endregion
		//#region ../../../node_modules/.pnpm/@reactflow+minimap@11.7.14__989ac20cfc0bc08d61a8741ba5f0932e/node_modules/@reactflow/minimap/dist/esm/index.mjs
		const MiniMapNode = ({ id, x, y, width, height, style, color, strokeColor, strokeWidth, className, borderRadius, shapeRendering, onClick, selected }) => {
			const { background, backgroundColor } = style || {};
			const fill = color || background || backgroundColor;
			return react.default.createElement("rect", {
				className: cc([
					"react-flow__minimap-node",
					{ selected },
					className
				]),
				x,
				y,
				rx: borderRadius,
				ry: borderRadius,
				width,
				height,
				fill,
				stroke: strokeColor,
				strokeWidth,
				shapeRendering,
				onClick: onClick ? (event) => onClick(event, id) : void 0
			});
		};
		MiniMapNode.displayName = "MiniMapNode";
		var MiniMapNode$1 = (0, react.memo)(MiniMapNode);
		const selector$1$1 = (s) => s.nodeOrigin;
		const selectorNodes = (s) => s.getNodes().filter((node) => !node.hidden && node.width && node.height);
		const getAttrFunction = (func) => func instanceof Function ? func : () => func;
		function MiniMapNodes({ nodeStrokeColor = "transparent", nodeColor = "#e2e2e2", nodeClassName = "", nodeBorderRadius = 5, nodeStrokeWidth = 2, nodeComponent: NodeComponent = MiniMapNode$1, onClick }) {
			const nodes = useStore(selectorNodes, shallow$1);
			const nodeOrigin = useStore(selector$1$1);
			const nodeColorFunc = getAttrFunction(nodeColor);
			const nodeStrokeColorFunc = getAttrFunction(nodeStrokeColor);
			const nodeClassNameFunc = getAttrFunction(nodeClassName);
			const shapeRendering = typeof window === "undefined" || !!window.chrome ? "crispEdges" : "geometricPrecision";
			return react.default.createElement(react.default.Fragment, null, nodes.map((node) => {
				const { x, y } = getNodePositionWithOrigin(node, nodeOrigin).positionAbsolute;
				return react.default.createElement(NodeComponent, {
					key: node.id,
					x,
					y,
					width: node.width,
					height: node.height,
					style: node.style,
					selected: node.selected,
					className: nodeClassNameFunc(node),
					color: nodeColorFunc(node),
					borderRadius: nodeBorderRadius,
					strokeColor: nodeStrokeColorFunc(node),
					strokeWidth: nodeStrokeWidth,
					shapeRendering,
					onClick,
					id: node.id
				});
			}));
		}
		var MiniMapNodes$1 = (0, react.memo)(MiniMapNodes);
		const defaultWidth = 200;
		const defaultHeight = 150;
		const selector$2 = (s) => {
			const nodes = s.getNodes();
			const viewBB = {
				x: -s.transform[0] / s.transform[2],
				y: -s.transform[1] / s.transform[2],
				width: s.width / s.transform[2],
				height: s.height / s.transform[2]
			};
			return {
				viewBB,
				boundingRect: nodes.length > 0 ? getBoundsOfRects(getNodesBounds(nodes, s.nodeOrigin), viewBB) : viewBB,
				rfId: s.rfId
			};
		};
		const ARIA_LABEL_KEY = "react-flow__minimap-desc";
		function MiniMap({ style, className, nodeStrokeColor = "transparent", nodeColor = "#e2e2e2", nodeClassName = "", nodeBorderRadius = 5, nodeStrokeWidth = 2, nodeComponent, maskColor = "rgb(240, 240, 240, 0.6)", maskStrokeColor = "none", maskStrokeWidth = 1, position = "bottom-right", onClick, onNodeClick, pannable = false, zoomable = false, ariaLabel = "React Flow mini map", inversePan = false, zoomStep = 10, offsetScale = 5 }) {
			const store = useStoreApi();
			const svg = (0, react.useRef)(null);
			const { boundingRect, viewBB, rfId } = useStore(selector$2, shallow$1);
			const elementWidth = style?.width ?? defaultWidth;
			const elementHeight = style?.height ?? defaultHeight;
			const scaledWidth = boundingRect.width / elementWidth;
			const scaledHeight = boundingRect.height / elementHeight;
			const viewScale = Math.max(scaledWidth, scaledHeight);
			const viewWidth = viewScale * elementWidth;
			const viewHeight = viewScale * elementHeight;
			const offset = offsetScale * viewScale;
			const x = boundingRect.x - (viewWidth - boundingRect.width) / 2 - offset;
			const y = boundingRect.y - (viewHeight - boundingRect.height) / 2 - offset;
			const width = viewWidth + offset * 2;
			const height = viewHeight + offset * 2;
			const labelledBy = `${ARIA_LABEL_KEY}-${rfId}`;
			const viewScaleRef = (0, react.useRef)(0);
			viewScaleRef.current = viewScale;
			(0, react.useEffect)(() => {
				if (svg.current) {
					const selection = select_default$1(svg.current);
					const zoomHandler = (event) => {
						const { transform, d3Selection, d3Zoom } = store.getState();
						if (event.sourceEvent.type !== "wheel" || !d3Selection || !d3Zoom) return;
						const pinchDelta = -event.sourceEvent.deltaY * (event.sourceEvent.deltaMode === 1 ? .05 : event.sourceEvent.deltaMode ? 1 : .002) * zoomStep;
						const zoom = transform[2] * Math.pow(2, pinchDelta);
						d3Zoom.scaleTo(d3Selection, zoom);
					};
					const panHandler = (event) => {
						const { transform, d3Selection, d3Zoom, translateExtent, width, height } = store.getState();
						if (event.sourceEvent.type !== "mousemove" || !d3Selection || !d3Zoom) return;
						const moveScale = viewScaleRef.current * Math.max(1, transform[2]) * (inversePan ? -1 : 1);
						const position = {
							x: transform[0] - event.sourceEvent.movementX * moveScale,
							y: transform[1] - event.sourceEvent.movementY * moveScale
						};
						const extent = [[0, 0], [width, height]];
						const nextTransform = identity.translate(position.x, position.y).scale(transform[2]);
						const constrainedTransform = d3Zoom.constrain()(nextTransform, extent, translateExtent);
						d3Zoom.transform(d3Selection, constrainedTransform);
					};
					const zoomAndPanHandler = zoom_default().on("zoom", pannable ? panHandler : null).on("zoom.wheel", zoomable ? zoomHandler : null);
					selection.call(zoomAndPanHandler);
					return () => {
						selection.on("zoom", null);
					};
				}
			}, [
				pannable,
				zoomable,
				inversePan,
				zoomStep
			]);
			const onSvgClick = onClick ? (event) => {
				const rfCoord = pointer_default(event);
				onClick(event, {
					x: rfCoord[0],
					y: rfCoord[1]
				});
			} : void 0;
			const onSvgNodeClick = onNodeClick ? (event, nodeId) => {
				onNodeClick(event, store.getState().nodeInternals.get(nodeId));
			} : void 0;
			return react.default.createElement(Panel, {
				position,
				style,
				className: cc(["react-flow__minimap", className]),
				"data-testid": "rf__minimap"
			}, react.default.createElement("svg", {
				width: elementWidth,
				height: elementHeight,
				viewBox: `${x} ${y} ${width} ${height}`,
				role: "img",
				"aria-labelledby": labelledBy,
				ref: svg,
				onClick: onSvgClick
			}, ariaLabel && react.default.createElement("title", { id: labelledBy }, ariaLabel), react.default.createElement(MiniMapNodes$1, {
				onClick: onSvgNodeClick,
				nodeColor,
				nodeStrokeColor,
				nodeBorderRadius,
				nodeClassName,
				nodeStrokeWidth,
				nodeComponent
			}), react.default.createElement("path", {
				className: "react-flow__minimap-mask",
				d: `M${x - offset},${y - offset}h${width + offset * 2}v${height + offset * 2}h${-width - offset * 2}z
        M${viewBB.x},${viewBB.y}h${viewBB.width}v${viewBB.height}h${-viewBB.width}z`,
				fill: maskColor,
				fillRule: "evenodd",
				stroke: maskStrokeColor,
				strokeWidth: maskStrokeWidth,
				pointerEvents: "none"
			})));
		}
		MiniMap.displayName = "MiniMap";
		var MiniMap$1 = (0, react.memo)(MiniMap);
		//#endregion
		//#region ../../../node_modules/.pnpm/@reactflow+controls@11.2.14_6afe7871895b06b69a783fd13a12a917/node_modules/@reactflow/controls/dist/esm/index.mjs
		function PlusIcon() {
			return react.default.createElement("svg", {
				xmlns: "http://www.w3.org/2000/svg",
				viewBox: "0 0 32 32"
			}, react.default.createElement("path", { d: "M32 18.133H18.133V32h-4.266V18.133H0v-4.266h13.867V0h4.266v13.867H32z" }));
		}
		function MinusIcon() {
			return react.default.createElement("svg", {
				xmlns: "http://www.w3.org/2000/svg",
				viewBox: "0 0 32 5"
			}, react.default.createElement("path", { d: "M0 0h32v4.2H0z" }));
		}
		function FitViewIcon() {
			return react.default.createElement("svg", {
				xmlns: "http://www.w3.org/2000/svg",
				viewBox: "0 0 32 30"
			}, react.default.createElement("path", { d: "M3.692 4.63c0-.53.4-.938.939-.938h5.215V0H4.708C2.13 0 0 2.054 0 4.63v5.216h3.692V4.631zM27.354 0h-5.2v3.692h5.17c.53 0 .984.4.984.939v5.215H32V4.631A4.624 4.624 0 0027.354 0zm.954 24.83c0 .532-.4.94-.939.94h-5.215v3.768h5.215c2.577 0 4.631-2.13 4.631-4.707v-5.139h-3.692v5.139zm-23.677.94c-.531 0-.939-.4-.939-.94v-5.138H0v5.139c0 2.577 2.13 4.707 4.708 4.707h5.138V25.77H4.631z" }));
		}
		function LockIcon() {
			return react.default.createElement("svg", {
				xmlns: "http://www.w3.org/2000/svg",
				viewBox: "0 0 25 32"
			}, react.default.createElement("path", { d: "M21.333 10.667H19.81V7.619C19.81 3.429 16.38 0 12.19 0 8 0 4.571 3.429 4.571 7.619v3.048H3.048A3.056 3.056 0 000 13.714v15.238A3.056 3.056 0 003.048 32h18.285a3.056 3.056 0 003.048-3.048V13.714a3.056 3.056 0 00-3.048-3.047zM12.19 24.533a3.056 3.056 0 01-3.047-3.047 3.056 3.056 0 013.047-3.048 3.056 3.056 0 013.048 3.048 3.056 3.056 0 01-3.048 3.047zm4.724-13.866H7.467V7.619c0-2.59 2.133-4.724 4.723-4.724 2.591 0 4.724 2.133 4.724 4.724v3.048z" }));
		}
		function UnlockIcon() {
			return react.default.createElement("svg", {
				xmlns: "http://www.w3.org/2000/svg",
				viewBox: "0 0 25 32"
			}, react.default.createElement("path", { d: "M21.333 10.667H19.81V7.619C19.81 3.429 16.38 0 12.19 0c-4.114 1.828-1.37 2.133.305 2.438 1.676.305 4.42 2.59 4.42 5.181v3.048H3.047A3.056 3.056 0 000 13.714v15.238A3.056 3.056 0 003.048 32h18.285a3.056 3.056 0 003.048-3.048V13.714a3.056 3.056 0 00-3.048-3.047zM12.19 24.533a3.056 3.056 0 01-3.047-3.047 3.056 3.056 0 013.047-3.048 3.056 3.056 0 013.048 3.048 3.056 3.056 0 01-3.048 3.047z" }));
		}
		const ControlButton = ({ children, className, ...rest }) => react.default.createElement("button", {
			type: "button",
			className: cc(["react-flow__controls-button", className]),
			...rest
		}, children);
		ControlButton.displayName = "ControlButton";
		const selector$1 = (s) => ({
			isInteractive: s.nodesDraggable || s.nodesConnectable || s.elementsSelectable,
			minZoomReached: s.transform[2] <= s.minZoom,
			maxZoomReached: s.transform[2] >= s.maxZoom
		});
		const Controls = ({ style, showZoom = true, showFitView = true, showInteractive = true, fitViewOptions, onZoomIn, onZoomOut, onFitView, onInteractiveChange, className, children, position = "bottom-left" }) => {
			const store = useStoreApi();
			const [isVisible, setIsVisible] = (0, react.useState)(false);
			const { isInteractive, minZoomReached, maxZoomReached } = useStore(selector$1, shallow$1);
			const { zoomIn, zoomOut, fitView } = useReactFlow();
			(0, react.useEffect)(() => {
				setIsVisible(true);
			}, []);
			if (!isVisible) return null;
			const onZoomInHandler = () => {
				zoomIn();
				onZoomIn?.();
			};
			const onZoomOutHandler = () => {
				zoomOut();
				onZoomOut?.();
			};
			const onFitViewHandler = () => {
				fitView(fitViewOptions);
				onFitView?.();
			};
			const onToggleInteractivity = () => {
				store.setState({
					nodesDraggable: !isInteractive,
					nodesConnectable: !isInteractive,
					elementsSelectable: !isInteractive
				});
				onInteractiveChange?.(!isInteractive);
			};
			return react.default.createElement(Panel, {
				className: cc(["react-flow__controls", className]),
				position,
				style,
				"data-testid": "rf__controls"
			}, showZoom && react.default.createElement(react.default.Fragment, null, react.default.createElement(ControlButton, {
				onClick: onZoomInHandler,
				className: "react-flow__controls-zoomin",
				title: "zoom in",
				"aria-label": "zoom in",
				disabled: maxZoomReached
			}, react.default.createElement(PlusIcon, null)), react.default.createElement(ControlButton, {
				onClick: onZoomOutHandler,
				className: "react-flow__controls-zoomout",
				title: "zoom out",
				"aria-label": "zoom out",
				disabled: minZoomReached
			}, react.default.createElement(MinusIcon, null))), showFitView && react.default.createElement(ControlButton, {
				className: "react-flow__controls-fitview",
				onClick: onFitViewHandler,
				title: "fit view",
				"aria-label": "fit view"
			}, react.default.createElement(FitViewIcon, null)), showInteractive && react.default.createElement(ControlButton, {
				className: "react-flow__controls-interactive",
				onClick: onToggleInteractivity,
				title: "toggle interactivity",
				"aria-label": "toggle interactivity"
			}, isInteractive ? react.default.createElement(UnlockIcon, null) : react.default.createElement(LockIcon, null)), children);
		};
		Controls.displayName = "Controls";
		var Controls$1 = (0, react.memo)(Controls);
		//#endregion
		//#region ../../../node_modules/.pnpm/@reactflow+background@11.3._72612c4e04c6cce507c7413760959035/node_modules/@reactflow/background/dist/esm/index.mjs
		var BackgroundVariant;
		(function(BackgroundVariant) {
			BackgroundVariant["Lines"] = "lines";
			BackgroundVariant["Dots"] = "dots";
			BackgroundVariant["Cross"] = "cross";
		})(BackgroundVariant || (BackgroundVariant = {}));
		function LinePattern({ color, dimensions, lineWidth }) {
			return react.default.createElement("path", {
				stroke: color,
				strokeWidth: lineWidth,
				d: `M${dimensions[0] / 2} 0 V${dimensions[1]} M0 ${dimensions[1] / 2} H${dimensions[0]}`
			});
		}
		function DotPattern({ color, radius }) {
			return react.default.createElement("circle", {
				cx: radius,
				cy: radius,
				r: radius,
				fill: color
			});
		}
		const defaultColor = {
			[BackgroundVariant.Dots]: "#91919a",
			[BackgroundVariant.Lines]: "#eee",
			[BackgroundVariant.Cross]: "#e2e2e2"
		};
		const defaultSize = {
			[BackgroundVariant.Dots]: 1,
			[BackgroundVariant.Lines]: 1,
			[BackgroundVariant.Cross]: 6
		};
		const selector = (s) => ({
			transform: s.transform,
			patternId: `pattern-${s.rfId}`
		});
		function Background({ id, variant = BackgroundVariant.Dots, gap = 20, size, lineWidth = 1, offset = 2, color, style, className }) {
			const ref = (0, react.useRef)(null);
			const { transform, patternId } = useStore(selector, shallow$1);
			const patternColor = color || defaultColor[variant];
			const patternSize = size || defaultSize[variant];
			const isDots = variant === BackgroundVariant.Dots;
			const isCross = variant === BackgroundVariant.Cross;
			const gapXY = Array.isArray(gap) ? gap : [gap, gap];
			const scaledGap = [gapXY[0] * transform[2] || 1, gapXY[1] * transform[2] || 1];
			const scaledSize = patternSize * transform[2];
			const patternDimensions = isCross ? [scaledSize, scaledSize] : scaledGap;
			const patternOffset = isDots ? [scaledSize / offset, scaledSize / offset] : [patternDimensions[0] / offset, patternDimensions[1] / offset];
			return react.default.createElement("svg", {
				className: cc(["react-flow__background", className]),
				style: {
					...style,
					position: "absolute",
					width: "100%",
					height: "100%",
					top: 0,
					left: 0
				},
				ref,
				"data-testid": "rf__background"
			}, react.default.createElement("pattern", {
				id: patternId + id,
				x: transform[0] % scaledGap[0],
				y: transform[1] % scaledGap[1],
				width: scaledGap[0],
				height: scaledGap[1],
				patternUnits: "userSpaceOnUse",
				patternTransform: `translate(-${patternOffset[0]},-${patternOffset[1]})`
			}, isDots ? react.default.createElement(DotPattern, {
				color: patternColor,
				radius: scaledSize / offset
			}) : react.default.createElement(LinePattern, {
				dimensions: patternDimensions,
				color: patternColor,
				lineWidth
			})), react.default.createElement("rect", {
				x: "0",
				y: "0",
				width: "100%",
				height: "100%",
				fill: `url(#${patternId + id})`
			}));
		}
		Background.displayName = "Background";
		var Background$1 = (0, react.memo)(Background);
		//#endregion
		//#region \0dsh-global-css:S:\Program\DSH\packages\client\dsh-mindgraph\src\client\reactflow.css.mjs
		const css$1 = ".react-flow{direction:ltr}.react-flow__container{width:100%;height:100%;position:absolute;top:0;left:0}.react-flow__pane{z-index:1;cursor:default}.react-flow__pane.selection{cursor:pointer}.react-flow__pane.dragging{cursor:-webkit-grabbing;cursor:grabbing}.react-flow__viewport{transform-origin:0 0;z-index:2;pointer-events:none}.react-flow__renderer{z-index:4}.react-flow__selection{z-index:6}.react-flow__nodesselection-rect:focus,.react-flow__nodesselection-rect:focus-visible{outline:none}.react-flow .react-flow__edges{pointer-events:none;overflow:visible}.react-flow__edge-path,.react-flow__connection-path{stroke:#94a3b8;stroke-width:1.5px;fill:none}.react-flow__edge.selected .react-flow__edge-path,.react-flow__edge:focus .react-flow__edge-path{stroke:#6366f1;stroke-width:2px}@media (hover:hover){.react-flow__edge:hover .react-flow__edge-path{stroke:#6366f1;stroke-width:2px}}.react-flow__connection-path{stroke:#6366f1;stroke-dasharray:6 4;stroke-width:2px}.react-flow__edge{pointer-events:visibleStroke;cursor:pointer}.react-flow__edge.animated path{stroke-dasharray:5;-webkit-animation:.5s linear infinite dashdraw;animation:.5s linear infinite dashdraw}.react-flow__edge.animated path.react-flow__edge-interaction{stroke-dasharray:none;-webkit-animation:none;animation:none}.react-flow__edge.inactive{pointer-events:none}.react-flow__edge.selected,.react-flow__edge:focus,.react-flow__edge:focus-visible{outline:none}.react-flow__edge.selected .react-flow__edge-path,.react-flow__edge:focus .react-flow__edge-path,.react-flow__edge:focus-visible .react-flow__edge-path{stroke:#555}.react-flow__edge-textwrapper{pointer-events:all}.react-flow__edge-textbg{fill:#fff}.react-flow__edge .react-flow__edge-text{pointer-events:none;-webkit-user-select:none;-moz-user-select:none;user-select:none}.react-flow__connection{pointer-events:none}.react-flow__connection .animated{stroke-dasharray:5;-webkit-animation:.5s linear infinite dashdraw;animation:.5s linear infinite dashdraw}.react-flow__connectionline{z-index:1001}.react-flow__nodes{pointer-events:none;transform-origin:0 0}.react-flow__node{-webkit-user-select:none;-moz-user-select:none;user-select:none;pointer-events:all;transform-origin:0 0;box-sizing:border-box;cursor:default;position:absolute}.react-flow__node.dragging{cursor:-webkit-grabbing;cursor:grabbing}.react-flow__nodesselection{z-index:3;transform-origin:0 0;pointer-events:none}.react-flow__nodesselection-rect{pointer-events:all;cursor:-webkit-grab;cursor:grab;position:absolute}.react-flow__handle{pointer-events:none;corner-shape:round;background:#1a192b;border:1px solid #fff;border-radius:100%;width:6px;min-width:5px;height:6px;min-height:5px;position:absolute}.react-flow__handle.connectionindicator{pointer-events:all;cursor:crosshair}.react-flow__handle-bottom{top:auto;bottom:-4px;left:50%;transform:translate(-50%)}.react-flow__handle-top{top:-4px;left:50%;transform:translate(-50%)}.react-flow__handle-left{top:50%;left:-4px;transform:translateY(-50%)}.react-flow__handle-right{top:50%;right:-4px;transform:translateY(-50%)}.react-flow__edgeupdater{cursor:move;pointer-events:all}.react-flow__panel{z-index:5;margin:15px;position:absolute}.react-flow__panel.top{top:0}.react-flow__panel.bottom{bottom:0}.react-flow__panel.left{left:0}.react-flow__panel.right{right:0}.react-flow__panel.center{left:50%;transform:translate(-50%)}.react-flow__attribution{background:#ffffff80;margin:0;padding:2px 3px;font-size:10px}.react-flow__attribution a{color:#999;text-decoration:none}@-webkit-keyframes dashdraw{0%{stroke-dashoffset:10px}}@keyframes dashdraw{0%{stroke-dashoffset:10px}}.react-flow__edgelabel-renderer{pointer-events:none;-webkit-user-select:none;-moz-user-select:none;user-select:none;width:100%;height:100%;position:absolute}.react-flow__edge.updating .react-flow__edge-path{stroke:#777}.react-flow__edge-text{font-size:10px}.react-flow__node.selectable:focus,.react-flow__node.selectable:focus-visible{outline:none}.react-flow__node-default,.react-flow__node-input,.react-flow__node-output,.react-flow__node-group{color:#222;text-align:center;background-color:#fff;border:1px solid #1a192b;border-radius:3px;width:150px;padding:10px;font-size:12px}@media (hover:hover){.react-flow__node-default.selectable:hover,.react-flow__node-input.selectable:hover,.react-flow__node-output.selectable:hover,.react-flow__node-group.selectable:hover{box-shadow:0 1px 4px 1px #00000014}}.react-flow__node-default.selectable.selected,.react-flow__node-default.selectable:focus,.react-flow__node-default.selectable:focus-visible,.react-flow__node-input.selectable.selected,.react-flow__node-input.selectable:focus,.react-flow__node-input.selectable:focus-visible,.react-flow__node-output.selectable.selected,.react-flow__node-output.selectable:focus,.react-flow__node-output.selectable:focus-visible,.react-flow__node-group.selectable.selected,.react-flow__node-group.selectable:focus,.react-flow__node-group.selectable:focus-visible{box-shadow:0 0 0 .5px var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary))}.react-flow__node-group{background-color:#f0f0f040}.react-flow__nodesselection-rect,.react-flow__selection{background:#0059dc14;border:1px dotted #0059dccc}.react-flow__nodesselection-rect:focus,.react-flow__nodesselection-rect:focus-visible,.react-flow__selection:focus,.react-flow__selection:focus-visible{outline:none}.react-flow__controls{box-shadow:0 0 2px 1px #00000014}.react-flow__controls-button{box-sizing:content-box;cursor:pointer;-webkit-user-select:none;-moz-user-select:none;user-select:none;background:#fefefe;border:none;border-bottom:1px solid #eee;justify-content:center;align-items:center;width:16px;height:16px;padding:5px;display:flex}@media (hover:hover){.react-flow__controls-button:hover{background:#f4f4f4}}.react-flow__controls-button svg{width:100%;max-width:12px;max-height:12px}.react-flow__controls-button:disabled{pointer-events:none}.react-flow__controls-button:disabled svg{fill-opacity:.4}.react-flow__minimap{background-color:#fff}.react-flow__minimap svg{display:block}.react-flow__resize-control{position:absolute}.react-flow__resize-control.left,.react-flow__resize-control.right{cursor:ew-resize}.react-flow__resize-control.top,.react-flow__resize-control.bottom{cursor:ns-resize}.react-flow__resize-control.top.left,.react-flow__resize-control.bottom.right{cursor:nwse-resize}.react-flow__resize-control.bottom.left,.react-flow__resize-control.top.right{cursor:nesw-resize}.react-flow__resize-control.handle{background-color:#3367d9;border:1px solid #fff;border-radius:1px;width:4px;height:4px;transform:translate(-50%,-50%)}.react-flow__resize-control.handle.left{top:50%;left:0}.react-flow__resize-control.handle.right{top:50%;left:100%}.react-flow__resize-control.handle.top{top:0;left:50%}.react-flow__resize-control.handle.bottom{top:100%;left:50%}.react-flow__resize-control.handle.top.left,.react-flow__resize-control.handle.bottom.left{left:0}.react-flow__resize-control.handle.top.right,.react-flow__resize-control.handle.bottom.right{left:100%}.react-flow__resize-control.line{border:0 solid #3367d9}.react-flow__resize-control.line.left,.react-flow__resize-control.line.right{width:1px;height:100%;top:0;transform:translate(-50%)}.react-flow__resize-control.line.left{border-left-width:1px;left:0}.react-flow__resize-control.line.right{border-right-width:1px;left:100%}.react-flow__resize-control.line.top,.react-flow__resize-control.line.bottom{width:100%;height:1px;left:0;transform:translateY(-50%)}.react-flow__resize-control.line.top{border-top-width:1px;top:0}.react-flow__resize-control.line.bottom{border-bottom-width:1px;top:100%}";
		const tagId$1 = "dsh-plugin-mindgraph/reactflow.css";
		if (typeof document !== "undefined" && document.querySelector("style[data-plugin-css=" + JSON.stringify(tagId$1) + "]") === null) {
			const tag = document.createElement("style");
			tag.dataset.plugin = "dsh-plugin-mindgraph";
			tag.dataset.pluginCss = tagId$1;
			tag.textContent = css$1;
			document.head.appendChild(tag);
		}
		//#endregion
		//#region \0dsh-global-css:S:\Program\DSH\packages\client\dsh-mindgraph\src\client\styles.css.mjs
		const css = ".mg-root{background:var(--dsw-alias-bg-base,#151517);width:100%;height:100%;min-height:0;color:var(--dsw-alias-label-primary,#f9fafb);--mg-node-shadow:0 1px 2px #0f172a0f, 0 4px 16px #0f172a14;--mg-node-shadow-hover:0 6px 24px #679efe29, 0 1px 3px #0f172a0f;--mg-node-shadow-selected:0 8px 28px #679efe2e;font-family:var(--dsw-font-family,var(--dsh-font,\"Segoe UI\", system-ui, sans-serif));flex-direction:column;display:flex;position:relative}.mg-canvas{flex:1;min-height:0;position:relative}[data-conversation-scroll]:has(.mg-root)>[data-composer-seat]{background:0 0}[data-conversation-scroll]:has(.mg-root) [data-composer-dock]{position:relative}[data-conversation-scroll]:has(.mg-root) [data-composer-dock]:before{content:\"\";z-index:-1;pointer-events:none;border-radius:calc(var(--dsw-radius-sm) + 2px);background:var(--dsw-menu-surface-fill,#303136a3);backdrop-filter:var(--dsw-menu-backdrop-filter,blur(14px) saturate(130%));position:absolute;inset:2px -2px -2px}.mg-error{background:color-mix(in srgb, var(--dsw-alias-state-error-primary,#f25a5a) 12%, transparent);color:var(--dsw-alias-state-error-primary,#f25a5a);padding:8px 16px;font-size:13px}.mg-node{box-sizing:border-box;border:.5px solid var(--dsw-alias-border-l1,#ffffff0f);border-radius:calc(var(--dsw-radius-xl) * 2);--mg-card-bg:var(--dsw-alias-bg-layer-2,#272729);background:var(--mg-card-bg);--dsh-scrollbar-thumb:var(--dsw-alias-scrollbar-bg-l2);--dsh-scrollbar-thumb-hover:var(--dsw-alias-scrollbar-hover-l2);min-width:240px;box-shadow:var(--mg-node-shadow);font-size:13px;transition:border-color .15s,box-shadow .15s;position:relative;overflow:visible}@media (hover:hover){.mg-node:hover{border-color:var(--dsw-alias-state-business-tertiary,#34415b)}}.mg-node-selected{border-color:var(--dsw-alias-state-business-primary,#679efe);box-shadow:0 0 0 3px color-mix(in srgb, var(--dsw-alias-state-business-primary,#679efe) 25%, transparent)}.mg-node.mg-node-mainline{border-color:color-mix(in srgb, var(--dsw-alias-state-business-primary,#679efe) 62%, var(--dsw-alias-border-l1,#ffffff0f));--mg-card-bg:color-mix(in srgb, var(--dsw-alias-state-business-primary,#679efe) 12%, var(--dsw-specific-input-major,#2c2c2e));background:var(--mg-card-bg)}.mg-node.mg-node-readonly,.mg-node.mg-node-readonly .mg-node-markdown{cursor:default}.mg-node.mg-node-readonly.mg-node-mainline{border:3px solid var(--dsw-alias-state-business-primary,#679efe);--mg-card-bg:var(--dsw-alias-bg-layer-2,#272729);background:var(--mg-card-bg)}.mg-node.mg-node-readonly:not(.mg-node-mainline){border:3px solid color-mix(in srgb, var(--dsw-alias-label-secondary,#c7cbd1) 55%, transparent);--mg-card-bg:var(--dsw-alias-bg-layer-2,#272729);background:var(--mg-card-bg)}.mg-node.mg-node-flash{animation:2.6s ease-out mg-node-flash-pulse}@keyframes mg-node-flash-pulse{0%,to{box-shadow:none}12%{box-shadow:0 0 0 3px color-mix(in srgb, var(--dsw-alias-state-business-primary,#679efe) 70%, transparent)}60%{box-shadow:0 0 0 3px color-mix(in srgb, var(--dsw-alias-state-business-primary,#679efe) 15%, transparent)}}.mg-para.mg-highlight,.mg-para-list.mg-highlight{background:color-mix(in srgb, var(--dsw-alias-state-business-primary,#679efe) 16%, transparent);border-radius:3px}.mg-node-question-head.mg-highlight .mg-node-question-bubble{box-shadow:0 0 0 2px color-mix(in srgb, var(--dsw-alias-state-business-primary,#679efe) 32%, transparent)}.mg-node-ai{background:var(--mg-card-bg);border-color:color-mix(in srgb, var(--dsw-alias-state-business-primary,#679efe) 28%, var(--dsw-alias-border-l1,#ffffff0f))}.mg-node-body{-webkit-user-select:none;user-select:none}.mg-node-markdown{-webkit-user-select:text;user-select:text}.mg-node-markdown.mg-markdown-frozen{-webkit-user-select:none;user-select:none}.mg-node-markdown.mg-markdown-drag{-webkit-user-select:none;user-select:none;cursor:move}.mg-root.mg-pan-mode .react-flow__pane,.mg-root.mg-pan-mode .react-flow__node:not(.dragging){cursor:-webkit-grab;cursor:grab}.mg-root.mg-pan-mode .react-flow__pane.dragging,.mg-root.mg-pan-mode .react-flow__node.dragging{cursor:-webkit-grabbing;cursor:grabbing}.mg-root.mg-pan-mode.mg-alt-pan .react-flow__pane,.mg-root.mg-pan-mode.mg-alt-pan .react-flow__node:not(.dragging){cursor:ns-resize}.mg-root.mg-pan-mode.mg-shift-pan .react-flow__pane,.mg-root.mg-pan-mode.mg-shift-pan .react-flow__node:not(.dragging){cursor:ew-resize}.mg-node-body .mg-handle-p,.mg-node .mg-node-resize{-webkit-user-select:none;user-select:none}.mg-node-resize{border-left:.5px solid var(--dsw-alias-border-l1,#ffffff0f);width:16px;height:26px;color:var(--dsw-alias-label-tertiary,#adb2b8);cursor:ew-resize;user-select:none;flex:none;justify-content:center;align-items:center;margin-left:2px;display:inline-flex}.mg-node-resize:before{content:\"\";corner-shape:round;background:currentColor;border-radius:1px;width:2px;height:2px;box-shadow:0 -5px,0 5px}@media (hover:hover){.mg-node-resize:hover{color:var(--dsw-alias-label-secondary,#cfd3d6)}}.mg-node-actions{top:calc(-20px - var(--mg-node-frame,.5px));right:calc(20px - var(--mg-node-frame,.5px));border-radius:var(--dsw-radius-xl);background:var(--dsw-alias-bg-layer-1,#232324);box-shadow:var(--dsw-elevation-soft);z-index:7;opacity:0;pointer-events:none;align-items:center;gap:2px;padding:3px;transition:opacity .15s;display:flex;position:absolute}@media (hover:hover){.mg-node:hover .mg-node-actions{opacity:1;pointer-events:auto}}.mg-node:focus-within .mg-node-actions,.mg-node:has(.mg-node-settings) .mg-node-actions,.mg-node-actions-open{opacity:1;pointer-events:auto}.mg-node-action{border-radius:calc(var(--dsw-radius-xl) - 3px);width:26px;height:26px;color:var(--dsw-alias-label-secondary,#c7cbd1);cursor:pointer;background:0 0;border:none;justify-content:center;align-items:center;padding:0;transition:background .15s,color .15s;display:inline-flex}@media (hover:hover){.mg-node-action:hover{background:var(--dsw-alias-interactive-bg-hover,#ffffff14);color:var(--dsw-alias-label-primary,#f9fafb)}}.mg-node-action-on{background:var(--dsw-alias-state-business-tertiary,#ffffff14);color:var(--dsw-alias-state-business-primary,#679efe)}.mg-node-actions-open{opacity:1;pointer-events:auto}.mg-node-settings{top:calc(20px - var(--mg-node-frame,.5px));right:calc(20px - var(--mg-node-frame,.5px));z-index:10;box-sizing:border-box;width:236px;color:var(--dsw-alias-label-primary,#f9fafb);transform:scale(calc(1 / var(--mg-node-zoom,1)));transform-origin:100% 0;flex-direction:column;gap:10px;padding:12px;font-size:12px;display:flex;position:absolute}.react-flow__node:has(>.mg-node>.mg-node-settings){z-index:1100!important}.mg-node-settings-title{color:var(--dsw-alias-label-tertiary,#adb2b8);font-size:12px;font-weight:500}.mg-node-settings-field{align-items:center;gap:8px;min-height:22px;display:flex}.mg-node-settings-label{min-width:0;color:var(--dsw-alias-label-secondary,#c7cbd1);flex:1}.mg-node-swatches{gap:6px;display:flex}.mg-node-swatch{border-radius:var(--dsw-radius-sm);width:20px;height:20px;box-shadow:inset 0 0 0 1px var(--dsw-alias-border-l2,#ffffff1f);cursor:pointer;border:none;padding:0;transition:box-shadow .12s,transform .12s}@media (hover:hover){.mg-node-swatch:hover{transform:scale(1.08)}}.mg-node-swatch:focus-visible{outline:1.5px solid var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary,#679efe));outline-offset:2px}.mg-node-swatch-active{box-shadow:inset 0 0 0 1px var(--dsw-alias-border-l2,#ffffff1f), 0 0 0 2px var(--dsw-alias-state-business-primary,#679efe)}.mg-node-font-range{min-width:0;height:18px;accent-color:var(--dsw-alias-state-business-primary,#679efe);cursor:pointer;flex:1}.mg-node-settings-value{text-align:right;min-width:28px;color:var(--dsw-alias-label-secondary,#c7cbd1);font-variant-numeric:tabular-nums;font-size:12px}.mg-node-settings-footer{border-top:.5px solid var(--dsw-alias-border-l1,#ffffff0f);justify-content:space-between;align-items:center;gap:8px;padding-top:10px;display:flex}.mg-node-settings-link{color:var(--dsw-alias-label-secondary,#c7cbd1);font:inherit;cursor:pointer;background:0 0;border:none;padding:0;font-size:12px;line-height:18px;transition:color .15s}@media (hover:hover){.mg-node-settings-link:hover{color:var(--dsw-alias-label-primary,#f9fafb)}}.mg-node-settings-link:focus-visible{outline:1.5px solid var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary,#679efe));outline-offset:2px;border-radius:2px}.mg-node-settings-link:disabled{opacity:.6;cursor:default}.mg-node-settings-link-danger{color:var(--dsw-alias-state-error-primary,#f25a5a)}@media (hover:hover){.mg-node-settings-link-danger:hover{color:var(--dsw-alias-state-error-primary,#f25a5a);opacity:.75}}.mg-node-settings-status{color:var(--dsw-alias-label-tertiary,#adb2b8);font-size:11px;line-height:16px}.mg-node-settings-status[data-tone=failed]{color:var(--dsw-alias-state-error-primary,#f25a5a)}.mg-node-header{user-select:none;box-sizing:border-box;align-items:center;gap:6px;width:100%;padding:12px 14px 6px;display:flex}.mg-node-chip{letter-spacing:.2px;color:var(--dsw-alias-state-business-primary,#679efe);background:color-mix(in srgb, var(--dsw-alias-state-business-primary,#679efe) 6%, transparent);corner-shape:round;white-space:nowrap;text-overflow:ellipsis;border-radius:999px;align-items:center;gap:4px;padding:1px 6px;font-size:10px;font-weight:600;display:inline-flex;overflow:hidden}.mg-node-label{min-width:0;font-family:var(--mg-font-mono,ui-monospace, SFMono-Regular, Menlo, Consolas, monospace);letter-spacing:.3px;color:var(--dsw-alias-label-tertiary,#adb2b8);text-overflow:ellipsis;white-space:nowrap;flex:1;font-size:9px;font-weight:600;overflow:hidden}.mg-node-label-input{border:none;border-bottom:1.5px solid var(--dsw-alias-state-business-tertiary,#34415b);color:var(--dsw-alias-state-business-primary,#679efe);letter-spacing:.08em;text-transform:uppercase;background:0 0;border-radius:0;outline:none;flex:1;padding:1px 4px;font-family:inherit;font-size:10px;font-weight:700}.mg-node-btn{border-radius:var(--dsw-radius-sm);height:24px;color:var(--dsw-alias-label-secondary,#cfd3d6);cursor:pointer;background:0 0;border:none;justify-content:center;align-items:center;padding:0 10px;font-size:11px;font-weight:600;transition:background .15s,color .15s;display:inline-flex}@media (hover:hover){.mg-node-btn:hover{background:var(--dsw-alias-interactive-bg-hover,#ffffff14);color:var(--dsw-alias-label-primary,#f9fafb)}}.mg-node-edit{color:var(--dsw-alias-state-business-primary,#679efe);background:var(--dsw-alias-interactive-bg-hover,#ffffff14)}@media (hover:hover){.mg-node-edit:hover{background:color-mix(in srgb, var(--dsw-alias-state-business-primary,#679efe) 12%, transparent)}}.mg-node-btn-icon{width:14px;height:14px}.mg-node-body{min-height:calc(1.6em + 12px);padding:12px 20px;position:relative;overflow:visible}.mg-node-mainline .mg-node-body{padding:12px 20px 4px}.mg-node-ai .mg-node-body{padding:20px 20px 4px}.mg-node-body:has(.mg-node-question-head){padding-top:20px}.mg-node-markdown p{color:var(--dsw-alias-label-secondary,#cfd3d6);overflow-wrap:anywhere;margin:0 0 12px;line-height:1.6}.mg-node-markdown h1,.mg-node-markdown h2,.mg-node-markdown h3,.mg-node-markdown h4,.mg-node-markdown h5,.mg-node-markdown h6{color:var(--dsw-alias-label-primary,#f9fafb);margin:8px 0;line-height:1.35}.mg-node-markdown h1{font-size:20px}.mg-node-markdown h2{font-size:17px}.mg-node-markdown h3{font-size:15px}.mg-node-markdown h4,.mg-node-markdown h5,.mg-node-markdown h6{font-size:13px}.mg-node-markdown ul,.mg-node-markdown ol{color:var(--dsw-alias-label-secondary,#cfd3d6);margin:8px 0;padding-left:20px}.mg-node-markdown li{margin:4px 0;line-height:1.6}.mg-node-markdown strong{color:var(--dsw-alias-label-primary,#f9fafb);font-weight:600}.mg-node-markdown code{background:var(--dsw-alias-markdown-inline-code,#2c2c2e);border:.5px solid var(--dsw-alias-border-l1,#ffffff0f);color:var(--dsw-alias-state-business-primary,#679efe);border-radius:4px;padding:1px 5px;font-family:Cascadia Code,Consolas,monospace;font-size:12px}.mg-node-markdown pre{border-radius:var(--dsw-radius-sm);background:var(--dsw-alias-markdown-code-block,#1b1b1c);border:.5px solid color-mix(in srgb, var(--dsw-alias-border-l1,#ffffff0f) 50%, transparent);margin:8px 0;padding:10px 12px;overflow-x:auto}.mg-node-markdown pre code{color:var(--dsw-alias-label-primary,#f9fafb);background:0 0;border:none;padding:0}.mg-node-markdown code:has(>button){font-family:var(--dsw-font-family,var(--dsh-font,\"Segoe UI\", system-ui, sans-serif));font-size:inherit;color:var(--dsw-alias-state-business-primary,#679efe);background:0 0;border:none;padding:0}.mg-node-markdown code>button{border-radius:var(--dsw-radius-sm);-webkit-box-decoration-break:clone;box-decoration-break:clone;font:inherit;font-weight:inherit;color:var(--dsw-alias-state-business-primary,#679efe);vertical-align:baseline;cursor:pointer;background:0 0;border:none;margin:0;padding:0 4px;text-decoration:none}.mg-node-markdown code>button:focus-visible{outline:none}@media (hover:hover){.mg-node-markdown code>button:hover{background:var(--dsw-alias-state-business-tertiary,#34415b);text-decoration:none}}.mg-node-markdown hr{border:none;border-top:.5px solid var(--dsw-alias-border-l1,#ffffff0f);margin:10px 0}.mg-node-markdown blockquote{border-left:3px solid var(--dsw-alias-state-business-primary,#679efe);color:var(--dsw-alias-label-secondary,#cfd3d6);margin:8px 0 12px;padding:2px 0 2px 14px}.mg-node-markdown blockquote>:last-child{margin-bottom:0}.mg-node-question-head{--dsw-specific-bubble:var(--dsw-specific-bubble-highlight);margin:calc(-1 * var(--mg-node-frame,.5px)) calc(-1 * var(--mg-node-frame,.5px)) 12px 0;flex-direction:column;align-items:flex-end;gap:2px;display:flex}.mg-node-question-bubble{max-width:calc(100% - 24px)}.mg-node-question-text{-webkit-line-clamp:2;overflow-wrap:anywhere;-webkit-box-orient:vertical;display:-webkit-box;overflow:hidden}.mg-node-question-head[data-open] .mg-node-question-text{-webkit-line-clamp:unset;display:block;overflow:visible}.mg-node-question-toggle{color:var(--dsw-alias-label-tertiary,#adb2b8);font:inherit;font-size:var(--dsh-content-font-size-secondary,13px);cursor:pointer;background:0 0;border:none;padding:0;line-height:18px}@media (hover:hover){.mg-node-question-toggle:hover{color:var(--dsw-alias-label-secondary,#cfd3d6)}}.mg-node-question-toggle:focus-visible{outline:1.5px solid var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary,#679efe));outline-offset:2px;border-radius:3px}.mg-node-process{margin:0 0 10px}.mg-node-process-body{overscroll-behavior-y:auto;scrollbar-gutter:stable;flex-direction:column;gap:2px;max-height:min(240px,32vh);padding:2px 0;display:flex;overflow-y:auto}.mg-node-process-fade-top{mask-image:linear-gradient(#0000 0,#000 16px 100%)}.mg-node-process-fade-bottom{mask-image:linear-gradient(#000 0 calc(100% - 16px),#0000 100%)}.mg-node-process-fade-top.mg-node-process-fade-bottom{mask-image:linear-gradient(#0000 0,#000 16px calc(100% - 16px),#0000 100%)}.mg-node-reasoning{margin:0}.mg-node-reasoning-disclosure{width:100%}.mg-node-reasoning-title{font-weight:400}.mg-node-reasoning-sep{background:var(--dsw-alias-label-caption,#6b7280);border-radius:1px;flex:none;width:2px;height:2px;margin:0 8px}.mg-node-reasoning-summary,.mg-node-tool-name,.mg-node-tool-error{min-width:0;color:var(--dsw-alias-label-tertiary,#adb2b8);font-size:var(--dsh-content-font-size-secondary,13px);line-height:calc(20px + var(--dsh-content-font-delta-secondary,0px));text-overflow:ellipsis;white-space:nowrap;overflow:hidden}.mg-node-reasoning-summary[data-streaming]{mask-image:linear-gradient(90deg,#000 calc(100% - 48px),#0000)}.mg-node-reasoning-body{padding:4px 0 4px calc(22px + var(--dsh-content-font-delta,0px));min-width:0}.mg-node-tool{margin:0}.mg-node-tool-error{color:var(--dsw-alias-state-error-primary,#f25a5a)}.mg-node-tool-card{margin:4px 0 6px}.mg-node-tool-card>[data-read],.mg-node-tool-card>[data-terminal]{margin:0}.mg-node-tool-body{border:.5px solid var(--dsw-alias-border-l1,#ffffff1a);border-radius:var(--dsw-radius-lg);background:var(--dsw-alias-markdown-code-block,#1b1b1c);color:var(--dsw-alias-label-secondary,#cfd3d6);font:var(--dsw-font-markdown-code-block-small,12px/1.5 \"Cascadia Code\", Consolas, monospace);white-space:pre-wrap;overflow-wrap:anywhere;margin:4px 0 6px;padding:8px 12px}.mg-node-thinking{min-height:26px;color:var(--dsw-alias-label-secondary,#cfd3d6);align-items:center;gap:8px;font-size:12px;animation:1.6s ease-in-out infinite mg-pulse;display:flex}.mg-node-thinking-dot{corner-shape:round;background:var(--dsw-alias-state-business-primary,#679efe);border-radius:50%;flex-shrink:0;width:8px;height:8px;animation:1.2s ease-in-out infinite mg-thinking-blink}@keyframes mg-thinking-blink{0%,to{opacity:.35;transform:scale(.85)}50%{opacity:1;transform:scale(1.1)}}.mg-node-markdown a{color:var(--dsw-alias-state-business-primary,#679efe);text-underline-offset:2px;text-decoration:underline}.mg-node-markdown table{border-collapse:separate;border-spacing:0;width:100%;color:var(--dsw-alias-label-secondary,#cfd3d6);border-radius:var(--dsw-radius-sm);border:1px solid var(--dsw-alias-table-border,#3c3c3d);margin:8px 0 12px;font-size:12.5px;line-height:1.5;display:table;overflow:hidden}.mg-node-markdown table th{background:var(--dsw-alias-bg-layer-2,#2c2c2e);color:var(--dsw-alias-label-primary,#f9fafb);text-align:left;border-right:.5px solid var(--dsw-alias-border-l1,#ffffff0f);border-bottom:.5px solid var(--dsw-alias-border-l1,#ffffff0f);padding:8px 12px;font-weight:600}.mg-node-markdown table th:last-child{border-right:none}.mg-node-markdown table td{border-right:.5px solid var(--dsw-alias-border-l1,#ffffff0f);border-bottom:.5px solid var(--dsw-alias-border-l1,#ffffff0f);vertical-align:top;padding:7px 12px}.mg-node-markdown table th:first-child,.mg-node-markdown table td:first-child{padding-left:12px}.mg-node-markdown table tr:last-child td{border-bottom:none}.mg-node-markdown table td:last-child{border-right:none}@media (hover:hover){.mg-node-markdown table tbody tr:hover{background:var(--dsw-alias-bg-bridge,#1f2022)}}.mg-para-table .mg-table-wrap{max-width:100%;overflow-x:auto}.mg-node-textarea{box-sizing:border-box;border:1.5px solid var(--dsw-alias-state-business-tertiary,#34415b);border-radius:var(--dsw-radius-sm);background:var(--dsw-alias-bg-base,#151517);width:100%;color:var(--dsw-alias-label-primary,#f9fafb);resize:vertical;-webkit-user-select:text;user-select:text;outline:none;margin:8px 0;padding:8px;font-family:inherit;font-size:13px;line-height:1.6;overflow-y:auto}.mg-node-textarea:focus{border-color:var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary,#679efe));box-shadow:0 0 0 2px color-mix(in srgb, var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary,#679efe)) 18%, transparent)}.mg-handle{pointer-events:all;transition:opacity .15s,transform .15s}.mg-para{position:relative}.mg-handle-p{opacity:0;cursor:crosshair;z-index:4;border-radius:0;transition:opacity .15s;position:absolute;top:50%;transform:translateY(-50%);background:0 0!important;border:none!important;width:32px!important;height:32px!important;margin:0!important}.mg-handle-p-left{left:calc(-36px - var(--mg-node-frame,0px) / 2)!important}.mg-handle-p-right{right:calc(-36px - var(--mg-node-frame,0px) / 2)!important}@media (hover:hover){.mg-handle-p:hover{opacity:1!important}}.mg-handle-p-on{opacity:1!important}@media (hover:hover){.mg-para:hover .mg-handle-p{opacity:1!important}}.mg-handle-p-dot{box-sizing:border-box;border:2px solid var(--dsw-alias-state-business-primary,#679efe);corner-shape:round;background:var(--mg-card-bg,var(--dsw-alias-bg-layer-2,#272729));width:10px;height:10px;box-shadow:none;pointer-events:none;border-radius:50%;transition:transform .15s,background-color .15s,box-shadow .15s;position:absolute;top:50%;left:50%;transform:translate(-50%,-50%)scale(0)}@media (hover:hover){.mg-para:hover .mg-handle-p-dot{transform:translate(-50%,-50%)scale(1)}}.mg-handle-p-on .mg-handle-p-dot{transform:translate(-50%,-50%)scale(1)}@media (hover:hover){.mg-handle-p:hover .mg-handle-p-dot{background:var(--dsw-alias-state-business-primary,#679efe);box-shadow:0 0 0 3px color-mix(in srgb, var(--dsw-alias-state-business-primary,#679efe) 18%, transparent)}}.mg-handle-top{box-sizing:border-box;corner-shape:round;opacity:0;box-shadow:none;border-radius:50%;transition:opacity .15s,transform .15s,background-color .15s;transform:translate(-50%);top:calc(-5.5px - var(--mg-node-frame,0px) / 2)!important;border:2px solid var(--dsw-alias-state-business-primary,#679efe)!important;background:var(--mg-card-bg,var(--dsw-alias-bg-layer-2,#272729))!important;width:11px!important;height:11px!important}@media (hover:hover){.mg-node:hover .mg-handle-top{opacity:1!important}.mg-handle-top:hover{transform:translate(-50%)scale(1.12);background:var(--dsw-alias-state-business-primary,#679efe)!important}}.mg-handle-bottom{box-sizing:border-box;corner-shape:round;opacity:0;box-shadow:none;border-radius:50%;transition:opacity .15s,transform .15s,background-color .15s;transform:translate(-50%);bottom:calc(-5.5px - var(--mg-node-frame,0px) / 2)!important;border:2px solid var(--dsw-alias-state-business-primary,#679efe)!important;background:var(--mg-card-bg,var(--dsw-alias-bg-layer-2,#272729))!important;width:11px!important;height:11px!important}@media (hover:hover){.mg-node:hover .mg-handle-bottom{opacity:1!important}.mg-handle-bottom:hover{transform:translate(-50%)scale(1.12);background:var(--dsw-alias-state-business-primary,#679efe)!important}}.mg-root.mg-ctrl-mode .mg-handle-p,.mg-root.mg-space-mode .mg-handle-p,.mg-root.mg-ctrl-mode .mg-handle-top,.mg-root.mg-space-mode .mg-handle-top,.mg-root.mg-ctrl-mode .mg-handle-bottom,.mg-root.mg-space-mode .mg-handle-bottom{opacity:0!important;pointer-events:none!important}.mg-canvas .react-flow__controls{bottom:calc(var(--dsh-composer-height,126px) + 16px);box-sizing:border-box;border-radius:var(--dsw-radius-lg);background:var(--dsw-menu-surface-fill,#303136a3);backdrop-filter:var(--dsw-menu-backdrop-filter,blur(40px) saturate(150%));--dsw-elevation-stroke-color:var(--dsw-alias-border-l1);box-shadow:var(--dsw-elevation-prominent);border:0;flex-direction:column;gap:2px;padding:4px;display:flex}.mg-canvas .react-flow__controls-button{box-sizing:border-box;border-radius:var(--dsw-radius-md);width:34px;height:34px;color:var(--dsw-alias-label-secondary,#cfd3d6);background:0 0;border:none;padding:0;transition:background .15s,color .15s}.mg-canvas .react-flow__controls-button svg{fill:currentColor;width:16px;height:16px}@media (hover:hover){.mg-canvas .react-flow__controls-button:hover{background:var(--dsw-alias-interactive-bg-hover,#ffffff14);color:var(--dsw-alias-label-primary,#f9fafb)}}.mg-canvas .react-flow__controls-button:disabled{opacity:.45;cursor:not-allowed}.mg-canvas .react-flow__minimap{box-sizing:border-box;border-radius:var(--dsw-radius-lg);background:var(--dsw-menu-surface-fill,#303136a3);backdrop-filter:blur(14px)saturate(130%);--dsw-elevation-stroke-color:var(--dsw-alias-border-l1);box-shadow:var(--dsw-elevation-prominent);opacity:.7;border:0;margin:0;transition:opacity .15s,backdrop-filter .15s;position:relative;overflow:hidden}@media (hover:hover){.mg-canvas .react-flow__minimap:hover{backdrop-filter:blur(40px)saturate(150%);opacity:1}}.mg-minimap-wrap{right:16px;bottom:calc(var(--dsh-composer-height,126px) + 16px);z-index:6;width:200px;height:150px;transition:transform .25s cubic-bezier(.33,1,.68,1);position:absolute}.mg-minimap-wrap.mg-collapsed{transform:translate(calc(100% - 22px))}@media (hover:hover){.mg-minimap-wrap.mg-collapsed:hover{transform:translate(0)}}.mg-minimap-collapse{z-index:6;border-radius:var(--dsw-radius-md);background:var(--dsw-menu-surface-fill,#303136a3);backdrop-filter:blur(14px)saturate(130%);width:28px;height:28px;color:var(--dsw-alias-label-tertiary,#adb2b8);cursor:pointer;--dsw-elevation-stroke-color:var(--dsw-alias-border-l1);box-shadow:var(--dsw-elevation-prominent);border:0;justify-content:center;align-items:center;padding:0;transition:color .15s,background .15s,opacity .15s;display:flex;position:absolute;top:4px;left:4px}.mg-minimap-collapse svg{display:block}@media (hover:hover){.mg-minimap-collapse:hover{background:var(--dsw-alias-interactive-bg-hover,#ffffff14);color:var(--dsw-alias-label-primary,#f9fafb)}}.mg-minimap-collapse:focus-visible{outline:1.5px solid var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary,#679efe));outline-offset:2px}.mg-canvas .react-flow__minimap svg{display:block}.mg-canvas .react-flow__minimap-node{opacity:.35;transition:opacity .15s}@media (hover:hover){.mg-canvas .react-flow__minimap:hover .react-flow__minimap-node{opacity:1}}.mg-canvas .react-flow__minimap-mask{opacity:.35;transition:opacity .15s}@media (hover:hover){.mg-canvas .react-flow__minimap:hover .react-flow__minimap-mask{opacity:1}}.mg-canvas .react-flow__attribution{display:none}.mg-toolbar-panel{z-index:20}.mg-toolbar{box-sizing:border-box;border-radius:var(--dsw-radius-lg);background:var(--dsw-menu-surface-fill,#303136a3);width:122px;backdrop-filter:var(--dsw-menu-backdrop-filter,blur(40px) saturate(150%));--dsw-elevation-stroke-color:var(--dsw-alias-border-l1);box-shadow:var(--dsw-elevation-prominent);border:0;flex-direction:column;gap:0;padding:4px;transition:width .25s cubic-bezier(.33,1,.68,1);display:flex;overflow:hidden}.mg-toolbar-collapsed{width:42px;padding:4px}.mg-toolbar-brand{white-space:nowrap;align-items:center;gap:8px;margin-bottom:2px;padding:4px;display:flex;overflow:hidden}.mg-toolbar-logo{border-radius:var(--dsw-radius-sm);background:var(--dsw-alias-state-business-primary,#679efe);color:#fff;flex-shrink:0;justify-content:center;align-items:center;width:26px;height:26px;display:flex}.mg-toolbar-title{letter-spacing:.2px;color:var(--dsw-alias-label-primary,#f9fafb);font-size:13px;font-weight:700;transition:opacity .25s}.mg-toolbar-collapsed .mg-toolbar-brand{justify-content:flex-start;padding:4px}.mg-toolbar-collapsed .mg-toolbar-title{opacity:0}.mg-toolbar-separator{background:var(--dsw-alias-border-l2,#ffffff14);flex-shrink:0;height:.5px;margin:2px 8px}.mg-toolbar-buttons{flex-direction:column;gap:0;display:flex}.mg-toolbar-btn{border-radius:var(--dsw-radius-md);width:100%;min-height:34px;color:var(--dsw-alias-label-primary,#f9fafb);text-align:left;cursor:pointer;white-space:nowrap;background:0 0;border:none;align-items:center;gap:8px;padding:6px;font-size:14px;line-height:22px;transition:background .15s,color .15s;display:flex}@media (hover:hover){.mg-toolbar-btn:hover{background:var(--dsw-alias-interactive-bg-hover,#ffffff14)}}.mg-toolbar-btn:disabled{opacity:.45;pointer-events:none}.mg-toolbar-btn-icon{width:22px;height:22px;color:var(--dsw-alias-menu-icon);flex-shrink:0;justify-content:center;align-items:center;display:flex}.mg-toolbar-btn-label{text-overflow:ellipsis;min-width:0;transition:opacity .25s;overflow:hidden}.mg-toolbar-collapsed .mg-toolbar-btn-label{opacity:0}.mg-toolbar-collapsed .mg-toolbar-btn{justify-content:flex-start;padding:6px}.mg-toolbar-btn-indigo{color:var(--dsw-alias-state-business-primary,#679efe);background:0 0}@media (hover:hover){.mg-toolbar-btn-indigo:hover{background:var(--dsw-alias-state-business-tertiary,#ffffff14)}}.mg-toolbar-btn-amber{color:#f59e0b;background:0 0}@media (hover:hover){.mg-toolbar-btn-amber:hover{background:#f59e0b24}}.mg-toolbar-btn-red{color:var(--dsw-alias-state-error-primary,#f25a5a);background:0 0}.mg-toolbar-btn-red .mg-toolbar-btn-icon{color:var(--dsw-alias-state-error-primary,#f25a5a)}@media (hover:hover){.mg-toolbar-btn-red:hover{background:var(--dsw-alias-interactive-bg-hover-danger,#ffffff14)}}.mg-toolbar-btn-red-solid{color:var(--dsw-alias-label-primary-foreground,#fff);background:var(--dsw-alias-state-error-primary,#f25a5a)}.mg-toolbar-btn-red-solid .mg-toolbar-btn-icon{color:var(--dsw-alias-label-primary-foreground,#fff)}@media (hover:hover){.mg-toolbar-btn-red-solid:hover{background:color-mix(in srgb, var(--dsw-alias-state-error-primary,#f25a5a) 80%, #000)}}.mg-toolbar-collapse{border-radius:var(--dsw-radius-md);width:100%;height:24px;color:var(--dsw-alias-label-tertiary,#adb2b8);cursor:pointer;background:0 0;border:none;flex-shrink:0;justify-content:center;align-items:center;padding:0;transition:color .15s,background .15s;display:flex}.mg-toolbar-collapse-icon{justify-content:center;align-items:center;transition:transform .25s cubic-bezier(.33,1,.68,1);display:flex}.mg-toolbar-collapse-icon.mg-rotated{transform:rotate(180deg)}@media (hover:hover){.mg-toolbar-collapse:hover{color:var(--dsw-alias-label-primary,#f9fafb);background:var(--dsw-alias-interactive-bg-hover,#ffffff14)}}.mg-toolbar-collapsed .mg-toolbar-collapse,.mg-toolbar-collapsed .mg-toolbar-btn{box-sizing:border-box;width:100%}.mg-help-buttons{box-sizing:border-box;border-radius:var(--dsw-radius-lg);background:var(--dsw-menu-surface-fill,#303136a3);backdrop-filter:var(--dsw-menu-backdrop-filter,blur(40px) saturate(150%));--dsw-elevation-stroke-color:var(--dsw-alias-border-l1);box-shadow:var(--dsw-elevation-prominent);border:0;align-items:center;gap:2px;padding:4px;display:flex}.mg-icon-btn{border-radius:var(--dsw-radius-md);width:34px;height:34px;color:var(--dsw-alias-label-primary,#f9fafb);cursor:pointer;background:0 0;border:none;justify-content:center;align-items:center;padding:0;font-size:14px;line-height:22px;transition:background .15s,color .15s;display:flex}@media (hover:hover){.mg-icon-btn:hover{background:var(--dsw-alias-interactive-bg-hover,#ffffff14);color:var(--dsw-alias-label-primary,#f9fafb)}}.mg-ref-pill{z-index:60;cursor:default;position:fixed}.mg-ref-pill-btn{corner-shape:round;background:var(--dsw-alias-button-floating-fill);--dsw-elevation-stroke-color:var(--dsw-alias-border-l3);box-shadow:var(--dsw-elevation-panel);color:var(--dsw-alias-label-primary);font:var(--dsw-font-xs-13);white-space:nowrap;cursor:pointer;border:none;border-radius:999px;align-items:center;gap:5px;padding:5px 10px;transition:background .15s;display:inline-flex}@media (hover:hover){.mg-ref-pill-btn:hover{background:var(--dsw-alias-button-floating-hover)}}.mg-ai-panel{z-index:60;box-sizing:border-box;border-radius:var(--dsw-radius-lg);background:var(--dsw-alias-bg-layer-1);width:300px;box-shadow:var(--dsw-elevation-prominent);cursor:default;flex-direction:column;gap:8px;padding:12px;display:flex;position:fixed}.mg-ai-panel-header{justify-content:space-between;align-items:center;display:flex}.mg-ai-panel-title{letter-spacing:.06em;text-transform:uppercase;color:var(--dsw-alias-state-business-primary,#679efe);align-items:center;gap:5px;font-size:10px;font-weight:700;display:flex}.mg-ai-panel-close{color:var(--dsw-alias-label-tertiary,#adb2b8);cursor:pointer;border-radius:var(--dsw-radius-sm);background:0 0;border:none;width:24px;height:24px;padding:0;font-size:12px}@media (hover:hover){.mg-ai-panel-close:hover{color:var(--dsw-alias-label-primary,#f9fafb);background:var(--dsw-alias-interactive-bg-hover,#ffffff14)}}.mg-ai-panel-text{border-radius:var(--dsw-radius-sm);background:color-mix(in srgb, var(--dsw-alias-state-business-primary,#679efe) 7%, transparent);border:1px solid color-mix(in srgb, var(--dsw-alias-state-business-primary,#679efe) 15%, transparent);color:var(--dsw-alias-label-secondary,#cfd3d6);max-height:64px;margin:0;padding:8px 10px;font-size:12px;font-style:italic;font-weight:500;overflow:hidden}.mg-ai-panel-row{justify-content:space-between;align-items:center;padding:0 2px;display:flex}.mg-ai-panel-think{color:var(--dsw-alias-label-tertiary,#adb2b8);align-items:center;gap:5px;font-size:11px;font-weight:500;transition:color .15s;display:flex}.mg-ai-panel-think-on{color:var(--dsw-alias-state-business-primary,#679efe)}.mg-ai-panel-input-row{align-items:center;gap:6px;display:flex}.mg-ai-panel-input{box-sizing:border-box;border:.5px solid var(--dsw-alias-border-l4);border-radius:var(--dsw-radius-md);background:var(--dsw-alias-bg-layer-1);min-width:0;height:32px;color:var(--dsw-alias-label-primary,#f9fafb);outline:none;flex:1;padding:0 10px;font-size:14px;line-height:22px;transition:border-color .15s}.mg-ai-panel-input:focus{border-color:var(--dsw-alias-state-business-primary,#679efe)}.mg-ai-panel-input::placeholder{color:var(--dsw-alias-label-tertiary,#adb2b8)}.mg-ai-panel-send{corner-shape:round;background:var(--dsw-alias-button-info-fill,#2f6fdb);color:#fff;cursor:pointer;border:none;border-radius:999px;flex-shrink:0;justify-content:center;align-items:center;width:32px;height:32px;transition:background .15s,opacity .15s;display:flex}@media (hover:hover){.mg-ai-panel-send:hover{background:var(--dsw-alias-button-info-hover,#3575e8)}}.mg-ai-panel-send:disabled{opacity:.45;cursor:not-allowed}.mg-toggle{corner-shape:round;background:var(--dsw-alias-interactive-bg-hover-solid,#353638);cursor:pointer;border:none;border-radius:999px;align-items:center;width:28px;height:16px;padding:0;transition:background .2s;display:inline-flex;position:relative}.mg-toggle-lg{width:42px;height:22px}.mg-toggle-knob{corner-shape:round;background:#fff;border-radius:50%;width:12px;height:12px;transition:left .2s;position:absolute;top:50%;left:2px;transform:translateY(-50%);box-shadow:0 1px 2px #0f172a33}.mg-toggle-lg .mg-toggle-knob{width:18px;height:18px;left:3px}.mg-toggle-on{background:var(--dsw-alias-state-business-primary,#679efe)}.mg-toggle-on .mg-toggle-knob{left:14px}.mg-toggle-lg.mg-toggle-on .mg-toggle-knob{left:21px}.mg-edge-label{corner-shape:round;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-secondary,#cfd3d6);box-shadow:var(--dsw-elevation-soft);white-space:nowrap;pointer-events:all;border-radius:999px;padding:2px 8px;font-size:11px;font-weight:500;line-height:16px;position:absolute}@keyframes mg-pulse{0%,to{opacity:.5}50%{opacity:1}}.mg-kbd{border:.5px solid var(--dsw-alias-border-l1,#fff3);border-radius:var(--dsw-radius-xs);background:var(--dsw-alias-interactive-bg-hover,#ffffff14);color:var(--dsw-alias-label-secondary,#cfd3d6);border-bottom-width:2px;margin:0 2px;padding:1px 5px;font-family:Cascadia Code,Consolas,monospace;font-size:11px;display:inline-block}.mg-help-items{flex-direction:column;gap:16px;display:flex}.mg-help-item{gap:12px;display:flex}.mg-help-num{corner-shape:round;background:color-mix(in srgb, var(--dsw-alias-state-business-primary,#679efe) 12%, transparent);width:26px;height:26px;color:var(--dsw-alias-state-business-primary,#679efe);border-radius:50%;flex-shrink:0;justify-content:center;align-items:center;font-size:12px;font-weight:700;display:flex}.mg-help-item-title{color:var(--dsw-alias-label-primary,#f9fafb);margin-bottom:2px;font-size:13px;font-weight:700}.mg-help-item-body{color:var(--dsw-alias-label-secondary,#cfd3d6);margin:0;font-size:12px;line-height:1.6}.mg-help-plus{color:var(--dsw-alias-state-business-primary,#679efe)}.mg-settings-row{gap:12px;padding:12px 0;display:flex}.mg-settings-row+.mg-settings-row{border-top:.5px solid var(--dsw-alias-border-l2,#ffffff14)}.mg-settings-row-stack{flex-direction:column;gap:8px}.mg-settings-text{flex:1;min-width:0}.mg-width-control{align-items:center;gap:10px;display:flex}.mg-width-range{min-width:0;accent-color:var(--dsw-alias-state-business-primary,#679efe);flex:1}.mg-width-value{font-variant-numeric:tabular-nums;color:var(--dsw-alias-label-primary,#f9fafb);text-align:right;min-width:44px;font-size:12px}.mg-settings-label{color:var(--dsw-alias-label-primary,#f9fafb);font-size:13px;font-weight:500}.mg-settings-desc{color:var(--dsw-alias-label-tertiary,#adb2b8);margin-top:2px;font-size:12px;line-height:1.5}.mg-prompt-textarea{border:.5px solid var(--dsw-alias-border-l4,#ffffff14);border-radius:var(--dsw-radius-md);background:var(--dsw-alias-bg-layer-3,#26262b);color:var(--dsw-alias-label-primary,#f9fafb);font:inherit;resize:vertical;outline:none;min-height:96px;padding:6px 12px;font-size:13px;line-height:1.5}.mg-prompt-textarea:focus{border-color:var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary,#679efe));box-shadow:0 0 0 2px color-mix(in srgb, var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary,#679efe)) 18%, transparent)}.mg-prompt-textarea::placeholder{color:var(--dsw-alias-label-dimmed,#7a7e85)}.mg-ask-composer-btn{z-index:2;corner-shape:round;cursor:pointer;background:var(--dsw-alias-button-info-fill,#2f6fdb);color:#fff;border:none;border-radius:999px;place-items:center;width:34px;height:34px;padding:0;transition:background-color .1s;display:grid;position:absolute;top:auto;bottom:6px;right:8px;transform:translateY(-2px);box-shadow:0 2px 6px #0000004d}@media (hover:hover){.mg-ask-composer-btn:hover:not(:disabled){background:var(--dsw-alias-button-info-hover,#3575e8)}}.mg-ask-composer-btn:disabled{opacity:.4;cursor:default}.mg-ask-composer-btn svg{display:block}";
		const tagId = "dsh-plugin-mindgraph/styles.css";
		if (typeof document !== "undefined" && document.querySelector("style[data-plugin-css=" + JSON.stringify(tagId) + "]") === null) {
			const tag = document.createElement("style");
			tag.dataset.plugin = "dsh-plugin-mindgraph";
			tag.dataset.pluginCss = tagId;
			tag.textContent = css;
			document.head.appendChild(tag);
		}
		//#endregion
		//#region src/client/graph-api.ts
		/**
		* Materialize the session transcript into the canvas as a read-only node
		* chain. Idempotent on the host: nodes already on the board are left alone,
		* so calling this on every canvas activation never duplicates the transcript.
		* @param sessionId - the DSH session whose transcript to import.
		* @returns the graph after materialization (plus how many nodes were added).
		*/
		async function materializeConversation(sessionId) {
			const res = await fetch(`/mindgraph/materialize?sessionId=${encodeURIComponent(sessionId)}`, { method: "POST" });
			if (!res.ok) throw new Error(`Failed to materialize conversation: ${res.status}`);
			return res.json();
		}
		/** Fetch the full graph document (server `lines[]` converted to UI `content`). */
		async function fetchGraph(sessionId) {
			const res = await fetch(`/mindgraph/graph?sessionId=${encodeURIComponent(sessionId)}`);
			if (!res.ok) throw new Error(`Failed to load graph: ${res.status}`);
			const graph = await res.json();
			return {
				nodes: graph.nodes.map((n) => ({
					...n,
					data: {
						...n.data,
						lines: n.data.lines
					}
				})),
				edges: graph.edges
			};
		}
		/**
		* Sync the canvas document to the host by appending the diff between the
		* folded graph and `nodes`/`edges` as projection events (PRD-mindgraph §5.3).
		* @param sessionId - the DSH session the canvas is bound to.
		* @param nodes - server-shaped nodes (`toServerNode` converts UI nodes).
		* @param edges - server-shaped edges.
		* @returns the authoritative folded graph after the append.
		*/
		async function saveGraph(sessionId, nodes, edges) {
			const res = await fetch(`/mindgraph/graph?sessionId=${encodeURIComponent(sessionId)}`, {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					nodes,
					edges
				})
			});
			if (!res.ok) {
				const data = await res.json().catch(() => ({}));
				throw new Error(data.error ?? `Failed to save graph: ${res.status}`);
			}
			return await res.json();
		}
		/** Convert a server node (lines[]) into a UI node (content string). */
		function toUiNode(node) {
			const ai = node.data?.ai;
			let steps;
			if (node.data?.steps !== void 0) steps = node.data.steps;
			else if (ai != null && Array.isArray(ai.steps)) steps = ai.steps.map((s) => s.tool !== void 0 ? s.status === "done" || s.status === "error" ? {
				kind: "tool_result",
				name: s.tool,
				ok: s.status === "done",
				summary: s.label
			} : {
				kind: "tool_call",
				name: s.tool,
				args: s.label
			} : {
				kind: "thought",
				text: s.label
			});
			return {
				...node,
				data: {
					...node.data,
					label: node.data.label,
					content: node.data.lines.join("\n"),
					type: node.type,
					...steps !== void 0 ? { steps } : {}
				}
			};
		}
		/**
		* Convert a UI node (content string) into a server node (lines[]).
		* `type` must be the *server* node type: ReactFlow node `type` is always the
		* registered node type ('text'), so the caller passes the AI-ness separately
		* (ai-response nodes carry `data.ai.question` — treat that as the source of
		* truth). UI `steps` (AskStep) are folded into `ai.steps` (AIReportStep).
		*/
		function toServerNode(node) {
			const data = node.data;
			const isAI = data.type === "ai-response" || data.ai?.question !== void 0;
			const uiSteps = data.steps;
			let ai = data.ai;
			if (isAI) {
				ai = ai ?? {
					question: "",
					steps: []
				};
				if (Array.isArray(uiSteps) && uiSteps.length > 0) ai = {
					...ai,
					steps: uiSteps.map((s) => s.kind === "thought" ? {
						label: s.text ?? "",
						status: "info"
					} : s.kind === "tool_call" ? {
						label: s.args ?? "",
						tool: s.name ?? "",
						status: "running"
					} : {
						label: s.summary ?? "",
						tool: s.name ?? "",
						status: s.ok ? "done" : "error"
					})
				};
			}
			return {
				...node,
				data: {
					...data,
					label: data.label,
					lines: (data.content ?? "").split("\n"),
					type: isAI ? "ai-response" : "text",
					...isAI ? { ai } : {}
				}
			};
		}
		/** Persist a node snapshot (manual save or reference-time lazy capture).
		@param lines - current node lines; unchanged content reuses the last
		revision (idempotent).
		@returns the captured revision number. */
		async function saveNodeRevision(sessionId, nodeId, lines) {
			const res = await fetch(`/mindgraph/revision?sessionId=${encodeURIComponent(sessionId)}`, {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					nodeId,
					lines
				})
			});
			if (!res.ok) throw new Error(`Failed to save revision: ${res.status}`);
			return (await res.json()).revision ?? 0;
		}
		/** List one node's revision history (with content). */
		async function listNodeRevisions(sessionId, nodeId) {
			const res = await fetch(`/mindgraph/revision?sessionId=${encodeURIComponent(sessionId)}&nodeId=${encodeURIComponent(nodeId)}`);
			if (!res.ok) throw new Error(`Failed to list revisions: ${res.status}`);
			return res.json();
		}
		/**
		* Ask the MindGraph canvas AI, reading the `/mindgraph/ask` SSE stream.
		* @param sessionId - bound session.
		* @param question - raw ask text.
		* @param references - optional canvas references.
		* @param prompt - optional custom system prompt appended to the default.
		* @param signal - aborts the fetch (the host loop is cancelled too).
		* @returns an async iterable of host events.
		*/
		async function* askMindGraph(sessionId, question, references = [], prompt = "", signal) {
			const res = await fetch(`/mindgraph/ask?sessionId=${encodeURIComponent(sessionId)}`, {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					question,
					references,
					...prompt.trim().length === 0 ? {} : { prompt }
				}),
				...signal === void 0 ? {} : { signal }
			});
			if (!res.ok || res.body === null) {
				const data = await res.json().catch(() => ({}));
				throw new Error(data.error ?? `Failed to ask mindgraph: ${res.status}`);
			}
			const reader = res.body.getReader();
			const decoder = new TextDecoder();
			let buffer = "";
			try {
				for (;;) {
					const { done, value } = await reader.read();
					if (done) break;
					buffer += decoder.decode(value, { stream: true });
					let sep = buffer.indexOf("\n\n");
					while (sep >= 0) {
						const frame = buffer.slice(0, sep);
						buffer = buffer.slice(sep + 2);
						const dataLine = frame.split("\n").find((line) => line.startsWith("data: "));
						if (dataLine) {
							const event = JSON.parse(dataLine.slice(6));
							yield event;
							if (event.kind === "done") return;
						}
						sep = buffer.indexOf("\n\n");
					}
				}
			} finally {
				reader.releaseLock();
			}
		}
		//#endregion
		//#region src/client/node-tag.ts
		/** The full tag envelope: markdown looks like `[[画布节点 <id> @vN 第A-B行] caption]`.
		Spaces around the line marker are tolerated (`第 3-5 行`). */
		const TAG_RE = /\[\[画布节点\s+([A-Za-z0-9_-]+?)(?:\s+@v(\d+))?(?:\s+第\s*(\d+)(?:\s*-\s*(\d+))?\s*行)?\]\s*([^\]]*?)\]/gm;
		/** Display label for a scanned tag (caption preferred, compact fallback). */
		function tagLabel(tag) {
			return tag.caption.length > 0 ? tag.caption : tagFallbackLabel(tag);
		}
		/** Scan markdown for node tags and rewrite them to inline-code placeholders.
		The placeholder's code text IS the display label — ui-primitives renders
		inline-code tokens literally, and its file-mention resolver keys on that
		same text. Tags whose short id cannot be uniquely resolved against the
		live node ids are left as authored prose (no chip, no jump). */
		function scanNodeTags(content, nodeIds) {
			const tags = [];
			return {
				text: content.replace(TAG_RE, (_whole, short, rev, start, end, caption) => {
					if (nodeIds !== void 0 && resolveShortId(short, nodeIds) === void 0) return _whole;
					const tag = {
						shortId: short,
						...rev !== void 0 ? { revision: Number(rev) } : {},
						...start !== void 0 ? {
							startLine: Number(start),
							endLine: end !== void 0 ? Number(end) : Number(start)
						} : {},
						caption: caption.trim()
					};
					tags.push(tag);
					return `\`${tagLabel(tag).replace(/[`]/g, "")}\``;
				}),
				tags
			};
		}
		/** The tail segment of a node id: text after its last dash, or the id itself. */
		function idTail(id) {
			return id.slice(id.lastIndexOf("-") + 1);
		}
		/** One node's short id: the last `-` segment, head-clipped to 8 chars. */
		function shortIdOf(nodeId) {
			const tail = idTail(nodeId);
			return tail.length > 8 ? tail.slice(0, 8) : tail;
		}
		/** Unique tail-segment resolve a short id against the live node ids.
		A short id is matched against the LAST dash segment of each node id
		(the node identity tail — `9` matches `...-9`, `25` matches
		`...-25`), or the whole id. Undefined when zero or multiple nodes
		share the segment prefix (ambiguous). */
		function resolveShortId(short, nodeIds) {
			const lower = short.toLowerCase();
			const candidates = nodeIds.filter((id) => {
				return idTail(id.toLowerCase()).startsWith(lower) || id.toLowerCase() === lower;
			});
			return candidates.length === 1 ? candidates[0] : void 0;
		}
		/** Compose the tag's compact fallback label. Mirrors the reference source the
		model sees (`[[画布节点 …]]`), so it is protocol-adjacent, not UI copy. */
		function formatTagRef(tag) {
			const lines = tag.startLine !== void 0 ? tag.endLine !== void 0 && tag.endLine > tag.startLine ? `·${tag.startLine}-${tag.endLine}行` : `·${tag.startLine}行` : "";
			return `节点 ${tag.shortId}${lines}`;
		}
		/** Human-readable compact label for the chip (no caption case). */
		function tagFallbackLabel(tag) {
			return formatTagRef(tag);
		}
		/**
		* Relocate a referenced line range from its revision snapshot onto the
		* node's CURRENT lines. When the count matches, offsets are identity.
		* Otherwise a longest-common-subsequence diff shifts the range by matching
		* the snapshot lines inside the current text (insertion/deletion tolerant).
		* @returns the relocated 1-based inclusive range, or undefined when the
		*   snapshot no longer matches anywhere (content drifted beyond recovery).
		*/
		function relocateLineRange(snapshotLines, currentLines, startLine, endLine) {
			const start = Math.max(1, startLine);
			const end = Math.max(start, endLine);
			if (snapshotLines.length === 0 || currentLines.length === 0) return void 0;
			if (currentLines.length === snapshotLines.length) return {
				startLine: Math.min(start, currentLines.length),
				endLine: Math.min(end, currentLines.length)
			};
			const n = snapshotLines.length;
			const m = currentLines.length;
			if (!snapshotLines.some((line) => currentLines.includes(line))) return void 0;
			const dp = new Array(n + 1);
			for (let i = 0; i <= n; i++) dp[i] = new Uint32Array(m + 1);
			for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) dp[i][j] = snapshotLines[i] === currentLines[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
			let si = 0;
			let sj = 0;
			while (si < n && sj < m && si < start - 1) if (snapshotLines[si] === currentLines[sj] && dp[si][sj] === dp[si + 1][sj + 1] + 1) {
				si++;
				sj++;
			} else if (dp[si + 1][sj] >= dp[si][sj + 1]) si++;
			else sj++;
			const relocatedStart = sj + 1;
			if (relocatedStart > m) return void 0;
			return {
				startLine: relocatedStart,
				endLine: Math.min(end + relocatedStart - start, m)
			};
		}
		//#endregion
		//#region src/client/refs.ts
		/** Source name under which the reference codec is registered. */
		const MINDGRAPH_REF_SOURCE = "mindgraph";
		const REF_PREFIX = "mg:";
		/** Encode a MindRef into the opaque `ref` string carried by a chip. */
		function encodeRef(ref) {
			return REF_PREFIX + encodeURIComponent(JSON.stringify(ref));
		}
		/** Decode a chip's `ref` string back into a MindRef. */
		function decodeRef(ref) {
			if (!ref.startsWith(REF_PREFIX)) return void 0;
			try {
				const parsed = JSON.parse(decodeURIComponent(ref.slice(3)));
				if (typeof parsed.nodeId !== "string") return void 0;
				return {
					nodeId: parsed.nodeId,
					label: typeof parsed.label === "string" ? parsed.label : "",
					...typeof parsed.revision === "number" ? { revision: parsed.revision } : {},
					...typeof parsed.startLine === "number" ? { startLine: parsed.startLine } : {},
					...typeof parsed.endLine === "number" ? { endLine: parsed.endLine } : {},
					...typeof parsed.text === "string" ? { text: parsed.text } : {}
				};
			} catch {
				return;
			}
		}
		/** Truncate a string for chip display, keeping the head + tail. */
		function clip(text, max = 24) {
			const flat = text.replace(/\s+/g, " ").trim();
			if (flat.length <= max) return flat;
			return `${flat.slice(0, max - 1)}…`;
		}
		/**
		* Infer a node's display title from its markdown body: the first `#` heading,
		* or '未命名' when the body has none. Nodes have no separate label row — the
		* title lives in the markdown.
		*/
		function headingOf(lines) {
			for (const line of lines ?? []) {
				const match = line.match(/^\s*#{1,6}\s+(.*)$/);
				if (match && match[1]?.trim()) return match[1].trim();
			}
			return "未命名";
		}
		/** Human-readable label shown on the chip. */
		function refLabel(ref) {
			const name = ref.label.trim() || "未命名";
			if (ref.startLine !== void 0) return `${name}·${ref.startLine}`;
			return name;
		}
		/** Clipboard / persistence projection of one reference. */
		function refClipboardText(ref) {
			const name = ref.label.trim() || "未命名";
			if (ref.startLine !== void 0 && ref.text) return `${name}:${ref.startLine} ${clip(ref.text, 40)}`;
			return name;
		}
		/**
		* Remove the draft's reference chips from its clipboard projection, leaving
		* the typed question. A canvas ask that continues the official conversation
		* sends only what the user wrote (the transcript already holds the block the
		* chip pointed at), not the chip's protocol text.
		* @param draft - the composer's clipboard-text projection.
		* @param occurrences - the draft's chips, in clipboard-text coordinates.
		* @returns the draft without canvas reference chips.
		*/
		function stripReferenceChips(draft, occurrences) {
			const spans = occurrences.filter((occurrence) => occurrence.source === MINDGRAPH_REF_SOURCE).map((occurrence) => ({
				start: occurrence.offset,
				end: occurrence.offset + occurrence.length
			})).sort((a, b) => b.start - a.start);
			let text = draft;
			for (const span of spans) {
				if (span.start < 0 || span.end > text.length || span.end <= span.start) continue;
				text = text.slice(0, span.start) + text.slice(span.end);
			}
			return text.replace(/[ \t]{2,}/gu, " ").replace(/\n{3,}/gu, "\n\n").trim();
		}
		/** Compose the model-facing reference source. Protocol text, not UI copy:
		the ask loop round-trips it to the model and the canvas re-renders the
		same token as a jump chip, so it stays identical in every locale. */
		function formatRefSource(ref) {
			const shortId = shortIdOf(ref.nodeId);
			const rev = ref.revision !== void 0 && ref.revision > 0 ? ` @v${ref.revision}` : "";
			if (ref.startLine !== void 0) {
				const range = ref.endLine !== void 0 && ref.endLine > ref.startLine ? `${ref.startLine}-${ref.endLine}` : String(ref.startLine);
				const content = ref.text ? `: ${ref.text.trim()}` : "";
				return `[[画布节点 ${shortId}${rev} 第${range}行] ${ref.label.trim() || "画布节点"}${content}]`;
			}
			return `[[画布节点 ${shortId}${rev}] ${ref.label.trim() || "画布节点"}]`;
		}
		/** The model-form text handed to the LLM at submission. Emits the node-tag
		label syntax (short id + optional revision + line range) so the AI can
		mirror it in answers, and the canvas renders it back as a jump chip. */
		function refModelText(ref) {
			return formatRefSource(ref);
		}
		/** Build a ReferenceInsert (composer chip payload) from a MindRef. */
		function buildReferenceInsert(ref) {
			return {
				source: MINDGRAPH_REF_SOURCE,
				ref: encodeRef(ref),
				label: refLabel(ref),
				appearance: "session",
				clipboardText: refClipboardText(ref)
			};
		}
		/** Reference codec / source registration (root ctx, once per plugin). */
		function registerMindGraphReferenceSource(ctx) {
			const source = {
				trigger: "/",
				name: MINDGRAPH_REF_SOURCE,
				candidates: async () => [],
				onPick: () => void 0,
				codec: {
					clipboardText: (ref) => {
						const parsed = decodeRef(ref);
						return parsed ? refClipboardText(parsed) : ref;
					},
					serialize: (ref) => {
						const parsed = decodeRef(ref);
						if (!parsed) return Promise.resolve(ref);
						return Promise.resolve(refModelText(parsed));
					}
				}
			};
			ctx.effect(() => ctx.inputTriggers.registerSource(source), "dsh-mindgraph: reference codec");
		}
		//#endregion
		//#region src/client/selection.ts
		/**
		* Whether the user has highlighted a non-empty run of text. A collapsed
		* selection (caret) or an empty one must not win over node copy.
		* @param sel - the window/frame selection, or null when none exists.
		* @returns true when a non-empty range is selected.
		*/
		function hasLiveSelection(sel) {
			return sel !== null && sel !== void 0 && !sel.isCollapsed && sel.toString().length > 0;
		}
		//#endregion
		//#region src/client/node-output.ts
		/**
		* Detect the question quote a merged transcript card carries at the top of
		* its lines (`> …` followed by a blank line). Only the leading block counts.
		* @param lines - the node's persisted lines.
		* @returns the quote range and text, or undefined when the card opens with
		*   ordinary content.
		*/
		function leadingQuestion(lines) {
			const first = lines[0];
			if (first === void 0) return void 0;
			if (!first.trimStart().startsWith(">")) return void 0;
			const text = [];
			let end = 0;
			for (const line of lines) {
				const trimmed = line.trimStart();
				if (!trimmed.startsWith(">")) break;
				text.push(trimmed.startsWith("> ") ? trimmed.slice(2) : trimmed.slice(1));
				end += 1;
			}
			for (const line of lines.slice(end)) {
				if (line.trim().length !== 0) break;
				end += 1;
			}
			return {
				end,
				text: text.join("\n")
			};
		}
		/** True when the data carries reasoning or tool rows. */
		function hasProcess(data) {
			return (data.flow?.some((part) => part.kind !== "text") ?? false) || (data.thinking?.length ?? 0) > 0 || (data.ai?.steps.length ?? 0) > 0;
		}
		/**
		* True when the card is a conversation block: it carries a user question
		* and/or a reasoning timeline, so the edit action can offer "output only".
		*/
		function isConversationBlock(data) {
			return data.question !== void 0 || data.ai?.question !== void 0 && data.ai.question.length > 0 || hasProcess(data);
		}
		/**
		* Classify a block by the operations it permits.
		* @param data - the node data being classified.
		* @returns `official`, `conversation`, or `note`.
		*/
		function blockKind(data) {
			if (data.readonly === true) return "official";
			return isConversationBlock(data) ? "conversation" : "note";
		}
		/**
		* Strip the conversation scaffolding (question header + reasoning flow) and
		* return a plain output block: the same presentation knobs, the answer body
		* as lines, and an AI-answer type so it keeps the canvas accent.
		*
		* A merged transcript card keeps its question quote inside `lines`; that
		* leading quote is removed here too. Ask-loop cards keep the question in
		* `ai.question`, so their lines are already the answer body.
		* @param data - the node data being converted.
		* @param content - the UI content string, when it differs from `lines`.
		* @returns data for the output-only block.
		*/
		function outputOnlyData(data, content) {
			const lines = (content ?? data.lines.join("\n")).split("\n");
			const body = data.ai === void 0 ? stripLeadingQuestion(lines) : lines;
			const output = {
				label: data.label,
				lines: body,
				type: "ai-response"
			};
			if (data.width !== void 0) output.width = data.width;
			if (data.bgColor !== void 0) output.bgColor = data.bgColor;
			if (data.fontSize !== void 0) output.fontSize = data.fontSize;
			return output;
		}
		/**
		* Remove the question quote (and the blank separator after it) from lines.
		* @param lines - the node's lines.
		* @returns the answer body, or the input when it does not open with a quote.
		*/
		function stripLeadingQuestion(lines) {
			const quote = leadingQuestion(lines);
			if (quote === void 0) return [...lines];
			const body = lines.slice(quote.end);
			return body.length > 0 ? body : [""];
		}
		/**
		* Output-block data with the UI's derived `content` string (the canvas keeps
		* both `lines` and `content` on a node and saves the latter).
		* @param data - the node data being converted.
		* @param content - the UI content string, when it differs from `lines`.
		* @returns the output-only data plus its content projection.
		*/
		function outputOnlyNodeData(data, content) {
			const output = outputOnlyData(data, content);
			return {
				...output,
				content: output.lines.join("\n")
			};
		}
		//#endregion
		//#region src/client/node-actions.ts
		/**
		* Actions a block kind offers, in menu order.
		* - A note edits in place.
		* - A conversation block converts to a note, or clones (optionally as a note).
		* - An official block is host-owned: clone only.
		* @param kind - the block's classified kind.
		* @returns the permitted action ids.
		*/
		function nodeActions(kind) {
			switch (kind) {
				case "note": return ["edit", "clone"];
				case "conversation": return [
					"to-note",
					"clone",
					"clone-note"
				];
				case "official": return ["clone", "clone-note"];
			}
		}
		/**
		* Localized label for one action.
		* @param id - the action id.
		* @param t - the mindgraph translator.
		* @returns the localized menu label.
		*/
		function nodeActionLabel(id, t) {
			switch (id) {
				case "edit": return t("node.actions.edit");
				case "to-note": return t("node.actions.outputOnly");
				case "clone": return t("node.actions.clone");
				case "clone-note": return t("node.actions.cloneOutputOnly");
			}
		}
		//#endregion
		//#region src/client/ask-prompt.ts
		/**
		* Client-side custom ask prompt: an optional block appended to the default
		* system prompt, persisted per browser under a localStorage key (same
		* pattern as the default node width). Reading/writing goes through pure
		* functions over an injected storage-like so node tests can cover it
		* without a DOM.
		*/
		const ASK_PROMPT_KEY = "mg-ask-prompt";
		/** Hard cap so the value stays a sane footer to the system prompt. */
		const ASK_PROMPT_MAX_LENGTH = 2e3;
		/** Read the persisted custom prompt, trimmed and bounded. */
		function readAskPrompt(storage) {
			try {
				const raw = storage.getItem(ASK_PROMPT_KEY);
				return raw === null ? "" : raw.trim().slice(0, ASK_PROMPT_MAX_LENGTH);
			} catch {
				return "";
			}
		}
		/** Persist the custom prompt (best-effort; storage failures are inert). */
		function writeAskPrompt(storage, value) {
			try {
				storage.setItem(ASK_PROMPT_KEY, value);
			} catch {}
		}
		/** The mainline transcript ordinal of a node (`source.seq`), Infinity when
		the node carries no source (never on the mainline). */
		function chainSeqOf(node) {
			const source = node.data?.source;
			return typeof source?.seq === "number" ? source.seq : Number.POSITIVE_INFINITY;
		}
		/** True when a node sits on the conversation mainline (blue chain). */
		function isMainline(node) {
			return node.data?.mainline === true;
		}
		/** Best-effort node size: measured reactflow dims win, else estimate from
		the stored content/width so a layout can run before measurement lands. */
		function estimateSize(node, defaultWidth = 450) {
			const data = node.data;
			const width = node.width ?? data?.width ?? defaultWidth;
			const content = data?.content ?? "";
			const charsPerLine = Math.max(8, Math.floor((width - 24) / 8));
			const lineCount = Math.max(1, Math.ceil((content.length || 1) / charsPerLine));
			const header = data?.type === "ai-response" ? 84 : 40;
			return {
				width,
				height: node.height ?? header + lineCount * 21 + 18
			};
		}
		/**
		* Lay out every node into non-overlapping positions. Same input always
		* yields the same output (order sources: mainline seq, then branch BFS
		* visit order sorted by original y/x, then orphan y/x).
		*
		* @returns new Node objects (input nodes untouched) carrying fresh
		*          positions in the arranged order.
		*/
		function composeLayout(nodes, edges, defaultWidth = 450) {
			if (nodes.length === 0) return nodes;
			const byId = new Map(nodes.map((n) => [n.id, n]));
			const chain = nodes.filter(isMainline).sort((a, b) => chainSeqOf(a) - chainSeqOf(b));
			if (chain.length === 0) return nodes;
			const adj = /* @__PURE__ */ new Map();
			for (const e of edges) {
				if (!byId.has(e.source) || !byId.has(e.target)) continue;
				if (!adj.has(e.source)) adj.set(e.source, []);
				if (!adj.has(e.target)) adj.set(e.target, []);
				adj.get(e.source)?.push(e.target);
				adj.get(e.target)?.push(e.source);
			}
			const info = /* @__PURE__ */ new Map();
			const queue = [];
			for (const c of chain) {
				info.set(c.id, {
					anchor: c.id,
					depth: 0,
					side: "left"
				});
				queue.push(c.id);
			}
			for (let head = 0; head < queue.length; head += 1) {
				const curId = queue[head];
				const cur = byId.get(curId);
				const curInfo = info.get(curId);
				const neighbors = [...adj.get(curId) ?? []].sort((a, b) => {
					const A = byId.get(a).position;
					const B = byId.get(b).position;
					return A.y - B.y || A.x - B.x;
				});
				for (const nextId of neighbors) {
					if (info.has(nextId)) continue;
					const next = byId.get(nextId);
					const side = curInfo.depth === 0 ? next.position.x < cur.position.x ? "left" : "right" : curInfo.side;
					info.set(nextId, {
						anchor: curInfo.anchor,
						depth: curInfo.depth + 1,
						side
					});
					queue.push(nextId);
				}
			}
			const bands = /* @__PURE__ */ new Map();
			for (const [id, inf] of info) {
				if (inf.depth === 0) continue;
				const col = Math.min(inf.depth, 2);
				let bySide = bands.get(inf.anchor);
				if (bySide === void 0) {
					bySide = /* @__PURE__ */ new Map();
					bands.set(inf.anchor, bySide);
				}
				let byCol = bySide.get(inf.side);
				if (byCol === void 0) {
					byCol = /* @__PURE__ */ new Map();
					bySide.set(inf.side, byCol);
				}
				let cells = byCol.get(col);
				if (cells === void 0) {
					cells = [];
					byCol.set(col, cells);
				}
				const s = estimateSize(byId.get(id), defaultWidth);
				cells.push({
					id,
					w: s.width,
					h: s.height
				});
			}
			const bandHeight = (byCol) => {
				if (byCol === void 0 || byCol.size === 0) return 0;
				let total = 0;
				for (const cells of byCol.values()) total += cells.reduce((sum, c) => sum + c.h, 0) + Math.max(0, cells.length - 1) * 42;
				return total + Math.max(0, byCol.size - 1) * 56;
			};
			const placed = /* @__PURE__ */ new Map();
			let yCursor = 0;
			let maxRightEdge = 0;
			for (const c of chain) {
				const anchor = c.id;
				const cs = estimateSize(c, defaultWidth);
				const bySide = bands.get(anchor);
				const bandH = Math.max(bandHeight(bySide?.get("left")), bandHeight(bySide?.get("right")));
				const y = yCursor;
				placed.set(anchor, {
					x: 0,
					y
				});
				const center = y + cs.height / 2;
				maxRightEdge = Math.max(maxRightEdge, cs.width);
				for (const side of ["left", "right"]) {
					const byCol = bySide?.get(side);
					if (byCol === void 0 || byCol.size === 0) continue;
					let colTop = center - bandHeight(byCol) / 2;
					let edge = side === "right" ? cs.width : 0;
					for (const key of [...byCol.keys()].sort((a, b) => a - b)) {
						const cells = byCol.get(key);
						const cw = Math.max(...cells.map((cell) => cell.w));
						edge += 56;
						const colX = side === "left" ? -(edge + cw) : edge;
						let cellY = colTop;
						for (const cell of cells) {
							placed.set(cell.id, {
								x: colX,
								y: cellY
							});
							cellY += cell.h + 42;
						}
						if (side === "right") maxRightEdge = Math.max(maxRightEdge, colX + cw);
						colTop += cells.reduce((sum, cell) => sum + cell.h, 0) + Math.max(0, cells.length - 1) * 42 + 56;
					}
				}
				yCursor = Math.max(y + cs.height, center + bandH / 2) + 56;
			}
			const orphans = nodes.filter((n) => !info.has(n.id)).sort((a, b) => a.position.y - b.position.y || a.position.x - b.position.x);
			const firstOrphan = orphans[0];
			if (firstOrphan !== void 0) {
				const x = maxRightEdge + 56;
				let y = firstOrphan.position.y;
				for (const o of orphans) {
					placed.set(o.id, {
						x,
						y
					});
					y += estimateSize(o, defaultWidth).height + 42;
				}
			}
			return nodes.map((n) => {
				const p = placed.get(n.id);
				return {
					...n,
					position: {
						x: p.x,
						y: p.y
					}
				};
			});
		}
		/** Observable ask-run bridge. */
		const askRunStore = (0, _deepseek_ai_dsh_client_store.createSnapshotStore)({
			runId: 0,
			running: false,
			steps: [],
			text: "",
			error: null,
			question: null,
			nodeId: null,
			edgeId: null,
			references: []
		});
		/** References currently lifted on the canvas (read by the claim). */
		let liftedReferences = [];
		let referencesRev = 0;
		/** Current lifted canvas references captured for the ask claim. */
		function liftReferences() {
			return liftedReferences;
		}
		/** Replace the lifted-reference set (MindGraphRoot calls on selection change). */
		function setLiftedReferences(refs) {
			liftedReferences = refs;
			referencesRev += 1;
		}
		/**
		* Begin a new ask run and return its run id. Any earlier run is replaced —
		* the status line renders only the latest.
		*/
		function beginAskRun() {
			const runId = askRunStore.getSnapshot().runId + 1;
			askRunStore.set({
				runId,
				running: true,
				steps: [],
				text: "",
				error: null,
				question: null,
				nodeId: null,
				edgeId: null,
				references: []
			});
			return runId;
		}
		/** Record the references snapshot carried into this run (composer chips). */
		function setAskReferences(runId, references) {
			const snap = askRunStore.getSnapshot();
			if (snap.runId !== runId) return;
			askRunStore.set({
				...snap,
				references
			});
		}
		/** Record the user's question text for this run (composer claim). */
		function setAskQuestion(runId, question) {
			const snap = askRunStore.getSnapshot();
			if (snap.runId !== runId) return;
			askRunStore.set({
				...snap,
				question
			});
		}
		/** Record the pre-created host node id announced as the first SSE event. */
		function setAskNodeId(runId, nodeId, edgeId) {
			const snap = askRunStore.getSnapshot();
			if (snap.runId !== runId) return;
			askRunStore.set({
				...snap,
				nodeId,
				...edgeId !== void 0 ? { edgeId } : {}
			});
		}
		/**
		* Append one step to the current run (no-op for stale run ids).
		*
		* The host forwards process events as they stream, so reasoning and tool
		* arguments arrive one delta at a time. Fold each delta into the row it
		* belongs to: consecutive thoughts share one disclosure, and argument
		* deltas of the same tool call share one tool row.
		* @param runId - run owning the step; stale ids are ignored.
		* @param step - one streamed step.
		*/
		function appendAskStep(runId, step) {
			const snap = askRunStore.getSnapshot();
			if (snap.runId !== runId) return;
			const last = snap.steps[snap.steps.length - 1];
			let steps;
			if (step.kind === "thought" && last?.kind === "thought") steps = [...snap.steps.slice(0, -1), {
				...last,
				text: `${last.text ?? ""}${step.text ?? ""}`
			}];
			else if (step.kind === "tool_call" && last?.kind === "tool_call" && step.callIndex !== void 0 && last.callIndex === step.callIndex && last.callId === step.callId) steps = [...snap.steps.slice(0, -1), {
				...last,
				...step.name !== void 0 && step.name.length > 0 ? { name: step.name } : {},
				args: `${last.args ?? ""}${step.args ?? ""}`
			}];
			else steps = [...snap.steps, step];
			askRunStore.set({
				...snap,
				steps
			});
		}
		/**
		* Record a settled tool result.
		*
		* A successful result attaches its complete text to the invocation row (the
		* canvas renders it through the same ui-primitives card the chat uses); a
		* failure appends the conversation's separate error row so the invocation
		* keeps its argument summary.
		* @param runId - run owning the step; stale ids are ignored.
		* @param callId - provider call id carried by the tool-call deltas.
		* @param body - complete result text.
		* @param isError - whether the call failed.
		*/
		function settleAskTool(runId, callId, body, isError) {
			const snap = askRunStore.getSnapshot();
			if (snap.runId !== runId) return;
			let index = -1;
			for (let i = snap.steps.length - 1; i >= 0; i -= 1) {
				const step = snap.steps[i];
				if (step?.kind === "tool_call" && step.callId === callId) {
					index = i;
					break;
				}
			}
			if (index < 0) return;
			if (isError) {
				const call = snap.steps[index];
				askRunStore.set({
					...snap,
					steps: [...snap.steps, {
						kind: "tool_result",
						...call?.name === void 0 ? {} : { name: call.name },
						ok: false,
						summary: body
					}]
				});
				return;
			}
			askRunStore.set({
				...snap,
				steps: snap.steps.map((step, i) => i === index ? {
					...step,
					body,
					ok: true
				} : step)
			});
		}
		/** Append an answer text delta (no-op for stale run ids). */
		function appendAskText(runId, delta) {
			const snap = askRunStore.getSnapshot();
			if (snap.runId !== runId) return;
			askRunStore.set({
				...snap,
				text: snap.text + delta
			});
		}
		/** Revoke a previously appended answer text tail (the host refolds it
		into thinking when a tool call follows — no-op for stale run ids). */
		function revokeAskText(runId, delta) {
			const snap = askRunStore.getSnapshot();
			if (snap.runId !== runId) return;
			const text = snap.text.endsWith(delta) ? snap.text.slice(0, -delta.length) : snap.text;
			askRunStore.set({
				...snap,
				text
			});
		}
		/** Settle the current run with a terminal error (stale ids ignored). */
		function settleAskError(runId, error) {
			const snap = askRunStore.getSnapshot();
			if (snap.runId !== runId) return;
			askRunStore.set({
				...snap,
				running: false,
				error
			});
		}
		/** Settle the current run successfully (stale ids ignored). */
		function settleAskDone(runId) {
			const snap = askRunStore.getSnapshot();
			if (snap.runId !== runId) return;
			askRunStore.set({
				...snap,
				running: false,
				error: null
			});
		}
		//#endregion
		//#region src/client/ask-source.ts
		/** The claimed composer token: `/ask <question>`. */
		const ASK_CLAIM_TOKEN = "/ask";
		/**
		* Per-session official-continuation gates, registered by the mounted canvas.
		* The composer asks its session's gate before choosing the canvas ask loop;
		* the canvas unmounts clear the entry, so a stale board can never answer for
		* another session.
		*/
		const officialGates = /* @__PURE__ */ new Map();
		/**
		* Register the mounted canvas's official-continuation gate for one session.
		* @param sessionId - the bound session.
		* @param gate - decides whether a reference set continues the official conversation.
		* @returns the unregister callback for the canvas unmount.
		*/
		function registerOfficialGate(sessionId, gate) {
			officialGates.set(sessionId, gate);
			return () => {
				if (officialGates.get(sessionId) === gate) officialGates.delete(sessionId);
			};
		}
		/**
		* Whether this ask belongs to the official conversation (the host composer
		* submits it) rather than the canvas ask loop.
		* @param sessionId - the bound session.
		* @param references - the composer chips decoded for the canvas ask.
		* @returns the mounted canvas's answer, or false without a mounted canvas.
		*/
		function continuesOfficialConversation(sessionId, references) {
			return officialGates.get(sessionId)?.(references) ?? false;
		}
		/**
		* Register the command source on the given root context. Trigger source
		* implementations keep no session copies — the claim is per-submission
		* against the current session.
		*/
		function registerAskSource(ctx) {
			const source = {
				trigger: "/",
				name: "mindgraph-ask",
				order: 100,
				showGroupTitle: false,
				candidates: () => Promise.resolve([]),
				onPick: () => void 0,
				/**
				* Adjudication hook: claim any line that reads as `/ask <question>`;
				* otherwise stay out of the way.
				*/
				matchEnter: (session, line) => {
					if (!line.startsWith("/ask")) return Promise.resolve(void 0);
					if (line.slice(4).trim().length === 0) return Promise.resolve(void 0);
					const sessionId = session.sessionId;
					return Promise.resolve({ claim: {
						name: "ask",
						token: ASK_CLAIM_TOKEN,
						submit: (args) => {
							runAsk(sessionId, args.trim());
							return Promise.resolve({ kind: "success" });
						}
					} });
				}
			};
			ctx.effect(() => ctx.inputTriggers.registerSource(source), "dsh-mindgraph: /ask claim");
		}
		/**
		* Fire-and-forget ask against the canvas. Progressive events land in the
		* module ask-run store; the canvas reloads once the run settles.
		*
		* Exported for both the `/ask` composer claim and the canvas's own ask bar.
		*/
		async function runAsk(sessionId, question) {
			const runId = beginAskRun();
			return runAskWithReferences(sessionId, question, liftReferences(), runId);
		}
		/**
		* Fire-and-forget ask against the canvas with an explicit reference set
		* (composer chips decoded by the host-composer takeover, or the lifted
		* canvas selection for the ask bar). `runId` is optional (fresh when
		* omitted); callers that already hold a run id from `beginAskRun` pass it
		* to keep the snapshot ownership consistent.
		*/
		async function runAskWithReferences(sessionId, question, references, runId) {
			const actualRunId = runId ?? beginAskRun();
			setAskQuestion(actualRunId, question);
			setAskReferences(actualRunId, references);
			const prompt = readAskPrompt(window.localStorage);
			try {
				for await (const event of askMindGraph(sessionId, question, references, prompt)) switch (event.kind) {
					case "node":
						setAskNodeId(actualRunId, event.nodeId, event.edgeId);
						break;
					case "thinking":
						appendAskStep(actualRunId, {
							kind: "thought",
							text: event.text
						});
						break;
					case "tool-call":
						appendAskStep(actualRunId, {
							kind: "tool_call",
							name: event.name,
							callIndex: event.index,
							callId: event.id,
							...event.arguments === void 0 ? {} : { args: event.arguments }
						});
						break;
					case "tool-result":
						settleAskTool(actualRunId, event.id, event.text, event.isError);
						break;
					case "text":
						appendAskText(actualRunId, event.delta);
						break;
					case "text-revoke":
						revokeAskText(actualRunId, event.delta);
						break;
					case "done":
					case "error": break;
				}
				settleAskDone(actualRunId);
			} catch (error) {
				settleAskError(actualRunId, error instanceof Error ? error.message : String(error));
			}
		}
		//#endregion
		//#region src/client/official-ask.ts
		/**
		* Whether this ask continues the official conversation: exactly one
		* whole-block reference to the newest assistant transcript card. A line
		* range, a second reference, a user card, or an earlier block all describe a
		* canvas-scoped question instead.
		* @param references - the composer chips decoded for the canvas ask.
		* @param nodes - the live board nodes.
		* @returns true when the question should be submitted to the official session.
		*/
		function referencesLastOfficialAssistant(references, nodes) {
			const [reference, ...extra] = references;
			if (reference === void 0 || extra.length > 0) return false;
			if (reference.startLine !== void 0 || reference.endLine !== void 0) return false;
			const target = nodes.find((node) => node.id === reference.nodeId);
			if (target === void 0) return false;
			const source = target.data.source;
			if (target.data.readonly !== true || source?.role !== "assistant") return false;
			let lastSeq = -1;
			for (const node of nodes) {
				const candidate = node.data.source;
				if (node.data.readonly === true && candidate?.role === "assistant" && candidate.seq > lastSeq) lastSeq = candidate.seq;
			}
			return source.seq === lastSeq;
		}
		//#endregion
		//#region src/client/locale-context.ts
		/**
		* React context carrying the bound translate seat into ReactFlow node
		* components, which render outside the slot props that MindGraphRoot receives.
		*/
		/** Translate seat for MindGraph copy, provided by the MindGraphRoot surface. */
		const MindGraphLocaleContext = (0, react.createContext)(null);
		/**
		* Read the MindGraph translate seat.
		* @returns the bound translate function.
		* @throws when no MindGraphRoot provider is mounted.
		*/
		function useMindGraphLocale() {
			const t = (0, react.useContext)(MindGraphLocaleContext);
			if (t === null) throw new Error("MindGraphLocaleContext missing; MindGraphRoot must provide the locale seat");
			return t;
		}
		//#endregion
		//#region src/client/node-context.tsx
		/**
		* React context carrying canvas-level UI state into ReactFlow node
		* components (which render in a separate React tree).
		*/
		const MindGraphNodeContext = (0, react.createContext)(null);
		/** Read the canvas interaction face provided by MindGraphRoot. */
		function useMindGraphNode() {
			const canvas = (0, react.useContext)(MindGraphNodeContext);
			if (canvas === null) throw new Error("MindGraphNodeContext missing; node rendered outside MindGraphRoot");
			return canvas;
		}
		//#endregion
		//#region src/client/tool-presentation.ts
		/** Argument keys, in priority order, that make the best row summary. */
		const ARG_FIELDS = [
			"file_path",
			"path",
			"command",
			"query",
			"pattern",
			"nodeId",
			"url"
		];
		/** Longest summary kept before ellipsis (one 24px row). */
		const MAX_SUMMARY = 120;
		/**
		* Classify a tool name into the canvas's presentation families. Prefixes win
		* over substrings so `read_terminal` reads as a read rather than a shell.
		* @param name - raw tool name (e.g. `read`, `pwsh`, `search_keyword`).
		* @returns the matching family, `generic` when nothing fits.
		*/
		function toolKind(name) {
			const value = name.toLowerCase();
			if (value.startsWith("read") || value === "node_info") return "read";
			if (value === "pwsh" || value === "bash" || value === "sh" || value.includes("shell") || value.includes("terminal") || value.includes("exec")) return "shell";
			if (value.startsWith("web") || value.includes("fetch") || value.includes("browse") || value.includes("http")) return "web";
			if (value.includes("search") || value.includes("grep")) return "search";
			if (value.includes("list") || value.includes("glob") || value === "ls") return "list";
			if (value.includes("edit") || value.includes("write") || value.includes("patch")) return "edit";
			return "generic";
		}
		/**
		* Pick the row summary out of a tool call's argument text. Tolerates the
		* partial JSON a streaming call carries: a complete known field wins even when
		* the object has not closed yet, otherwise the first argument line is used.
		* @param name - raw tool name, the fallback summary.
		* @param label - argument text (JSON, partial JSON, or the first args line).
		* @returns one collapsed row's summary text.
		*/
		function toolSummary(name, label) {
			const raw = label.trim();
			if (raw.length === 0) return name;
			const parsed = parseObject$1(raw);
			if (parsed !== void 0) {
				for (const key of ARG_FIELDS) {
					const value = parsed[key];
					if (typeof value === "string" && value.trim().length > 0) return truncate(value);
				}
				return name;
			}
			for (const key of ARG_FIELDS) {
				const value = matchStringField(raw, key);
				if (value !== void 0 && value.trim().length > 0) return truncate(value);
			}
			const newline = raw.indexOf("\n");
			return truncate((newline === -1 ? raw : raw.slice(0, newline)).trim());
		}
		/**
		* Resolve one tool row's family and summary. A `generic` tool keeps its name
		* as the summary: without a family title, the name is the only useful label.
		* @param name - raw tool name.
		* @param label - argument text.
		* @returns the row's presentation.
		*/
		function toolPresentation(name, label) {
			const kind = toolKind(name);
			return {
				kind,
				summary: kind === "generic" ? name : toolSummary(name, label)
			};
		}
		/**
		* Parse a tool call's argument text for callers that need fields beyond the
		* row summary (read windows, shell commands).
		* @param label - argument text (complete JSON, partial JSON, or args line).
		* @returns the parsed object, or undefined for partial/non-object text.
		*/
		function toolArgs(label) {
			return parseObject$1(label.trim());
		}
		/** Parse a complete JSON object, or undefined for partial/non-object text. */
		function parseObject$1(raw) {
			if (!raw.startsWith("{")) return void 0;
			try {
				return JSON.parse(raw);
			} catch {
				return;
			}
		}
		/**
		* Read one string field out of incomplete JSON text. The closing quote is
		* optional: a streaming delta may not have delivered it yet, and the partial
		* value still reads better than the raw fragment.
		*/
		function matchStringField(raw, key) {
			const body = new RegExp(`"${key}"\\s*:\\s*"((?:[^"\\\\]|\\\\.)*)"?`).exec(raw)?.[1];
			if (body === void 0) return void 0;
			try {
				return JSON.parse(`"${body}"`);
			} catch {
				return;
			}
		}
		/** Collapse whitespace and clip to the one-row summary budget. */
		function truncate(value) {
			const oneLine = value.replace(/\s+/g, " ").trim();
			return oneLine.length > MAX_SUMMARY ? `${oneLine.slice(0, MAX_SUMMARY - 1)}…` : oneLine;
		}
		//#endregion
		//#region src/client/tool-body.ts
		/** The DSH read result envelope: `<path>…</path>\n<type>file</type>\n<content>…`. */
		const READ_ENVELOPE = /^<path>([^\n]*)<\/path>\n<type>file<\/type>\n<content>\n([\s\S]*)\n<\/content>\s*$/u;
		/** Extensions the code card renders with a grammar; anything else stays plain. */
		const GRAMMAR_EXTENSIONS = new Set([
			"ts",
			"tsx",
			"js",
			"jsx",
			"json",
			"md",
			"css",
			"html",
			"py",
			"sh",
			"ps1",
			"psm1",
			"yml",
			"yaml",
			"toml",
			"rs",
			"go",
			"java",
			"c",
			"cpp",
			"h",
			"sql"
		]);
		/**
		* Derive the read card's numbered window from a call's result text.
		*
		* Handles the three shapes a canvas call produces: the DSH read envelope, the
		* mindgraph `read_line` JSON envelope (which states its window and total), and
		* any other text (numbered from line 1). Falls back to the call's argument
		* start line when the result does not state one.
		* @param body - complete tool result text.
		* @param args - parsed call arguments, when available.
		* @param fallbackTitle - banner title when the result names no path.
		* @returns the read card's content.
		*/
		function readBody(body, args, fallbackTitle) {
			const envelope = READ_ENVELOPE.exec(body.trim());
			if (envelope !== null) {
				const path = envelope[1];
				const parsed = guttedLines(envelope[2], positiveInteger(args?.offset) ?? 1);
				const lang = language(path);
				return {
					lines: parsed.lines,
					totalLines: parsed.totalLines,
					...path.length > 0 ? { title: path } : titleOf(fallbackTitle),
					...lang === void 0 ? {} : { lang }
				};
			}
			const parsed = parseObject(body);
			const content = typeof parsed?.content === "string" ? parsed.content : void 0;
			if (content !== void 0) {
				const start = positiveInteger(parsed?.startLine) ?? positiveInteger(args?.startLine) ?? 1;
				const lines = numberLines(content, start);
				const total = positiveInteger(parsed?.totalLines) ?? lines.length;
				const nodeId = typeof parsed?.nodeId === "string" && parsed.nodeId.length > 0 ? parsed.nodeId : void 0;
				return {
					lines,
					totalLines: Math.max(total, start + lines.length - 1),
					...titleOf(nodeId ?? fallbackTitle)
				};
			}
			const lines = numberLines(body, positiveInteger(args?.offset) ?? positiveInteger(args?.startLine) ?? 1);
			return {
				lines,
				totalLines: lines.length,
				...titleOf(fallbackTitle)
			};
		}
		/** Spread a title only when one exists. */
		function titleOf(title) {
			return title === void 0 ? {} : { title };
		}
		/**
		* Read a shell call's command from its parsed arguments.
		* @param args - parsed call arguments.
		* @param fallback - the raw argument line when no `command` field exists.
		* @returns the command text to render on the prompt line.
		*/
		function terminalCommand(args, fallback) {
			const command = typeof args?.command === "string" ? args.command.trim() : "";
			if (command.length > 0) return command;
			const partial = /"command"\s*:\s*"((?:[^"\\]|\\.)*)"?/u.exec(fallback)?.[1];
			if (partial === void 0) return fallback;
			try {
				return JSON.parse(`"${partial}"`);
			} catch {
				return partial;
			}
		}
		/** Number `text`'s lines from `start`, keeping blank lines. */
		function numberLines(text, start) {
			return text.split("\n").map((line, index) => ({
				number: start + index,
				text: line
			}));
		}
		/** The read tool's own gutter: `N: ` (or `N:` on a blank line). */
		const READ_GUTTER = /^(\d+): ?(.*)$/u;
		/** The read tool's trailing window note, which states the file's total. */
		const READ_END_NOTE = /^\(End of file - total (\d+) lines?\)$/u;
		/**
		* Read the read tool's already-gutter-numbered window. The tool prefixes every
		* line with its file number, so the card must reuse that number instead of
		* numbering again; a trailing `(End of file - total N lines)` note becomes the
		* card's total and is not a content line.
		* @param text - the envelope's `<content>` payload.
		* @param start - window start used only when the payload carries no gutters.
		* @returns the content lines and the file's total line count.
		*/
		function guttedLines(text, start) {
			const raw = text.split("\n");
			if (raw.filter((line) => READ_GUTTER.test(line)).length === 0) {
				const lines = numberLines(text, start);
				return {
					lines,
					totalLines: lines.length
				};
			}
			const lines = [];
			let totalLines = 0;
			for (const line of raw) {
				const note = READ_END_NOTE.exec(line.trim());
				if (note !== null) {
					totalLines = Number(note[1]);
					continue;
				}
				const match = READ_GUTTER.exec(line);
				if (match === null) continue;
				lines.push({
					number: Number(match[1]),
					text: match[2]
				});
			}
			return {
				lines,
				totalLines: Math.max(totalLines, lines.at(-1).number)
			};
		}
		/** Positive integer argument, or undefined for anything else. */
		function positiveInteger(value) {
			return typeof value === "number" && Number.isInteger(value) && value >= 1 ? value : void 0;
		}
		/** Parse a complete JSON object, or undefined for non-object text. */
		function parseObject(text) {
			const trimmed = text.trim();
			if (!trimmed.startsWith("{")) return void 0;
			try {
				return JSON.parse(trimmed);
			} catch {
				return;
			}
		}
		/** Grammar hint for a path's extension, when the card supports it. */
		function language(path) {
			const extension = /\.([A-Za-z0-9]+)$/u.exec(path)?.[1]?.toLowerCase();
			return extension !== void 0 && GRAMMAR_EXTENSIONS.has(extension) ? extension : void 0;
		}
		//#endregion
		//#region src/client/NodeFlow.tsx
		/**
		* Conversation-flow body parts for a node card: the question header, one
		* process group per contiguous run of reasoning/tool rows, and paragraph
		* blocks with per-line handles. Mirrors the official Chat view's column (step
		* process → answer text) using the same ui-primitives, without importing
		* another feature package's internals.
		*/
		/** Render one top-level mdast block with the ui-primitives pipeline. */
		function renderOne(block, context) {
			return (0, _deepseek_ai_dsh_client_ui_primitives.renderBlocks)([{
				node: block.node,
				key: 0
			}], context)[0] ?? null;
		}
		/** A markdown block row: renders its mdast node via the ui-primitives
		*  pipeline, and on hover reveals a dot handle on each side (original app
		*  parity). */
		function MarkdownBlock({ block, context, highlighted }) {
			const [hovered, setHovered] = (0, react.useState)(false);
			const handleOpacity = hovered ? "mg-handle-p-on" : "";
			const isHr = block.node.type === "thematicBreak";
			const isHighlighted = highlighted && !isHr;
			const handle = !isHr && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Handle$1, {
				type: "source",
				position: Position.Left,
				id: `handle-p-left-${block.startLine}`,
				onMouseDown: (e) => e.stopPropagation(),
				onPointerDown: (e) => e.stopPropagation(),
				className: `mg-handle-p mg-handle-p-left ${handleOpacity}`,
				style: {
					top: "50%",
					transform: "translateY(-50%)"
				},
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { className: "mg-handle-p-dot" })
			}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Handle$1, {
				type: "source",
				position: Position.Right,
				id: `handle-p-right-${block.startLine}`,
				onMouseDown: (e) => e.stopPropagation(),
				onPointerDown: (e) => e.stopPropagation(),
				className: `mg-handle-p mg-handle-p-right ${handleOpacity}`,
				style: {
					top: "50%",
					transform: "translateY(-50%)"
				},
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { className: "mg-handle-p-dot" })
			})] });
			const wrap = (children, extraClass = "") => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: `mg-para ${extraClass}${isHighlighted ? " mg-highlight" : ""}`,
				"data-line-number": block.startLine,
				onMouseEnter: () => setHovered(true),
				onMouseLeave: () => setHovered(false),
				children: [handle, children]
			});
			if (isHr) return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				className: "mg-block-row",
				"data-line-number": block.startLine,
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("hr", {})
			});
			if (block.node.type === "table") return wrap(/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				className: "mg-table-wrap",
				children: renderOne(block, context)
			}), "mg-para-table");
			if (block.node.type === "list") return wrap(renderOne(block, context), "mg-para-list");
			return wrap(renderOne(block, context));
		}
		/** First line of a reasoning block, markers stripped (the settled preview). */
		function firstThinkingLine(text) {
			const newline = text.indexOf("\n");
			return newline === -1 ? text : text.slice(0, newline);
		}
		/**
		* First line of the latest completed paragraph — the preview the chat advances
		* while a reasoning block still streams, so the summary never shows a half-
		* typed sentence.
		*/
		function latestThinkingParagraphLine(text) {
			let summary = "";
			let paragraphStart = 0;
			const separator = /\r?\n(?:[\t ]*\r?\n)+/g;
			for (;;) {
				const nextParagraph = separator.exec(text);
				const paragraphEnd = nextParagraph === null ? text.length : nextParagraph.index;
				const newline = text.indexOf("\n", paragraphStart);
				if (newline !== -1 && newline <= paragraphEnd) {
					const candidate = text.slice(paragraphStart, newline).trim();
					if (candidate.length > 0) summary = candidate;
				}
				if (nextParagraph === null) return summary;
				paragraphStart = nextParagraph.index + nextParagraph[0].length;
			}
		}
		/**
		* Inline reasoning disclosure, rendered the way the chat transcript renders a
		* think block: the official 24px row (think icon, title, dot separator,
		* one-line preview, hover chevron) opening into the complete Markdown in
		* compact typography, indented under the title with no panel chrome.
		* Reasoning is process, not referenceable content, so the row opts out of the
		* canvas's text-lift flow.
		*/
		function ReasoningRow({ text, labels, t, running = false }) {
			const [open, setOpen] = (0, react.useState)(false);
			const preview = (0, react.useMemo)(() => (running ? latestThinkingParagraphLine(text) : firstThinkingLine(text)).replaceAll("**", ""), [running, text]);
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				className: "mg-node-reasoning",
				"data-no-ref": true,
				onDoubleClick: (event) => event.stopPropagation(),
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.DisclosureRow, {
					className: "mg-node-reasoning-disclosure",
					rowClassName: "mg-node-reasoning-row",
					titleClassName: "mg-node-reasoning-title",
					contentClassName: "mg-node-reasoning-content",
					icon: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.IconThinkOutlineRegular, { size: 14 }),
					title: t("node.reasoning.title"),
					open,
					expandable: true,
					expandOnRowClick: true,
					running,
					onToggle: () => setOpen((value) => !value),
					collapsedContent: preview.length > 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: "mg-node-reasoning-sep",
						"aria-hidden": true
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: "mg-node-reasoning-summary",
						"data-streaming": running || void 0,
						children: preview
					})] }) : void 0,
					children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: "mg-node-reasoning-body",
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.MarkdownText, {
							text,
							streaming: running,
							labels,
							variant: "compact",
							omitHtml: true
						})
					})
				})
			});
		}
		/** Content lines a node's tool card shows before collapsing, matching the chat row. */
		const TOOL_BODY_MAX_LINES = 8;
		/** Localized chrome for the official read card inside a node row. */
		function readCardLabels(t) {
			return {
				codeLabel: t("node.tool.code"),
				wrapLabel: t("node.tool.wrap"),
				unwrapLabel: t("node.tool.unwrap"),
				window: (shown, total) => t("node.tool.window", {
					shown,
					total
				}),
				copy: t("node.tool.copy"),
				copied: t("node.tool.copied"),
				collapseAria: t("node.tool.collapseAria"),
				expandAria: (count) => t("node.tool.expandAria", { count }),
				collapse: t("node.tool.collapse"),
				expand: (count) => t("node.tool.expand", { count })
			};
		}
		/** Localized chrome for the official terminal block inside a node row. */
		function terminalCardLabels(t) {
			return {
				commandLine: (line) => t("node.tool.commandLine", { line }),
				signal: (signal) => t("node.tool.signal", { signal }),
				exitCode: (code) => t("node.tool.exitCode", { code }),
				noExitCode: t("node.tool.noExitCode"),
				running: t("node.tool.running"),
				failed: t("node.tool.failed"),
				done: t("node.tool.done"),
				copy: t("node.tool.copy"),
				copied: t("node.tool.copied"),
				noOutput: t("node.tool.noOutput"),
				collapseAria: t("node.tool.terminalCollapseAria"),
				collapse: t("node.tool.collapse"),
				expandAria: (count) => t("node.tool.terminalExpandAria", { count }),
				expand: (count) => t("node.tool.expand", { count })
			};
		}
		/** Localized row titles per tool family. */
		const TOOL_TITLE = {
			read: "node.tool.read",
			list: "node.tool.list",
			search: "node.tool.search",
			shell: "node.tool.shell",
			edit: "node.tool.edit",
			web: "node.tool.web",
			generic: "node.thought.toolCall"
		};
		/**
		* Leading glyph for a tool row, following the official tool-row families:
		* search reads as a magnifier, read/list as the browse glyph, shell as the
		* invocation mark, edit and web with their own glyphs.
		* @param kind - resolved tool family.
		* @returns the row's leading icon.
		*/
		function toolIcon(kind) {
			switch (kind) {
				case "search": return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.IconSearchOutlineRegular, { size: 14 });
				case "read":
				case "list": return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.IconBrowseOutlineRegular, { size: 14 });
				case "shell": return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.IconApiOutlineRegular, { size: 14 });
				case "edit": return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.IconEditOutlineRegular, { size: 14 });
				case "web": return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.IconGlobeOutlineRegular, { size: 14 });
				case "generic": return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.IconSparkleRegular, { size: 14 });
			}
		}
		/**
		* One tool invocation/failure row. Renders through the shared 24px
		* DisclosureRow chrome (leading glyph, title, dot separator, summary, hover
		* chevron) — the same component the official chat and this card's reasoning
		* rows use — so a canvas card's process rows read exactly like the
		* transcript's. The title names the tool family (`读取`, `运行命令`) and the
		* summary carries the call's most telling argument (`package.json`, the
		* command, the query). Expanding reveals the call's complete result through
		* the same ui-primitives card the chat draws — a read window for file tools, a
		* terminal block for shell tools. A failed call shows its error text in the
		* summary instead.
		*/
		function ToolRow({ name, label, status, body, t }) {
			const [open, setOpen] = (0, react.useState)(false);
			const failed = status === "error";
			const presentation = (0, react.useMemo)(() => toolPresentation(name, label), [name, label]);
			const args = (0, react.useMemo)(() => toolArgs(label), [label]);
			const readLabels = (0, react.useMemo)(() => readCardLabels(t), [t]);
			const terminalLabels = (0, react.useMemo)(() => terminalCardLabels(t), [t]);
			const readModel = (0, react.useMemo)(() => body === void 0 ? void 0 : readBody(body, args, presentation.summary), [
				body,
				args,
				presentation.summary
			]);
			const raw = label.trim();
			const summary = failed ? raw : presentation.kind !== "generic" && presentation.summary === name.trim() ? "" : presentation.summary;
			const detail = failed ? void 0 : body;
			const expandable = detail !== void 0 && detail.length > 0;
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				className: "mg-node-tool",
				"data-no-ref": true,
				"data-status": status,
				onDoubleClick: (event) => {
					event.stopPropagation();
				},
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.DisclosureRow, {
					className: "mg-node-reasoning-disclosure",
					rowClassName: "mg-node-reasoning-row",
					titleClassName: "mg-node-reasoning-title",
					icon: toolIcon(presentation.kind),
					title: t(failed ? "node.thought.toolFail" : TOOL_TITLE[presentation.kind]),
					open,
					expandable,
					expandOnRowClick: true,
					keepContentWhenOpen: true,
					onToggle: () => setOpen((value) => !value),
					collapsedContent: summary.length > 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: "mg-node-reasoning-sep",
						"aria-hidden": true
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: failed ? "mg-node-tool-error" : "mg-node-tool-name",
						children: summary
					})] }) : void 0,
					children: expandable && (presentation.kind === "shell" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: "mg-node-tool-card",
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.TerminalBlock, {
							command: terminalCommand(args, raw),
							output: detail,
							running: status === "running",
							maxLines: TOOL_BODY_MAX_LINES,
							labels: terminalLabels
						})
					}) : presentation.kind === "read" && readModel !== void 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: "mg-node-tool-card",
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.ReadBlock, {
							...readModel.title === void 0 ? {} : { label: readModel.title },
							lines: readModel.lines,
							totalLines: readModel.totalLines,
							...readModel.lang === void 0 ? {} : { lang: readModel.lang },
							maxLines: TOOL_BODY_MAX_LINES,
							labels: readLabels
						})
					}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: "mg-node-tool-body",
						children: detail
					}))
				})
			});
		}
		/**
		* One agent turn's process stretch, rendered the way the chat transcript
		* renders it: a single disclosure header (activity glyph, category title, step
		* count) over a capped, edge-faded scroll body holding the reasoning and tool
		* rows in order. The header starts open while the turn streams so live steps
		* stay visible; a settled card opens on demand.
		*/
		function ProcessGroup({ rows, labels, t, running = false }) {
			const [open, setOpen] = (0, react.useState)(running);
			const [edges, setEdges] = (0, react.useState)({
				up: false,
				down: false
			});
			const bodyRef = (0, react.useRef)(null);
			const syncEdges = (0, react.useCallback)(() => {
				const el = bodyRef.current;
				if (el === null) return;
				const up = el.scrollTop > 1;
				const down = el.scrollTop + el.clientHeight < el.scrollHeight - 1;
				setEdges((prev) => prev.up === up && prev.down === down ? prev : {
					up,
					down
				});
			}, []);
			(0, react.useEffect)(() => {
				syncEdges();
			}, [
				open,
				rows.length,
				syncEdges
			]);
			const hasThinking = rows.some((row) => row.kind === "reasoning");
			const hasTools = rows.some((row) => row.kind === "tool");
			const firstTool = rows.find((row) => row.kind === "tool");
			const toolKindFirst = firstTool?.kind === "tool" ? toolPresentation(firstTool.name, firstTool.label).kind : void 0;
			const title = hasThinking && hasTools ? t("node.process.mixed") : hasThinking ? t("node.reasoning.title") : t("node.thought.toolCall");
			const classes = [
				"mg-node-process-body",
				"nowheel",
				"nodrag",
				edges.up ? "mg-node-process-fade-top" : "",
				edges.down ? "mg-node-process-fade-bottom" : ""
			].filter((value) => value.length > 0).join(" ");
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				className: "mg-node-process",
				"data-no-ref": true,
				onDoubleClick: (event) => {
					event.stopPropagation();
				},
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.DisclosureRow, {
					className: "mg-node-reasoning-disclosure",
					rowClassName: "mg-node-reasoning-row",
					titleClassName: "mg-node-reasoning-title",
					icon: toolKindFirst !== void 0 ? toolIcon(toolKindFirst) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.IconThinkOutlineRegular, { size: 14 }),
					title,
					open,
					expandable: true,
					expandOnRowClick: true,
					running,
					onToggle: () => {
						setOpen((value) => !value);
					},
					collapsedContent: rows.length > 1 ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: "mg-node-reasoning-sep",
						"aria-hidden": true
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: "mg-node-reasoning-summary",
						children: t("node.process.steps", { count: rows.length })
					})] }) : void 0,
					children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						ref: bodyRef,
						className: classes,
						onScroll: syncEdges,
						children: rows.map((row, index) => {
							const tail = running && index === rows.length - 1;
							if (row.kind === "reasoning") return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ReasoningRow, {
								text: row.text,
								labels,
								t,
								running: tail
							}, `reasoning-${index}`);
							return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ToolRow, {
								name: row.name,
								label: row.label,
								status: row.status,
								...row.body === void 0 ? {} : { body: row.body },
								t
							}, `tool-${index}`);
						})
					})
				})
			});
		}
		/**
		* Question header above an answer body: the transcript's user bubble, aligned
		* to the card's right edge and clamped to two lines. The bubble only becomes
		* a control when the text actually overflows it, so a short prompt carries no
		* dead affordance.
		*/
		function QuestionHead({ text, t, highlighted = false }) {
			const [open, setOpen] = (0, react.useState)(false);
			const [overflowing, setOverflowing] = (0, react.useState)(false);
			const textRef = (0, react.useRef)(null);
			(0, react.useLayoutEffect)(() => {
				const element = textRef.current;
				if (element === null || open) return;
				const measure = () => {
					setOverflowing(element.scrollHeight - element.clientHeight > 1);
				};
				measure();
				const observer = new ResizeObserver(measure);
				observer.observe(element);
				return () => {
					observer.disconnect();
				};
			}, [open, text]);
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: `mg-node-question-head${highlighted ? " mg-highlight" : ""}`,
				"data-no-ref": true,
				"data-open": open || void 0,
				onDoubleClick: (event) => event.stopPropagation(),
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.UserMessageBubble, {
					className: "mg-node-question-bubble",
					children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						ref: textRef,
						className: "mg-node-question-text",
						children: text
					})
				}), overflowing && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
					type: "button",
					className: "mg-node-question-toggle",
					"aria-expanded": open,
					onClick: (event) => {
						event.stopPropagation();
						setOpen((value) => !value);
					},
					children: t(open ? "node.question.collapse" : "node.question.expand")
				})]
			});
		}
		//#endregion
		//#region src/client/MindGraphTextNode.tsx
		/**
		* DSH-style text node: a card with markdown content and one source handle
		* pair per rendered block (handle-p-left-N / handle-p-right-N) so the AI can
		* connect to a specific paragraph. The title lives in the markdown body as
		* the first # heading — there is no separate label row. Lifting a text
		* selection inside the content pushes a NodeSelection to the canvas
		* (reference insert); AI nodes render a thinking timeline recovered from
		* their persisted steps.
		*/
		const NODE_MIN_WIDTH = 240;
		const NODE_MAX_WIDTH = 1200;
		/** User-selectable card background colors for the node settings popover. */
		const BG_OPTIONS = [
			"#272729",
			"#3b2f2f",
			"#2f3b3b",
			"#34343f",
			"#3b3b2f",
			"#4a3140"
		];
		function IconPencil({ size = 14 }) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("svg", {
				viewBox: "0 0 24 24",
				width: size,
				height: size,
				fill: "none",
				stroke: "currentColor",
				strokeWidth: "2",
				strokeLinecap: "round",
				strokeLinejoin: "round",
				"aria-hidden": true,
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M17 3a2.8 2.8 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z" })
			});
		}
		function IconCopy({ size = 14 }) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("svg", {
				viewBox: "0 0 24 24",
				width: size,
				height: size,
				fill: "none",
				stroke: "currentColor",
				strokeWidth: "2",
				strokeLinecap: "round",
				strokeLinejoin: "round",
				"aria-hidden": true,
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("rect", {
					x: "9",
					y: "9",
					width: "13",
					height: "13",
					rx: "2"
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" })]
			});
		}
		function IconGear({ size = 14 }) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("svg", {
				viewBox: "0 0 24 24",
				width: size,
				height: size,
				fill: "none",
				stroke: "currentColor",
				strokeWidth: "2",
				strokeLinecap: "round",
				strokeLinejoin: "round",
				"aria-hidden": true,
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("circle", {
					cx: "12",
					cy: "12",
					r: "3"
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" })]
			});
		}
		/** Footer of the node settings popover: snapshot the card's current lines as a
		new revision (idempotent on the host), show how that went, and offer the
		reset link while any presentation override is in effect. */
		function SettingsFooter({ nodeId, lines, customised, onReset }) {
			const t = useMindGraphLocale();
			const canvas = useMindGraphNode();
			const [outcome, setOutcome] = (0, react.useState)("idle");
			const [revision, setRevision] = (0, react.useState)(0);
			const [busy, setBusy] = (0, react.useState)(false);
			(0, react.useEffect)(() => {
				if (outcome !== "saved") return;
				const timer = setTimeout(() => setOutcome("idle"), 2600);
				return () => clearTimeout(timer);
			}, [outcome]);
			const save = () => {
				setBusy(true);
				setOutcome("idle");
				canvas.saveNodeVersion(nodeId, lines).then((next) => {
					setRevision(next);
					setOutcome("saved");
				}).catch(() => setOutcome("failed")).finally(() => setBusy(false));
			};
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: "mg-node-settings-footer",
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
					type: "button",
					className: "mg-node-settings-link",
					disabled: busy,
					onClick: save,
					children: t("node.settings.saveVersion")
				}), customised && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
					type: "button",
					className: "mg-node-settings-link mg-node-settings-link-danger",
					onClick: onReset,
					children: t("node.settings.reset")
				})]
			}), outcome !== "idle" && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				className: "mg-node-settings-status",
				"data-tone": outcome,
				children: outcome === "saved" ? t("node.settings.versionSaved", { revision }) : t("node.settings.versionFail")
			})] });
		}
		/** Whether a block's first line falls inside the highlight range. */
		function inHighlight(block, highlight) {
			if (highlight === null) return false;
			if (highlight.startLine === void 0) return true;
			return block.startLine >= highlight.startLine && block.startLine <= (highlight.endLine ?? highlight.startLine);
		}
		/**
		* Normalize the two process shapes (live ask steps / persisted transcript
		* report steps) into ordered body rows.
		* @param steps - `data.steps`, `data.thinking`, or `ai.steps`, in precedence order.
		* @returns reasoning and tool rows in transcript order; successful tool
		*   results are dropped (the invocation row already represents them).
		*/
		function stepsToFlowParts(steps) {
			if (steps === void 0) return [];
			const rows = [];
			for (const step of steps) if ("kind" in step) {
				if (step.kind === "thought") {
					const text = step.text ?? "";
					if (text.trim().length > 0) rows.push({
						kind: "reasoning",
						text
					});
				} else if (step.kind === "tool_call") rows.push({
					kind: "tool",
					name: step.name ?? "",
					label: step.args ?? "",
					status: step.ok === true ? "done" : "running",
					...step.body === void 0 ? {} : { body: step.body }
				});
				else if (step.kind === "tool_result" && step.ok !== true) rows.push({
					kind: "tool",
					name: step.name ?? "",
					label: step.summary ?? "",
					status: "error"
				});
			} else if (step.tool !== void 0) rows.push({
				kind: "tool",
				name: step.tool,
				label: step.label,
				status: step.status === "error" ? "error" : step.status === "running" ? "running" : "done"
			});
			else if (step.label.trim().length > 0) rows.push({
				kind: "reasoning",
				text: step.label
			});
			return rows;
		}
		const MindGraphTextNode = (0, react.memo)(function MindGraphTextNode({ data, selected, id }) {
			const t = useMindGraphLocale();
			const canvas = useMindGraphNode();
			/** Conversation materialization marks nodes immutable: they render without
			an editor and the canvas offers "clone" instead of in-place editing. */
			const isReadonly = data.readonly === true;
			const isMainline = data.mainline === true;
			/** A streaming ask/answer preview is host-owned until it settles. */
			const isStreaming = data.streaming === true;
			/** What may be done to this block: official transcript mirror, canvas
			conversation card, or plain note. */
			const kind = blockKind(data);
			/** Tag/jump highlight targeting this node (whole-card flash when null range). */
			const nodeHighlight = canvas.highlight !== null && canvas.highlight.nodeId === id ? canvas.highlight : null;
			/** Node settings popover (background / font size / thinking toggle). */
			const [settingsOpen, setSettingsOpen] = (0, react.useState)(false);
			const settingsRef = (0, react.useRef)(null);
			/** Close the settings popover when clicking anything that is not the
			popover itself — the node body, other nodes, or the pane all dismiss
			it. (The gear toggle already flips it, so an outside click only ever
			closes.) */
			(0, react.useEffect)(() => {
				if (!settingsOpen) return;
				const onDocPointerDown = (e) => {
					const panel = settingsRef.current;
					if (panel && panel.contains(e.target)) return;
					setSettingsOpen(false);
				};
				const onKeyDown = (e) => {
					if (e.key === "Escape") setSettingsOpen(false);
				};
				document.addEventListener("mousedown", onDocPointerDown, true);
				document.addEventListener("keydown", onKeyDown);
				return () => {
					document.removeEventListener("mousedown", onDocPointerDown, true);
					document.removeEventListener("keydown", onKeyDown);
				};
			}, [settingsOpen]);
			const [width, setWidth] = (0, react.useState)(data.width ?? canvas.defaultWidth);
			/** Double-click editing: a modal textarea over the rendered markdown. */
			const [editing, setEditing] = (0, react.useState)(false);
			const [draft, setDraft] = (0, react.useState)("");
			const contentRef = (0, react.useRef)(null);
			const nodeRef = (0, react.useRef)(null);
			/**
			* The card's painted hairline, measured rather than assumed: the browser
			* inflates a sub-pixel border at some device scales, and the floating
			* controls straddle that edge — they need the frame actually drawn to keep
			* their top and right margins equal.
			*/
			const [frame, setFrame] = (0, react.useState)(0);
			(0, react.useLayoutEffect)(() => {
				const element = nodeRef.current;
				if (element === null) return;
				setFrame((element.offsetWidth - element.clientWidth) / 2);
			}, []);
			/** Press point of the current text drag (manual selection bookkeeping). */
			const selectAnchorRef = (0, react.useRef)(null);
			/** Drag direction of the most recent text drag, set on mouseup by the
			mousedown closure and read by handleMouseUp when lifting a selection. */
			const dragDirRef = (0, react.useRef)("down");
			const editingRef = (0, react.useRef)(false);
			editingRef.current = editing;
			/**
			* User-set textarea height in screen pixels — survives zoom changes so a
			* manually enlarged editor is never re-clamped smaller on zoom-in. The
			* textarea lives inside the reactflow viewport whose transform scales CSS
			* px by zoom, so the style height must be ref/zoom to keep the visual
			* height constant at `ref` regardless of zoom.
			*/
			const editHeightRef = (0, react.useRef)(0);
			const rf = useReactFlow();
			/** Live viewport zoom — the textarea height (in CSS px inside the zoomed
			viewport) must be divided by zoom so it never exceeds the screen. */
			const zoom = useStore((s) => s.transform[2]);
			const isAI = data.type === "ai-response" || data.ai?.question !== void 0;
			const content = data.content ?? "";
			/** Ask-loop cards keep their prompt outside `lines`. */
			const askQuestion = data.ai?.question !== void 0 && data.ai.question.length > 0 ? data.ai.question : void 0;
			/**
			* A merged transcript card renders the user question as a leading markdown
			* blockquote in its own lines. That quote is presentation, not answer body:
			* detect it so the card can show the question header instead and start the
			* paragraph handles at the answer. Ask cards never have it (their prompt is
			* separate), so their answer may open with a blockquote of its own.
			*/
			const quote = (0, react.useMemo)(() => {
				if (data.ai !== void 0) return void 0;
				return data.source?.role === "assistant" || data.question !== void 0 ? leadingQuestion(content.split("\n")) : void 0;
			}, [
				content,
				data.ai,
				data.source?.role,
				data.question
			]);
			const questionText = data.question ?? askQuestion ?? quote?.text;
			/** A tag pointing at the quote lines should still flash the header. */
			const questionHighlighted = quote !== void 0 && nodeHighlight !== null && (nodeHighlight.startLine === void 0 || nodeHighlight.startLine <= quote.end && (nodeHighlight.endLine ?? nodeHighlight.startLine) >= 1);
			/** Mask the quote block while keeping real line numbers for the answer. */
			const bodyContent = (0, react.useMemo)(() => quote === void 0 ? content : content.split("\n").map((line, index) => index < quote.end ? "" : line).join("\n"), [content, quote]);
			const { text: tagText, tags: nodeTags } = (0, react.useMemo)(() => scanNodeTags(bodyContent, canvas.nodeIds), [bodyContent, canvas.nodeIds]);
			const { blocks, context } = (0, react.useMemo)(() => {
				const root = (0, _deepseek_ai_dsh_client_ui_primitives.parseGfm)(tagText);
				const targets = (0, _deepseek_ai_dsh_client_ui_primitives.createReferenceTargets)();
				(0, _deepseek_ai_dsh_client_ui_primitives.collectReferenceTargets)(root.children, targets);
				const blocks = root.children.map((node, index) => ({
					node,
					startLine: node.position?.start.line ?? index + 1
				})).filter((block) => block.node.type !== "definition" && block.node.type !== "footnoteDefinition");
				const nodeIds = canvas.nodeIds;
				return {
					blocks,
					context: {
						streaming: false,
						labels: {
							code: {
								copyLabel: t("node.markdown.copy"),
								copiedLabel: t("node.markdown.copied")
							},
							footnotes: t("node.markdown.footnotes")
						},
						fileMentions: { resolve: (value) => {
							const tag = nodeTags.find((candidate) => tagLabel(candidate) === value);
							if (tag !== void 0) {
								const nodeId = resolveShortId(tag.shortId, nodeIds);
								if (nodeId === void 0) return void 0;
								return {
									open: () => {
										canvas.openTag(tag, nodeId);
									},
									label: tagLabel(tag),
									title: t("node.mention.title", { nodeId })
								};
							}
						} },
						pathImages: void 0,
						omitHtml: true,
						targets,
						footnoteOrder: [],
						footnoteCounts: /* @__PURE__ */ new Map()
					}
				};
			}, [
				tagText,
				nodeTags,
				t,
				canvas
			]);
			const lines = (0, react.useMemo)(() => content.split("\n"), [content]);
			/** Persist an edited draft and leave editing mode. */
			const commitEdit = (0, react.useCallback)((value) => {
				setEditing(false);
				setEditMenuOpen(false);
				if (value !== content) canvas.onCommitNode(id, value);
			}, [
				canvas,
				id,
				content
			]);
			/** Enter editing: snapshot the current markdown into the draft. */
			const startEditing = (0, react.useCallback)(() => {
				if (editingRef.current) return;
				if (kind !== "note" || isStreaming) return;
				setEditMenuOpen(false);
				canvas.onSelect(null);
				setDraft(content);
				setEditing(true);
			}, [
				canvas,
				content,
				isStreaming,
				kind
			]);
			const registerEditor = canvas.registerEditor;
			(0, react.useEffect)(() => registerEditor(id, startEditing), [
				registerEditor,
				id,
				startEditing
			]);
			/** While editing, pin the outer scroll container (textarea autofocus
			otherwise scrolls the page and shifts the canvas anchor); restore the
			original scroll position when leaving edit mode. */
			(0, react.useEffect)(() => {
				if (!nodeRef.current) return;
				let scroller = nodeRef.current;
				while (scroller && scroller !== document.body) {
					const ov = getComputedStyle(scroller).overflowY;
					if (ov === "auto" || ov === "scroll") break;
					scroller = scroller.parentElement;
				}
				if (!scroller || scroller === document.body) return;
				const KEY = "mgEditScrollTop";
				if (editing) {
					scroller.dataset[KEY] = String(scroller.scrollTop);
					scroller.scrollTop = 0;
				} else if (scroller.dataset[KEY] !== void 0) {
					scroller.scrollTop = Number(scroller.dataset[KEY]);
					scroller.removeAttribute(`data-${KEY.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}`);
				}
			}, [editing]);
			/** Keep the whole textarea inside the visible viewport ratio (height in
			CSS px / zoom) and pan the canvas so the editing surface lands
			centered — anchored on the textarea box, not the node (AI nodes carry
			a steps list above the editor which would skew the center).
			The initial height is clamped to 60% of the viewport so huge nodes
			don't explode the screen, but max-height is left much looser (92%):
			with height === maxHeight the native resize grip could only shrink,
			never grow — the user had no way to enlarge the editor. */
			(0, react.useEffect)(() => {
				if (!editing || !nodeRef.current) return;
				const el = nodeRef.current.querySelector("textarea");
				if (!el) return;
				const vh = window.innerHeight;
				if (editHeightRef.current === 0) editHeightRef.current = Math.min(el.getBoundingClientRect().height, vh * .6);
				el.style.height = `${editHeightRef.current / zoom}px`;
				el.style.maxHeight = `${vh * .92 / zoom}px`;
				const ro = new ResizeObserver(() => {
					const px = el.getBoundingClientRect().height;
					if (px > 0) editHeightRef.current = px;
				});
				ro.observe(el);
				const raf = requestAnimationFrame(() => {
					const node = nodeRef.current?.getBoundingClientRect();
					const ta = el.getBoundingClientRect();
					const rRect = (nodeRef.current?.closest(".react-flow__renderer"))?.getBoundingClientRect();
					if (!node || !ta.width || !rRect) return;
					const cx = ta.left + ta.width / 2;
					const cy = ta.top + ta.height / 2;
					const vp = rf.getViewport();
					rf.setViewport({
						x: vp.x + (rRect.left + rRect.width / 2 - cx),
						y: vp.y + (rRect.top + rRect.height / 2 - cy),
						zoom: vp.zoom
					}, { duration: 200 });
				});
				return () => {
					cancelAnimationFrame(raf);
					ro.disconnect();
				};
			}, [
				editing,
				zoom,
				rf
			]);
			/** Lift a text selection inside the content (line numbers from data attrs).
			With no text selected, a plain click selects the node instead — the
			reactflow click path does reach the node root, but this guarantees it
			regardless of how the markdown intercepts mouse events. */
			const handleMouseUp = () => {
				const sel = window.getSelection();
				const text = sel?.toString().trim();
				if (canvas.textSelectId === id) canvas.setTextSelectId(null);
				if (!contentRef.current || editingRef.current) return;
				const inNoRef = (node) => {
					let el = node?.nodeType === Node.ELEMENT_NODE ? node : node?.parentElement;
					while (el !== null && el !== void 0 && el !== contentRef.current) {
						if (el.hasAttribute("data-no-ref")) return true;
						el = el.parentElement;
					}
					return false;
				};
				if (inNoRef(sel?.anchorNode ?? null) || inNoRef(sel?.focusNode ?? null)) {
					if (!text) canvas.selectNode(id);
					return;
				}
				if (!text) {
					canvas.selectNode(id);
					return;
				}
				const range = sel?.rangeCount ? sel.getRangeAt(0) : null;
				const rect = range?.getBoundingClientRect();
				if (!rect) return;
				const findLine = (node) => {
					let el = node?.nodeType === Node.ELEMENT_NODE ? node : node?.parentElement;
					while (el && el !== contentRef.current) {
						const attr = el.getAttribute?.("data-line-number");
						if (attr) return parseInt(attr, 10);
						el = el.parentElement;
					}
					return null;
				};
				const startLine = findLine(range?.startContainer ?? null) ?? 1;
				const endLine = findLine(range?.endContainer ?? null) ?? startLine;
				canvas.onSelect({
					text,
					nodeId: id,
					x: rect.left + rect.width / 2,
					y: rect.top,
					startLine,
					endLine,
					direction: dragDirRef.current
				});
			};
			const processSteps = data.steps ?? data.thinking ?? data.ai?.steps;
			const flowParts = (0, react.useMemo)(() => {
				if (data.flow !== void 0) return data.flow;
				const rows = stepsToFlowParts(processSteps);
				if (rows.length === 0) return [];
				const from = quote === void 0 ? 1 : quote.end + 1;
				return lines.length >= from ? [...rows, {
					kind: "text",
					from,
					to: lines.length
				}] : rows;
			}, [
				data.flow,
				processSteps,
				quote,
				lines.length
			]);
			const renderGroups = (0, react.useMemo)(() => {
				const parts = data.showThinking === false ? flowParts.filter((part) => part.kind === "text") : flowParts;
				const groups = [];
				for (const part of parts) {
					if (part.kind === "text") {
						groups.push(part);
						continue;
					}
					const last = groups[groups.length - 1];
					if (last !== void 0 && last.kind === "process") last.rows.push(part);
					else groups.push({
						kind: "process",
						rows: [part]
					});
				}
				return groups;
			}, [flowParts, data.showThinking]);
			/** Whether the card carries any reasoning/tool rows (settings + menu). */
			const hasProcess = flowParts.some((part) => part.kind !== "text");
			/** Conversation cards offer "convert to note"; a note edits directly. */
			const isConversation = kind !== "note";
			const [editMenuOpen, setEditMenuOpen] = (0, react.useState)(false);
			const editMenuItems = nodeActions(kind).map((action) => ({
				id: action,
				label: nodeActionLabel(action, t)
			}));
			/**
			* Start a width drag from the capsule's grip. Client pixels are divided by
			* zoom so the feel stays constant across zoom levels, and the settled width
			* comes from the drag itself — the render-scope `width` is stale by the time
			* the pointer lifts, so persisting it would save the pre-drag value.
			*/
			const startResize = (0, react.useCallback)((event) => {
				event.stopPropagation();
				event.preventDefault();
				const startX = event.clientX;
				const startW = width;
				let latest = startW;
				const onMove = (move) => {
					latest = Math.max(NODE_MIN_WIDTH, Math.min(NODE_MAX_WIDTH, startW + (move.clientX - startX) / zoom));
					setWidth(latest);
				};
				const onUp = () => {
					window.removeEventListener("mousemove", onMove);
					window.removeEventListener("mouseup", onUp);
					canvas.onWidthChange(id, Math.round(latest));
				};
				window.addEventListener("mousemove", onMove);
				window.addEventListener("mouseup", onUp);
			}, [
				canvas,
				id,
				width,
				zoom
			]);
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				ref: nodeRef,
				className: `mg-node ${isAI ? "mg-node-ai" : ""} ${selected ? "mg-node-selected" : ""} ${isReadonly ? "mg-node-readonly" : ""} ${isMainline ? "mg-node-mainline" : ""} ${nodeHighlight !== null ? "mg-node-flash" : ""}`,
				style: {
					width,
					...data.bgColor ? {
						background: data.bgColor,
						"--mg-card-bg": data.bgColor
					} : {},
					...data.fontSize ? { fontSize: `${data.fontSize}px` } : {},
					...frame > 0 ? { "--mg-node-frame": `${frame}px` } : {}
				},
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: `mg-node-actions ${editMenuOpen ? "mg-node-actions-open" : ""}`,
						onMouseDown: (e) => e.stopPropagation(),
						onClick: (e) => e.stopPropagation(),
						children: [
							isConversation ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Menu, {
								open: editMenuOpen,
								anchor: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									type: "button",
									className: `mg-node-action ${editMenuOpen ? "mg-node-action-on" : ""}`,
									title: t(kind === "official" ? "node.actions.cloneOptions" : "node.actions.nodeOptions"),
									"aria-haspopup": "menu",
									"aria-expanded": editMenuOpen,
									disabled: isStreaming,
									onClick: (e) => {
										e.stopPropagation();
										setSettingsOpen(false);
										setEditMenuOpen((value) => !value);
									},
									children: isReadonly ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(IconCopy, { size: 16 }) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)(IconPencil, { size: 16 })
								}),
								items: editMenuItems,
								onSelect: (action) => {
									setEditMenuOpen(false);
									if (action === "edit") startEditing();
									else if (action === "clone") canvas.cloneNode(id);
									else if (action === "to-note") canvas.stripToOutput(id);
									else if (action === "clone-note") canvas.cloneNode(id, true);
								},
								onClose: () => {
									setEditMenuOpen(false);
								},
								align: "end",
								portal: true,
								className: "mg-node-menu"
							}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								className: "mg-node-action",
								title: t(isReadonly ? "node.actions.clone" : "node.actions.edit"),
								onClick: (e) => {
									e.stopPropagation();
									if (isReadonly) {
										canvas.cloneNode(id);
										return;
									}
									startEditing();
								},
								children: isReadonly ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(IconCopy, { size: 16 }) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)(IconPencil, { size: 16 })
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								className: "mg-node-action",
								title: t("node.actions.settings"),
								onClick: (e) => {
									e.stopPropagation();
									setEditMenuOpen(false);
									setSettingsOpen((v) => !v);
								},
								children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(IconGear, { size: 16 })
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: "mg-node-resize nodrag",
								title: t("node.resize"),
								onMouseDown: startResize
							})
						]
					}),
					settingsOpen && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(_deepseek_ai_dsh_client_ui_primitives.MenuSurface, {
						ref: settingsRef,
						className: "mg-node-settings",
						style: { "--mg-node-zoom": String(zoom) },
						onMouseDown: (e) => e.stopPropagation(),
						onClick: (e) => e.stopPropagation(),
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: "mg-node-settings-title",
								children: t("node.actions.settings")
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "mg-node-settings-field",
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: "mg-node-settings-label",
									children: t("node.settings.bg")
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
									className: "mg-node-swatches",
									role: "group",
									"aria-label": t("node.settings.bg"),
									children: BG_OPTIONS.map((color) => {
										const active = (data.bgColor ?? BG_OPTIONS[0]) === color;
										return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
											type: "button",
											className: `mg-node-swatch ${active ? "mg-node-swatch-active" : ""}`,
											style: { background: color },
											onClick: () => canvas.onNodeSettingsChange(id, { bgColor: color === BG_OPTIONS[0] ? void 0 : color }),
											"aria-label": color,
											"aria-pressed": active
										}, color);
									})
								})]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
								className: "mg-node-settings-field",
								children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: "mg-node-settings-label",
										children: t("node.settings.fontSize")
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
										type: "range",
										min: 11,
										max: 20,
										step: 1,
										value: data.fontSize ?? 13,
										onChange: (e) => canvas.onNodeSettingsChange(id, { fontSize: Number(e.target.value) }),
										className: "mg-node-font-range",
										"aria-label": t("node.settings.fontSize")
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
										className: "mg-node-settings-value",
										children: [data.fontSize ?? 13, t("unit.px")]
									})
								]
							}),
							hasProcess && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "mg-node-settings-field",
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: "mg-node-settings-label",
									children: t("node.settings.thinking")
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Switch, {
									checked: data.showThinking !== false,
									label: t("node.settings.thinking"),
									onChange: (next) => canvas.onNodeSettingsChange(id, { showThinking: next ? void 0 : false })
								})]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)(SettingsFooter, {
								nodeId: id,
								lines: content.split("\n"),
								customised: data.bgColor !== void 0 || data.fontSize !== void 0 || data.showThinking !== void 0,
								onReset: () => canvas.onNodeSettingsChange(id, {
									bgColor: void 0,
									fontSize: void 0,
									showThinking: void 0
								})
							})
						]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: `mg-node-body ${editing ? "nodrag" : ""}`,
						children: editing ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("textarea", {
							className: "mg-node-textarea nowheel",
							value: draft,
							onChange: (e) => {
								setDraft(e.target.value);
							},
							onBlur: (e) => {
								commitEdit(e.target.value);
							},
							onKeyDown: (e) => {
								e.stopPropagation();
								if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
									e.preventDefault();
									commitEdit(e.currentTarget.value);
								}
								if (e.key === "Escape") setEditing(false);
							},
							rows: Math.max(4, lines.length),
							autoFocus: true
						}) : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							ref: contentRef,
							className: `mg-node-markdown ${canvas.dragKey === "ctrl" ? "mg-markdown-drag" : "nodrag"} ${canvas.textSelectId && canvas.textSelectId !== id ? "mg-markdown-frozen" : ""}`,
							onMouseDown: (e) => {
								if (canvas.dragKey === "ctrl") return;
								if (e.button !== 0) return;
								if (e.target.closest("[data-no-ref]") !== null) return;
								const el = contentRef.current;
								if (!el || !el.contains(e.target)) return;
								const doc = el.ownerDocument;
								e.preventDefault();
								canvas.setTextSelectId(id);
								const clamp = (cx, cy) => {
									const r = el.getBoundingClientRect();
									return {
										x: Math.max(r.left, Math.min(r.right - 1, cx)),
										y: Math.max(r.top, Math.min(r.bottom - 1, cy))
									};
								};
								const caretAt = (x, y) => {
									try {
										const cp = doc.caretPositionFromPoint(x, y);
										return cp ? {
											node: cp.offsetNode,
											offset: cp.offset
										} : null;
									} catch {
										return null;
									}
								};
								const anchor = caretAt(e.clientX, e.clientY);
								if (!anchor) return;
								selectAnchorRef.current = anchor;
								dragDirRef.current = "down";
								const applyTo = (focus) => {
									const s = window.getSelection();
									if (!s) return;
									const cmp = (a, b) => {
										const ra = doc.createRange();
										ra.setStart(a.node, a.offset);
										ra.collapse(true);
										const rb = doc.createRange();
										rb.setStart(b.node, b.offset);
										rb.collapse(true);
										return ra.compareBoundaryPoints(Range.START_TO_START, rb);
									};
									dragDirRef.current = cmp(anchor, focus) <= 0 ? "down" : "up";
									const r = doc.createRange();
									if (cmp(anchor, focus) <= 0) {
										r.setStart(anchor.node, anchor.offset);
										r.setEnd(focus.node, focus.offset);
									} else {
										r.setStart(focus.node, focus.offset);
										r.setEnd(anchor.node, anchor.offset);
									}
									s.removeAllRanges();
									s.addRange(r);
								};
								const onMove = (ev) => {
									const p = clamp(ev.clientX, ev.clientY);
									const focus = caretAt(p.x, p.y);
									if (focus) applyTo(focus);
								};
								const release = () => {
									window.removeEventListener("mousemove", onMove);
									window.removeEventListener("mouseup", release);
									canvas.setTextSelectId(null);
								};
								window.addEventListener("mousemove", onMove);
								window.addEventListener("mouseup", release);
							},
							onMouseUp: handleMouseUp,
							onDoubleClick: startEditing,
							children: [
								questionText !== void 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(QuestionHead, {
									text: questionText,
									t,
									highlighted: questionHighlighted
								}),
								data.streaming === true && content.trim().length === 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									className: "mg-node-thinking",
									"data-line-number": 2,
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { className: "mg-node-thinking-dot" }), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
										className: "mg-node-thinking-text",
										children: [t("node.thinking"), "…"]
									})]
								}),
								renderGroups.length > 0 ? renderGroups.map((group, groupIndex) => {
									if (group.kind === "process") return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ProcessGroup, {
										rows: group.rows,
										labels: context.labels,
										t,
										running: isStreaming
									}, `process-${groupIndex}`);
									return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(react.Fragment, { children: blocks.filter((block) => block.startLine >= group.from && block.startLine <= group.to).map((block, blockIndex) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(MarkdownBlock, {
										block,
										context,
										highlighted: inHighlight(block, nodeHighlight)
									}, `${block.node.type}-${block.startLine}-${blockIndex}`)) }, `text-${groupIndex}`);
								}) : blocks.map((block, index) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(MarkdownBlock, {
									block,
									context,
									highlighted: inHighlight(block, nodeHighlight)
								}, `${block.node.type}-${block.startLine}-${index}`))
							]
						})
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Handle$1, {
						type: "target",
						position: Position.Top,
						id: "handle-top",
						className: "mg-handle-top"
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Handle$1, {
						type: "target",
						position: Position.Bottom,
						id: "handle-bottom",
						className: "mg-handle-bottom"
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Handle$1, {
						type: "source",
						position: Position.Bottom,
						id: "handle-bottom-source",
						className: "mg-handle-bottom"
					})
				]
			});
		});
		//#endregion
		//#region src/client/Toolbar.tsx
		/**
		* Floating left toolbar: add node, AI suggestions, scroll/zoom toggle, clear
		* board and a collapse chevron. Pure CSS transitions (no motion), inline SVG
		* icons (no lucide), theme-following DSW variables.
		*/
		function Icon({ path, title }) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("svg", {
				viewBox: "0 0 24 24",
				width: "14",
				height: "14",
				fill: "none",
				stroke: "currentColor",
				strokeWidth: "2",
				strokeLinecap: "round",
				strokeLinejoin: "round",
				"aria-hidden": true,
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("title", { children: title }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: path })]
			});
		}
		const ICON_ADD = "M12 5v14M5 12h14";
		const ICON_ARRANGE = "M3 3h4v4H3zM17 3h4v4h-4zM3 17h4v4H3zM17 17h4v4h-4zM7 5h10M5 7v10M19 7v10M7 19h10";
		const ICON_SPARKLES = "M12 3l1.9 5.6L19.5 10l-5.6 1.9L12 17.5l-1.9-5.6L4.5 10l5.6-1.9L12 3zM19 15l.9 2.6L22.5 18.5l-2.6.9L19 22l-.9-2.6-2.6-.9 2.6-.9L19 15z";
		const ICON_SCROLL = "M12 5v14M4 9l3-3-3-3M20 9l-3-3 3-3";
		const ICON_CURSOR = "M4 4l7 17 2.5-7L21 11.5 4 4z";
		const ICON_TRASH = "M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2";
		const ICON_CHECK = "M20 6L9 17l-5-5";
		const ICON_CHEVRON_LEFT = "M15 18l-6-6 6-6";
		function MindGraphToolbar({ t, onAdd, onClear, scrollMode, onToggleScrollMode, onArrange }) {
			const [collapsed, setCollapsed] = (0, react.useState)(false);
			const [confirmClear, setConfirmClear] = (0, react.useState)(false);
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: `mg-toolbar ${collapsed ? "mg-toolbar-collapsed" : ""}`,
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "mg-toolbar-brand",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: "mg-toolbar-logo",
							"aria-hidden": true,
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Icon, {
								path: ICON_SPARKLES,
								title: ""
							})
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: "mg-toolbar-title",
							children: t("toolbar.brand")
						})]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: "mg-toolbar-separator",
						role: "separator"
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "mg-toolbar-buttons",
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)(ToolbarButton, {
								icon: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Icon, {
									path: ICON_ADD,
									title: t("toolbar.addNode")
								}),
								label: t("toolbar.addNode"),
								onClick: onAdd
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)(ToolbarButton, {
								icon: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Icon, {
									path: ICON_ARRANGE,
									title: t("toolbar.arrange")
								}),
								label: t("toolbar.arrange"),
								onClick: onArrange
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)(ToolbarButton, {
								icon: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Icon, {
									path: scrollMode ? ICON_SCROLL : ICON_CURSOR,
									title: t(scrollMode ? "toolbar.scrollMode" : "toolbar.zoomMode")
								}),
								label: t(scrollMode ? "toolbar.scrollMode" : "toolbar.zoomMode"),
								onClick: onToggleScrollMode,
								...scrollMode ? { accent: "amber" } : {}
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)(ToolbarButton, {
								icon: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Icon, {
									path: confirmClear ? ICON_CHECK : ICON_TRASH,
									title: t(confirmClear ? "toolbar.clearConfirm" : "toolbar.clear")
								}),
								label: t(confirmClear ? "toolbar.clearConfirm" : "toolbar.clear"),
								onClick: () => {
									if (confirmClear) {
										onClear();
										setConfirmClear(false);
									} else setConfirmClear(true);
								},
								onMouseLeave: () => setConfirmClear(false),
								accent: confirmClear ? "red-solid" : "red"
							})
						]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
						className: "mg-toolbar-collapse",
						onClick: () => setCollapsed(!collapsed),
						title: t(collapsed ? "toolbar.expand" : "toolbar.collapse"),
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: `mg-toolbar-collapse-icon ${collapsed ? "mg-rotated" : ""}`,
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Icon, {
								path: ICON_CHEVRON_LEFT,
								title: ""
							})
						})
					})
				]
			});
		}
		function ToolbarButton({ icon, label, onClick, onMouseLeave, disabled, accent }) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
				type: "button",
				className: `mg-toolbar-btn ${accent ? `mg-toolbar-btn-${accent}` : ""}`,
				onClick,
				onMouseLeave,
				disabled,
				title: label,
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
					className: "mg-toolbar-btn-icon",
					children: icon
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
					className: "mg-toolbar-btn-label",
					children: label
				})]
			});
		}
		//#endregion
		//#region src/client/canvas-active.ts
		/**
		* Canvas-view activation flag.
		*
		* The MindGraph root mounts only while its `conversation.view` entry is the
		* selected view (DefaultConversationViews renders one view at a time), so a
		* module-level mount flag is an exact "is the canvas tab frontmost" signal.
		* The composer takeover (AskComposerOverlay) reads it to decide whether to
		* intercept Enter / the send button: in the chat/轨迹/版本 tabs it stands
		* down and the host agent keeps the composer; on the canvas it routes the
		* draft to the canvas ask loop.
		*/
		let canvasViewActive = false;
		/** Called on the canvas root's mount / unmount. */
		function setCanvasViewActive(value) {
			canvasViewActive = value;
		}
		/** Whether the MindGraph canvas view is currently the selected view. */
		function isCanvasViewActive() {
			return canvasViewActive;
		}
		//#endregion
		//#region src/client/RefInsertMenu.tsx
		/**
		* Floating insert-reference pill shown after lifting a text selection on
		* the canvas. Anchored below the selection when the drag went downward,
		* above it when the drag went upward — never overlapping the dragged text.
		* Clicking it appends a mindgraph reference chip to the composer draft.
		* Escape / click-outside close it. The anchor follows the live selection
		* rect, so the pill tracks the selected block while the canvas pans/zooms.
		*/
		function RefInsertMenu({ t, selection, onClose, onInsert }) {
			const panelRef = (0, react.useRef)(null);
			/** Live anchor (screen px). Starts from the lift snapshot; updates every
			frame while the canvas moves so the pill follows the block. top/bottom
			are the selection's box, so the pill can sit either above or below it
			depending on the drag direction. */
			const [pos, setPos] = (0, react.useState)({
				x: selection.x,
				top: selection.y,
				bottom: selection.y + 12
			});
			(0, react.useEffect)(() => {
				const onKeyDown = (e) => {
					if (e.key === "Escape") onClose();
				};
				const onMouseDown = (e) => {
					if (panelRef.current?.contains(e.target)) return;
					if (e.target.closest("[role=\"textbox\"], textarea, [contenteditable=\"true\"]")) return;
					onClose();
					window.getSelection()?.removeAllRanges();
				};
				window.addEventListener("keydown", onKeyDown);
				window.addEventListener("mousedown", onMouseDown);
				return () => {
					window.removeEventListener("keydown", onKeyDown);
					window.removeEventListener("mousedown", onMouseDown);
				};
			}, [onClose]);
			(0, react.useEffect)(() => {
				let raf = 0;
				const update = () => {
					const sel = window.getSelection();
					const rect = sel?.rangeCount ? sel.getRangeAt(0).getBoundingClientRect() : null;
					const anchor = rect && rect.width > 0 && rect.height > 0 ? {
						x: rect.left + rect.width / 2,
						top: rect.top,
						bottom: rect.bottom
					} : {
						x: selection.x,
						top: selection.y,
						bottom: selection.y + 12
					};
					setPos((prev) => prev.x === anchor.x && prev.top === anchor.top && prev.bottom === anchor.bottom ? prev : anchor);
					raf = requestAnimationFrame(update);
				};
				raf = requestAnimationFrame(update);
				return () => cancelAnimationFrame(raf);
			}, [selection]);
			const y = selection.direction === "up" ? Math.max(16, pos.top - 40) : Math.max(16, pos.bottom + 12);
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				ref: panelRef,
				className: "mg-ref-pill",
				style: {
					left: Math.max(16, pos.x - 56),
					top: y
				},
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
					className: "mg-ref-pill-btn",
					onClick: onInsert,
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(QuoteIcon, {}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("ref.insert") })]
				})
			});
		}
		function QuoteIcon() {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("svg", {
				viewBox: "0 0 24 24",
				width: "12",
				height: "12",
				fill: "none",
				stroke: "currentColor",
				strokeWidth: "2",
				strokeLinecap: "round",
				strokeLinejoin: "round",
				"aria-hidden": true,
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M16 3a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2 1 1 0 0 1 1 1v1a2 2 0 0 1-2 2 1 1 0 0 0-1 1v2a1 1 0 0 0 1 1 6 6 0 0 0 6-6V5a2 2 0 0 0-2-2z" }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M5 3a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2 1 1 0 0 1 1 1v1a2 2 0 0 1-2 2 1 1 0 0 0-1 1v2a1 1 0 0 0 1 1 6 6 0 0 0 6-6V5a2 2 0 0 0-2-2z" })]
			});
		}
		//#endregion
		//#region src/client/Modals.tsx
		function Kbd({ children }) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("kbd", {
				className: "mg-kbd",
				children
			});
		}
		function MindGraphModals({ t, helpOpen, onCloseHelp, settingsOpen, onCloseSettings, defaultWidth, onChangeDefaultWidth, askPrompt, onChangeAskPrompt }) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Modal, {
				open: helpOpen,
				onClose: onCloseHelp,
				title: t("help.title"),
				closeLabel: t("modal.close"),
				footer: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
					variant: "primary",
					onClick: onCloseHelp,
					children: t("help.gotIt")
				}),
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: "mg-help-items",
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)(HelpItem, {
							number: 1,
							title: t("help.askTitle"),
							children: t("help.askPrefix")
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)(HelpItem, {
							number: 2,
							title: t("help.modeTitle"),
							children: t("help.modeBody")
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)(HelpItem, {
							number: 3,
							title: t("help.deleteTitle"),
							children: [
								t("help.deletePrefix"),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Kbd, { children: t("help.keyDelete") }),
								t("help.deleteOr"),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Kbd, { children: t("help.keyBackspace") }),
								t("help.deleteSuffix")
							]
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)(HelpItem, {
							number: 4,
							title: t("help.manualTitle"),
							children: [
								t("help.manualPrefix"),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("strong", {
									className: "mg-help-plus",
									children: "+"
								}),
								t("help.manualSuffix")
							]
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)(HelpItem, {
							number: 5,
							title: t("help.shortcutsTitle"),
							children: t("help.shortcutsBody")
						})
					]
				})
			}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(_deepseek_ai_dsh_client_ui_primitives.Modal, {
				open: settingsOpen,
				onClose: onCloseSettings,
				title: t("settings.title"),
				closeLabel: t("modal.close"),
				footer: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
					variant: "primary",
					onClick: onCloseSettings,
					children: t("settings.saveAndClose")
				}),
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: "mg-settings-row",
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "mg-settings-text",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: "mg-settings-label",
							children: t("settings.nodeWidth")
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: "mg-settings-desc",
							children: t("settings.nodeWidthDesc")
						})]
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "mg-width-control",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
							type: "range",
							min: 240,
							max: 1200,
							step: 10,
							value: defaultWidth,
							onChange: (e) => onChangeDefaultWidth(Number(e.target.value)),
							className: "mg-width-range"
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
							className: "mg-width-value",
							children: [defaultWidth, t("unit.px")]
						})]
					})]
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: "mg-settings-row mg-settings-row-stack",
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "mg-settings-text",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: "mg-settings-label",
							children: t("settings.prompt")
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: "mg-settings-desc",
							children: t("settings.promptDesc")
						})]
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("textarea", {
						className: "mg-prompt-textarea",
						value: askPrompt,
						onChange: (e) => onChangeAskPrompt(e.target.value),
						rows: 6,
						placeholder: t("settings.promptPlaceholder"),
						spellCheck: false
					})]
				})]
			})] });
		}
		function HelpItem({ number, title, children }) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: "mg-help-item",
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					className: "mg-help-num",
					children: number
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					className: "mg-help-item-title",
					children: title
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
					className: "mg-help-item-body",
					children
				})] })]
			});
		}
		//#endregion
		//#region src/client/Edge.tsx
		/**
		* Default edge renderer: indigo bezier with a floating pill label.
		*/
		const MindGraphCustomEdge = (0, react.memo)(function MindGraphCustomEdge({ id, sourceX, sourceY, targetX, targetY, sourcePosition, targetPosition, style, markerEnd, selected, label }) {
			const [edgePath, labelX, labelY] = getBezierPath({
				sourceX,
				sourceY,
				sourcePosition,
				targetPosition,
				targetX,
				targetY
			});
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(BaseEdge, {
				id,
				path: edgePath,
				...markerEnd !== void 0 ? { markerEnd } : {},
				style: {
					...style,
					stroke: selected ? "#f43f5e" : style?.stroke ?? "#6366f1",
					strokeWidth: 2,
					transition: "stroke 0.2s ease"
				}
			}), label !== void 0 && label !== null && typeof label !== "object" && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(EdgeLabelRenderer, { children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				className: "mg-edge-label",
				style: { transform: `translate(-50%, -50%) translate(${labelX}px,${labelY}px)` },
				children: String(label)
			}) })] });
		});
		//#endregion
		//#region src/client/MindGraphRoot.tsx
		/**
		* MindGraph root surface: hosts the ReactFlow canvas, floating toolbar,
		* reference-insert menu, and help/settings modals. Loads the graph from the
		* host on mount and persists on every change; AI answers live in the
		* conversation and materialize back onto the canvas via put_node.
		*/
		const nodeTypes = { text: MindGraphTextNode };
		const edgeTypes = { default: MindGraphCustomEdge };
		/** Material Symbols "push_pin" (24px grid, 960 units tall): filled while the
		*  minimap is pinned, outlined while it is collapsed, so the toggle shows its
		*  own state instead of relying on a tooltip. */
		function MinimapPinIcon({ filled = false, size = 16 }) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("svg", {
				viewBox: "0 -960 960 960",
				width: size,
				height: size,
				fill: "currentColor",
				"aria-hidden": "true",
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: filled ? "m640-480 80 80v80H520v240l-40 40-40-40v-240H240v-80l80-80v-280h-40v-80h400v80h-40v280Z" : "m640-480 80 80v80H520v240l-40 40-40-40v-240H240v-80l80-80v-280h-40v-80h400v80h-40v280Zm-286 80h252l-46-46v-314H400v314l-46 46Zm126 0Z" })
			});
		}
		function MindGraphRoot({ t, sessionId, insertReference, inputActions, useSession }) {
			const [nodes, setNodes] = (0, react.useState)([]);
			const [edges, setEdges] = (0, react.useState)([]);
			const [error, setError] = (0, react.useState)(null);
			/** Bump to remount the whole flow once when nodes never got measured
			(ReactFlow measures nodes via ResizeObserver; on first mount in a
			background/occluded tab the callbacks never fire, the nodes stay
			invisible and every edge is dropped by EdgeRenderer). */
			const [flowKey, setFlowKey] = (0, react.useState)(0);
			/** Whether this board first mounted while the document was hidden. */
			const mountedHidden = (0, react.useRef)(false);
			const [selection, setSelection] = (0, react.useState)(null);
			/** Node currently lifting a text selection; freezes other nodes' text
			so a drag can't spill into a neighboring node (see node-context). */
			const [textSelectId, setTextSelectId] = (0, react.useState)(null);
			const [scrollMode, setScrollMode] = (0, react.useState)(false);
			const [showHelp, setShowHelp] = (0, react.useState)(false);
			const [showSettings, setShowSettings] = (0, react.useState)(false);
			/**
			* Whether the minimap is pinned open. Unpinning collapses the card to its
			* toggle button so it stops covering the board; the choice survives reloads
			* like the other board preferences.
			*/
			const [minimapPinned, setMinimapPinned] = (0, react.useState)(() => {
				try {
					return localStorage.getItem("mg-minimap-pinned") !== "false";
				} catch {
					return true;
				}
			});
			const toggleMinimapPinned = (0, react.useCallback)(() => {
				setMinimapPinned((pinned) => {
					const next = !pinned;
					try {
						localStorage.setItem("mg-minimap-pinned", String(next));
					} catch {}
					return next;
				});
			}, []);
			/** User-set default width for new nodes (persisted locally). */
			const [defaultWidth, setDefaultWidth] = (0, react.useState)(() => {
				const raw = localStorage.getItem("mg-default-width");
				const n = raw === null ? NaN : Number(raw);
				return Number.isFinite(n) && n >= 240 && n <= 1200 ? n : 450;
			});
			const setDefaultWidthPersisted = (0, react.useCallback)((w) => {
				setDefaultWidth(w);
				try {
					localStorage.setItem("mg-default-width", String(w));
				} catch {}
			}, []);
			/** User-set custom ask prompt (persisted locally, appended to the
			default system prompt on the host side). */
			const [askPrompt, setAskPrompt] = (0, react.useState)(() => readAskPrompt(window.localStorage));
			const setAskPromptPersisted = (0, react.useCallback)((p) => {
				setAskPrompt(p);
				writeAskPrompt(window.localStorage, p);
			}, []);
			const [contextNodeId, setContextNodeId] = (0, react.useState)(null);
			const [contextMenu, setContextMenu] = (0, react.useState)(null);
			/** In-place editors by node id, so the right-click menu (owned by the root,
			not the node) can open one. */
			const editorsRef = (0, react.useRef)(/* @__PURE__ */ new Map());
			/** Modifier held while dragging — Ctrl moves nodes (no text select),
			Space pans the canvas (no node drag). */
			const [dragKey, setDragKey] = (0, react.useState)("none");
			/** Alt or Shift held → wheel pans the canvas temporarily (like scroll
			mode; Shift+wheel adds the horizontal scroll reactflow ships). */
			const [panModifier, setPanModifier] = (0, react.useState)(false);
			/** Which pan modifier is actually held, driving the wheel-pan cursor:
			Alt shows up/down arrows (vertical pan), Shift left/right (horizontal). */
			const [panKey, setPanKey] = (0, react.useState)(null);
			const modifierKeys = (0, react.useRef)({
				alt: false,
				shift: false
			});
			const syncPanModifier = (0, react.useCallback)(() => {
				setPanModifier(modifierKeys.current.alt || modifierKeys.current.shift);
				setPanKey(modifierKeys.current.alt ? "alt" : modifierKeys.current.shift ? "shift" : null);
			}, []);
			const rf = (0, react.useRef)(null);
			const saveTimer = (0, react.useRef)(null);
			const nodesRef = (0, react.useRef)(nodes);
			const edgesRef = (0, react.useRef)(edges);
			/** Undo history: whole-document snapshots of USER-intent operations only.
			Materialization (conv-* chain) never enters the stack — undoing would
			fight the transcript. Stack holds up to 50 steps; `undoIndex` is the
			cursor: 0 = no snapshot, >= 1 = top of stack when nothing un-done. */
			const undoStack = (0, react.useRef)([]);
			const redoStack = (0, react.useRef)([]);
			/** Latest undo/redo handlers, held in a ref so the window-level key
			listener (registered once) can call them without stale closures. */
			const undoActionsRef = (0, react.useRef)({
				undo: () => {},
				redo: () => {}
			});
			/** Latest copy/paste handlers, held in a ref so the window-level key
			listener (registered once) can call them without stale closures. */
			const clipboardActionsRef = (0, react.useRef)({
				copy: () => {},
				paste: () => {}
			});
			nodesRef.current = nodes;
			edgesRef.current = edges;
			/** Adopt a host graph document into ReactFlow state. */
			const adoptGraph = (0, react.useCallback)((graph) => {
				setNodes(graph.nodes.map((n) => {
					const ui = toUiNode(n);
					return {
						id: ui.id,
						type: ui.type === "ai-response" ? "text" : ui.type,
						position: ui.position,
						data: ui.data
					};
				}));
				setEdges(graph.edges.map((e) => ({
					id: e.id,
					source: e.source,
					target: e.target,
					...e.label !== void 0 ? { label: e.label } : {},
					...e.animated !== void 0 ? { animated: e.animated } : {},
					sourceHandle: e.id.startsWith("conv-edge-") ? "handle-bottom-source" : typeof e.sourceHandle === "string" && e.sourceHandle ? e.sourceHandle : "handle-p-left-1"
				})));
			}, []);
			(0, react.useEffect)(() => {
				let alive = true;
				if (document.visibilityState === "hidden") mountedHidden.current = true;
				setCanvasViewActive(true);
				materializeConversation(sessionId).catch(() => {}).then(() => fetchGraph(sessionId)).then((graph) => {
					if (!alive) return;
					adoptGraph(graph);
				}).catch((err) => {
					if (!alive) return;
					setError(String(err));
				});
				return () => {
					alive = false;
					setCanvasViewActive(false);
				};
			}, [sessionId, adoptGraph]);
			/** The mounted canvas answers the composer's "does this ask continue the
			official conversation?" question for its own session. */
			(0, react.useEffect)(() => registerOfficialGate(sessionId, (references) => referencesLastOfficialAssistant(references, nodesRef.current)), [sessionId]);
			const running = useSession((snapshot) => snapshot.running);
			const wasRunning = (0, react.useRef)(false);
			(0, react.useEffect)(() => {
				const settled = wasRunning.current && !running;
				wasRunning.current = running;
				if (!settled) return;
				let alive = true;
				materializeConversation(sessionId).catch(() => {}).then(() => fetchGraph(sessionId)).then((graph) => {
					if (alive) adoptGraph(graph);
				}).catch(() => {});
				return () => {
					alive = false;
				};
			}, [
				running,
				sessionId,
				adoptGraph
			]);
			(0, react.useEffect)(() => {
				if (!mountedHidden.current) return;
				const onVisible = () => {
					if (document.visibilityState === "hidden") return;
					document.removeEventListener("visibilitychange", onVisible);
					setFlowKey((k) => k + 1);
				};
				document.addEventListener("visibilitychange", onVisible);
				return () => document.removeEventListener("visibilitychange", onVisible);
			}, []);
			const scheduleSave = (0, react.useCallback)(() => {
				if (saveTimer.current) clearTimeout(saveTimer.current);
				saveTimer.current = setTimeout(() => {
					const serverNodes = nodesRef.current.filter((n) => !n.id.startsWith("ask-node-") && !n.data?.terminal).map((n) => toServerNode({
						id: n.id,
						type: n.data?.type === "ai-response" ? "ai-response" : "text",
						position: {
							x: n.position.x,
							y: n.position.y
						},
						data: n.data
					}));
					const serverNodeIds = new Set(serverNodes.map((n) => n.id));
					saveGraph(sessionId, serverNodes, edgesRef.current.filter((e) => {
						if (e.id.startsWith("ask-edge-")) return false;
						return serverNodeIds.has(e.source) && serverNodeIds.has(e.target);
					}).map((e) => ({
						id: e.id,
						source: e.source,
						target: e.target,
						...e.label !== void 0 && typeof e.label === "string" ? { label: e.label } : {},
						...e.animated !== void 0 ? { animated: e.animated } : {},
						...e.sourceHandle !== void 0 && typeof e.sourceHandle === "string" ? { sourceHandle: e.sourceHandle } : {}
					}))).catch((err) => {
						console.error("[mindgraph] save failed", err);
					});
				}, 400);
			}, [sessionId]);
			/** Record the current canvas document as a new undo step (user intent
			only — callers decide their own granularity). Called BEFORE the
			mutation: the current (pre-op) state is a history step, and any saved
			redo branch is abandoned by the fresh change. */
			const pushUndo = (0, react.useCallback)(() => {
				undoStack.current = [...undoStack.current, {
					nodes: nodesRef.current.map((n) => ({ ...n })),
					edges: edgesRef.current.map((e) => ({ ...e }))
				}];
				if (undoStack.current.length > 50) undoStack.current.shift();
				redoStack.current = [];
			}, []);
			const currentDocument = () => ({
				nodes: nodesRef.current.map((n) => ({ ...n })),
				edges: edgesRef.current.map((e) => ({ ...e }))
			});
			const applyDocument = (0, react.useCallback)((snap) => {
				setNodes(snap.nodes.map((n) => ({ ...n })));
				setEdges(snap.edges.map((e) => ({ ...e })));
				setSelection(null);
				scheduleSave();
			}, [scheduleSave]);
			undoActionsRef.current = {
				undo: (0, react.useCallback)(() => {
					const pre = undoStack.current.pop();
					if (pre === void 0) return;
					redoStack.current = [...redoStack.current, currentDocument()];
					if (redoStack.current.length > 50) redoStack.current.shift();
					applyDocument(pre);
				}, [applyDocument]),
				redo: (0, react.useCallback)(() => {
					const post = redoStack.current.pop();
					if (post === void 0) return;
					undoStack.current = [...undoStack.current, currentDocument()];
					if (undoStack.current.length > 50) undoStack.current.shift();
					applyDocument(post);
				}, [applyDocument])
			};
			const onNodesChange = (0, react.useCallback)((changes) => {
				const filtered = changes.filter((change) => {
					if (change.type !== "remove") return true;
					const node = nodesRef.current.find((n) => n.id === change.id);
					return node === void 0 || node.data.readonly !== true;
				});
				setNodes((nds) => applyNodeChanges(filtered, nds));
				scheduleSave();
			}, [scheduleSave]);
			const onEdgesChange = (0, react.useCallback)((changes) => {
				const filtered = changes.filter((change) => {
					if (change.type !== "remove") return true;
					return !change.id.startsWith("conv-edge-");
				});
				setEdges((eds) => applyEdgeChanges(filtered, eds));
				scheduleSave();
			}, [scheduleSave]);
			const onConnect = (0, react.useCallback)((connection) => {
				pushUndo();
				setEdges((eds) => addEdge({
					...connection,
					animated: true,
					markerEnd: {
						type: MarkerType.ArrowClosed,
						width: 18,
						height: 18,
						color: "#6366f1"
					}
				}, eds));
				scheduleSave();
			}, [scheduleSave, pushUndo]);
			const updateEdgeHandles = (0, react.useCallback)((liveNodes) => {
				const storeNodes = rf.current?.getNodes() ?? nodesRef.current;
				const liveById = new Map((liveNodes ?? []).map((n) => [n.id, n]));
				const ns = liveNodes?.length ? storeNodes.map((n) => liveById.get(n.id) ?? n) : storeNodes;
				let changed = false;
				const next = edgesRef.current.map((edge) => {
					const sourceNode = ns.find((n) => n.id === edge.source);
					const targetNode = ns.find((n) => n.id === edge.target);
					if (!sourceNode || !targetNode) return edge;
					const isTargetOnLeft = targetNode.position.x < sourceNode.position.x;
					let newSourceHandle = edge.sourceHandle;
					if (edge.sourceHandle?.startsWith("handle-p-")) {
						const paragraphIndex = edge.sourceHandle.split("-").pop();
						newSourceHandle = isTargetOnLeft ? `handle-p-left-${paragraphIndex}` : `handle-p-right-${paragraphIndex}`;
					}
					let newTargetHandle = edge.targetHandle;
					if (edge.targetHandle?.startsWith("handle-p-")) {
						const paragraphIndex = edge.targetHandle.split("-").pop();
						newTargetHandle = isTargetOnLeft ? `handle-p-right-${paragraphIndex}` : `handle-p-left-${paragraphIndex}`;
					}
					if (edge.sourceHandle !== newSourceHandle || edge.targetHandle !== newTargetHandle) {
						changed = true;
						return {
							...edge,
							...newSourceHandle === void 0 || newSourceHandle === null ? {} : { sourceHandle: newSourceHandle },
							...newTargetHandle === void 0 || newTargetHandle === null ? {} : { targetHandle: newTargetHandle }
						};
					}
					return edge;
				});
				if (changed) {
					setEdges(next);
					scheduleSave();
				}
			}, [scheduleSave]);
			const onNodeDrag = (0, react.useCallback)((_e, _node, liveNodes) => {
				updateEdgeHandles(liveNodes);
			}, [updateEdgeHandles]);
			const onNodeDragStart = (0, react.useCallback)((_e, _node) => {
				pushUndo();
			}, [pushUndo]);
			const onNodeDragStop = (0, react.useCallback)((_e, _node, liveNodes) => {
				updateEdgeHandles(liveNodes);
			}, [updateEdgeHandles]);
			(0, react.useEffect)(() => {
				const isEditableTarget = () => {
					const active = document.activeElement;
					return !!active && (active.tagName === "INPUT" || active.tagName === "TEXTAREA" || active.isContentEditable);
				};
				const onKeyDownWin = (e) => {
					if ((e.ctrlKey || e.metaKey) && !isEditableTarget()) {
						if (e.key.toLowerCase() === "c") {
							if (hasLiveSelection(window.getSelection())) return;
							const selected = nodesRef.current.find((n) => n.selected);
							if (selected) {
								e.preventDefault();
								clipboardActionsRef.current.copy(selected.id);
							}
							return;
						}
						if (e.key.toLowerCase() === "v") {
							e.preventDefault();
							clipboardActionsRef.current.paste();
							return;
						}
						if (e.key.toLowerCase() === "z") {
							e.preventDefault();
							if (e.shiftKey) undoActionsRef.current.redo();
							else undoActionsRef.current.undo();
							return;
						}
						if (e.key.toLowerCase() === "y") {
							e.preventDefault();
							undoActionsRef.current.redo();
							return;
						}
					}
					if (e.code === "Space") {
						if (isEditableTarget()) return;
						e.preventDefault();
						setDragKey("space");
					} else if (e.key === "Control") setDragKey("ctrl");
					else if (e.key === "Alt") {
						e.preventDefault();
						modifierKeys.current.alt = true;
						syncPanModifier();
					} else if (e.key === "Shift") {
						if (isEditableTarget()) return;
						modifierKeys.current.shift = true;
						syncPanModifier();
					}
				};
				const onKeyUpWin = (e) => {
					if (e.code === "Space" || e.key === "Control") setDragKey("none");
					if (e.key === "Alt") {
						modifierKeys.current.alt = false;
						syncPanModifier();
					} else if (e.key === "Shift") {
						modifierKeys.current.shift = false;
						syncPanModifier();
					}
				};
				const onBlurWin = () => {
					setDragKey("none");
					modifierKeys.current.alt = false;
					modifierKeys.current.shift = false;
					syncPanModifier();
				};
				window.addEventListener("keydown", onKeyDownWin, true);
				window.addEventListener("keyup", onKeyUpWin, true);
				window.addEventListener("blur", onBlurWin);
				return () => {
					window.removeEventListener("keydown", onKeyDownWin, true);
					window.removeEventListener("keyup", onKeyUpWin, true);
					window.removeEventListener("blur", onBlurWin);
				};
			}, []);
			const addNode = (0, react.useCallback)(() => {
				pushUndo();
				const pos = rf.current?.screenToFlowPosition({
					x: window.innerWidth / 2,
					y: window.innerHeight / 2
				}) ?? {
					x: 80,
					y: 80
				};
				const node = {
					id: `node-${Date.now()}`,
					type: "text",
					position: pos,
					data: {
						label: "",
						content: t("root.nodePlaceholder"),
						type: "text"
					}
				};
				setNodes((nds) => [...nds, node]);
				scheduleSave();
			}, [
				scheduleSave,
				t,
				pushUndo
			]);
			const clearBoard = (0, react.useCallback)(() => {
				pushUndo();
				const survivorIds = new Set(nodesRef.current.filter((n) => n.data.readonly === true).map((n) => n.id));
				setNodes((nds) => nds.filter((n) => survivorIds.has(n.id)));
				setEdges((eds) => {
					if (survivorIds.size === 0) return [];
					const keep = /* @__PURE__ */ new Set();
					for (const e of eds) if (survivorIds.has(e.source) && survivorIds.has(e.target)) keep.add(e.id);
					return eds.filter((e) => keep.has(e.id));
				});
				scheduleSave();
			}, [scheduleSave, pushUndo]);
			/**
			* Auto-arrange the whole board: recompute every node position via
			* composeLayout (spine = conversation mainline in seq order, branches
			* stacked beside their anchor, unreachable nodes in a right column) and
			* fit the viewport to the result. One undo step restores the old layout.
			*/
			const arrangeBoard = (0, react.useCallback)(() => {
				pushUndo();
				setNodes(composeLayout(nodesRef.current, edgesRef.current));
				scheduleSave();
				requestAnimationFrame(() => {
					rf.current?.fitView({
						padding: .3,
						duration: 400
					});
				});
			}, [pushUndo, scheduleSave]);
			/** Insert a reference chip into the composer from a canvas selection. The
			node's current content is snapshotted (lazy revision) first so the
			model text carries a stable version that survives later edits. */
			const insertRefFromSelection = (0, react.useCallback)(async () => {
				if (!selection || !insertReference || !inputActions) return;
				const node = nodesRef.current.find((n) => n.id === selection.nodeId);
				if (!node) {
					setSelection(null);
					return;
				}
				const lines = (node.data.content ?? "").split("\n");
				let revision;
				try {
					revision = await saveNodeRevision(sessionId, selection.nodeId, lines);
				} catch {}
				if (insertReference(buildReferenceInsert({
					nodeId: selection.nodeId,
					label: headingOf(lines),
					...revision !== void 0 && revision > 0 ? { revision } : {},
					startLine: selection.startLine,
					endLine: selection.endLine,
					text: selection.text
				}), inputActions.captureInsertion())) setSelection(null);
			}, [
				selection,
				insertReference,
				inputActions,
				sessionId
			]);
			/** Whole-node reference into the composer (node context menu). The node's
			current content is snapshotted first for the same version stability. */
			const insertRefFromNode = (0, react.useCallback)(async (nodeId) => {
				if (!insertReference || !inputActions) return;
				const node = nodesRef.current.find((n) => n.id === nodeId);
				if (!node) return;
				const lines = (node.data.content ?? "").split("\n");
				let revision;
				try {
					revision = await saveNodeRevision(sessionId, nodeId, lines);
				} catch {}
				insertReference(buildReferenceInsert({
					nodeId,
					label: headingOf(lines),
					...revision !== void 0 && revision > 0 ? { revision } : {}
				}), inputActions.captureInsertion());
			}, [
				insertReference,
				inputActions,
				sessionId
			]);
			/** Open the node context menu at a screen point. */
			const onNodeContextMenu = (0, react.useCallback)((_e, node) => {
				setContextNodeId(node.id);
				setContextMenu({
					x: _e.clientX,
					y: _e.clientY
				});
			}, []);
			/** Copy a node's text content to the system clipboard. */
			const copyNode = (0, react.useCallback)((nodeId) => {
				const node = nodesRef.current.find((n) => n.id === nodeId);
				if (node === void 0) return;
				const text = (node.data.content ?? "").trim();
				if (text.length === 0) return;
				navigator.clipboard?.writeText(text).catch(() => {});
			}, []);
			/** Create a new node from pasted text at the viewport center. */
			const pasteText = (0, react.useCallback)((text) => {
				const clean = text.trim();
				if (clean.length === 0) return;
				pushUndo();
				const pos = rf.current?.screenToFlowPosition({
					x: window.innerWidth / 2,
					y: window.innerHeight / 2
				}) ?? {
					x: 80,
					y: 80
				};
				const node = {
					id: `node-${Date.now()}`,
					type: "text",
					position: pos,
					data: {
						label: "",
						content: clean,
						type: "text"
					}
				};
				setNodes((nds) => [...nds, node]);
				scheduleSave();
			}, [scheduleSave, pushUndo]);
			/** Paste clipboard text into a new node (may reject if the browser
			blocks `navigator.clipboard.readText` outside a user gesture). */
			const pasteFromClipboard = (0, react.useCallback)(() => {
				navigator.clipboard?.readText().then((text) => pasteText(text)).catch(() => {});
			}, [pasteText]);
			clipboardActionsRef.current = {
				copy: copyNode,
				paste: () => void pasteFromClipboard()
			};
			const onKeyDown = (0, react.useCallback)((event) => {
				const active = document.activeElement;
				const editing = !!active && (active.tagName === "INPUT" || active.tagName === "TEXTAREA" || active.isContentEditable);
				if (event.key !== "Delete" && event.key !== "Backspace") return;
				if (editing) return;
				event.preventDefault();
				const deleteNodeIds = new Set(nodesRef.current.filter((n) => n.selected && !n.data.readonly).map((n) => n.id));
				const deleteEdgeIds = new Set(edgesRef.current.filter((e) => !e.id.startsWith("conv-edge-") && (e.selected || deleteNodeIds.has(e.source) || deleteNodeIds.has(e.target))).map((e) => e.id));
				if (deleteNodeIds.size === 0 && deleteEdgeIds.size === 0) return;
				pushUndo();
				setNodes((nds) => nds.filter((n) => !deleteNodeIds.has(n.id)));
				setEdges((eds) => eds.filter((e) => !deleteEdgeIds.has(e.id)));
				scheduleSave();
			}, [scheduleSave, pushUndo]);
			/** Clone a node into a new one: same content, new id, dropped
			readonly/source/mainline markers, offset to the right so the user
			never edits the blue mainline in place. With `outputOnly` the copy
			also drops the question header and reasoning flow — the output block
			form is the only way to remove process from a host-owned transcript. */
			const cloneNode = (0, react.useCallback)((nodeId, outputOnly = false) => {
				pushUndo();
				const node = nodesRef.current.find((n) => n.id === nodeId);
				if (node === void 0) return;
				const uiData = node.data;
				if (outputOnly && uiData.streaming === true) return;
				const { readonly: _readonly, source: _source, mainline: _mainline, ...editableData } = toServerNode({
					id: node.id,
					type: uiData.type === "ai-response" ? "ai-response" : "text",
					position: {
						x: node.position.x,
						y: node.position.y
					},
					data: uiData
				}).data;
				const id = `clone-${Date.now()}`;
				const data = outputOnly ? outputOnlyNodeData(editableData, uiData.content) : editableData;
				setNodes((nds) => [...nds, {
					...node,
					id,
					position: {
						x: node.position.x + 60,
						y: node.position.y + 40
					},
					data
				}]);
				scheduleSave();
			}, [scheduleSave, pushUndo]);
			/** Strip a node's question header and reasoning flow in place, leaving the
			answer body. Only editable cards accept it; read-only transcript cards
			are host-owned and must be cloned first. */
			const stripToOutput = (0, react.useCallback)((nodeId) => {
				const node = nodesRef.current.find((n) => n.id === nodeId);
				if (node === void 0) return;
				const uiData = node.data;
				if (uiData.readonly === true || uiData.streaming === true) return;
				pushUndo();
				setNodes((nds) => nds.map((n) => n.id === nodeId ? {
					...n,
					data: outputOnlyNodeData(n.data, n.data.content)
				} : n));
				scheduleSave();
			}, [scheduleSave, pushUndo]);
			/** Register a node's in-place editor for menus owned by the canvas root. */
			const registerEditor = (0, react.useCallback)((nodeId, edit) => {
				editorsRef.current.set(nodeId, edit);
				return () => {
					if (editorsRef.current.get(nodeId) === edit) editorsRef.current.delete(nodeId);
				};
			}, []);
			/** Open a note block's editor from outside the node. */
			const requestEdit = (0, react.useCallback)((nodeId) => {
				editorsRef.current.get(nodeId)?.();
			}, []);
			const onCommitNode = (0, react.useCallback)((nodeId, content) => {
				pushUndo();
				setNodes((nds) => nds.map((n) => {
					if (n.id !== nodeId) return n;
					const { flow: _flow, ...data } = n.data;
					return {
						...n,
						data: {
							...data,
							content
						}
					};
				}));
				scheduleSave();
			}, [scheduleSave, pushUndo]);
			/** Persist a node resize: fold the new width into the node data and save.
			Works for read-only nodes too — width is presentation, not content. */
			const onWidthChange = (0, react.useCallback)((nodeId, width) => {
				pushUndo();
				setNodes((nds) => nds.map((n) => n.id === nodeId ? {
					...n,
					data: {
						...n.data,
						width
					}
				} : n));
				scheduleSave();
			}, [scheduleSave, pushUndo]);
			/** Persist a node settings patch (background color / font size / thinking
			visibility). Presentation-only, so read-only nodes accept it too. */
			const onNodeSettingsChange = (0, react.useCallback)((nodeId, patch) => {
				pushUndo();
				setNodes((nds) => nds.map((n) => n.id === nodeId ? {
					...n,
					data: {
						...n.data,
						...patch
					}
				} : n));
				scheduleSave();
			}, [scheduleSave, pushUndo]);
			/** Select exactly one node (clicking its text selects the block). */
			const selectNode = (0, react.useCallback)((nodeId) => {
				setNodes((nds) => nds.map((n) => ({
					...n,
					selected: n.id === nodeId
				})));
			}, []);
			/** Select a node and center the viewport on it (canvas jump target). */
			const focusNode = (0, react.useCallback)((nodeId) => {
				selectNode(nodeId);
				const node = nodesRef.current.find((n) => n.id === nodeId);
				if (node !== void 0) rf.current?.fitView({
					nodes: [node],
					padding: .4,
					maxZoom: 1.2,
					duration: 300
				});
			}, [selectNode]);
			/** Live node ids on the board (for short-id resolution). */
			const nodeIds = (0, react.useMemo)(() => nodes.map((n) => n.id), [nodes]);
			/** One-shot tag/jump highlight target: node + optional 1-based line range. */
			const [highlight, setHighlight] = (0, react.useState)(null);
			/** Clear the highlight shortly after it was set (transient pulse). */
			const clearHighlightLater = (0, react.useCallback)((target) => {
				window.setTimeout(() => {
					setHighlight((h) => h !== null && h.nodeId === target.nodeId ? null : h);
				}, 2600);
			}, []);
			/**
			* Open a scanned node tag: resolve the short id (done by the caller),
			* fetch the referenced revision snapshot, relocate the line range onto the
			* node's current lines (LCS diff, drift-tolerant), then focus + highlight.
			*/
			const openTag = (0, react.useCallback)(async (tag, nodeId) => {
				const node = nodesRef.current.find((n) => n.id === nodeId);
				let startLine;
				let endLine;
				if (node !== void 0 && tag.startLine !== void 0) {
					startLine = tag.startLine;
					endLine = tag.endLine ?? tag.startLine;
					if (tag.revision !== void 0 && tag.revision > 0) try {
						const snapshot = (await listNodeRevisions(sessionId, nodeId)).versions.find((v) => v.revision === tag.revision);
						if (snapshot !== void 0) {
							const current = node.data.content?.split("\n") ?? [];
							const relocated = relocateLineRange(snapshot.lines, current, startLine, endLine);
							if (relocated !== void 0) {
								startLine = relocated.startLine;
								endLine = relocated.endLine;
							} else {
								startLine = void 0;
								endLine = void 0;
							}
						}
					} catch {}
				}
				selectNode(nodeId);
				const target = nodesRef.current.find((n) => n.id === nodeId);
				if (target !== void 0) rf.current?.fitView({
					nodes: [target],
					padding: .4,
					maxZoom: 1.2,
					duration: 300
				});
				const hl = {
					nodeId,
					...startLine !== void 0 ? {
						startLine,
						endLine: endLine ?? startLine
					} : {}
				};
				setHighlight(hl);
				clearHighlightLater(hl);
			}, [
				sessionId,
				selectNode,
				clearHighlightLater
			]);
			/** Explicitly snapshot the node's current content as a new version. */
			const saveNodeVersion = (0, react.useCallback)((nodeId, lines) => {
				return saveNodeRevision(sessionId, nodeId, lines);
			}, [sessionId]);
			const closeContextMenu = (0, react.useCallback)(() => {
				setContextNodeId(null);
				setContextMenu(null);
			}, []);
			/** Keep the module ask source's lifted-reference feed in sync with the canvas selection. */
			(0, react.useEffect)(() => {
				const refs = [];
				if (selection) {
					if (nodesRef.current.find((n) => n.id === selection.nodeId)) refs.push({
						nodeId: selection.nodeId,
						...selection.startLine !== void 0 ? { startLine: selection.startLine } : {},
						...selection.endLine !== void 0 ? { endLine: selection.endLine } : {},
						...selection.text ? { text: selection.text } : {}
					});
				}
				setLiftedReferences(refs);
			}, [selection]);
			/** Reload the graph once an ask run settles (the host materialized a node). */
			const reloadGraph = (0, react.useCallback)(() => {
				return fetchGraph(sessionId).then((graph) => {
					const loadedNodes = graph.nodes.map((n) => {
						const ui = toUiNode(n);
						return {
							id: ui.id,
							type: "text",
							position: ui.position,
							data: ui.data
						};
					});
					const loadedEdges = graph.edges.map((e) => ({
						id: e.id,
						source: e.source,
						target: e.target,
						...e.label !== void 0 ? { label: e.label } : {},
						...e.animated !== void 0 ? { animated: e.animated } : {},
						sourceHandle: e.id.startsWith("conv-edge-") ? "handle-bottom-source" : typeof e.sourceHandle === "string" && e.sourceHandle ? e.sourceHandle : "handle-p-left-1"
					}));
					setNodes(loadedNodes);
					setEdges(loadedEdges);
				}).catch((err) => setError(String(err)));
			}, [sessionId]);
			/** Latest ask-run snapshot for the status line. */
			const [askRun, setAskRun] = (0, react.useState)(askRunStore.getSnapshot());
			const reloadingRef = (0, react.useRef)(false);
			/** Local streaming-answer node for the current ask run (the host
			pre-creates one `ai-response` node per run and announces its id as
			the first SSE event; this state mirrors the announced id so the
			canvas streams into THE host node — no id flip at settle). */
			const [askNode, setAskNode] = (0, react.useState)(null);
			/** Pending re-spawn once the host announces the node id (the run starts
			before the first SSE frame arrives; the id frame may lag). */
			const [askSpawn, setAskSpawn] = (0, react.useState)(null);
			(0, react.useEffect)(() => {
				return askRunStore.subscribe(() => {
					const snap = askRunStore.getSnapshot();
					setAskRun(snap);
					if (snap.nodeId !== null || snap.error !== null) setAskSpawn({ runId: snap.runId });
					if (!snap.running && snap.error === null && snap.runId > 0 && !reloadingRef.current) {
						reloadingRef.current = true;
						reloadGraph().finally(() => {
							reloadingRef.current = false;
						});
					}
				});
			}, [reloadGraph]);
			/** Spawn the streaming node when a new run starts and the host announces
			its id (the first SSE frame). The host pre-created this ai-response
			node — we stream into it directly, so settle keeps the same block:
			no id swap, no jump. The announced node id always arrives, so this
			replaces the old provisional ask-node-* spawn path entirely. */
			const spawnedRunId = (0, react.useRef)(0);
			(0, react.useEffect)(() => {
				if (!askSpawn || askSpawn.runId === 0 || spawnedRunId.current === askSpawn.runId) return;
				const snap = askRunStore.getSnapshot();
				if (snap.runId !== askSpawn.runId) return;
				spawnedRunId.current = askSpawn.runId;
				const nodeId = snap.nodeId ?? `ask-node-${askSpawn.runId}`;
				const cited = (snap.references.length > 0 ? snap.references : liftReferences())[0];
				const citedNode = cited ? nodesRef.current.find((n) => n.id === cited.nodeId) : void 0;
				const pos = citedNode ? {
					x: citedNode.position.x + 420,
					y: citedNode.position.y
				} : {
					x: 80,
					y: 80
				};
				setNodes((nds) => [...nds.filter((n) => !n.id.startsWith("ask-node-")), {
					id: nodeId,
					type: "text",
					position: pos,
					data: {
						label: "",
						content: "",
						type: "ai-response",
						ai: {
							question: askRunStore.getSnapshot().question ?? "",
							steps: []
						},
						askRunId: askSpawn.runId,
						streaming: true,
						steps: askRunStore.getSnapshot().steps
					}
				}]);
				const edgeId = snap.edgeId ?? null;
				if (edgeId !== null && citedNode) {
					const isTargetOnLeft = pos.x < citedNode.position.x;
					const sourceHandle = cited?.startLine !== void 0 ? isTargetOnLeft ? `handle-p-left-${cited.startLine}` : `handle-p-right-${cited.startLine}` : "handle-bottom-source";
					setEdges((eds) => [...eds.filter((e) => e.id !== edgeId), {
						id: edgeId,
						source: citedNode.id,
						target: nodeId,
						animated: true,
						...sourceHandle === void 0 ? {} : { sourceHandle }
					}]);
				}
				setAskNode({
					runId: askSpawn.runId,
					nodeId
				});
			}, [askSpawn]);
			/** Stream the run's accumulated text into the ask node (the host's
			pre-created node during the run; the local fallback shell after an
			early error). Not persisted from here — the host fills the node by
			updateNode at settle, and reloadGraph swaps the document in. */
			(0, react.useEffect)(() => {
				if (!askNode || askNode.runId !== askRun.runId) return;
				if (!askRun.running && askRun.error === null) return;
				setNodes((nds) => nds.map((n) => n.id === askNode.nodeId ? {
					...n,
					data: {
						...n.data,
						content: askRun.error !== null ? t("ask.error", { error: askRun.error }) : askRun.text,
						steps: askRun.steps,
						streaming: askRun.running
					}
				} : n));
			}, [
				askRun,
				askNode,
				setNodes,
				t
			]);
			const contextData = contextNodeId === null ? void 0 : nodesRef.current.find((node) => node.id === contextNodeId)?.data;
			/** Right-click menu entries: reference + clipboard actions plus the block's
			own action matrix — the same list the node's hover menu shows. */
			const contextItems = [];
			if (contextData !== void 0) {
				contextItems.push({
					id: "ref",
					label: t("ref.insertNode")
				});
				if (contextData.streaming !== true) {
					contextItems.push({
						type: "separator",
						id: "context:actions"
					});
					for (const action of nodeActions(blockKind(contextData))) contextItems.push({
						id: action,
						label: nodeActionLabel(action, t)
					});
				}
				contextItems.push({
					type: "separator",
					id: "context:clipboard"
				});
				contextItems.push({
					id: "copy",
					label: t("node.actions.copy")
				});
				contextItems.push({
					id: "paste",
					label: t("node.actions.paste")
				});
			}
			const runContextAction = (0, react.useCallback)((action) => {
				const nodeId = contextNodeId;
				if (nodeId === null) return;
				closeContextMenu();
				if (action === "ref") insertRefFromNode(nodeId);
				else if (action === "copy") copyNode(nodeId);
				else if (action === "paste") pasteFromClipboard();
				else if (action === "edit") requestEdit(nodeId);
				else if (action === "to-note") stripToOutput(nodeId);
				else if (action === "clone") cloneNode(nodeId);
				else if (action === "clone-note") cloneNode(nodeId, true);
			}, [
				contextNodeId,
				closeContextMenu,
				insertRefFromNode,
				copyNode,
				pasteFromClipboard,
				requestEdit,
				stripToOutput,
				cloneNode
			]);
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(MindGraphLocaleContext.Provider, {
				value: t,
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(MindGraphNodeContext.Provider, {
					value: {
						onSelect: setSelection,
						onCommitNode,
						onWidthChange,
						onNodeSettingsChange,
						selectNode,
						focusNode,
						nodeIds,
						openTag,
						highlight,
						saveNodeVersion,
						cloneNode,
						stripToOutput,
						registerEditor,
						requestEdit,
						dragKey,
						defaultWidth,
						textSelectId,
						setTextSelectId
					},
					children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: `mg-root ${scrollMode || panModifier || dragKey === "space" ? "mg-pan-mode" : ""} ${dragKey === "ctrl" ? "mg-ctrl-mode" : ""} ${dragKey === "space" || panModifier ? "mg-space-mode" : ""} ${panKey === "alt" ? "mg-alt-pan" : ""} ${panKey === "shift" ? "mg-shift-pan" : ""}`,
						"data-conversation-composer-overlay": "",
						children: [
							error && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: "mg-error",
								children: t("root.loadError", { error })
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: "mg-canvas",
								children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(ReactFlow, {
									nodes,
									edges,
									nodeTypes,
									edgeTypes,
									onNodesChange,
									onEdgesChange,
									onConnect,
									onNodeDragStart,
									onNodeDrag,
									onNodeDragStop,
									onNodeContextMenu,
									onPaneClick: closeContextMenu,
									onKeyDown,
									connectionMode: ConnectionMode.Loose,
									zoomOnScroll: !scrollMode && !panModifier,
									panOnScroll: scrollMode || panModifier,
									zoomOnDoubleClick: false,
									nodesDraggable: dragKey !== "space",
									panActivationKeyCode: null,
									minZoom: .25,
									maxZoom: 3,
									onInit: (instance) => {
										rf.current = instance;
									},
									fitView: true,
									children: [
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Background$1, {
											variant: BackgroundVariant.Dots,
											gap: 24,
											size: 1.5
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Controls$1, {}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
											className: `mg-minimap-wrap ${minimapPinned ? "" : "mg-collapsed"}`,
											children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(MiniMap$1, {
												pannable: true,
												zoomable: true,
												nodeColor: "#8b949e",
												maskColor: "rgba(0, 0, 0, 0.45)",
												nodeStrokeWidth: 3
											}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
												type: "button",
												className: "mg-minimap-collapse",
												onClick: toggleMinimapPinned,
												title: t(minimapPinned ? "toolbar.minimapUnpin" : "toolbar.minimapPin"),
												"aria-label": t(minimapPinned ? "toolbar.minimapUnpin" : "toolbar.minimapPin"),
												"aria-pressed": minimapPinned,
												children: minimapPinned ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(MinimapPinIcon, {
													filled: true,
													size: 16
												}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)(MinimapPinIcon, { size: 16 })
											})]
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Panel, {
											position: "top-left",
											className: "mg-toolbar-panel",
											children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(MindGraphToolbar, {
												t,
												onAdd: addNode,
												onClear: clearBoard,
												scrollMode,
												onToggleScrollMode: () => setScrollMode((s) => !s),
												onArrange: arrangeBoard
											})
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Panel, {
											position: "top-right",
											className: "mg-header-help-panel",
											children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
												className: "mg-help-buttons",
												children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
													className: "mg-icon-btn",
													onClick: () => setShowHelp(true),
													title: t("toolbar.aiHelp"),
													children: "?"
												}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
													className: "mg-icon-btn",
													onClick: () => setShowSettings(true),
													title: t("toolbar.aiSettings"),
													children: "⚙"
												})]
											})
										})
									]
								}, flowKey)
							}),
							selection && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(RefInsertMenu, {
								t,
								selection,
								onClose: () => setSelection(null),
								onInsert: insertRefFromSelection
							}),
							contextMenu !== null && contextData !== void 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Menu, {
								open: true,
								anchor: null,
								anchorPoint: contextMenu,
								contextual: true,
								portal: true,
								autoFocus: true,
								items: contextItems,
								onSelect: runContextAction,
								onClose: closeContextMenu
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)(MindGraphModals, {
								t,
								helpOpen: showHelp,
								onCloseHelp: () => setShowHelp(false),
								settingsOpen: showSettings,
								onCloseSettings: () => setShowSettings(false),
								defaultWidth,
								onChangeDefaultWidth: setDefaultWidthPersisted,
								askPrompt,
								onChangeAskPrompt: setAskPromptPersisted
							})
						]
					})
				})
			});
		}
		//#endregion
		//#region src/client/AskComposerOverlay.tsx
		/**
		* Canvas composer takeover: rides the standard `conversation.input.right`
		* session-scope slot (rendered inside the host composer's trailing row,
		* immediately BEFORE the primary send circle) and covers that circle with a
		* MindGraph "ask the canvas" button.
		*
		* Clicking it — or pressing Enter inside the composer — routes the draft to
		* the canvas ask loop (`/mindgraph/ask`) instead of the host agent, while the
		* composer itself stays the authentic DSH input card (Lexical editor, chips,
		* model/tool controls). The draft is cleared after dispatch so the host
		* machine never resubmits the same text.
		*
		* Enter interception runs on the document in the **capture** phase: the
		* composer's own Lexical handlers register after the browser dispatch reach,
		* so a captured Enter never reaches the host submit machine. IME composition
		* (keyCode 229) and Shift+Enter always pass through.
		*/
		/**
		* Decode the composer's mindgraph chips into canvas ask references. The chip
		* payload is the self-contained MindRef JSON (nodeId + optional line range /
		* text) — exactly what the host ask loop consumes. References come from the
		* live chip occurrences, NOT from a canvas selection (the selection is cleared
		* the moment a chip lands, so it is never a reliable carrier).
		*/
		function referencesFromOccurrences(occurrences) {
			const references = [];
			for (const occ of occurrences) {
				if (occ.source !== "mindgraph") continue;
				const ref = decodeRef(occ.ref);
				if (ref === void 0) continue;
				references.push({
					nodeId: ref.nodeId,
					...ref.startLine !== void 0 ? { startLine: ref.startLine } : {},
					...ref.endLine !== void 0 ? { endLine: ref.endLine } : {},
					...ref.text ? { text: ref.text } : {}
				});
			}
			return references;
		}
		/**
		* The trailing entry: a send circle sized and positioned like the host
		* primary (negative right margin + z-index), gated exactly like it (empty or
		* busy disables).
		*/
		function AskComposerOverlay({ sessionId, inputActions, useInput, t }) {
			const [canvasActive, setCanvasActive] = (0, react.useState)(isCanvasViewActive());
			(0, react.useEffect)(() => {
				setCanvasActive(isCanvasViewActive());
			});
			const input = useInput((s) => s);
			const draftRef = (0, react.useRef)(input.draft);
			draftRef.current = input.draft;
			const draftEmpty = input.draft.trim().length === 0;
			const machineBusy = input.phase === "adjudicating" || input.phase === "submitting";
			const canSubmit = !draftEmpty && !machineBusy;
			const busyRef = (0, react.useRef)(machineBusy);
			busyRef.current = machineBusy;
			const occurrencesRef = (0, react.useRef)(input.occurrences);
			occurrencesRef.current = input.occurrences;
			const submitToCanvas = (0, react.useCallback)(() => {
				const text = draftRef.current.trim();
				if (text.length === 0 || busyRef.current) return;
				const occurrences = occurrencesRef.current;
				const references = referencesFromOccurrences(occurrences);
				if (references.length > 0 && continuesOfficialConversation(sessionId, references)) {
					const question = stripReferenceChips(draftRef.current, occurrences);
					if (question.length > 0) {
						inputActions.setDraft(question);
						setTimeout(() => {
							inputActions.submit();
						}, 0);
						return;
					}
				}
				if (references.length > 0) runAskWithReferences(sessionId, text, references);
				else runAsk(sessionId, text);
				inputActions.setDraft("");
			}, [sessionId, inputActions]);
			(0, react.useEffect)(() => {
				const onKeyDown = (event) => {
					if (!canvasActive) return;
					if (event.key !== "Enter" || event.shiftKey) return;
					if (event.isComposing) return;
					const target = event.target;
					if (target === null || !target.closest("[data-composer-card]")) return;
					if (draftRef.current.trim().length === 0) return;
					if (busyRef.current) return;
					event.preventDefault();
					event.stopPropagation();
					submitToCanvas();
				};
				document.addEventListener("keydown", onKeyDown, true);
				return () => {
					document.removeEventListener("keydown", onKeyDown, true);
				};
			}, [canvasActive, submitToCanvas]);
			if (!canvasActive) return null;
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
				type: "button",
				className: "mg-ask-composer-btn",
				"aria-label": t("ask.send"),
				title: t("ask.send"),
				disabled: !canSubmit,
				onMouseDown: (e) => {
					e.preventDefault();
				},
				onClick: () => {
					submitToCanvas();
				},
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("svg", {
					viewBox: "0 0 16 16",
					width: "16",
					height: "16",
					"aria-hidden": "true",
					children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
						d: "M8.3125 0.980183C8.66767 1.0531 8.97902 1.20418 9.2627 1.43233C9.48724 1.61297 9.73029 1.85793 9.97949 2.10714L14.707 6.83468L13.293 8.24874L9 3.95577V15.0417H7V3.95577L2.70703 8.24874L1.29297 6.83468L6.02051 2.10714C6.26971 1.85793 6.51277 1.61297 6.7373 1.43233C6.97662 1.23986 7.28445 1.04402 7.6875 0.980183C7.8973 0.947006 8.1031 0.95516 8.3125 0.980183Z",
						fill: "currentColor"
					})
				})
			});
		}
		//#endregion
		//#region src/client/board-command.ts
		/** MindGraph conversation view tab id (registered in client/index.ts). */
		const MINDGRAPH_VIEW_ID = "mindgraph";
		/** localStorage key of one Session's conversation store (ui-conversation). */
		const CONVERSATION_STORE_KEY = "dsh.conversation";
		/**
		* A Session to detour through before reopening a blank that is also the
		* current main one — any non-blank Session other than the current one.
		* @param byId - sessions list `byId` snapshot.
		* @param current - current main Session id.
		*/
		function detourSession(byId, current) {
			return Object.values(byId).find((summary) => summary !== void 0 && summary.id !== current && !summary.blank)?.id;
		}
		/** Workspace whose blank Session the board command opens. */
		function targetWorkspace(items, sessions) {
			let selected;
			let selectedTime = Number.NEGATIVE_INFINITY;
			for (const workspace of items) {
				let latest = Number.NEGATIVE_INFINITY;
				for (const sessionId of workspace.sessionIds) {
					const row = sessions[sessionId];
					if (row !== void 0) latest = Math.max(latest, row.updatedAt);
				}
				if (latest === Number.NEGATIVE_INFINITY) latest = Date.parse(workspace.createdAt);
				if (selected === void 0 || latest > selectedTime) {
					selected = workspace.workspaceId;
					selectedTime = latest;
				}
			}
			return selected;
		}
		/**
		* Set a Session's persisted conversation view preference to the board,
		* preserving any draft and view request already stored under the key. The
		* conversation store hydrates this value when its binding materializes
		* (a fresh or untouched blank Session), so the board opens automatically.
		* @param sessionId - target Session.
		* @param view - conversation view tab id to prefer.
		*/
		function setBoardViewPreference(sessionId, view) {
			if (typeof localStorage === "undefined") return;
			const key = `${CONVERSATION_STORE_KEY}.${sessionId}`;
			try {
				const raw = localStorage.getItem(key);
				const stored = raw === null ? null : JSON.parse(raw);
				const merged = typeof stored === "object" && stored !== null ? {
					...stored,
					view
				} : {
					draft: "",
					view
				};
				localStorage.setItem(key, JSON.stringify(merged));
			} catch {}
		}
		/**
		* Drop the persisted board view preference for one Session (leaving any draft
		* intact). The conversation store hydrates a missing `view` as chat, so the
		* Session falls back to the plain New-Session hero on its next open.
		* @param sessionId - Session whose board preference is cleared.
		*/
		function clearBoardViewPreference(sessionId) {
			if (typeof localStorage === "undefined") return;
			const key = `${CONVERSATION_STORE_KEY}.${sessionId}`;
			try {
				const raw = localStorage.getItem(key);
				if (raw === null) return;
				const stored = JSON.parse(raw);
				if (typeof stored !== "object" || stored === null) return;
				const record = stored;
				if (record.view !== "mindgraph") return;
				delete record.view;
				localStorage.setItem(key, JSON.stringify(record));
			} catch {}
		}
		/**
		* A blank Session that is no longer the main view has no board worth keeping:
		* its persisted board preference would otherwise make the next New Session
		* (which reuses that blank) land on the board instead of the welcome hero.
		* Prune the preference whenever the main Session switches away from a blank
		* board: the previous main leaves the `retainedBy.mainView` set, and any
		* board preference on a blank Session must then go. Non-blank Sessions —
		* boards with content — keep their preference.
		* @param ctx - client root context.
		*/
		function registerBlankBoardPreferenceCleanup(ctx) {
			ctx.inject(["sessions", "uiSession"], (scope) => {
				const sessions = scope.get("sessions");
				const uiSession = scope.get("uiSession");
				if (sessions === void 0 || uiSession === void 0) return;
				const prune = () => {
					const list = sessions.list.getSnapshot();
					if (list.phase !== "ready") return;
					for (const summary of Object.values(list.byId)) {
						if (summary === void 0 || !summary.blank) continue;
						if ((summary.retainedBy.mainView ?? 0) > 0) continue;
						clearBoardViewPreference(summary.id);
					}
				};
				const current = uiSession.adapter.current;
				ctx.effect(() => {
					const disposeCurrent = current.subscribe(() => {
						prune();
					});
					const disposeList = sessions.list.subscribe(() => {
						prune();
					});
					return () => {
						disposeCurrent();
						disposeList();
					};
				}, "dsh-mindgraph: blank board preference cleanup");
			});
		}
		/** Register the `/画板` client command. */
		function registerBoardCommand(ctx, t) {
			ctx.inject(["commandUi"], (scope) => {
				const commandUi = scope.get("commandUi");
				const uiConversation = scope.get("uiConversation");
				if (commandUi === void 0) return;
				const contribution = {
					name: "画板",
					label: () => t("board.command"),
					description: () => t("board.commandDesc"),
					available: () => true,
					ui: {
						kind: "action",
						run: (session) => {
							const workspaces = scope.get("workspaces");
							const sessions = scope.get("sessions");
							const uiWorkspace = scope.get("uiWorkspace");
							if (workspaces === void 0 || sessions === void 0 || uiWorkspace === void 0) return;
							const snapshot = workspaces.list.getSnapshot();
							if (snapshot.phase !== "ready") return;
							const byId = sessions.list.getSnapshot().byId;
							const current = snapshot.items.find((item) => item.sessionIds.includes(session.sessionId));
							const target = current?.workspaceId ?? targetWorkspace(snapshot.items, byId);
							if (target === void 0) return;
							const currentSummary = byId[session.sessionId];
							if (current !== void 0 && currentSummary !== void 0 && currentSummary.blank) {
								const detour = detourSession(byId, session.sessionId);
								if (detour !== void 0) uiWorkspace.openSession(detour);
							}
							let openedId;
							uiWorkspace.openWorkspace(target, (sessionId) => {
								openedId = sessionId;
								setBoardViewPreference(sessionId, MINDGRAPH_VIEW_ID);
							}).then(() => {
								if (openedId === void 0) return;
								const targetId = openedId;
								if (uiConversation !== void 0) {
									const activate = (attempt) => {
										if (attempt > 10) return;
										try {
											uiConversation.binding(targetId).activate(MINDGRAPH_VIEW_ID);
										} catch {
											setTimeout(() => {
												activate(attempt + 1);
											}, 100);
										}
									};
									activate(0);
								}
							}).catch((error) => {
								console.error("[mindgraph] board command failed:", error);
							});
						}
					}
				};
				scope.effect(() => commandUi.register(contribution), "dsh-mindgraph: /画板 command");
				if (uiConversation !== void 0) scope.effect(() => uiConversation.views.register({
					target: MINDGRAPH_VIEW_ID,
					isActive: () => true,
					create: () => ({
						empty: null,
						replace: () => null,
						apply: () => null
					})
				}), "dsh-mindgraph: board view definition");
			});
		}
		//#endregion
		//#region src/client/locale.ts
		/** MindGraph-owned locale namespace and dictionaries. */
		/** Namespace for MindGraph canvas surface copy. */
		const NS = "mindgraph";
		/** Simplified Chinese dictionary, the key-set source of truth. */
		const zh = {
			"root.loadError": "加载失败：{error}",
			"root.nodePlaceholder": "在此输入内容...",
			"node.resize": "拖动调整宽度",
			"node.thinking": "正在思考",
			"node.thought.toolCall": "调用工具",
			"node.thought.toolResult": "工具结果",
			"node.thought.toolFail": "调用失败",
			"node.actions.edit": "编辑",
			"node.actions.cloneOptions": "克隆方式",
			"node.actions.nodeOptions": "节点操作",
			"node.actions.settings": "节点设置",
			"node.actions.clone": "克隆",
			"node.actions.outputOnly": "转为笔记",
			"node.actions.cloneOutputOnly": "克隆为笔记",
			"node.actions.copy": "复制",
			"node.actions.paste": "粘贴",
			"node.question.expand": "展开提问",
			"node.question.collapse": "收起提问",
			"node.reasoning.title": "思考",
			"node.process.mixed": "思考并调用工具",
			"node.process.steps": "{count} 步",
			"node.tool.read": "读取",
			"node.tool.list": "列出",
			"node.tool.search": "搜索",
			"node.tool.shell": "运行命令",
			"node.tool.edit": "编辑",
			"node.tool.web": "联网",
			"node.tool.code": "代码",
			"node.tool.wrap": "自动换行",
			"node.tool.unwrap": "保持列宽",
			"node.tool.window": "显示 {shown} / {total} 行",
			"node.tool.copy": "复制",
			"node.tool.copied": "已复制",
			"node.tool.collapseAria": "收起内容",
			"node.tool.expandAria": "展开其余 {count} 行",
			"node.tool.collapse": "收起",
			"node.tool.expand": "… 其余 {count} 行",
			"node.tool.commandLine": "命令第 {line} 行",
			"node.tool.signal": "信号 {signal}",
			"node.tool.exitCode": "退出码 {code}",
			"node.tool.noExitCode": "未正常退出",
			"node.tool.running": "运行中",
			"node.tool.failed": "失败",
			"node.tool.done": "已完成",
			"node.tool.noOutput": "无输出",
			"node.tool.terminalCollapseAria": "收起输出",
			"node.tool.terminalExpandAria": "展开其余 {count} 行输出",
			"node.settings.bg": "背景颜色",
			"node.settings.fontSize": "字号",
			"node.settings.thinking": "显示思考过程",
			"node.settings.reset": "恢复默认",
			"node.settings.saveVersion": "保存版本",
			"node.settings.versionSaved": "已保存版本 v{revision}",
			"node.settings.versionFail": "版本保存失败",
			"node.markdown.copy": "复制",
			"node.markdown.copied": "已复制",
			"node.markdown.footnotes": "脚注",
			"node.mention.title": "跳转到节点 {nodeId}",
			"ref.insert": "插入引用",
			"ref.insertNode": "引用节点",
			"view.mindgraph": "画布",
			"header.title": "MindGraph",
			"header.addNode": "添加节点",
			"toolbar.addNode": "添加节点",
			"toolbar.arrange": "自动整理",
			"toolbar.suggestions": "智能建议",
			"toolbar.scrollMode": "滚动模式",
			"toolbar.zoomMode": "缩放模式",
			"toolbar.clear": "清空画布",
			"toolbar.clearConfirm": "确定清空？",
			"toolbar.expand": "展开面板",
			"toolbar.collapse": "收起面板",
			"toolbar.minimapPin": "固定缩略图",
			"toolbar.minimapUnpin": "取消固定缩略图",
			"toolbar.brand": "MindGraph",
			"unit.px": "px",
			"toolbar.aiHelp": "帮助",
			"toolbar.aiSettings": "AI 设置",
			"help.title": "欢迎使用 MindGraph",
			"help.askTitle": "引用画布节点",
			"help.askPrefix": "在节点内选中文字，点击弹出的「插入引用」胶囊即可把引用放进输入框。",
			"help.askSuffix": "",
			"help.modeTitle": "画布模式切换",
			"help.modeBody": "左侧工具栏可切换缩放模式或滚动模式，方便不同操作习惯。",
			"help.deleteTitle": "高效编辑与删除",
			"help.deletePrefix": "按 ",
			"help.deleteOr": " 或 ",
			"help.keyDelete": "Delete",
			"help.keyBackspace": "Backspace",
			"help.deleteSuffix": " 快速删除选中的节点或连线。",
			"help.manualTitle": "手动控制",
			"help.manualPrefix": "点击左侧 ",
			"help.manualSuffix": " 新建节点。悬停节点边缘拖拽紫色圆点即可手动连线。",
			"help.shortcutsTitle": "快捷键",
			"help.shortcutsBody": "双击节点文本进入编辑（Ctrl/Cmd+Enter 保存、Escape 取消）；Ctrl+拖动为拖节点，Space+拖动 / Alt+滚轮为平移，Shift+滚轮横滚。Delete 删除。",
			"help.gotIt": "明白了，开始探索",
			"modal.close": "关闭",
			"settings.title": "AI 模型设置",
			"settings.nodeWidth": "节点默认宽度",
			"settings.nodeWidthDesc": "新节点的初始宽度（保存在本机）",
			"settings.prompt": "AI 提示词",
			"settings.promptDesc": "追加在默认系统提示词之后，自定义助手的回答风格与约束（保存在本机）。默认提示词已包含工具使用和节点引用格式说明，建议保留。",
			"settings.promptPlaceholder": "例如：回答时先给出简短结论，再用画布内容论证；语气保持友好。",
			"settings.saveAndClose": "保存并关闭",
			"board.command": "画板",
			"board.commandDesc": "新建（或复用一个未使用的）画布会话并直接打开画板。",
			"ask.running": "思考中...",
			"ask.placeholder": "提问画布（可先选中节点内容作为引用）...",
			"ask.error": "提问失败：{error}",
			"ask.send": "向画布提问"
		};
		/** English dictionary, checked against the Chinese key set. */
		const en = {
			"root.loadError": "Failed to load: {error}",
			"root.nodePlaceholder": "Type something here...",
			"node.resize": "Drag to resize",
			"node.thinking": "Thinking",
			"node.thought.toolCall": "Tool call",
			"node.thought.toolResult": "Tool result",
			"node.thought.toolFail": "Tool failed",
			"node.actions.edit": "Edit",
			"node.actions.cloneOptions": "Clone options",
			"node.actions.nodeOptions": "Node actions",
			"node.actions.settings": "Node settings",
			"node.actions.clone": "Clone",
			"node.actions.outputOnly": "Convert to note",
			"node.actions.cloneOutputOnly": "Clone as note",
			"node.actions.copy": "Copy",
			"node.actions.paste": "Paste",
			"node.question.expand": "Expand question",
			"node.question.collapse": "Collapse question",
			"node.reasoning.title": "Thinking",
			"node.process.mixed": "Thought and called tools",
			"node.process.steps": "{count} steps",
			"node.tool.read": "Read",
			"node.tool.list": "List",
			"node.tool.search": "Search",
			"node.tool.shell": "Ran command",
			"node.tool.edit": "Edit",
			"node.tool.web": "Web",
			"node.tool.code": "Code",
			"node.tool.wrap": "Wrap",
			"node.tool.unwrap": "No wrap",
			"node.tool.window": "Showing {shown} of {total} lines",
			"node.tool.copy": "Copy",
			"node.tool.copied": "Copied",
			"node.tool.collapseAria": "Collapse content",
			"node.tool.expandAria": "Expand {count} more lines",
			"node.tool.collapse": "Collapse",
			"node.tool.expand": "… {count} more lines",
			"node.tool.commandLine": "Command line {line}",
			"node.tool.signal": "signal {signal}",
			"node.tool.exitCode": "exit code {code}",
			"node.tool.noExitCode": "no exit code",
			"node.tool.running": "Running",
			"node.tool.failed": "Failed",
			"node.tool.done": "Done",
			"node.tool.noOutput": "No output",
			"node.tool.terminalCollapseAria": "Collapse output",
			"node.tool.terminalExpandAria": "Expand the remaining {count} output lines",
			"node.settings.bg": "Background color",
			"node.settings.fontSize": "Font size",
			"node.settings.thinking": "Show thinking",
			"node.settings.reset": "Reset to default",
			"node.settings.saveVersion": "Save version",
			"node.settings.versionSaved": "Saved version v{revision}",
			"node.settings.versionFail": "Failed to save version",
			"node.markdown.copy": "Copy",
			"node.markdown.copied": "Copied",
			"node.markdown.footnotes": "Footnotes",
			"node.mention.title": "Jump to node {nodeId}",
			"ref.insert": "Insert Reference",
			"ref.insertNode": "Reference Node",
			"view.mindgraph": "MindGraph",
			"header.title": "MindGraph",
			"header.addNode": "Add Node",
			"toolbar.addNode": "Add Node",
			"toolbar.arrange": "Arrange",
			"toolbar.suggestions": "Suggestions",
			"toolbar.scrollMode": "Scroll Mode",
			"toolbar.zoomMode": "Zoom Mode",
			"toolbar.clear": "Clear Board",
			"toolbar.clearConfirm": "Clear for sure?",
			"toolbar.expand": "Expand",
			"toolbar.collapse": "Collapse",
			"toolbar.minimapPin": "Pin minimap",
			"toolbar.minimapUnpin": "Unpin minimap",
			"toolbar.brand": "MindGraph",
			"unit.px": "px",
			"toolbar.aiHelp": "Help",
			"toolbar.aiSettings": "AI Settings",
			"help.title": "Welcome to MindGraph",
			"help.askTitle": "Reference canvas nodes",
			"help.askPrefix": "Select text inside a node, then use the floating panel to insert a reference into the input.",
			"help.askSuffix": "",
			"help.modeTitle": "Canvas mode",
			"help.modeBody": "Switch zoom/scroll mode from the left toolbar.",
			"help.deleteTitle": "Edit & delete",
			"help.deletePrefix": "Press ",
			"help.deleteOr": " or ",
			"help.keyDelete": "Delete",
			"help.keyBackspace": "Backspace",
			"help.deleteSuffix": " to delete the selected node/edge.",
			"help.manualTitle": "Manual control",
			"help.manualPrefix": "Click ",
			"help.manualSuffix": " on the left to add a node; drag the edge dot on hover to connect.",
			"help.shortcutsTitle": "Shortcuts",
			"help.shortcutsBody": "Double-click node text to edit (Ctrl/Cmd+Enter saves, Escape cancels); Ctrl+drag moves a node, Space+drag / Alt+wheel pans, Shift+wheel scrolls horizontally. Delete removes.",
			"help.gotIt": "Got it, start exploring",
			"modal.close": "Close",
			"settings.title": "AI model settings",
			"settings.nodeWidth": "Default node width",
			"settings.nodeWidthDesc": "Initial width of new nodes (saved locally)",
			"settings.prompt": "AI prompt",
			"settings.promptDesc": "Appended after the default system prompt to customize the assistant's answering style and constraints (saved locally). The default prompt already covers tool usage and node reference format; keep it.",
			"settings.promptPlaceholder": "e.g. Start with a short conclusion, then back it up with canvas content; keep a friendly tone.",
			"settings.saveAndClose": "Save & Close",
			"board.command": "Board",
			"board.commandDesc": "Open (or reuse an unused) canvas session straight onto the board.",
			"ask.placeholder": "Ask the canvas (select node content first to reference it)...",
			"ask.running": "Thinking...",
			"ask.error": "Ask failed: {error}",
			"ask.send": "Ask the canvas"
		};
		//#endregion
		//#region src/client/index.ts
		/** Services required by the MindGraph browser plugin. */
		const inject = [
			"slots",
			"locale",
			"inputTriggers",
			"sessions",
			"workspaces",
			"uiSession",
			"uiWorkspace",
			"uiConversation",
			"commandUi"
		];
		/**
		* Client plugin body: register the MindGraph conversation view tab. The
		* registration rides the slot service's effect wrapper, so plugin unload
		* removes the tab.
		* @param ctx - client root context.
		*/
		function apply(ctx, config = {}) {
			const { enabled = true } = config;
			ctx.effect(() => ctx.locale.register(NS, {
				zh,
				en
			}), "dsh-mindgraph: dictionaries");
			registerMindGraphReferenceSource(ctx);
			registerAskSource(ctx);
			registerBoardCommand(ctx, ctx.locale.bind(NS));
			registerBlankBoardPreferenceCleanup(ctx);
			ctx.effect(() => ctx.slots.inject("conversation.input.right", () => ctx.slots.register({
				name: "conversation.input.right",
				id: "mindgraph-ask",
				order: 10,
				locale: NS
			}, AskComposerOverlay)), "dsh-mindgraph: composer overlay");
			if (enabled) {
				const t = ctx.locale.bind(NS);
				ctx.slots.inject("conversation.view", () => ctx.slots.register({
					name: "conversation.view",
					id: "mindgraph",
					order: 200,
					locale: NS,
					label: () => t("view.mindgraph"),
					inject: (sessionId) => ({
						sessionId,
						insertReference: (reference, span) => {
							const scope = ctx.get("sessions")?.scope(sessionId);
							if (scope === void 0) return false;
							return scope.bail(scope, "slash/input-insert-reference", {
								reference,
								span
							}) === true;
						}
					})
				}, MindGraphRoot));
			}
		}
		//#endregion
		exports.apply = apply;
		exports.inject = inject;
		return module.exports;
	}
});

//# sourceMappingURL=client.js.map