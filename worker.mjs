import {createRequire} from 'node:module'; const require=createRequire(import.meta.url);
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __require = /* @__PURE__ */ ((x) => typeof require !== "undefined" ? require : typeof Proxy !== "undefined" ? new Proxy(x, {
  get: (a, b) => (typeof require !== "undefined" ? require : a)[b]
}) : x)(function(x) {
  if (typeof require !== "undefined") return require.apply(this, arguments);
  throw Error('Dynamic require of "' + x + '" is not supported');
});
var __commonJS = (cb, mod) => function __require2() {
  try {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  } catch (e) {
    throw mod = 0, e;
  }
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// node_modules/vscode-jsonrpc/lib/common/is.js
var require_is = __commonJS({
  "node_modules/vscode-jsonrpc/lib/common/is.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.boolean = boolean;
    exports.string = string;
    exports.number = number;
    exports.error = error;
    exports.func = func;
    exports.array = array;
    exports.stringArray = stringArray;
    function boolean(value) {
      return value === true || value === false;
    }
    function string(value) {
      return typeof value === "string" || value instanceof String;
    }
    function number(value) {
      return typeof value === "number" || value instanceof Number;
    }
    function error(value) {
      return value instanceof Error;
    }
    function func(value) {
      return typeof value === "function";
    }
    function array(value) {
      return Array.isArray(value);
    }
    function stringArray(value) {
      return array(value) && value.every((elem) => string(elem));
    }
  }
});

// node_modules/vscode-jsonrpc/lib/common/messages.js
var require_messages = __commonJS({
  "node_modules/vscode-jsonrpc/lib/common/messages.js"(exports) {
    "use strict";
    var __createBinding = exports && exports.__createBinding || (Object.create ? (function(o, m, k, k2) {
      if (k2 === void 0) k2 = k;
      var desc = Object.getOwnPropertyDescriptor(m, k);
      if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
        desc = { enumerable: true, get: function() {
          return m[k];
        } };
      }
      Object.defineProperty(o, k2, desc);
    }) : (function(o, m, k, k2) {
      if (k2 === void 0) k2 = k;
      o[k2] = m[k];
    }));
    var __setModuleDefault = exports && exports.__setModuleDefault || (Object.create ? (function(o, v) {
      Object.defineProperty(o, "default", { enumerable: true, value: v });
    }) : function(o, v) {
      o["default"] = v;
    });
    var __importStar = exports && exports.__importStar || /* @__PURE__ */ (function() {
      var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function(o2) {
          var ar = [];
          for (var k in o2) if (Object.prototype.hasOwnProperty.call(o2, k)) ar[ar.length] = k;
          return ar;
        };
        return ownKeys(o);
      };
      return function(mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) {
          for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        }
        __setModuleDefault(result, mod);
        return result;
      };
    })();
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.Message = exports.NotificationType9 = exports.NotificationType8 = exports.NotificationType7 = exports.NotificationType6 = exports.NotificationType5 = exports.NotificationType4 = exports.NotificationType3 = exports.NotificationType2 = exports.NotificationType1 = exports.NotificationType0 = exports.NotificationType = exports.RequestType9 = exports.RequestType8 = exports.RequestType7 = exports.RequestType6 = exports.RequestType5 = exports.RequestType4 = exports.RequestType3 = exports.RequestType2 = exports.RequestType1 = exports.RequestType = exports.RequestType0 = exports.AbstractMessageSignature = exports.ParameterStructures = exports.ResponseError = exports.ErrorCodes = void 0;
    var is = __importStar(require_is());
    var ErrorCodes;
    (function(ErrorCodes2) {
      ErrorCodes2.ParseError = -32700;
      ErrorCodes2.InvalidRequest = -32600;
      ErrorCodes2.MethodNotFound = -32601;
      ErrorCodes2.InvalidParams = -32602;
      ErrorCodes2.InternalError = -32603;
      ErrorCodes2.jsonrpcReservedErrorRangeStart = -32099;
      ErrorCodes2.serverErrorStart = -32099;
      ErrorCodes2.MessageWriteError = -32099;
      ErrorCodes2.MessageReadError = -32098;
      ErrorCodes2.PendingResponseRejected = -32097;
      ErrorCodes2.ConnectionInactive = -32096;
      ErrorCodes2.ServerNotInitialized = -32002;
      ErrorCodes2.UnknownErrorCode = -32001;
      ErrorCodes2.jsonrpcReservedErrorRangeEnd = -32e3;
      ErrorCodes2.serverErrorEnd = -32e3;
    })(ErrorCodes || (exports.ErrorCodes = ErrorCodes = {}));
    var ResponseError = class _ResponseError extends Error {
      code;
      data;
      constructor(code, message, data) {
        super(message);
        this.code = is.number(code) ? code : ErrorCodes.UnknownErrorCode;
        this.data = data;
        Object.setPrototypeOf(this, _ResponseError.prototype);
      }
      toJson() {
        const result = {
          code: this.code,
          message: this.message
        };
        if (this.data !== void 0) {
          result.data = this.data;
        }
        return result;
      }
    };
    exports.ResponseError = ResponseError;
    var ParameterStructures = class _ParameterStructures {
      kind;
      /**
       * The parameter structure is automatically inferred on the number of parameters
       * and the parameter type in case of a single param.
       */
      static auto = new _ParameterStructures("auto");
      /**
       * Forces `byPosition` parameter structure. This is useful if you have a single
       * parameter which has a literal type.
       */
      static byPosition = new _ParameterStructures("byPosition");
      /**
       * Forces `byName` parameter structure. This is only useful when having a single
       * parameter. The library will report errors if used with a different number of
       * parameters.
       */
      static byName = new _ParameterStructures("byName");
      constructor(kind) {
        this.kind = kind;
      }
      static is(value) {
        return value === _ParameterStructures.auto || value === _ParameterStructures.byName || value === _ParameterStructures.byPosition;
      }
      toString() {
        return this.kind;
      }
    };
    exports.ParameterStructures = ParameterStructures;
    var AbstractMessageSignature = class {
      method;
      numberOfParams;
      constructor(method, numberOfParams) {
        this.method = method;
        this.numberOfParams = numberOfParams;
      }
      get parameterStructures() {
        return ParameterStructures.auto;
      }
    };
    exports.AbstractMessageSignature = AbstractMessageSignature;
    var RequestType0 = class extends AbstractMessageSignature {
      /**
       * Clients must not use this property. It is here to ensure correct typing.
       */
      _;
      constructor(method) {
        super(method, 0);
      }
    };
    exports.RequestType0 = RequestType0;
    var RequestType = class extends AbstractMessageSignature {
      _parameterStructures;
      /**
       * Clients must not use this property. It is here to ensure correct typing.
       */
      _;
      constructor(method, _parameterStructures = ParameterStructures.auto) {
        super(method, 1);
        this._parameterStructures = _parameterStructures;
      }
      get parameterStructures() {
        return this._parameterStructures;
      }
    };
    exports.RequestType = RequestType;
    var RequestType1 = class extends AbstractMessageSignature {
      _parameterStructures;
      /**
       * Clients must not use this property. It is here to ensure correct typing.
       */
      _;
      constructor(method, _parameterStructures = ParameterStructures.auto) {
        super(method, 1);
        this._parameterStructures = _parameterStructures;
      }
      get parameterStructures() {
        return this._parameterStructures;
      }
    };
    exports.RequestType1 = RequestType1;
    var RequestType2 = class extends AbstractMessageSignature {
      /**
       * Clients must not use this property. It is here to ensure correct typing.
       */
      _;
      constructor(method) {
        super(method, 2);
      }
    };
    exports.RequestType2 = RequestType2;
    var RequestType3 = class extends AbstractMessageSignature {
      /**
       * Clients must not use this property. It is here to ensure correct typing.
       */
      _;
      constructor(method) {
        super(method, 3);
      }
    };
    exports.RequestType3 = RequestType3;
    var RequestType4 = class extends AbstractMessageSignature {
      /**
       * Clients must not use this property. It is here to ensure correct typing.
       */
      _;
      constructor(method) {
        super(method, 4);
      }
    };
    exports.RequestType4 = RequestType4;
    var RequestType5 = class extends AbstractMessageSignature {
      /**
       * Clients must not use this property. It is here to ensure correct typing.
       */
      _;
      constructor(method) {
        super(method, 5);
      }
    };
    exports.RequestType5 = RequestType5;
    var RequestType6 = class extends AbstractMessageSignature {
      /**
       * Clients must not use this property. It is here to ensure correct typing.
       */
      _;
      constructor(method) {
        super(method, 6);
      }
    };
    exports.RequestType6 = RequestType6;
    var RequestType7 = class extends AbstractMessageSignature {
      /**
       * Clients must not use this property. It is here to ensure correct typing.
       */
      _;
      constructor(method) {
        super(method, 7);
      }
    };
    exports.RequestType7 = RequestType7;
    var RequestType8 = class extends AbstractMessageSignature {
      /**
       * Clients must not use this property. It is here to ensure correct typing.
       */
      _;
      constructor(method) {
        super(method, 8);
      }
    };
    exports.RequestType8 = RequestType8;
    var RequestType9 = class extends AbstractMessageSignature {
      /**
       * Clients must not use this property. It is here to ensure correct typing.
       */
      _;
      constructor(method) {
        super(method, 9);
      }
    };
    exports.RequestType9 = RequestType9;
    var NotificationType = class extends AbstractMessageSignature {
      _parameterStructures;
      /**
       * Clients must not use this property. It is here to ensure correct typing.
       */
      _;
      constructor(method, _parameterStructures = ParameterStructures.auto) {
        super(method, 1);
        this._parameterStructures = _parameterStructures;
      }
      get parameterStructures() {
        return this._parameterStructures;
      }
    };
    exports.NotificationType = NotificationType;
    var NotificationType0 = class extends AbstractMessageSignature {
      /**
       * Clients must not use this property. It is here to ensure correct typing.
       */
      _;
      constructor(method) {
        super(method, 0);
      }
    };
    exports.NotificationType0 = NotificationType0;
    var NotificationType1 = class extends AbstractMessageSignature {
      _parameterStructures;
      /**
       * Clients must not use this property. It is here to ensure correct typing.
       */
      _;
      constructor(method, _parameterStructures = ParameterStructures.auto) {
        super(method, 1);
        this._parameterStructures = _parameterStructures;
      }
      get parameterStructures() {
        return this._parameterStructures;
      }
    };
    exports.NotificationType1 = NotificationType1;
    var NotificationType2 = class extends AbstractMessageSignature {
      /**
       * Clients must not use this property. It is here to ensure correct typing.
       */
      _;
      constructor(method) {
        super(method, 2);
      }
    };
    exports.NotificationType2 = NotificationType2;
    var NotificationType3 = class extends AbstractMessageSignature {
      /**
       * Clients must not use this property. It is here to ensure correct typing.
       */
      _;
      constructor(method) {
        super(method, 3);
      }
    };
    exports.NotificationType3 = NotificationType3;
    var NotificationType4 = class extends AbstractMessageSignature {
      /**
       * Clients must not use this property. It is here to ensure correct typing.
       */
      _;
      constructor(method) {
        super(method, 4);
      }
    };
    exports.NotificationType4 = NotificationType4;
    var NotificationType5 = class extends AbstractMessageSignature {
      /**
       * Clients must not use this property. It is here to ensure correct typing.
       */
      _;
      constructor(method) {
        super(method, 5);
      }
    };
    exports.NotificationType5 = NotificationType5;
    var NotificationType6 = class extends AbstractMessageSignature {
      /**
       * Clients must not use this property. It is here to ensure correct typing.
       */
      _;
      constructor(method) {
        super(method, 6);
      }
    };
    exports.NotificationType6 = NotificationType6;
    var NotificationType7 = class extends AbstractMessageSignature {
      /**
       * Clients must not use this property. It is here to ensure correct typing.
       */
      _;
      constructor(method) {
        super(method, 7);
      }
    };
    exports.NotificationType7 = NotificationType7;
    var NotificationType8 = class extends AbstractMessageSignature {
      /**
       * Clients must not use this property. It is here to ensure correct typing.
       */
      _;
      constructor(method) {
        super(method, 8);
      }
    };
    exports.NotificationType8 = NotificationType8;
    var NotificationType9 = class extends AbstractMessageSignature {
      /**
       * Clients must not use this property. It is here to ensure correct typing.
       */
      _;
      constructor(method) {
        super(method, 9);
      }
    };
    exports.NotificationType9 = NotificationType9;
    var Message;
    (function(Message2) {
      function isRequest(message) {
        const candidate = message;
        return candidate && is.string(candidate.method) && (is.string(candidate.id) || is.number(candidate.id));
      }
      Message2.isRequest = isRequest;
      function isNotification(message) {
        const candidate = message;
        return candidate && is.string(candidate.method) && message.id === void 0;
      }
      Message2.isNotification = isNotification;
      function isResponse(message) {
        const candidate = message;
        return candidate && (candidate.result !== void 0 || !!candidate.error) && (is.string(candidate.id) || is.number(candidate.id) || candidate.id === null);
      }
      Message2.isResponse = isResponse;
    })(Message || (exports.Message = Message = {}));
  }
});

// node_modules/vscode-jsonrpc/lib/common/linkedMap.js
var require_linkedMap = __commonJS({
  "node_modules/vscode-jsonrpc/lib/common/linkedMap.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.LRUCache = exports.LinkedMap = exports.Touch = void 0;
    var Touch;
    (function(Touch2) {
      Touch2.None = 0;
      Touch2.First = 1;
      Touch2.AsOld = Touch2.First;
      Touch2.Last = 2;
      Touch2.AsNew = Touch2.Last;
    })(Touch || (exports.Touch = Touch = {}));
    var LinkedMap = class {
      [Symbol.toStringTag] = "LinkedMap";
      _map;
      _head;
      _tail;
      _size;
      _state;
      constructor() {
        this._map = /* @__PURE__ */ new Map();
        this._head = void 0;
        this._tail = void 0;
        this._size = 0;
        this._state = 0;
      }
      clear() {
        this._map.clear();
        this._head = void 0;
        this._tail = void 0;
        this._size = 0;
        this._state++;
      }
      isEmpty() {
        return !this._head && !this._tail;
      }
      get size() {
        return this._size;
      }
      get first() {
        return this._head?.value;
      }
      get last() {
        return this._tail?.value;
      }
      before(key) {
        const item = this._map.get(key);
        return item ? item.previous?.value : void 0;
      }
      after(key) {
        const item = this._map.get(key);
        return item ? item.next?.value : void 0;
      }
      has(key) {
        return this._map.has(key);
      }
      get(key, touch = Touch.None) {
        const item = this._map.get(key);
        if (!item) {
          return void 0;
        }
        if (touch !== Touch.None) {
          this.touch(item, touch);
        }
        return item.value;
      }
      set(key, value, touch = Touch.None) {
        let item = this._map.get(key);
        if (item) {
          item.value = value;
          if (touch !== Touch.None) {
            this.touch(item, touch);
          }
        } else {
          item = { key, value, next: void 0, previous: void 0 };
          switch (touch) {
            case Touch.None:
              this.addItemLast(item);
              break;
            case Touch.First:
              this.addItemFirst(item);
              break;
            case Touch.Last:
              this.addItemLast(item);
              break;
            default:
              this.addItemLast(item);
              break;
          }
          this._map.set(key, item);
          this._size++;
        }
        return this;
      }
      delete(key) {
        const existed = this._map.has(key);
        this.remove(key);
        return existed;
      }
      remove(key) {
        const item = this._map.get(key);
        if (!item) {
          return void 0;
        }
        this._map.delete(key);
        this.removeItem(item);
        this._size--;
        return item.value;
      }
      shift() {
        if (!this._head && !this._tail) {
          return void 0;
        }
        if (!this._head || !this._tail) {
          throw new Error("Invalid list");
        }
        const item = this._head;
        this._map.delete(item.key);
        this.removeItem(item);
        this._size--;
        return item.value;
      }
      forEach(callbackfn, thisArg) {
        const state = this._state;
        let current = this._head;
        while (current) {
          if (thisArg) {
            callbackfn.bind(thisArg)(current.value, current.key, this);
          } else {
            callbackfn(current.value, current.key, this);
          }
          if (this._state !== state) {
            throw new Error(`LinkedMap got modified during iteration.`);
          }
          current = current.next;
        }
      }
      keys() {
        const state = this._state;
        let current = this._head;
        const iterator = {
          [Symbol.iterator]: () => {
            return iterator;
          },
          next: () => {
            if (this._state !== state) {
              throw new Error(`LinkedMap got modified during iteration.`);
            }
            if (current) {
              const result = { value: current.key, done: false };
              current = current.next;
              return result;
            } else {
              return { value: void 0, done: true };
            }
          }
        };
        return iterator;
      }
      values() {
        const state = this._state;
        let current = this._head;
        const iterator = {
          [Symbol.iterator]: () => {
            return iterator;
          },
          next: () => {
            if (this._state !== state) {
              throw new Error(`LinkedMap got modified during iteration.`);
            }
            if (current) {
              const result = { value: current.value, done: false };
              current = current.next;
              return result;
            } else {
              return { value: void 0, done: true };
            }
          }
        };
        return iterator;
      }
      entries() {
        const state = this._state;
        let current = this._head;
        const iterator = {
          [Symbol.iterator]: () => {
            return iterator;
          },
          next: () => {
            if (this._state !== state) {
              throw new Error(`LinkedMap got modified during iteration.`);
            }
            if (current) {
              const result = { value: [current.key, current.value], done: false };
              current = current.next;
              return result;
            } else {
              return { value: void 0, done: true };
            }
          }
        };
        return iterator;
      }
      [Symbol.iterator]() {
        return this.entries();
      }
      trimOld(newSize) {
        if (newSize >= this.size) {
          return;
        }
        if (newSize === 0) {
          this.clear();
          return;
        }
        let current = this._head;
        let currentSize = this.size;
        while (current && currentSize > newSize) {
          this._map.delete(current.key);
          current = current.next;
          currentSize--;
        }
        this._head = current;
        this._size = currentSize;
        if (current) {
          current.previous = void 0;
        }
        this._state++;
      }
      addItemFirst(item) {
        if (!this._head && !this._tail) {
          this._tail = item;
        } else if (!this._head) {
          throw new Error("Invalid list");
        } else {
          item.next = this._head;
          this._head.previous = item;
        }
        this._head = item;
        this._state++;
      }
      addItemLast(item) {
        if (!this._head && !this._tail) {
          this._head = item;
        } else if (!this._tail) {
          throw new Error("Invalid list");
        } else {
          item.previous = this._tail;
          this._tail.next = item;
        }
        this._tail = item;
        this._state++;
      }
      removeItem(item) {
        if (item === this._head && item === this._tail) {
          this._head = void 0;
          this._tail = void 0;
        } else if (item === this._head) {
          if (!item.next) {
            throw new Error("Invalid list");
          }
          item.next.previous = void 0;
          this._head = item.next;
        } else if (item === this._tail) {
          if (!item.previous) {
            throw new Error("Invalid list");
          }
          item.previous.next = void 0;
          this._tail = item.previous;
        } else {
          const next = item.next;
          const previous = item.previous;
          if (!next || !previous) {
            throw new Error("Invalid list");
          }
          next.previous = previous;
          previous.next = next;
        }
        item.next = void 0;
        item.previous = void 0;
        this._state++;
      }
      touch(item, touch) {
        if (!this._head || !this._tail) {
          throw new Error("Invalid list");
        }
        if (touch !== Touch.First && touch !== Touch.Last) {
          return;
        }
        if (touch === Touch.First) {
          if (item === this._head) {
            return;
          }
          const next = item.next;
          const previous = item.previous;
          if (item === this._tail) {
            previous.next = void 0;
            this._tail = previous;
          } else {
            next.previous = previous;
            previous.next = next;
          }
          item.previous = void 0;
          item.next = this._head;
          this._head.previous = item;
          this._head = item;
          this._state++;
        } else if (touch === Touch.Last) {
          if (item === this._tail) {
            return;
          }
          const next = item.next;
          const previous = item.previous;
          if (item === this._head) {
            next.previous = void 0;
            this._head = next;
          } else {
            next.previous = previous;
            previous.next = next;
          }
          item.next = void 0;
          item.previous = this._tail;
          this._tail.next = item;
          this._tail = item;
          this._state++;
        }
      }
      toJSON() {
        const data = [];
        this.forEach((value, key) => {
          data.push([key, value]);
        });
        return data;
      }
      fromJSON(data) {
        this.clear();
        for (const [key, value] of data) {
          this.set(key, value);
        }
      }
    };
    exports.LinkedMap = LinkedMap;
    var LRUCache = class extends LinkedMap {
      _limit;
      _ratio;
      constructor(limit, ratio = 1) {
        super();
        this._limit = limit;
        this._ratio = Math.min(Math.max(0, ratio), 1);
      }
      get limit() {
        return this._limit;
      }
      set limit(limit) {
        this._limit = limit;
        this.checkTrim();
      }
      get ratio() {
        return this._ratio;
      }
      set ratio(ratio) {
        this._ratio = Math.min(Math.max(0, ratio), 1);
        this.checkTrim();
      }
      get(key, touch = Touch.AsNew) {
        return super.get(key, touch);
      }
      peek(key) {
        return super.get(key, Touch.None);
      }
      set(key, value) {
        super.set(key, value, Touch.Last);
        this.checkTrim();
        return this;
      }
      checkTrim() {
        if (this.size > this._limit) {
          this.trimOld(Math.round(this._limit * this._ratio));
        }
      }
    };
    exports.LRUCache = LRUCache;
  }
});

// node_modules/vscode-jsonrpc/lib/common/disposable.js
var require_disposable = __commonJS({
  "node_modules/vscode-jsonrpc/lib/common/disposable.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.Disposable = void 0;
    var Disposable;
    (function(Disposable2) {
      function create(func) {
        return {
          dispose: func
        };
      }
      Disposable2.create = create;
    })(Disposable || (exports.Disposable = Disposable = {}));
  }
});

// node_modules/vscode-jsonrpc/lib/common/ral.js
var require_ral = __commonJS({
  "node_modules/vscode-jsonrpc/lib/common/ral.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    var _ral;
    function RAL() {
      if (_ral === void 0) {
        throw new Error(`No runtime abstraction layer installed`);
      }
      return _ral;
    }
    (function(RAL2) {
      function install(ral) {
        if (ral === void 0) {
          throw new Error(`No runtime abstraction layer provided`);
        }
        _ral = ral;
      }
      RAL2.install = install;
    })(RAL || (RAL = {}));
    exports.default = RAL;
  }
});

// node_modules/vscode-jsonrpc/lib/common/events.js
var require_events = __commonJS({
  "node_modules/vscode-jsonrpc/lib/common/events.js"(exports) {
    "use strict";
    var __importDefault = exports && exports.__importDefault || function(mod) {
      return mod && mod.__esModule ? mod : { "default": mod };
    };
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.Emitter = exports.Event = void 0;
    var ral_1 = __importDefault(require_ral());
    var Event;
    (function(Event2) {
      const _disposable = { dispose() {
      } };
      Event2.None = function() {
        return _disposable;
      };
    })(Event || (exports.Event = Event = {}));
    var CallbackList = class {
      _callbacks;
      _contexts;
      add(callback, context2 = null, bucket) {
        if (!this._callbacks) {
          this._callbacks = [];
          this._contexts = [];
        }
        this._callbacks.push(callback);
        this._contexts.push(context2);
        if (Array.isArray(bucket)) {
          bucket.push({ dispose: () => this.remove(callback, context2) });
        }
      }
      remove(callback, context2 = null) {
        if (!this._callbacks) {
          return;
        }
        let foundCallbackWithDifferentContext = false;
        for (let i = 0, len = this._callbacks.length; i < len; i++) {
          if (this._callbacks[i] === callback) {
            if (this._contexts[i] === context2) {
              this._callbacks.splice(i, 1);
              this._contexts.splice(i, 1);
              return;
            } else {
              foundCallbackWithDifferentContext = true;
            }
          }
        }
        if (foundCallbackWithDifferentContext) {
          throw new Error("When adding a listener with a context, you should remove it with the same context");
        }
      }
      invoke(...args) {
        if (!this._callbacks) {
          return [];
        }
        const ret = [], callbacks = this._callbacks.slice(0), contexts = this._contexts.slice(0);
        for (let i = 0, len = callbacks.length; i < len; i++) {
          try {
            ret.push(callbacks[i].apply(contexts[i], args));
          } catch (e) {
            (0, ral_1.default)().console.error(e);
          }
        }
        return ret;
      }
      isEmpty() {
        return !this._callbacks || this._callbacks.length === 0;
      }
      dispose() {
        this._callbacks = void 0;
        this._contexts = void 0;
      }
    };
    var Emitter = class _Emitter {
      _options;
      static _noop = function() {
      };
      _event;
      _callbacks;
      constructor(_options) {
        this._options = _options;
      }
      /**
       * For the public to allow to subscribe
       * to events from this Emitter
       */
      get event() {
        if (!this._event) {
          this._event = (listener, thisArgs, disposables) => {
            if (!this._callbacks) {
              this._callbacks = new CallbackList();
            }
            if (this._options && this._options.onFirstListenerAdd && this._callbacks.isEmpty()) {
              this._options.onFirstListenerAdd(this);
            }
            this._callbacks.add(listener, thisArgs);
            const result = {
              dispose: () => {
                if (!this._callbacks) {
                  return;
                }
                this._callbacks.remove(listener, thisArgs);
                result.dispose = _Emitter._noop;
                if (this._options && this._options.onLastListenerRemove && this._callbacks.isEmpty()) {
                  this._options.onLastListenerRemove(this);
                }
              }
            };
            if (Array.isArray(disposables)) {
              disposables.push(result);
            }
            return result;
          };
        }
        return this._event;
      }
      /**
       * To be kept private to fire an event to
       * subscribers
       */
      fire(event) {
        if (this._callbacks) {
          this._callbacks.invoke.call(this._callbacks, event);
        }
      }
      dispose() {
        if (this._callbacks) {
          this._callbacks.dispose();
          this._callbacks = void 0;
        }
      }
    };
    exports.Emitter = Emitter;
  }
});

// node_modules/vscode-jsonrpc/lib/common/cancellation.js
var require_cancellation = __commonJS({
  "node_modules/vscode-jsonrpc/lib/common/cancellation.js"(exports) {
    "use strict";
    var __createBinding = exports && exports.__createBinding || (Object.create ? (function(o, m, k, k2) {
      if (k2 === void 0) k2 = k;
      var desc = Object.getOwnPropertyDescriptor(m, k);
      if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
        desc = { enumerable: true, get: function() {
          return m[k];
        } };
      }
      Object.defineProperty(o, k2, desc);
    }) : (function(o, m, k, k2) {
      if (k2 === void 0) k2 = k;
      o[k2] = m[k];
    }));
    var __setModuleDefault = exports && exports.__setModuleDefault || (Object.create ? (function(o, v) {
      Object.defineProperty(o, "default", { enumerable: true, value: v });
    }) : function(o, v) {
      o["default"] = v;
    });
    var __importStar = exports && exports.__importStar || /* @__PURE__ */ (function() {
      var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function(o2) {
          var ar = [];
          for (var k in o2) if (Object.prototype.hasOwnProperty.call(o2, k)) ar[ar.length] = k;
          return ar;
        };
        return ownKeys(o);
      };
      return function(mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) {
          for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        }
        __setModuleDefault(result, mod);
        return result;
      };
    })();
    var __importDefault = exports && exports.__importDefault || function(mod) {
      return mod && mod.__esModule ? mod : { "default": mod };
    };
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.CancellationTokenSource = exports.CancellationToken = void 0;
    var ral_1 = __importDefault(require_ral());
    var Is = __importStar(require_is());
    var events_1 = require_events();
    var CancellationToken;
    (function(CancellationToken2) {
      CancellationToken2.None = Object.freeze({
        isCancellationRequested: false,
        onCancellationRequested: events_1.Event.None
      });
      CancellationToken2.Cancelled = Object.freeze({
        isCancellationRequested: true,
        onCancellationRequested: events_1.Event.None
      });
      function is(value) {
        const candidate = value;
        return candidate && (candidate === CancellationToken2.None || candidate === CancellationToken2.Cancelled || Is.boolean(candidate.isCancellationRequested) && !!candidate.onCancellationRequested);
      }
      CancellationToken2.is = is;
    })(CancellationToken || (exports.CancellationToken = CancellationToken = {}));
    var shortcutEvent = Object.freeze(function(callback, context2) {
      const handle = (0, ral_1.default)().timer.setTimeout(callback.bind(context2), 0);
      return { dispose() {
        handle.dispose();
      } };
    });
    var MutableToken = class {
      _isCancelled = false;
      _emitter;
      cancel() {
        if (!this._isCancelled) {
          this._isCancelled = true;
          if (this._emitter) {
            this._emitter.fire(void 0);
            this.dispose();
          }
        }
      }
      get isCancellationRequested() {
        return this._isCancelled;
      }
      get onCancellationRequested() {
        if (this._isCancelled) {
          return shortcutEvent;
        }
        if (!this._emitter) {
          this._emitter = new events_1.Emitter();
        }
        return this._emitter.event;
      }
      dispose() {
        if (this._emitter) {
          this._emitter.dispose();
          this._emitter = void 0;
        }
      }
    };
    var CancellationTokenSource2 = class {
      _token;
      get token() {
        if (!this._token) {
          this._token = new MutableToken();
        }
        return this._token;
      }
      cancel() {
        if (!this._token) {
          this._token = CancellationToken.Cancelled;
        } else if (this._token instanceof MutableToken) {
          this._token.cancel();
        }
      }
      dispose() {
        if (!this._token) {
          this._token = CancellationToken.None;
        } else if (this._token instanceof MutableToken) {
          this._token.dispose();
        }
      }
    };
    exports.CancellationTokenSource = CancellationTokenSource2;
  }
});

// node_modules/vscode-jsonrpc/lib/common/sharedArrayCancellation.js
var require_sharedArrayCancellation = __commonJS({
  "node_modules/vscode-jsonrpc/lib/common/sharedArrayCancellation.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.SharedArrayReceiverStrategy = exports.SharedArraySenderStrategy = void 0;
    var cancellation_1 = require_cancellation();
    var CancellationState;
    (function(CancellationState2) {
      CancellationState2.Continue = 0;
      CancellationState2.Cancelled = 1;
    })(CancellationState || (CancellationState = {}));
    var SharedArraySenderStrategy = class {
      buffers;
      constructor() {
        this.buffers = /* @__PURE__ */ new Map();
      }
      enableCancellation(request) {
        if (request.id === null) {
          return;
        }
        const buffer = new SharedArrayBuffer(4);
        const data = new Int32Array(buffer, 0, 1);
        data[0] = CancellationState.Continue;
        this.buffers.set(request.id, buffer);
        request.$cancellationData = buffer;
      }
      async sendCancellation(_conn, id) {
        const buffer = this.buffers.get(id);
        if (buffer === void 0) {
          return;
        }
        const data = new Int32Array(buffer, 0, 1);
        Atomics.store(data, 0, CancellationState.Cancelled);
      }
      cleanup(id) {
        this.buffers.delete(id);
      }
      dispose() {
        this.buffers.clear();
      }
    };
    exports.SharedArraySenderStrategy = SharedArraySenderStrategy;
    var SharedArrayBufferCancellationToken = class {
      data;
      constructor(buffer) {
        this.data = new Int32Array(buffer, 0, 1);
      }
      get isCancellationRequested() {
        return Atomics.load(this.data, 0) === CancellationState.Cancelled;
      }
      get onCancellationRequested() {
        throw new Error(`Cancellation over SharedArrayBuffer doesn't support cancellation events`);
      }
    };
    var SharedArrayBufferCancellationTokenSource = class {
      token;
      constructor(buffer) {
        this.token = new SharedArrayBufferCancellationToken(buffer);
      }
      cancel() {
      }
      dispose() {
      }
    };
    var SharedArrayReceiverStrategy = class {
      kind = "request";
      createCancellationTokenSource(request) {
        const buffer = request.$cancellationData;
        if (buffer === void 0) {
          return new cancellation_1.CancellationTokenSource();
        }
        return new SharedArrayBufferCancellationTokenSource(buffer);
      }
    };
    exports.SharedArrayReceiverStrategy = SharedArrayReceiverStrategy;
  }
});

// node_modules/vscode-jsonrpc/lib/common/semaphore.js
var require_semaphore = __commonJS({
  "node_modules/vscode-jsonrpc/lib/common/semaphore.js"(exports) {
    "use strict";
    var __importDefault = exports && exports.__importDefault || function(mod) {
      return mod && mod.__esModule ? mod : { "default": mod };
    };
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.Semaphore = void 0;
    var ral_1 = __importDefault(require_ral());
    var Semaphore = class {
      _capacity;
      _active;
      _waiting;
      constructor(capacity = 1) {
        if (capacity <= 0) {
          throw new Error("Capacity must be greater than 0");
        }
        this._capacity = capacity;
        this._active = 0;
        this._waiting = [];
      }
      lock(thunk) {
        return new Promise((resolve, reject) => {
          this._waiting.push({ thunk, resolve, reject });
          this.runNext();
        });
      }
      get active() {
        return this._active;
      }
      runNext() {
        if (this._waiting.length === 0 || this._active === this._capacity) {
          return;
        }
        (0, ral_1.default)().timer.setImmediate(() => this.doRunNext());
      }
      doRunNext() {
        if (this._waiting.length === 0 || this._active === this._capacity) {
          return;
        }
        const next = this._waiting.shift();
        this._active++;
        if (this._active > this._capacity) {
          throw new Error(`Too many thunks active`);
        }
        try {
          Promise.resolve(next.thunk()).then((value) => {
            this._active--;
            next.resolve(value);
            this.runNext();
          }, (err) => {
            this._active--;
            next.reject(err);
            this.runNext();
          });
        } catch (err) {
          this._active--;
          next.reject(err);
          this.runNext();
        }
      }
    };
    exports.Semaphore = Semaphore;
  }
});

// node_modules/vscode-jsonrpc/lib/common/messageReader.js
var require_messageReader = __commonJS({
  "node_modules/vscode-jsonrpc/lib/common/messageReader.js"(exports) {
    "use strict";
    var __createBinding = exports && exports.__createBinding || (Object.create ? (function(o, m, k, k2) {
      if (k2 === void 0) k2 = k;
      var desc = Object.getOwnPropertyDescriptor(m, k);
      if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
        desc = { enumerable: true, get: function() {
          return m[k];
        } };
      }
      Object.defineProperty(o, k2, desc);
    }) : (function(o, m, k, k2) {
      if (k2 === void 0) k2 = k;
      o[k2] = m[k];
    }));
    var __setModuleDefault = exports && exports.__setModuleDefault || (Object.create ? (function(o, v) {
      Object.defineProperty(o, "default", { enumerable: true, value: v });
    }) : function(o, v) {
      o["default"] = v;
    });
    var __importStar = exports && exports.__importStar || /* @__PURE__ */ (function() {
      var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function(o2) {
          var ar = [];
          for (var k in o2) if (Object.prototype.hasOwnProperty.call(o2, k)) ar[ar.length] = k;
          return ar;
        };
        return ownKeys(o);
      };
      return function(mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) {
          for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        }
        __setModuleDefault(result, mod);
        return result;
      };
    })();
    var __importDefault = exports && exports.__importDefault || function(mod) {
      return mod && mod.__esModule ? mod : { "default": mod };
    };
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.ReadableStreamMessageReader = exports.AbstractMessageReader = exports.MessageReader = void 0;
    var ral_1 = __importDefault(require_ral());
    var Is = __importStar(require_is());
    var events_1 = require_events();
    var semaphore_1 = require_semaphore();
    var MessageReader;
    (function(MessageReader2) {
      function is(value) {
        const candidate = value;
        return candidate && Is.func(candidate.listen) && Is.func(candidate.dispose) && Is.func(candidate.onError) && Is.func(candidate.onClose) && Is.func(candidate.onPartialMessage);
      }
      MessageReader2.is = is;
    })(MessageReader || (exports.MessageReader = MessageReader = {}));
    var AbstractMessageReader = class {
      errorEmitter;
      closeEmitter;
      partialMessageEmitter;
      constructor() {
        this.errorEmitter = new events_1.Emitter();
        this.closeEmitter = new events_1.Emitter();
        this.partialMessageEmitter = new events_1.Emitter();
      }
      dispose() {
        this.errorEmitter.dispose();
        this.closeEmitter.dispose();
        this.partialMessageEmitter.dispose();
      }
      get onError() {
        return this.errorEmitter.event;
      }
      fireError(error) {
        this.errorEmitter.fire(this.asError(error));
      }
      get onClose() {
        return this.closeEmitter.event;
      }
      fireClose() {
        this.closeEmitter.fire(void 0);
      }
      get onPartialMessage() {
        return this.partialMessageEmitter.event;
      }
      firePartialMessage(info) {
        this.partialMessageEmitter.fire(info);
      }
      asError(error) {
        if (error instanceof Error) {
          return error;
        } else {
          return new Error(`Reader received error. Reason: ${Is.string(error.message) ? error.message : "unknown"}`);
        }
      }
    };
    exports.AbstractMessageReader = AbstractMessageReader;
    var ResolvedMessageReaderOptions;
    (function(ResolvedMessageReaderOptions2) {
      function fromOptions(options) {
        let charset;
        let result;
        let contentDecoder;
        const contentDecoders = /* @__PURE__ */ new Map();
        let contentTypeDecoder;
        const contentTypeDecoders = /* @__PURE__ */ new Map();
        if (options === void 0 || typeof options === "string") {
          charset = options ?? "utf-8";
        } else {
          charset = options.charset ?? "utf-8";
          if (options.contentDecoder !== void 0) {
            contentDecoder = options.contentDecoder;
            contentDecoders.set(contentDecoder.name, contentDecoder);
          }
          if (options.contentDecoders !== void 0) {
            for (const decoder of options.contentDecoders) {
              contentDecoders.set(decoder.name, decoder);
            }
          }
          if (options.contentTypeDecoder !== void 0) {
            contentTypeDecoder = options.contentTypeDecoder;
            contentTypeDecoders.set(contentTypeDecoder.name, contentTypeDecoder);
          }
          if (options.contentTypeDecoders !== void 0) {
            for (const decoder of options.contentTypeDecoders) {
              contentTypeDecoders.set(decoder.name, decoder);
            }
          }
        }
        if (contentTypeDecoder === void 0) {
          contentTypeDecoder = (0, ral_1.default)().applicationJson.decoder;
          contentTypeDecoders.set(contentTypeDecoder.name, contentTypeDecoder);
        }
        return { charset, contentDecoder, contentDecoders, contentTypeDecoder, contentTypeDecoders };
      }
      ResolvedMessageReaderOptions2.fromOptions = fromOptions;
    })(ResolvedMessageReaderOptions || (ResolvedMessageReaderOptions = {}));
    var ReadableStreamMessageReader = class extends AbstractMessageReader {
      readable;
      options;
      callback;
      nextMessageLength;
      messageToken;
      buffer;
      partialMessageTimer;
      _partialMessageTimeout;
      readSemaphore;
      constructor(readable2, options) {
        super();
        this.readable = readable2;
        this.options = ResolvedMessageReaderOptions.fromOptions(options);
        this.buffer = (0, ral_1.default)().messageBuffer.create(this.options.charset);
        this._partialMessageTimeout = 1e4;
        this.nextMessageLength = -1;
        this.messageToken = 0;
        this.readSemaphore = new semaphore_1.Semaphore(1);
      }
      set partialMessageTimeout(timeout) {
        this._partialMessageTimeout = timeout;
      }
      get partialMessageTimeout() {
        return this._partialMessageTimeout;
      }
      listen(callback) {
        this.nextMessageLength = -1;
        this.messageToken = 0;
        this.partialMessageTimer = void 0;
        this.callback = callback;
        const result = this.readable.onData((data) => {
          this.onData(data);
        });
        this.readable.onError((error) => this.fireError(error));
        this.readable.onClose(() => this.fireClose());
        return result;
      }
      onData(data) {
        try {
          this.buffer.append(data);
          while (true) {
            if (this.nextMessageLength === -1) {
              const headers = this.buffer.tryReadHeaders(true);
              if (!headers) {
                return;
              }
              const contentLength = headers.get("content-length");
              if (!contentLength) {
                this.fireError(new Error(`Header must provide a Content-Length property.
${JSON.stringify(Object.fromEntries(headers))}`));
                return;
              }
              const length = parseInt(contentLength);
              if (isNaN(length)) {
                this.fireError(new Error(`Content-Length value must be a number. Got ${contentLength}`));
                return;
              }
              this.nextMessageLength = length;
            }
            const body = this.buffer.tryReadBody(this.nextMessageLength);
            if (body === void 0) {
              this.setPartialMessageTimer();
              return;
            }
            this.clearPartialMessageTimer();
            this.nextMessageLength = -1;
            this.readSemaphore.lock(async () => {
              const bytes = this.options.contentDecoder !== void 0 ? await this.options.contentDecoder.decode(body) : body;
              const message = await this.options.contentTypeDecoder.decode(bytes, this.options);
              this.callback(message);
            }).catch((error) => {
              this.fireError(error);
            });
          }
        } catch (error) {
          this.fireError(error);
        }
      }
      clearPartialMessageTimer() {
        if (this.partialMessageTimer) {
          this.partialMessageTimer.dispose();
          this.partialMessageTimer = void 0;
        }
      }
      setPartialMessageTimer() {
        this.clearPartialMessageTimer();
        if (this._partialMessageTimeout <= 0) {
          return;
        }
        this.partialMessageTimer = (0, ral_1.default)().timer.setTimeout((token, timeout) => {
          this.partialMessageTimer = void 0;
          if (token === this.messageToken) {
            this.firePartialMessage({ messageToken: token, waitingTime: timeout });
            this.setPartialMessageTimer();
          }
        }, this._partialMessageTimeout, this.messageToken, this._partialMessageTimeout);
      }
    };
    exports.ReadableStreamMessageReader = ReadableStreamMessageReader;
  }
});

// node_modules/vscode-jsonrpc/lib/common/messageWriter.js
var require_messageWriter = __commonJS({
  "node_modules/vscode-jsonrpc/lib/common/messageWriter.js"(exports) {
    "use strict";
    var __createBinding = exports && exports.__createBinding || (Object.create ? (function(o, m, k, k2) {
      if (k2 === void 0) k2 = k;
      var desc = Object.getOwnPropertyDescriptor(m, k);
      if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
        desc = { enumerable: true, get: function() {
          return m[k];
        } };
      }
      Object.defineProperty(o, k2, desc);
    }) : (function(o, m, k, k2) {
      if (k2 === void 0) k2 = k;
      o[k2] = m[k];
    }));
    var __setModuleDefault = exports && exports.__setModuleDefault || (Object.create ? (function(o, v) {
      Object.defineProperty(o, "default", { enumerable: true, value: v });
    }) : function(o, v) {
      o["default"] = v;
    });
    var __importStar = exports && exports.__importStar || /* @__PURE__ */ (function() {
      var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function(o2) {
          var ar = [];
          for (var k in o2) if (Object.prototype.hasOwnProperty.call(o2, k)) ar[ar.length] = k;
          return ar;
        };
        return ownKeys(o);
      };
      return function(mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) {
          for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        }
        __setModuleDefault(result, mod);
        return result;
      };
    })();
    var __importDefault = exports && exports.__importDefault || function(mod) {
      return mod && mod.__esModule ? mod : { "default": mod };
    };
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.WriteableStreamMessageWriter = exports.AbstractMessageWriter = exports.MessageWriter = void 0;
    var ral_1 = __importDefault(require_ral());
    var Is = __importStar(require_is());
    var semaphore_1 = require_semaphore();
    var events_1 = require_events();
    var ContentLength = "Content-Length: ";
    var CRLF = "\r\n";
    var MessageWriter;
    (function(MessageWriter2) {
      function is(value) {
        const candidate = value;
        return candidate && Is.func(candidate.dispose) && Is.func(candidate.onClose) && Is.func(candidate.onError) && Is.func(candidate.write);
      }
      MessageWriter2.is = is;
    })(MessageWriter || (exports.MessageWriter = MessageWriter = {}));
    var AbstractMessageWriter = class {
      errorEmitter;
      closeEmitter;
      constructor() {
        this.errorEmitter = new events_1.Emitter();
        this.closeEmitter = new events_1.Emitter();
      }
      dispose() {
        this.errorEmitter.dispose();
        this.closeEmitter.dispose();
      }
      get onError() {
        return this.errorEmitter.event;
      }
      fireError(error, message, count) {
        this.errorEmitter.fire([this.asError(error), message, count]);
      }
      get onClose() {
        return this.closeEmitter.event;
      }
      fireClose() {
        this.closeEmitter.fire(void 0);
      }
      asError(error) {
        if (error instanceof Error) {
          return error;
        } else {
          return new Error(`Writer received error. Reason: ${Is.string(error.message) ? error.message : "unknown"}`);
        }
      }
    };
    exports.AbstractMessageWriter = AbstractMessageWriter;
    var ResolvedMessageWriterOptions;
    (function(ResolvedMessageWriterOptions2) {
      function fromOptions(options) {
        if (options === void 0 || typeof options === "string") {
          return { charset: options ?? "utf-8", contentTypeEncoder: (0, ral_1.default)().applicationJson.encoder };
        } else {
          return { charset: options.charset ?? "utf-8", contentEncoder: options.contentEncoder, contentTypeEncoder: options.contentTypeEncoder ?? (0, ral_1.default)().applicationJson.encoder };
        }
      }
      ResolvedMessageWriterOptions2.fromOptions = fromOptions;
    })(ResolvedMessageWriterOptions || (ResolvedMessageWriterOptions = {}));
    var WriteableStreamMessageWriter = class extends AbstractMessageWriter {
      writable;
      options;
      errorCount;
      writeSemaphore;
      constructor(writable, options) {
        super();
        this.writable = writable;
        this.options = ResolvedMessageWriterOptions.fromOptions(options);
        this.errorCount = 0;
        this.writeSemaphore = new semaphore_1.Semaphore(1);
        this.writable.onError((error) => this.fireError(error));
        this.writable.onClose(() => this.fireClose());
      }
      async write(msg) {
        return this.writeSemaphore.lock(async () => {
          const payload = this.options.contentTypeEncoder.encode(msg, this.options).then((buffer) => {
            if (this.options.contentEncoder !== void 0) {
              return this.options.contentEncoder.encode(buffer);
            } else {
              return buffer;
            }
          });
          return payload.then((buffer) => {
            const headers = [];
            headers.push(ContentLength, buffer.byteLength.toString(), CRLF);
            headers.push(CRLF);
            return this.doWrite(msg, headers, buffer);
          }, (error) => {
            this.fireError(error);
            throw error;
          });
        });
      }
      async doWrite(msg, headers, data) {
        try {
          await this.writable.write(headers.join(""), "ascii");
          return this.writable.write(data);
        } catch (error) {
          this.handleError(error, msg);
          return Promise.reject(error);
        }
      }
      handleError(error, msg) {
        this.errorCount++;
        this.fireError(error, msg, this.errorCount);
      }
      end() {
        this.writable.end();
      }
    };
    exports.WriteableStreamMessageWriter = WriteableStreamMessageWriter;
  }
});

// node_modules/vscode-jsonrpc/lib/common/messageBuffer.js
var require_messageBuffer = __commonJS({
  "node_modules/vscode-jsonrpc/lib/common/messageBuffer.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.AbstractMessageBuffer = void 0;
    var CR = 13;
    var LF = 10;
    var CRLF = "\r\n";
    var AbstractMessageBuffer = class {
      _encoding;
      _chunks;
      _totalLength;
      constructor(encoding = "utf-8") {
        this._encoding = encoding;
        this._chunks = [];
        this._totalLength = 0;
      }
      get encoding() {
        return this._encoding;
      }
      append(chunk) {
        const toAppend = typeof chunk === "string" ? this.fromString(chunk, this._encoding) : chunk;
        this._chunks.push(toAppend);
        this._totalLength += toAppend.byteLength;
      }
      tryReadHeaders(lowerCaseKeys = false) {
        if (this._chunks.length === 0) {
          return void 0;
        }
        let state = 0;
        let chunkIndex = 0;
        let offset = 0;
        let chunkBytesRead = 0;
        row: while (chunkIndex < this._chunks.length) {
          const chunk = this._chunks[chunkIndex];
          offset = 0;
          while (offset < chunk.length) {
            const value = chunk[offset];
            switch (value) {
              case CR:
                switch (state) {
                  case 0:
                    state = 1;
                    break;
                  case 2:
                    state = 3;
                    break;
                  default:
                    state = 0;
                }
                break;
              case LF:
                switch (state) {
                  case 1:
                    state = 2;
                    break;
                  case 3:
                    state = 4;
                    offset++;
                    break row;
                  default:
                    state = 0;
                }
                break;
              default:
                state = 0;
            }
            offset++;
          }
          chunkBytesRead += chunk.byteLength;
          chunkIndex++;
        }
        if (state !== 4) {
          return void 0;
        }
        const buffer = this._read(chunkBytesRead + offset);
        const result = /* @__PURE__ */ new Map();
        const headers = this.toString(buffer, "ascii").split(CRLF);
        if (headers.length < 2) {
          return result;
        }
        for (let i = 0; i < headers.length - 2; i++) {
          const header = headers[i];
          const index = header.indexOf(":");
          if (index === -1) {
            throw new Error(`Message header must separate key and value using ':'
${header}`);
          }
          const key = header.substr(0, index);
          const value = header.substr(index + 1).trim();
          result.set(lowerCaseKeys ? key.toLowerCase() : key, value);
        }
        return result;
      }
      tryReadBody(length) {
        if (this._totalLength < length) {
          return void 0;
        }
        return this._read(length);
      }
      get numberOfBytes() {
        return this._totalLength;
      }
      _read(byteCount) {
        if (byteCount === 0) {
          return this.emptyBuffer();
        }
        if (byteCount > this._totalLength) {
          throw new Error(`Cannot read so many bytes!`);
        }
        if (this._chunks[0].byteLength === byteCount) {
          const chunk = this._chunks[0];
          this._chunks.shift();
          this._totalLength -= byteCount;
          return this.asNative(chunk);
        }
        if (this._chunks[0].byteLength > byteCount) {
          const chunk = this._chunks[0];
          const result2 = this.asNative(chunk, byteCount);
          this._chunks[0] = chunk.slice(byteCount);
          this._totalLength -= byteCount;
          return result2;
        }
        const result = this.allocNative(byteCount);
        let resultOffset = 0;
        const chunkIndex = 0;
        while (byteCount > 0) {
          const chunk = this._chunks[chunkIndex];
          if (chunk.byteLength > byteCount) {
            const chunkPart = chunk.slice(0, byteCount);
            result.set(chunkPart, resultOffset);
            resultOffset += byteCount;
            this._chunks[chunkIndex] = chunk.slice(byteCount);
            this._totalLength -= byteCount;
            byteCount -= byteCount;
          } else {
            result.set(chunk, resultOffset);
            resultOffset += chunk.byteLength;
            this._chunks.shift();
            this._totalLength -= chunk.byteLength;
            byteCount -= chunk.byteLength;
          }
        }
        return result;
      }
    };
    exports.AbstractMessageBuffer = AbstractMessageBuffer;
  }
});

// node_modules/vscode-jsonrpc/lib/common/connection.js
var require_connection = __commonJS({
  "node_modules/vscode-jsonrpc/lib/common/connection.js"(exports) {
    "use strict";
    var __createBinding = exports && exports.__createBinding || (Object.create ? (function(o, m, k, k2) {
      if (k2 === void 0) k2 = k;
      var desc = Object.getOwnPropertyDescriptor(m, k);
      if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
        desc = { enumerable: true, get: function() {
          return m[k];
        } };
      }
      Object.defineProperty(o, k2, desc);
    }) : (function(o, m, k, k2) {
      if (k2 === void 0) k2 = k;
      o[k2] = m[k];
    }));
    var __setModuleDefault = exports && exports.__setModuleDefault || (Object.create ? (function(o, v) {
      Object.defineProperty(o, "default", { enumerable: true, value: v });
    }) : function(o, v) {
      o["default"] = v;
    });
    var __importStar = exports && exports.__importStar || /* @__PURE__ */ (function() {
      var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function(o2) {
          var ar = [];
          for (var k in o2) if (Object.prototype.hasOwnProperty.call(o2, k)) ar[ar.length] = k;
          return ar;
        };
        return ownKeys(o);
      };
      return function(mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) {
          for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        }
        __setModuleDefault(result, mod);
        return result;
      };
    })();
    var __importDefault = exports && exports.__importDefault || function(mod) {
      return mod && mod.__esModule ? mod : { "default": mod };
    };
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.ConnectionOptions = exports.MessageStrategy = exports.CancellationStrategy = exports.CancellationSenderStrategy = exports.CancellationReceiverStrategy = exports.RequestCancellationReceiverStrategy = exports.IdCancellationReceiverStrategy = exports.ConnectionStrategy = exports.ConnectionError = exports.ConnectionErrors = exports.LogTraceNotification = exports.SetTraceNotification = exports.TraceFormat = exports.TraceValues = exports.TraceValue = exports.Trace = exports.NullLogger = exports.ProgressType = exports.ProgressToken = void 0;
    exports.createMessageConnection = createMessageConnection2;
    var ral_1 = __importDefault(require_ral());
    var Is = __importStar(require_is());
    var messages_1 = require_messages();
    var linkedMap_1 = require_linkedMap();
    var events_1 = require_events();
    var cancellation_1 = require_cancellation();
    var CancelNotification;
    (function(CancelNotification2) {
      CancelNotification2.type = new messages_1.NotificationType("$/cancelRequest");
    })(CancelNotification || (CancelNotification = {}));
    var ProgressToken;
    (function(ProgressToken2) {
      function is(value) {
        return typeof value === "string" || typeof value === "number";
      }
      ProgressToken2.is = is;
    })(ProgressToken || (exports.ProgressToken = ProgressToken = {}));
    var ProgressNotification;
    (function(ProgressNotification2) {
      ProgressNotification2.type = new messages_1.NotificationType("$/progress");
    })(ProgressNotification || (ProgressNotification = {}));
    var ProgressType = class {
      /**
       * Clients must not use these properties. They are here to ensure correct typing.
       * in TypeScript
       */
      __;
      _pr;
      constructor() {
      }
    };
    exports.ProgressType = ProgressType;
    var StarRequestHandler;
    (function(StarRequestHandler2) {
      function is(value) {
        return Is.func(value);
      }
      StarRequestHandler2.is = is;
    })(StarRequestHandler || (StarRequestHandler = {}));
    exports.NullLogger = Object.freeze({
      error: () => {
      },
      warn: () => {
      },
      info: () => {
      },
      log: () => {
      }
    });
    var Trace;
    (function(Trace2) {
      Trace2[Trace2["Off"] = 0] = "Off";
      Trace2[Trace2["Messages"] = 1] = "Messages";
      Trace2[Trace2["Compact"] = 2] = "Compact";
      Trace2[Trace2["Verbose"] = 3] = "Verbose";
    })(Trace || (exports.Trace = Trace = {}));
    var TraceValue;
    (function(TraceValue2) {
      TraceValue2.Off = "off";
      TraceValue2.Messages = "messages";
      TraceValue2.Compact = "compact";
      TraceValue2.Verbose = "verbose";
    })(TraceValue || (exports.TraceValue = TraceValue = {}));
    exports.TraceValues = TraceValue;
    (function(Trace2) {
      function fromString(value) {
        if (!Is.string(value)) {
          return Trace2.Off;
        }
        value = value.toLowerCase();
        switch (value) {
          case "off":
            return Trace2.Off;
          case "messages":
            return Trace2.Messages;
          case "compact":
            return Trace2.Compact;
          case "verbose":
            return Trace2.Verbose;
          default:
            return Trace2.Off;
        }
      }
      Trace2.fromString = fromString;
      function toString(value) {
        switch (value) {
          case Trace2.Off:
            return "off";
          case Trace2.Messages:
            return "messages";
          case Trace2.Compact:
            return "compact";
          case Trace2.Verbose:
            return "verbose";
          default:
            return "off";
        }
      }
      Trace2.toString = toString;
    })(Trace || (exports.Trace = Trace = {}));
    var TraceFormat;
    (function(TraceFormat2) {
      TraceFormat2["Text"] = "text";
      TraceFormat2["JSON"] = "json";
    })(TraceFormat || (exports.TraceFormat = TraceFormat = {}));
    (function(TraceFormat2) {
      function fromString(value) {
        if (!Is.string(value)) {
          return TraceFormat2.Text;
        }
        value = value.toLowerCase();
        if (value === "json") {
          return TraceFormat2.JSON;
        } else {
          return TraceFormat2.Text;
        }
      }
      TraceFormat2.fromString = fromString;
    })(TraceFormat || (exports.TraceFormat = TraceFormat = {}));
    var SetTraceNotification;
    (function(SetTraceNotification2) {
      SetTraceNotification2.type = new messages_1.NotificationType("$/setTrace");
    })(SetTraceNotification || (exports.SetTraceNotification = SetTraceNotification = {}));
    var LogTraceNotification;
    (function(LogTraceNotification2) {
      LogTraceNotification2.type = new messages_1.NotificationType("$/logTrace");
    })(LogTraceNotification || (exports.LogTraceNotification = LogTraceNotification = {}));
    var ConnectionErrors;
    (function(ConnectionErrors2) {
      ConnectionErrors2[ConnectionErrors2["Closed"] = 1] = "Closed";
      ConnectionErrors2[ConnectionErrors2["Disposed"] = 2] = "Disposed";
      ConnectionErrors2[ConnectionErrors2["AlreadyListening"] = 3] = "AlreadyListening";
    })(ConnectionErrors || (exports.ConnectionErrors = ConnectionErrors = {}));
    var ConnectionError = class _ConnectionError extends Error {
      code;
      constructor(code, message) {
        super(message);
        this.code = code;
        Object.setPrototypeOf(this, _ConnectionError.prototype);
      }
    };
    exports.ConnectionError = ConnectionError;
    var ConnectionStrategy;
    (function(ConnectionStrategy2) {
      function is(value) {
        const candidate = value;
        return candidate && Is.func(candidate.cancelUndispatched);
      }
      ConnectionStrategy2.is = is;
    })(ConnectionStrategy || (exports.ConnectionStrategy = ConnectionStrategy = {}));
    var IdCancellationReceiverStrategy;
    (function(IdCancellationReceiverStrategy2) {
      function is(value) {
        const candidate = value;
        return candidate && (candidate.kind === void 0 || candidate.kind === "id") && Is.func(candidate.createCancellationTokenSource) && (candidate.dispose === void 0 || Is.func(candidate.dispose));
      }
      IdCancellationReceiverStrategy2.is = is;
    })(IdCancellationReceiverStrategy || (exports.IdCancellationReceiverStrategy = IdCancellationReceiverStrategy = {}));
    var RequestCancellationReceiverStrategy;
    (function(RequestCancellationReceiverStrategy2) {
      function is(value) {
        const candidate = value;
        return candidate && candidate.kind === "request" && Is.func(candidate.createCancellationTokenSource) && (candidate.dispose === void 0 || Is.func(candidate.dispose));
      }
      RequestCancellationReceiverStrategy2.is = is;
    })(RequestCancellationReceiverStrategy || (exports.RequestCancellationReceiverStrategy = RequestCancellationReceiverStrategy = {}));
    var CancellationReceiverStrategy;
    (function(CancellationReceiverStrategy2) {
      CancellationReceiverStrategy2.Message = Object.freeze({
        createCancellationTokenSource(_) {
          return new cancellation_1.CancellationTokenSource();
        }
      });
      function is(value) {
        return IdCancellationReceiverStrategy.is(value) || RequestCancellationReceiverStrategy.is(value);
      }
      CancellationReceiverStrategy2.is = is;
    })(CancellationReceiverStrategy || (exports.CancellationReceiverStrategy = CancellationReceiverStrategy = {}));
    var CancellationSenderStrategy;
    (function(CancellationSenderStrategy2) {
      CancellationSenderStrategy2.Message = Object.freeze({
        sendCancellation(conn, id) {
          return conn.sendNotification(CancelNotification.type, { id });
        },
        cleanup(_) {
        }
      });
      function is(value) {
        const candidate = value;
        return candidate && Is.func(candidate.sendCancellation) && Is.func(candidate.cleanup);
      }
      CancellationSenderStrategy2.is = is;
    })(CancellationSenderStrategy || (exports.CancellationSenderStrategy = CancellationSenderStrategy = {}));
    var CancellationStrategy;
    (function(CancellationStrategy2) {
      CancellationStrategy2.Message = Object.freeze({
        receiver: CancellationReceiverStrategy.Message,
        sender: CancellationSenderStrategy.Message
      });
      function is(value) {
        const candidate = value;
        return candidate && CancellationReceiverStrategy.is(candidate.receiver) && CancellationSenderStrategy.is(candidate.sender);
      }
      CancellationStrategy2.is = is;
    })(CancellationStrategy || (exports.CancellationStrategy = CancellationStrategy = {}));
    var MessageStrategy;
    (function(MessageStrategy2) {
      function is(value) {
        const candidate = value;
        return candidate && Is.func(candidate.handleMessage);
      }
      MessageStrategy2.is = is;
    })(MessageStrategy || (exports.MessageStrategy = MessageStrategy = {}));
    var ConnectionOptions;
    (function(ConnectionOptions2) {
      function is(value) {
        const candidate = value;
        return candidate && (CancellationStrategy.is(candidate.cancellationStrategy) || ConnectionStrategy.is(candidate.connectionStrategy) || MessageStrategy.is(candidate.messageStrategy) || Is.number(candidate.maxParallelism));
      }
      ConnectionOptions2.is = is;
    })(ConnectionOptions || (exports.ConnectionOptions = ConnectionOptions = {}));
    var ConnectionState;
    (function(ConnectionState2) {
      ConnectionState2[ConnectionState2["New"] = 1] = "New";
      ConnectionState2[ConnectionState2["Listening"] = 2] = "Listening";
      ConnectionState2[ConnectionState2["Closed"] = 3] = "Closed";
      ConnectionState2[ConnectionState2["Disposed"] = 4] = "Disposed";
    })(ConnectionState || (ConnectionState = {}));
    function createMessageConnection2(messageReader, messageWriter, _logger, options) {
      const logger = _logger !== void 0 ? _logger : exports.NullLogger;
      let sequenceNumber = 0;
      let notificationSequenceNumber = 0;
      let unknownResponseSequenceNumber = 0;
      const version = "2.0";
      const maxParallelism = options?.maxParallelism ?? -1;
      let inFlight = 0;
      let starRequestHandler = void 0;
      const requestHandlers = /* @__PURE__ */ new Map();
      let starNotificationHandler = void 0;
      const notificationHandlers = /* @__PURE__ */ new Map();
      const progressHandlers = /* @__PURE__ */ new Map();
      let timer;
      let messageQueue = new linkedMap_1.LinkedMap();
      let responsePromises = /* @__PURE__ */ new Map();
      let knownCanceledRequests = /* @__PURE__ */ new Set();
      let requestTokens = /* @__PURE__ */ new Map();
      let trace = Trace.Off;
      let traceFormat = TraceFormat.Text;
      let tracer;
      let state = ConnectionState.New;
      const errorEmitter = new events_1.Emitter();
      const closeEmitter = new events_1.Emitter();
      const unhandledNotificationEmitter = new events_1.Emitter();
      const unhandledProgressEmitter = new events_1.Emitter();
      const disposeEmitter = new events_1.Emitter();
      const cancellationStrategy = options && options.cancellationStrategy ? options.cancellationStrategy : CancellationStrategy.Message;
      function cancelUndispatched(_message) {
        return void 0;
      }
      function isListening() {
        return state === ConnectionState.Listening;
      }
      function isClosed() {
        return state === ConnectionState.Closed;
      }
      function isDisposed() {
        return state === ConnectionState.Disposed;
      }
      function closeHandler() {
        if (state === ConnectionState.New || state === ConnectionState.Listening) {
          state = ConnectionState.Closed;
          closeEmitter.fire(void 0);
        }
      }
      function readErrorHandler(error) {
        errorEmitter.fire([error, void 0, void 0]);
      }
      function writeErrorHandler(data) {
        errorEmitter.fire(data);
      }
      messageReader.onClose(closeHandler);
      messageReader.onError(readErrorHandler);
      messageWriter.onClose(closeHandler);
      messageWriter.onError(writeErrorHandler);
      function createRequestQueueKey(id) {
        if (id === null) {
          throw new Error(`Can't send requests with id null since the response can't be correlated.`);
        }
        return "req-" + id.toString();
      }
      function createResponseQueueKey(id) {
        if (id === null) {
          return "res-unknown-" + (++unknownResponseSequenceNumber).toString();
        } else {
          return "res-" + id.toString();
        }
      }
      function createNotificationQueueKey() {
        return "not-" + (++notificationSequenceNumber).toString();
      }
      function addMessageToQueue(queue, message) {
        if (messages_1.Message.isRequest(message)) {
          queue.set(createRequestQueueKey(message.id), message);
        } else if (messages_1.Message.isResponse(message)) {
          if (maxParallelism === -1) {
            queue.set(createResponseQueueKey(message.id), message);
          } else {
            handleResponse(message);
          }
        } else {
          queue.set(createNotificationQueueKey(), message);
        }
      }
      function triggerMessageQueue() {
        if (timer || messageQueue.size === 0) {
          return;
        }
        if (maxParallelism !== -1 && inFlight >= maxParallelism) {
          return;
        }
        timer = (0, ral_1.default)().timer.setImmediate(async () => {
          timer = void 0;
          if (messageQueue.size === 0) {
            return;
          }
          if (maxParallelism !== -1 && inFlight >= maxParallelism) {
            return;
          }
          const message = messageQueue.shift();
          let result;
          try {
            inFlight++;
            const messageStrategy = options?.messageStrategy;
            if (MessageStrategy.is(messageStrategy)) {
              result = messageStrategy.handleMessage(message, handleMessage);
            } else {
              result = handleMessage(message);
            }
          } catch (error) {
            logger.error(`Processing message queue failed: ${error.toString()}`);
          } finally {
            if (result instanceof Promise) {
              result.then(() => {
              }).catch((error) => {
                logger.error(`Processing message queue failed: ${error.toString()}`);
              }).finally(() => {
                inFlight--;
                triggerMessageQueue();
              });
            } else {
              inFlight--;
            }
            triggerMessageQueue();
          }
        });
      }
      async function handleMessage(message) {
        if (messages_1.Message.isRequest(message)) {
          return handleRequest(message);
        } else if (messages_1.Message.isNotification(message)) {
          return handleNotification(message);
        } else if (messages_1.Message.isResponse(message)) {
          return handleResponse(message);
        } else {
          return handleInvalidMessage(message);
        }
      }
      const callback = (message) => {
        try {
          if (messages_1.Message.isNotification(message) && message.method === CancelNotification.type.method) {
            const cancelId = message.params.id;
            const key = createRequestQueueKey(cancelId);
            const toCancel = messageQueue.get(key);
            if (messages_1.Message.isRequest(toCancel)) {
              const strategy = options?.connectionStrategy;
              const response = strategy && strategy.cancelUndispatched ? strategy.cancelUndispatched(toCancel, cancelUndispatched) : cancelUndispatched(toCancel);
              if (response && (response.error !== void 0 || response.result !== void 0)) {
                messageQueue.delete(key);
                requestTokens.delete(cancelId);
                response.id = toCancel.id;
                traceSendingResponse(response, message.method, Date.now());
                messageWriter.write(response).catch(() => logger.error(`Sending response for canceled message failed.`));
                return;
              }
            }
            const cancellationToken = requestTokens.get(cancelId);
            if (cancellationToken !== void 0) {
              cancellationToken.cancel();
              traceReceivedNotification(message);
              return;
            } else {
              knownCanceledRequests.add(cancelId);
            }
          }
          addMessageToQueue(messageQueue, message);
        } finally {
          triggerMessageQueue();
        }
      };
      async function handleRequest(requestMessage) {
        if (isDisposed()) {
          return Promise.resolve();
        }
        function reply(resultOrError, method, startTime2) {
          const message = {
            jsonrpc: version,
            id: requestMessage.id
          };
          if (resultOrError instanceof messages_1.ResponseError) {
            message.error = resultOrError.toJson();
          } else {
            message.result = resultOrError === void 0 ? null : resultOrError;
          }
          traceSendingResponse(message, method, startTime2);
          return messageWriter.write(message);
        }
        function replyError(error, method, startTime2) {
          const message = {
            jsonrpc: version,
            id: requestMessage.id,
            error: error.toJson()
          };
          traceSendingResponse(message, method, startTime2);
          return messageWriter.write(message);
        }
        traceReceivedRequest(requestMessage);
        const element = requestHandlers.get(requestMessage.method);
        let type;
        let requestHandler;
        if (element) {
          type = element.type;
          requestHandler = element.handler;
        }
        const startTime = Date.now();
        if (requestHandler || starRequestHandler) {
          const tokenKey = requestMessage.id ?? String(Date.now());
          const cancellationSource = IdCancellationReceiverStrategy.is(cancellationStrategy.receiver) ? cancellationStrategy.receiver.createCancellationTokenSource(tokenKey) : cancellationStrategy.receiver.createCancellationTokenSource(requestMessage);
          if (requestMessage.id !== null && knownCanceledRequests.has(requestMessage.id)) {
            cancellationSource.cancel();
          }
          if (requestMessage.id !== null) {
            requestTokens.set(tokenKey, cancellationSource);
          }
          try {
            let handlerResult;
            if (requestHandler) {
              if (requestMessage.params === void 0) {
                if (type !== void 0 && type.numberOfParams !== 0) {
                  return replyError(new messages_1.ResponseError(messages_1.ErrorCodes.InvalidParams, `Request ${requestMessage.method} defines ${type.numberOfParams} params but received none.`), requestMessage.method, startTime);
                }
                handlerResult = requestHandler(cancellationSource.token);
              } else if (Array.isArray(requestMessage.params)) {
                if (type !== void 0 && type.parameterStructures === messages_1.ParameterStructures.byName) {
                  return replyError(new messages_1.ResponseError(messages_1.ErrorCodes.InvalidParams, `Request ${requestMessage.method} defines parameters by name but received parameters by position`), requestMessage.method, startTime);
                }
                handlerResult = requestHandler(...requestMessage.params, cancellationSource.token);
              } else {
                if (type !== void 0 && type.parameterStructures === messages_1.ParameterStructures.byPosition) {
                  return replyError(new messages_1.ResponseError(messages_1.ErrorCodes.InvalidParams, `Request ${requestMessage.method} defines parameters by position but received parameters by name`), requestMessage.method, startTime);
                }
                handlerResult = requestHandler(requestMessage.params, cancellationSource.token);
              }
            } else if (starRequestHandler) {
              handlerResult = starRequestHandler(requestMessage.method, requestMessage.params, cancellationSource.token);
            }
            const resultOrError = await handlerResult;
            await reply(resultOrError, requestMessage.method, startTime);
          } catch (error) {
            if (error instanceof messages_1.ResponseError) {
              await reply(error, requestMessage.method, startTime);
            } else if (error && Is.string(error.message)) {
              await replyError(new messages_1.ResponseError(messages_1.ErrorCodes.InternalError, `Request ${requestMessage.method} failed with message: ${error.message}`), requestMessage.method, startTime);
            } else {
              await replyError(new messages_1.ResponseError(messages_1.ErrorCodes.InternalError, `Request ${requestMessage.method} failed unexpectedly without providing any details.`), requestMessage.method, startTime);
            }
          } finally {
            requestTokens.delete(tokenKey);
          }
        } else {
          await replyError(new messages_1.ResponseError(messages_1.ErrorCodes.MethodNotFound, `Unhandled method ${requestMessage.method}`), requestMessage.method, startTime);
        }
      }
      function handleResponse(responseMessage) {
        if (isDisposed()) {
          return;
        }
        if (responseMessage.id === null) {
          if (responseMessage.error) {
            logger.error(`Received response message without id: Error is: 
${JSON.stringify(responseMessage.error, void 0, 4)}`);
          } else {
            logger.error(`Received response message without id. No further error information provided.`);
          }
        } else {
          const key = responseMessage.id;
          const responsePromise = responsePromises.get(key);
          traceReceivedResponse(responseMessage, responsePromise);
          if (responsePromise !== void 0) {
            responsePromises.delete(key);
            try {
              if (responseMessage.error) {
                const error = responseMessage.error;
                responsePromise.reject(new messages_1.ResponseError(error.code, error.message, error.data));
              } else if (responseMessage.result !== void 0) {
                responsePromise.resolve(responseMessage.result);
              } else {
                throw new Error("Should never happen.");
              }
            } catch (error) {
              if (error.message) {
                logger.error(`Response handler '${responsePromise.method}' failed with message: ${error.message}`);
              } else {
                logger.error(`Response handler '${responsePromise.method}' failed unexpectedly.`);
              }
            }
          }
        }
      }
      async function handleNotification(message) {
        if (isDisposed()) {
          return;
        }
        let type = void 0;
        let notificationHandler;
        if (message.method === CancelNotification.type.method) {
          const cancelId = message.params.id;
          knownCanceledRequests.delete(cancelId);
          traceReceivedNotification(message);
          return;
        } else {
          const element = notificationHandlers.get(message.method);
          if (element) {
            notificationHandler = element.handler;
            type = element.type;
          }
        }
        if (notificationHandler || starNotificationHandler) {
          try {
            traceReceivedNotification(message);
            if (notificationHandler) {
              if (message.params === void 0) {
                if (type !== void 0) {
                  if (type.numberOfParams !== 0 && type.parameterStructures !== messages_1.ParameterStructures.byName) {
                    logger.error(`Notification ${message.method} defines ${type.numberOfParams} params but received none.`);
                  }
                }
                await notificationHandler();
              } else if (Array.isArray(message.params)) {
                const params = message.params;
                if (message.method === ProgressNotification.type.method && params.length === 2 && ProgressToken.is(params[0])) {
                  await notificationHandler({ token: params[0], value: params[1] });
                } else {
                  if (type !== void 0) {
                    if (type.parameterStructures === messages_1.ParameterStructures.byName) {
                      logger.error(`Notification ${message.method} defines parameters by name but received parameters by position`);
                    }
                    if (type.numberOfParams !== message.params.length) {
                      logger.error(`Notification ${message.method} defines ${type.numberOfParams} params but received ${params.length} arguments`);
                    }
                  }
                  await notificationHandler(...params);
                }
              } else {
                if (type !== void 0 && type.parameterStructures === messages_1.ParameterStructures.byPosition) {
                  logger.error(`Notification ${message.method} defines parameters by position but received parameters by name`);
                }
                await notificationHandler(message.params);
              }
            } else if (starNotificationHandler) {
              await starNotificationHandler(message.method, message.params);
            }
          } catch (error) {
            if (error.message) {
              logger.error(`Notification handler '${message.method}' failed with message: ${error.message}`);
            } else {
              logger.error(`Notification handler '${message.method}' failed unexpectedly.`);
            }
          }
        } else {
          unhandledNotificationEmitter.fire(message);
        }
      }
      function handleInvalidMessage(message) {
        if (!message) {
          logger.error("Received empty message.");
          return;
        }
        logger.error(`Received message which is neither a response nor a notification message:
${JSON.stringify(message, null, 4)}`);
        const responseMessage = message;
        if (Is.string(responseMessage.id) || Is.number(responseMessage.id)) {
          const key = responseMessage.id;
          const responseHandler = responsePromises.get(key);
          if (responseHandler) {
            responseHandler.reject(new Error("The received response has neither a result nor an error property."));
          }
        }
      }
      function stringifyTrace(params) {
        if (params === void 0 || params === null) {
          return void 0;
        }
        switch (trace) {
          case Trace.Verbose:
            return JSON.stringify(params, null, 4);
          case Trace.Compact:
            return JSON.stringify(params);
          default:
            return void 0;
        }
      }
      function traceSendingRequest(message) {
        if (trace === Trace.Off || !tracer) {
          return;
        }
        if (traceFormat === TraceFormat.Text) {
          let data = void 0;
          if ((trace === Trace.Verbose || trace === Trace.Compact) && message.params) {
            data = `Params: ${stringifyTrace(message.params)}`;
          }
          tracer.log(`Sending request '${message.method} - (${message.id})'.`, data);
        } else {
          logLSPMessage("send-request", message);
        }
      }
      function traceSendingNotification(message) {
        if (trace === Trace.Off || !tracer) {
          return;
        }
        if (traceFormat === TraceFormat.Text) {
          let data = void 0;
          if (trace === Trace.Verbose || trace === Trace.Compact) {
            if (message.params) {
              data = `Params: ${stringifyTrace(message.params)}`;
            } else {
              data = "No parameters provided.";
            }
          }
          tracer.log(`Sending notification '${message.method}'.`, data);
        } else {
          logLSPMessage("send-notification", message);
        }
      }
      function traceSendingResponse(message, method, startTime) {
        if (trace === Trace.Off || !tracer) {
          return;
        }
        if (traceFormat === TraceFormat.Text) {
          let data = void 0;
          if (trace === Trace.Verbose || trace === Trace.Compact) {
            if (message.error && message.error.data) {
              data = `Error data: ${stringifyTrace(message.error.data)}`;
            } else {
              if (message.result) {
                data = `Result: ${stringifyTrace(message.result)}`;
              } else if (message.error === void 0) {
                data = "No result returned.";
              }
            }
          }
          const error = message.error ? ` Request failed: ${message.error.message} (${message.error.code}).` : "";
          tracer.log(`Sending response '${method} - (${message.id})'. Processing request took ${Date.now() - startTime}ms.${error}`, data);
        } else {
          logLSPMessage("send-response", message);
        }
      }
      function traceReceivedRequest(message) {
        if (trace === Trace.Off || !tracer) {
          return;
        }
        if (traceFormat === TraceFormat.Text) {
          let data = void 0;
          if ((trace === Trace.Verbose || trace === Trace.Compact) && message.params) {
            data = `Params: ${stringifyTrace(message.params)}`;
          }
          tracer.log(`Received request '${message.method} - (${message.id})'.`, data);
        } else {
          logLSPMessage("receive-request", message);
        }
      }
      function traceReceivedNotification(message) {
        if (trace === Trace.Off || !tracer || message.method === LogTraceNotification.type.method) {
          return;
        }
        if (traceFormat === TraceFormat.Text) {
          let data = void 0;
          if (trace === Trace.Verbose || trace === Trace.Compact) {
            if (message.params) {
              data = `Params: ${stringifyTrace(message.params)}`;
            } else {
              data = "No parameters provided.";
            }
          }
          tracer.log(`Received notification '${message.method}'.`, data);
        } else {
          logLSPMessage("receive-notification", message);
        }
      }
      function traceReceivedResponse(message, responsePromise) {
        if (trace === Trace.Off || !tracer) {
          return;
        }
        if (traceFormat === TraceFormat.Text) {
          let data = void 0;
          if (trace === Trace.Verbose || trace === Trace.Compact) {
            if (message.error && message.error.data) {
              data = `Error data: ${stringifyTrace(message.error.data)}`;
            } else {
              if (message.result) {
                data = `Result: ${stringifyTrace(message.result)}`;
              } else if (message.error === void 0) {
                data = "No result returned.";
              }
            }
          }
          if (responsePromise) {
            const error = message.error ? ` Request failed: ${message.error.message} (${message.error.code}).` : "";
            tracer.log(`Received response '${responsePromise.method} - (${message.id})' in ${Date.now() - responsePromise.timerStart}ms.${error}`, data);
          } else {
            tracer.log(`Received response ${message.id} without active response promise.`, data);
          }
        } else {
          logLSPMessage("receive-response", message);
        }
      }
      function logLSPMessage(type, message) {
        if (!tracer || trace === Trace.Off) {
          return;
        }
        const lspMessage = {
          isLSPMessage: true,
          type,
          message,
          timestamp: Date.now()
        };
        tracer.log(lspMessage);
      }
      function throwIfClosedOrDisposed() {
        if (isClosed()) {
          throw new ConnectionError(ConnectionErrors.Closed, "Connection is closed.");
        }
        if (isDisposed()) {
          throw new ConnectionError(ConnectionErrors.Disposed, "Connection is disposed.");
        }
      }
      function throwIfListening() {
        if (isListening()) {
          throw new ConnectionError(ConnectionErrors.AlreadyListening, "Connection is already listening");
        }
      }
      function throwIfNotListening() {
        if (!isListening()) {
          throw new Error("Call listen() first.");
        }
      }
      function undefinedToNull(param) {
        if (param === void 0) {
          return null;
        } else {
          return param;
        }
      }
      function nullToUndefined(param) {
        if (param === null) {
          return void 0;
        } else {
          return param;
        }
      }
      function isNamedParam(param) {
        return param !== void 0 && param !== null && !Array.isArray(param) && typeof param === "object";
      }
      function computeSingleParam(parameterStructures, param) {
        switch (parameterStructures) {
          case messages_1.ParameterStructures.auto:
            if (isNamedParam(param)) {
              return nullToUndefined(param);
            } else {
              return [undefinedToNull(param)];
            }
          case messages_1.ParameterStructures.byName:
            if (!isNamedParam(param)) {
              throw new Error(`Received parameters by name but param is not an object literal.`);
            }
            return nullToUndefined(param);
          case messages_1.ParameterStructures.byPosition:
            return [undefinedToNull(param)];
          default:
            throw new Error(`Unknown parameter structure ${parameterStructures.toString()}`);
        }
      }
      function computeMessageParams(type, params) {
        let result;
        const numberOfParams = type.numberOfParams;
        switch (numberOfParams) {
          case 0:
            result = void 0;
            break;
          case 1:
            result = computeSingleParam(type.parameterStructures, params[0]);
            break;
          default:
            result = [];
            for (let i = 0; i < params.length && i < numberOfParams; i++) {
              result.push(undefinedToNull(params[i]));
            }
            if (params.length < numberOfParams) {
              for (let i = params.length; i < numberOfParams; i++) {
                result.push(null);
              }
            }
            break;
        }
        return result;
      }
      const connection = {
        sendNotification: (type, ...args) => {
          throwIfClosedOrDisposed();
          let method;
          let messageParams;
          if (Is.string(type)) {
            method = type;
            const first = args[0];
            let paramStart = 0;
            let parameterStructures = messages_1.ParameterStructures.auto;
            if (messages_1.ParameterStructures.is(first)) {
              paramStart = 1;
              parameterStructures = first;
            }
            const paramEnd = args.length;
            const numberOfParams = paramEnd - paramStart;
            switch (numberOfParams) {
              case 0:
                messageParams = void 0;
                break;
              case 1:
                messageParams = computeSingleParam(parameterStructures, args[paramStart]);
                break;
              default:
                if (parameterStructures === messages_1.ParameterStructures.byName) {
                  throw new Error(`Received ${numberOfParams} parameters for 'by Name' notification parameter structure.`);
                }
                messageParams = args.slice(paramStart, paramEnd).map((value) => undefinedToNull(value));
                break;
            }
          } else {
            const params = args;
            method = type.method;
            messageParams = computeMessageParams(type, params);
          }
          const notificationMessage = {
            jsonrpc: version,
            method,
            params: messageParams
          };
          traceSendingNotification(notificationMessage);
          return messageWriter.write(notificationMessage).catch((error) => {
            logger.error(`Sending notification failed.`);
            throw error;
          });
        },
        onNotification: (type, handler) => {
          throwIfClosedOrDisposed();
          let method;
          if (Is.func(type)) {
            starNotificationHandler = type;
          } else if (handler) {
            if (Is.string(type)) {
              method = type;
              notificationHandlers.set(type, { type: void 0, handler });
            } else {
              method = type.method;
              notificationHandlers.set(type.method, { type, handler });
            }
          }
          return {
            dispose: () => {
              if (method !== void 0) {
                if (notificationHandlers.get(method)?.handler === handler) {
                  notificationHandlers.delete(method);
                }
              } else if (starNotificationHandler === type) {
                starNotificationHandler = void 0;
              }
            }
          };
        },
        onProgress: (_type, token, handler) => {
          if (progressHandlers.has(token)) {
            throw new Error(`Progress handler for token ${token} already registered`);
          }
          progressHandlers.set(token, handler);
          return {
            dispose: () => {
              if (progressHandlers.get(token) === handler) {
                progressHandlers.delete(token);
              }
            }
          };
        },
        sendProgress: (_type, token, value) => {
          return connection.sendNotification(ProgressNotification.type, { token, value });
        },
        onUnhandledProgress: unhandledProgressEmitter.event,
        sendRequest: (type, ...args) => {
          throwIfClosedOrDisposed();
          throwIfNotListening();
          function sendCancellation(connection2, id2) {
            const p = cancellationStrategy.sender.sendCancellation(connection2, id2);
            if (p === void 0) {
              logger.log(`Received no promise from cancellation strategy when cancelling id ${id2}`);
            } else {
              p.catch(() => {
                logger.log(`Sending cancellation messages for id ${id2} failed.`);
              });
            }
          }
          let method;
          let messageParams;
          let token = void 0;
          if (Is.string(type)) {
            method = type;
            const first = args[0];
            const last = args[args.length - 1];
            let paramStart = 0;
            let parameterStructures = messages_1.ParameterStructures.auto;
            if (messages_1.ParameterStructures.is(first)) {
              paramStart = 1;
              parameterStructures = first;
            }
            let paramEnd = args.length;
            if (cancellation_1.CancellationToken.is(last)) {
              paramEnd = paramEnd - 1;
              token = last;
            }
            const numberOfParams = paramEnd - paramStart;
            switch (numberOfParams) {
              case 0:
                messageParams = void 0;
                break;
              case 1:
                messageParams = computeSingleParam(parameterStructures, args[paramStart]);
                break;
              default:
                if (parameterStructures === messages_1.ParameterStructures.byName) {
                  throw new Error(`Received ${numberOfParams} parameters for 'by Name' request parameter structure.`);
                }
                messageParams = args.slice(paramStart, paramEnd).map((value) => undefinedToNull(value));
                break;
            }
          } else {
            const params = args;
            method = type.method;
            messageParams = computeMessageParams(type, params);
            const numberOfParams = type.numberOfParams;
            token = cancellation_1.CancellationToken.is(params[numberOfParams]) ? params[numberOfParams] : void 0;
          }
          const id = sequenceNumber++;
          let disposable;
          let tokenWasCancelled = false;
          if (token !== void 0) {
            if (token.isCancellationRequested) {
              tokenWasCancelled = true;
            } else {
              disposable = token.onCancellationRequested(() => {
                sendCancellation(connection, id);
              });
            }
          }
          const requestMessage = {
            jsonrpc: version,
            id,
            method,
            params: messageParams
          };
          traceSendingRequest(requestMessage);
          if (typeof cancellationStrategy.sender.enableCancellation === "function") {
            cancellationStrategy.sender.enableCancellation(requestMessage);
          }
          return new Promise(async (resolve, reject) => {
            const resolveWithCleanup = (r) => {
              resolve(r);
              cancellationStrategy.sender.cleanup(id);
              disposable?.dispose();
            };
            const rejectWithCleanup = (r) => {
              reject(r);
              cancellationStrategy.sender.cleanup(id);
              disposable?.dispose();
            };
            const responsePromise = { method, timerStart: Date.now(), resolve: resolveWithCleanup, reject: rejectWithCleanup };
            try {
              responsePromises.set(id, responsePromise);
              await messageWriter.write(requestMessage);
              if (tokenWasCancelled) {
                sendCancellation(connection, id);
              }
            } catch (error) {
              responsePromises.delete(id);
              responsePromise.reject(new messages_1.ResponseError(messages_1.ErrorCodes.MessageWriteError, error.message ? error.message : "Unknown reason"));
              logger.error(`Sending request failed.`);
            }
          });
        },
        onRequest: (type, handler) => {
          throwIfClosedOrDisposed();
          let method = null;
          if (StarRequestHandler.is(type)) {
            method = void 0;
            starRequestHandler = type;
          } else if (Is.string(type)) {
            method = null;
            if (handler !== void 0) {
              method = type;
              requestHandlers.set(type, { handler, type: void 0 });
            }
          } else {
            if (handler !== void 0) {
              method = type.method;
              requestHandlers.set(type.method, { type, handler });
            }
          }
          return {
            dispose: () => {
              if (method === null) {
                return;
              }
              if (method !== void 0) {
                if (requestHandlers.get(method)?.handler === handler) {
                  requestHandlers.delete(method);
                }
              } else if (starRequestHandler === type) {
                starRequestHandler = void 0;
              }
            }
          };
        },
        hasPendingResponse: () => {
          return responsePromises.size > 0;
        },
        trace: async (_value, _tracer, sendNotificationOrTraceOptions) => {
          let _sendNotification = false;
          let _traceFormat = TraceFormat.Text;
          if (sendNotificationOrTraceOptions !== void 0) {
            if (Is.boolean(sendNotificationOrTraceOptions)) {
              _sendNotification = sendNotificationOrTraceOptions;
            } else {
              _sendNotification = sendNotificationOrTraceOptions.sendNotification || false;
              _traceFormat = sendNotificationOrTraceOptions.traceFormat || TraceFormat.Text;
            }
          }
          trace = _value;
          traceFormat = _traceFormat;
          if (trace === Trace.Off) {
            tracer = void 0;
          } else {
            tracer = _tracer;
          }
          if (_sendNotification && !isClosed() && !isDisposed()) {
            await connection.sendNotification(SetTraceNotification.type, { value: Trace.toString(_value) });
          }
        },
        onError: errorEmitter.event,
        onClose: closeEmitter.event,
        onUnhandledNotification: unhandledNotificationEmitter.event,
        onDispose: disposeEmitter.event,
        end: () => {
          messageWriter.end();
        },
        dispose: () => {
          if (isDisposed()) {
            return;
          }
          state = ConnectionState.Disposed;
          disposeEmitter.fire(void 0);
          const error = new messages_1.ResponseError(messages_1.ErrorCodes.PendingResponseRejected, "Pending response rejected since connection got disposed");
          for (const promise of responsePromises.values()) {
            promise.reject(error);
          }
          responsePromises = /* @__PURE__ */ new Map();
          requestTokens = /* @__PURE__ */ new Map();
          knownCanceledRequests = /* @__PURE__ */ new Set();
          messageQueue = new linkedMap_1.LinkedMap();
          if (Is.func(messageWriter.dispose)) {
            messageWriter.dispose();
          }
          if (Is.func(messageReader.dispose)) {
            messageReader.dispose();
          }
        },
        listen: () => {
          throwIfClosedOrDisposed();
          throwIfListening();
          state = ConnectionState.Listening;
          messageReader.listen(callback);
        },
        inspect: () => {
          (0, ral_1.default)().console.log("inspect");
        }
      };
      connection.onNotification(LogTraceNotification.type, (params) => {
        if (trace === Trace.Off || !tracer) {
          return;
        }
        const verbose = trace === Trace.Verbose || trace === Trace.Compact;
        tracer.log(params.message, verbose ? params.verbose : void 0);
      });
      connection.onNotification(ProgressNotification.type, async (params) => {
        const handler = progressHandlers.get(params.token);
        if (handler) {
          await handler(params.value);
        } else {
          unhandledProgressEmitter.fire(params);
        }
      });
      return connection;
    }
  }
});

// node_modules/vscode-jsonrpc/lib/common/api.js
var require_api = __commonJS({
  "node_modules/vscode-jsonrpc/lib/common/api.js"(exports) {
    "use strict";
    var __importDefault = exports && exports.__importDefault || function(mod) {
      return mod && mod.__esModule ? mod : { "default": mod };
    };
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.ProgressType = exports.ProgressToken = exports.createMessageConnection = exports.NullLogger = exports.ConnectionOptions = exports.ConnectionStrategy = exports.AbstractMessageBuffer = exports.WriteableStreamMessageWriter = exports.AbstractMessageWriter = exports.MessageWriter = exports.ReadableStreamMessageReader = exports.AbstractMessageReader = exports.MessageReader = exports.SharedArrayReceiverStrategy = exports.SharedArraySenderStrategy = exports.CancellationToken = exports.CancellationTokenSource = exports.Emitter = exports.Event = exports.Disposable = exports.LRUCache = exports.Touch = exports.LinkedMap = exports.ParameterStructures = exports.NotificationType9 = exports.NotificationType8 = exports.NotificationType7 = exports.NotificationType6 = exports.NotificationType5 = exports.NotificationType4 = exports.NotificationType3 = exports.NotificationType2 = exports.NotificationType1 = exports.NotificationType0 = exports.NotificationType = exports.ErrorCodes = exports.ResponseError = exports.RequestType9 = exports.RequestType8 = exports.RequestType7 = exports.RequestType6 = exports.RequestType5 = exports.RequestType4 = exports.RequestType3 = exports.RequestType2 = exports.RequestType1 = exports.RequestType0 = exports.RequestType = exports.Message = exports.RAL = void 0;
    exports.MessageStrategy = exports.CancellationStrategy = exports.CancellationSenderStrategy = exports.RequestCancellationReceiverStrategy = exports.IdCancellationReceiverStrategy = exports.CancellationReceiverStrategy = exports.ConnectionError = exports.ConnectionErrors = exports.LogTraceNotification = exports.SetTraceNotification = exports.TraceFormat = exports.TraceValues = exports.TraceValue = exports.Trace = void 0;
    var messages_1 = require_messages();
    Object.defineProperty(exports, "Message", { enumerable: true, get: function() {
      return messages_1.Message;
    } });
    Object.defineProperty(exports, "RequestType", { enumerable: true, get: function() {
      return messages_1.RequestType;
    } });
    Object.defineProperty(exports, "RequestType0", { enumerable: true, get: function() {
      return messages_1.RequestType0;
    } });
    Object.defineProperty(exports, "RequestType1", { enumerable: true, get: function() {
      return messages_1.RequestType1;
    } });
    Object.defineProperty(exports, "RequestType2", { enumerable: true, get: function() {
      return messages_1.RequestType2;
    } });
    Object.defineProperty(exports, "RequestType3", { enumerable: true, get: function() {
      return messages_1.RequestType3;
    } });
    Object.defineProperty(exports, "RequestType4", { enumerable: true, get: function() {
      return messages_1.RequestType4;
    } });
    Object.defineProperty(exports, "RequestType5", { enumerable: true, get: function() {
      return messages_1.RequestType5;
    } });
    Object.defineProperty(exports, "RequestType6", { enumerable: true, get: function() {
      return messages_1.RequestType6;
    } });
    Object.defineProperty(exports, "RequestType7", { enumerable: true, get: function() {
      return messages_1.RequestType7;
    } });
    Object.defineProperty(exports, "RequestType8", { enumerable: true, get: function() {
      return messages_1.RequestType8;
    } });
    Object.defineProperty(exports, "RequestType9", { enumerable: true, get: function() {
      return messages_1.RequestType9;
    } });
    Object.defineProperty(exports, "ResponseError", { enumerable: true, get: function() {
      return messages_1.ResponseError;
    } });
    Object.defineProperty(exports, "ErrorCodes", { enumerable: true, get: function() {
      return messages_1.ErrorCodes;
    } });
    Object.defineProperty(exports, "NotificationType", { enumerable: true, get: function() {
      return messages_1.NotificationType;
    } });
    Object.defineProperty(exports, "NotificationType0", { enumerable: true, get: function() {
      return messages_1.NotificationType0;
    } });
    Object.defineProperty(exports, "NotificationType1", { enumerable: true, get: function() {
      return messages_1.NotificationType1;
    } });
    Object.defineProperty(exports, "NotificationType2", { enumerable: true, get: function() {
      return messages_1.NotificationType2;
    } });
    Object.defineProperty(exports, "NotificationType3", { enumerable: true, get: function() {
      return messages_1.NotificationType3;
    } });
    Object.defineProperty(exports, "NotificationType4", { enumerable: true, get: function() {
      return messages_1.NotificationType4;
    } });
    Object.defineProperty(exports, "NotificationType5", { enumerable: true, get: function() {
      return messages_1.NotificationType5;
    } });
    Object.defineProperty(exports, "NotificationType6", { enumerable: true, get: function() {
      return messages_1.NotificationType6;
    } });
    Object.defineProperty(exports, "NotificationType7", { enumerable: true, get: function() {
      return messages_1.NotificationType7;
    } });
    Object.defineProperty(exports, "NotificationType8", { enumerable: true, get: function() {
      return messages_1.NotificationType8;
    } });
    Object.defineProperty(exports, "NotificationType9", { enumerable: true, get: function() {
      return messages_1.NotificationType9;
    } });
    Object.defineProperty(exports, "ParameterStructures", { enumerable: true, get: function() {
      return messages_1.ParameterStructures;
    } });
    var linkedMap_1 = require_linkedMap();
    Object.defineProperty(exports, "LinkedMap", { enumerable: true, get: function() {
      return linkedMap_1.LinkedMap;
    } });
    Object.defineProperty(exports, "LRUCache", { enumerable: true, get: function() {
      return linkedMap_1.LRUCache;
    } });
    Object.defineProperty(exports, "Touch", { enumerable: true, get: function() {
      return linkedMap_1.Touch;
    } });
    var disposable_1 = require_disposable();
    Object.defineProperty(exports, "Disposable", { enumerable: true, get: function() {
      return disposable_1.Disposable;
    } });
    var events_1 = require_events();
    Object.defineProperty(exports, "Event", { enumerable: true, get: function() {
      return events_1.Event;
    } });
    Object.defineProperty(exports, "Emitter", { enumerable: true, get: function() {
      return events_1.Emitter;
    } });
    var cancellation_1 = require_cancellation();
    Object.defineProperty(exports, "CancellationTokenSource", { enumerable: true, get: function() {
      return cancellation_1.CancellationTokenSource;
    } });
    Object.defineProperty(exports, "CancellationToken", { enumerable: true, get: function() {
      return cancellation_1.CancellationToken;
    } });
    var sharedArrayCancellation_1 = require_sharedArrayCancellation();
    Object.defineProperty(exports, "SharedArraySenderStrategy", { enumerable: true, get: function() {
      return sharedArrayCancellation_1.SharedArraySenderStrategy;
    } });
    Object.defineProperty(exports, "SharedArrayReceiverStrategy", { enumerable: true, get: function() {
      return sharedArrayCancellation_1.SharedArrayReceiverStrategy;
    } });
    var messageReader_1 = require_messageReader();
    Object.defineProperty(exports, "MessageReader", { enumerable: true, get: function() {
      return messageReader_1.MessageReader;
    } });
    Object.defineProperty(exports, "AbstractMessageReader", { enumerable: true, get: function() {
      return messageReader_1.AbstractMessageReader;
    } });
    Object.defineProperty(exports, "ReadableStreamMessageReader", { enumerable: true, get: function() {
      return messageReader_1.ReadableStreamMessageReader;
    } });
    var messageWriter_1 = require_messageWriter();
    Object.defineProperty(exports, "MessageWriter", { enumerable: true, get: function() {
      return messageWriter_1.MessageWriter;
    } });
    Object.defineProperty(exports, "AbstractMessageWriter", { enumerable: true, get: function() {
      return messageWriter_1.AbstractMessageWriter;
    } });
    Object.defineProperty(exports, "WriteableStreamMessageWriter", { enumerable: true, get: function() {
      return messageWriter_1.WriteableStreamMessageWriter;
    } });
    var messageBuffer_1 = require_messageBuffer();
    Object.defineProperty(exports, "AbstractMessageBuffer", { enumerable: true, get: function() {
      return messageBuffer_1.AbstractMessageBuffer;
    } });
    var connection_1 = require_connection();
    Object.defineProperty(exports, "ConnectionStrategy", { enumerable: true, get: function() {
      return connection_1.ConnectionStrategy;
    } });
    Object.defineProperty(exports, "ConnectionOptions", { enumerable: true, get: function() {
      return connection_1.ConnectionOptions;
    } });
    Object.defineProperty(exports, "NullLogger", { enumerable: true, get: function() {
      return connection_1.NullLogger;
    } });
    Object.defineProperty(exports, "createMessageConnection", { enumerable: true, get: function() {
      return connection_1.createMessageConnection;
    } });
    Object.defineProperty(exports, "ProgressToken", { enumerable: true, get: function() {
      return connection_1.ProgressToken;
    } });
    Object.defineProperty(exports, "ProgressType", { enumerable: true, get: function() {
      return connection_1.ProgressType;
    } });
    Object.defineProperty(exports, "Trace", { enumerable: true, get: function() {
      return connection_1.Trace;
    } });
    Object.defineProperty(exports, "TraceValue", { enumerable: true, get: function() {
      return connection_1.TraceValue;
    } });
    Object.defineProperty(exports, "TraceFormat", { enumerable: true, get: function() {
      return connection_1.TraceFormat;
    } });
    Object.defineProperty(exports, "SetTraceNotification", { enumerable: true, get: function() {
      return connection_1.SetTraceNotification;
    } });
    Object.defineProperty(exports, "LogTraceNotification", { enumerable: true, get: function() {
      return connection_1.LogTraceNotification;
    } });
    Object.defineProperty(exports, "ConnectionErrors", { enumerable: true, get: function() {
      return connection_1.ConnectionErrors;
    } });
    Object.defineProperty(exports, "ConnectionError", { enumerable: true, get: function() {
      return connection_1.ConnectionError;
    } });
    Object.defineProperty(exports, "CancellationReceiverStrategy", { enumerable: true, get: function() {
      return connection_1.CancellationReceiverStrategy;
    } });
    Object.defineProperty(exports, "IdCancellationReceiverStrategy", { enumerable: true, get: function() {
      return connection_1.IdCancellationReceiverStrategy;
    } });
    Object.defineProperty(exports, "RequestCancellationReceiverStrategy", { enumerable: true, get: function() {
      return connection_1.RequestCancellationReceiverStrategy;
    } });
    Object.defineProperty(exports, "CancellationSenderStrategy", { enumerable: true, get: function() {
      return connection_1.CancellationSenderStrategy;
    } });
    Object.defineProperty(exports, "CancellationStrategy", { enumerable: true, get: function() {
      return connection_1.CancellationStrategy;
    } });
    Object.defineProperty(exports, "MessageStrategy", { enumerable: true, get: function() {
      return connection_1.MessageStrategy;
    } });
    Object.defineProperty(exports, "TraceValues", { enumerable: true, get: function() {
      return connection_1.TraceValues;
    } });
    var ral_1 = __importDefault(require_ral());
    exports.RAL = ral_1.default;
  }
});

// node_modules/vscode-jsonrpc/lib/node/ril.js
var require_ril = __commonJS({
  "node_modules/vscode-jsonrpc/lib/node/ril.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    var util_1 = __require("util");
    var crypto_1 = __require("crypto");
    var api_1 = require_api();
    var MessageBuffer = class _MessageBuffer extends api_1.AbstractMessageBuffer {
      static emptyBuffer = Buffer.allocUnsafe(0);
      constructor(encoding = "utf-8") {
        super(encoding);
      }
      emptyBuffer() {
        return _MessageBuffer.emptyBuffer;
      }
      fromString(value, encoding) {
        return Buffer.from(value, encoding);
      }
      toString(value, encoding) {
        if (value instanceof Buffer) {
          return value.toString(encoding);
        } else {
          return new util_1.TextDecoder(encoding).decode(value);
        }
      }
      asNative(buffer, length) {
        if (length === void 0) {
          return buffer instanceof Buffer ? buffer : Buffer.from(buffer);
        } else {
          return buffer instanceof Buffer ? buffer.slice(0, length) : Buffer.from(buffer.subarray(0, length));
        }
      }
      allocNative(length) {
        return Buffer.allocUnsafe(length);
      }
    };
    var ReadableStreamWrapper = class {
      stream;
      constructor(stream) {
        this.stream = stream;
      }
      onClose(listener) {
        this.stream.on("close", listener);
        return api_1.Disposable.create(() => this.stream.off("close", listener));
      }
      onError(listener) {
        this.stream.on("error", listener);
        return api_1.Disposable.create(() => this.stream.off("error", listener));
      }
      onEnd(listener) {
        this.stream.on("end", listener);
        return api_1.Disposable.create(() => this.stream.off("end", listener));
      }
      onData(listener) {
        this.stream.on("data", listener);
        return api_1.Disposable.create(() => this.stream.off("data", listener));
      }
    };
    var WritableStreamWrapper = class {
      stream;
      constructor(stream) {
        this.stream = stream;
      }
      onClose(listener) {
        this.stream.on("close", listener);
        return api_1.Disposable.create(() => this.stream.off("close", listener));
      }
      onError(listener) {
        this.stream.on("error", listener);
        return api_1.Disposable.create(() => this.stream.off("error", listener));
      }
      onEnd(listener) {
        this.stream.on("end", listener);
        return api_1.Disposable.create(() => this.stream.off("end", listener));
      }
      write(data, encoding) {
        return new Promise((resolve, reject) => {
          const callback = (error) => {
            if (error === void 0 || error === null) {
              resolve();
            } else {
              reject(error);
            }
          };
          if (typeof data === "string") {
            this.stream.write(data, encoding, callback);
          } else {
            this.stream.write(data, callback);
          }
        });
      }
      end() {
        this.stream.end();
      }
    };
    var _ril = Object.freeze({
      crypto: Object.freeze({
        randomUUID: () => (0, crypto_1.randomUUID)()
      }),
      messageBuffer: Object.freeze({
        create: (encoding) => new MessageBuffer(encoding)
      }),
      applicationJson: Object.freeze({
        encoder: Object.freeze({
          name: "application/json",
          encode: (msg, options) => {
            try {
              return Promise.resolve(Buffer.from(JSON.stringify(msg, void 0, 0), options.charset));
            } catch (err) {
              return Promise.reject(err);
            }
          }
        }),
        decoder: Object.freeze({
          name: "application/json",
          decode: (buffer, options) => {
            try {
              if (buffer instanceof Buffer) {
                return Promise.resolve(JSON.parse(buffer.toString(options.charset)));
              } else {
                return Promise.resolve(JSON.parse(new util_1.TextDecoder(options.charset).decode(buffer)));
              }
            } catch (err) {
              return Promise.reject(err);
            }
          }
        })
      }),
      stream: Object.freeze({
        asReadableStream: (stream) => new ReadableStreamWrapper(stream),
        asWritableStream: (stream) => new WritableStreamWrapper(stream)
      }),
      console,
      timer: Object.freeze({
        setTimeout(callback, ms, ...args) {
          const handle = setTimeout(callback, ms, ...args);
          return { dispose: () => clearTimeout(handle) };
        },
        setImmediate(callback, ...args) {
          const handle = setImmediate(callback, ...args);
          return { dispose: () => clearImmediate(handle) };
        },
        setInterval(callback, ms, ...args) {
          const handle = setInterval(callback, ms, ...args);
          return { dispose: () => clearInterval(handle) };
        }
      })
    });
    function RIL() {
      return _ril;
    }
    (function(RIL2) {
      function install() {
        api_1.RAL.install(_ril);
      }
      RIL2.install = install;
    })(RIL || (RIL = {}));
    exports.default = RIL;
  }
});

// node_modules/vscode-jsonrpc/lib/node/main.js
var require_main = __commonJS({
  "node_modules/vscode-jsonrpc/lib/node/main.js"(exports) {
    "use strict";
    var __createBinding = exports && exports.__createBinding || (Object.create ? (function(o, m, k, k2) {
      if (k2 === void 0) k2 = k;
      var desc = Object.getOwnPropertyDescriptor(m, k);
      if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
        desc = { enumerable: true, get: function() {
          return m[k];
        } };
      }
      Object.defineProperty(o, k2, desc);
    }) : (function(o, m, k, k2) {
      if (k2 === void 0) k2 = k;
      o[k2] = m[k];
    }));
    var __setModuleDefault = exports && exports.__setModuleDefault || (Object.create ? (function(o, v) {
      Object.defineProperty(o, "default", { enumerable: true, value: v });
    }) : function(o, v) {
      o["default"] = v;
    });
    var __importStar = exports && exports.__importStar || /* @__PURE__ */ (function() {
      var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function(o2) {
          var ar = [];
          for (var k in o2) if (Object.prototype.hasOwnProperty.call(o2, k)) ar[ar.length] = k;
          return ar;
        };
        return ownKeys(o);
      };
      return function(mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) {
          for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        }
        __setModuleDefault(result, mod);
        return result;
      };
    })();
    var __exportStar = exports && exports.__exportStar || function(m, exports2) {
      for (var p in m) if (p !== "default" && !Object.prototype.hasOwnProperty.call(exports2, p)) __createBinding(exports2, m, p);
    };
    var __importDefault = exports && exports.__importDefault || function(mod) {
      return mod && mod.__esModule ? mod : { "default": mod };
    };
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.StreamMessageWriter = exports.StreamMessageReader = exports.SocketMessageWriter = exports.SocketMessageReader = exports.PortMessageWriter = exports.PortMessageReader = exports.IPCMessageWriter = exports.IPCMessageReader = void 0;
    exports.generateRandomPipeName = generateRandomPipeName;
    exports.createClientPipeTransport = createClientPipeTransport;
    exports.createServerPipeTransport = createServerPipeTransport;
    exports.createClientSocketTransport = createClientSocketTransport;
    exports.createServerSocketTransport = createServerSocketTransport;
    exports.createMessageConnection = createMessageConnection2;
    var ril_1 = __importDefault(require_ril());
    ril_1.default.install();
    var path8 = __importStar(__require("path"));
    var os2 = __importStar(__require("os"));
    var fs = __importStar(__require("fs"));
    var crypto_1 = __require("crypto");
    var net_1 = __require("net");
    var api_1 = require_api();
    __exportStar(require_api(), exports);
    var IPCMessageReader = class extends api_1.AbstractMessageReader {
      process;
      constructor(process2) {
        super();
        this.process = process2;
        const eventEmitter = this.process;
        eventEmitter.on("error", (error) => this.fireError(error));
        eventEmitter.on("close", () => this.fireClose());
      }
      listen(callback) {
        this.process.on("message", callback);
        return api_1.Disposable.create(() => this.process.off("message", callback));
      }
    };
    exports.IPCMessageReader = IPCMessageReader;
    var IPCMessageWriter = class extends api_1.AbstractMessageWriter {
      process;
      errorCount;
      constructor(process2) {
        super();
        this.process = process2;
        this.errorCount = 0;
        const eventEmitter = this.process;
        eventEmitter.on("error", (error) => this.fireError(error));
        eventEmitter.on("close", () => this.fireClose());
      }
      write(msg) {
        try {
          if (typeof this.process.send === "function") {
            this.process.send(msg, void 0, void 0, (error) => {
              if (error) {
                this.errorCount++;
                this.handleError(error, msg);
              } else {
                this.errorCount = 0;
              }
            });
          }
          return Promise.resolve();
        } catch (error) {
          this.handleError(error, msg);
          return Promise.reject(error);
        }
      }
      handleError(error, msg) {
        this.errorCount++;
        this.fireError(error, msg, this.errorCount);
      }
      end() {
      }
    };
    exports.IPCMessageWriter = IPCMessageWriter;
    var PortMessageReader = class extends api_1.AbstractMessageReader {
      onData;
      constructor(port) {
        super();
        this.onData = new api_1.Emitter();
        port.on("close", () => this.fireClose());
        port.on("error", (error) => this.fireError(error));
        port.on("message", (message) => {
          this.onData.fire(message);
        });
      }
      listen(callback) {
        return this.onData.event(callback);
      }
    };
    exports.PortMessageReader = PortMessageReader;
    var PortMessageWriter = class extends api_1.AbstractMessageWriter {
      port;
      errorCount;
      constructor(port) {
        super();
        this.port = port;
        this.errorCount = 0;
        port.on("close", () => this.fireClose());
        port.on("error", (error) => this.fireError(error));
      }
      write(msg) {
        try {
          this.port.postMessage(msg);
          return Promise.resolve();
        } catch (error) {
          this.handleError(error, msg);
          return Promise.reject(error);
        }
      }
      handleError(error, msg) {
        this.errorCount++;
        this.fireError(error, msg, this.errorCount);
      }
      end() {
      }
    };
    exports.PortMessageWriter = PortMessageWriter;
    var SocketMessageReader = class extends api_1.ReadableStreamMessageReader {
      constructor(socket, encoding = "utf-8") {
        super((0, ril_1.default)().stream.asReadableStream(socket), encoding);
      }
    };
    exports.SocketMessageReader = SocketMessageReader;
    var SocketMessageWriter = class extends api_1.WriteableStreamMessageWriter {
      socket;
      constructor(socket, options) {
        super((0, ril_1.default)().stream.asWritableStream(socket), options);
        this.socket = socket;
      }
      dispose() {
        super.dispose();
        this.socket.destroy();
      }
    };
    exports.SocketMessageWriter = SocketMessageWriter;
    var StreamMessageReader2 = class extends api_1.ReadableStreamMessageReader {
      constructor(readable2, encoding) {
        super((0, ril_1.default)().stream.asReadableStream(readable2), encoding);
      }
    };
    exports.StreamMessageReader = StreamMessageReader2;
    var StreamMessageWriter2 = class extends api_1.WriteableStreamMessageWriter {
      constructor(writable, options) {
        super((0, ril_1.default)().stream.asWritableStream(writable), options);
      }
    };
    exports.StreamMessageWriter = StreamMessageWriter2;
    var XDG_RUNTIME_DIR = process.env["XDG_RUNTIME_DIR"];
    var safeIpcPathLengths = /* @__PURE__ */ new Map([
      ["linux", 107],
      ["darwin", 102]
    ]);
    function generateRandomPipeName() {
      if (process.platform === "win32") {
        return `\\\\.\\pipe\\lsp-${(0, crypto_1.randomBytes)(16).toString("hex")}-sock`;
      }
      let randomLength = 32;
      const fixedLength = "/lsp-.sock".length;
      const tmpDir = fs.realpathSync(XDG_RUNTIME_DIR ?? os2.tmpdir());
      const limit = safeIpcPathLengths.get(process.platform);
      if (limit !== void 0) {
        randomLength = Math.min(limit - tmpDir.length - fixedLength, randomLength);
      }
      if (randomLength < 16) {
        throw new Error(`Unable to generate a random pipe name with ${randomLength} characters.`);
      }
      const randomSuffix = (0, crypto_1.randomBytes)(Math.floor(randomLength / 2)).toString("hex");
      return path8.join(tmpDir, `lsp-${randomSuffix}.sock`);
    }
    function createClientPipeTransport(pipeName, encoding = "utf-8") {
      let connectResolve;
      const connected = new Promise((resolve, _reject) => {
        connectResolve = resolve;
      });
      return new Promise((resolve, reject) => {
        const server = (0, net_1.createServer)((socket) => {
          server.close();
          connectResolve([
            new SocketMessageReader(socket, encoding),
            new SocketMessageWriter(socket, encoding)
          ]);
        });
        server.on("error", reject);
        server.listen(pipeName, () => {
          server.removeListener("error", reject);
          resolve({
            onConnected: () => {
              return connected;
            },
            close: () => {
              server.close();
            }
          });
        });
      });
    }
    function createServerPipeTransport(pipeName, encoding = "utf-8") {
      const socket = (0, net_1.createConnection)(pipeName);
      return [
        new SocketMessageReader(socket, encoding),
        new SocketMessageWriter(socket, encoding)
      ];
    }
    function createClientSocketTransport(port, encoding = "utf-8") {
      let connectResolve;
      const connected = new Promise((resolve, _reject) => {
        connectResolve = resolve;
      });
      return new Promise((resolve, reject) => {
        const server = (0, net_1.createServer)((socket) => {
          server.close();
          connectResolve([
            new SocketMessageReader(socket, encoding),
            new SocketMessageWriter(socket, encoding)
          ]);
        });
        server.on("error", reject);
        server.listen(port, "127.0.0.1", () => {
          server.removeListener("error", reject);
          const address = server.address();
          if (address === null || typeof address === "string") {
            reject(new Error(`Unexpected server address: ${address}`));
            return;
          }
          const boundPort = address.port;
          resolve({
            port: () => boundPort,
            onConnected: () => {
              return connected;
            },
            close: () => {
              server.close();
            }
          });
        });
      });
    }
    function createServerSocketTransport(port, encoding = "utf-8") {
      const socket = (0, net_1.createConnection)(port, "127.0.0.1");
      return [
        new SocketMessageReader(socket, encoding),
        new SocketMessageWriter(socket, encoding)
      ];
    }
    function isReadableStream(value) {
      const candidate = value;
      return candidate.read !== void 0 && candidate.addListener !== void 0;
    }
    function isWritableStream(value) {
      const candidate = value;
      return candidate.write !== void 0 && candidate.addListener !== void 0;
    }
    function createMessageConnection2(input, output, logger, options) {
      if (!logger) {
        logger = api_1.NullLogger;
      }
      const reader = isReadableStream(input) ? new StreamMessageReader2(input) : input;
      const writer = isWritableStream(output) ? new StreamMessageWriter2(output) : output;
      if (api_1.ConnectionStrategy.is(options)) {
        options = { connectionStrategy: options };
      }
      return (0, api_1.createMessageConnection)(reader, writer, logger, options);
    }
  }
});

// src/worker/source-navigation.mjs
import path4 from "node:path";
import { readFile as readFile3 } from "node:fs/promises";

// src/worker/workspace.mjs
import { createHash } from "node:crypto";
import { access, readdir, realpath, readFile as readFile2, stat } from "node:fs/promises";
import path3 from "node:path";

// node_modules/@noble/hashes/esm/utils.js
function isBytes(a) {
  return a instanceof Uint8Array || ArrayBuffer.isView(a) && a.constructor.name === "Uint8Array";
}
function abytes(b, ...lengths) {
  if (!isBytes(b))
    throw new Error("Uint8Array expected");
  if (lengths.length > 0 && !lengths.includes(b.length))
    throw new Error("Uint8Array expected of length " + lengths + ", got length=" + b.length);
}
function aexists(instance, checkFinished = true) {
  if (instance.destroyed)
    throw new Error("Hash instance has been destroyed");
  if (checkFinished && instance.finished)
    throw new Error("Hash#digest() has already been called");
}
function aoutput(out, instance) {
  abytes(out);
  const min = instance.outputLen;
  if (out.length < min) {
    throw new Error("digestInto() expects output buffer of length at least " + min);
  }
}
function clean(...arrays) {
  for (let i = 0; i < arrays.length; i++) {
    arrays[i].fill(0);
  }
}
function createView(arr) {
  return new DataView(arr.buffer, arr.byteOffset, arr.byteLength);
}
function rotr(word2, shift) {
  return word2 << 32 - shift | word2 >>> shift;
}
var hasHexBuiltin = /* @__PURE__ */ (() => (
  // @ts-ignore
  typeof Uint8Array.from([]).toHex === "function" && typeof Uint8Array.fromHex === "function"
))();
var hexes = /* @__PURE__ */ Array.from({ length: 256 }, (_, i) => i.toString(16).padStart(2, "0"));
function bytesToHex(bytes) {
  abytes(bytes);
  if (hasHexBuiltin)
    return bytes.toHex();
  let hex = "";
  for (let i = 0; i < bytes.length; i++) {
    hex += hexes[bytes[i]];
  }
  return hex;
}
function utf8ToBytes(str) {
  if (typeof str !== "string")
    throw new Error("string expected");
  return new Uint8Array(new TextEncoder().encode(str));
}
function toBytes(data) {
  if (typeof data === "string")
    data = utf8ToBytes(data);
  abytes(data);
  return data;
}
var Hash = class {
};
function createHasher(hashCons) {
  const hashC = (msg) => hashCons().update(toBytes(msg)).digest();
  const tmp = hashCons();
  hashC.outputLen = tmp.outputLen;
  hashC.blockLen = tmp.blockLen;
  hashC.create = () => hashCons();
  return hashC;
}

// node_modules/@noble/hashes/esm/_md.js
function setBigUint64(view, byteOffset, value, isLE) {
  if (typeof view.setBigUint64 === "function")
    return view.setBigUint64(byteOffset, value, isLE);
  const _32n = BigInt(32);
  const _u32_max = BigInt(4294967295);
  const wh = Number(value >> _32n & _u32_max);
  const wl = Number(value & _u32_max);
  const h = isLE ? 4 : 0;
  const l = isLE ? 0 : 4;
  view.setUint32(byteOffset + h, wh, isLE);
  view.setUint32(byteOffset + l, wl, isLE);
}
function Chi(a, b, c) {
  return a & b ^ ~a & c;
}
function Maj(a, b, c) {
  return a & b ^ a & c ^ b & c;
}
var HashMD = class extends Hash {
  constructor(blockLen, outputLen, padOffset, isLE) {
    super();
    this.finished = false;
    this.length = 0;
    this.pos = 0;
    this.destroyed = false;
    this.blockLen = blockLen;
    this.outputLen = outputLen;
    this.padOffset = padOffset;
    this.isLE = isLE;
    this.buffer = new Uint8Array(blockLen);
    this.view = createView(this.buffer);
  }
  update(data) {
    aexists(this);
    data = toBytes(data);
    abytes(data);
    const { view, buffer, blockLen } = this;
    const len = data.length;
    for (let pos = 0; pos < len; ) {
      const take = Math.min(blockLen - this.pos, len - pos);
      if (take === blockLen) {
        const dataView = createView(data);
        for (; blockLen <= len - pos; pos += blockLen)
          this.process(dataView, pos);
        continue;
      }
      buffer.set(data.subarray(pos, pos + take), this.pos);
      this.pos += take;
      pos += take;
      if (this.pos === blockLen) {
        this.process(view, 0);
        this.pos = 0;
      }
    }
    this.length += data.length;
    this.roundClean();
    return this;
  }
  digestInto(out) {
    aexists(this);
    aoutput(out, this);
    this.finished = true;
    const { buffer, view, blockLen, isLE } = this;
    let { pos } = this;
    buffer[pos++] = 128;
    clean(this.buffer.subarray(pos));
    if (this.padOffset > blockLen - pos) {
      this.process(view, 0);
      pos = 0;
    }
    for (let i = pos; i < blockLen; i++)
      buffer[i] = 0;
    setBigUint64(view, blockLen - 8, BigInt(this.length * 8), isLE);
    this.process(view, 0);
    const oview = createView(out);
    const len = this.outputLen;
    if (len % 4)
      throw new Error("_sha2: outputLen should be aligned to 32bit");
    const outLen = len / 4;
    const state = this.get();
    if (outLen > state.length)
      throw new Error("_sha2: outputLen bigger than state");
    for (let i = 0; i < outLen; i++)
      oview.setUint32(4 * i, state[i], isLE);
  }
  digest() {
    const { buffer, outputLen } = this;
    this.digestInto(buffer);
    const res = buffer.slice(0, outputLen);
    this.destroy();
    return res;
  }
  _cloneInto(to) {
    to || (to = new this.constructor());
    to.set(...this.get());
    const { blockLen, buffer, length, finished, destroyed, pos } = this;
    to.destroyed = destroyed;
    to.finished = finished;
    to.length = length;
    to.pos = pos;
    if (length % blockLen)
      to.buffer.set(buffer);
    return to;
  }
  clone() {
    return this._cloneInto();
  }
};
var SHA256_IV = /* @__PURE__ */ Uint32Array.from([
  1779033703,
  3144134277,
  1013904242,
  2773480762,
  1359893119,
  2600822924,
  528734635,
  1541459225
]);

// node_modules/@noble/hashes/esm/sha2.js
var SHA256_K = /* @__PURE__ */ Uint32Array.from([
  1116352408,
  1899447441,
  3049323471,
  3921009573,
  961987163,
  1508970993,
  2453635748,
  2870763221,
  3624381080,
  310598401,
  607225278,
  1426881987,
  1925078388,
  2162078206,
  2614888103,
  3248222580,
  3835390401,
  4022224774,
  264347078,
  604807628,
  770255983,
  1249150122,
  1555081692,
  1996064986,
  2554220882,
  2821834349,
  2952996808,
  3210313671,
  3336571891,
  3584528711,
  113926993,
  338241895,
  666307205,
  773529912,
  1294757372,
  1396182291,
  1695183700,
  1986661051,
  2177026350,
  2456956037,
  2730485921,
  2820302411,
  3259730800,
  3345764771,
  3516065817,
  3600352804,
  4094571909,
  275423344,
  430227734,
  506948616,
  659060556,
  883997877,
  958139571,
  1322822218,
  1537002063,
  1747873779,
  1955562222,
  2024104815,
  2227730452,
  2361852424,
  2428436474,
  2756734187,
  3204031479,
  3329325298
]);
var SHA256_W = /* @__PURE__ */ new Uint32Array(64);
var SHA256 = class extends HashMD {
  constructor(outputLen = 32) {
    super(64, outputLen, 8, false);
    this.A = SHA256_IV[0] | 0;
    this.B = SHA256_IV[1] | 0;
    this.C = SHA256_IV[2] | 0;
    this.D = SHA256_IV[3] | 0;
    this.E = SHA256_IV[4] | 0;
    this.F = SHA256_IV[5] | 0;
    this.G = SHA256_IV[6] | 0;
    this.H = SHA256_IV[7] | 0;
  }
  get() {
    const { A, B, C, D, E, F, G, H } = this;
    return [A, B, C, D, E, F, G, H];
  }
  // prettier-ignore
  set(A, B, C, D, E, F, G, H) {
    this.A = A | 0;
    this.B = B | 0;
    this.C = C | 0;
    this.D = D | 0;
    this.E = E | 0;
    this.F = F | 0;
    this.G = G | 0;
    this.H = H | 0;
  }
  process(view, offset) {
    for (let i = 0; i < 16; i++, offset += 4)
      SHA256_W[i] = view.getUint32(offset, false);
    for (let i = 16; i < 64; i++) {
      const W15 = SHA256_W[i - 15];
      const W2 = SHA256_W[i - 2];
      const s0 = rotr(W15, 7) ^ rotr(W15, 18) ^ W15 >>> 3;
      const s1 = rotr(W2, 17) ^ rotr(W2, 19) ^ W2 >>> 10;
      SHA256_W[i] = s1 + SHA256_W[i - 7] + s0 + SHA256_W[i - 16] | 0;
    }
    let { A, B, C, D, E, F, G, H } = this;
    for (let i = 0; i < 64; i++) {
      const sigma1 = rotr(E, 6) ^ rotr(E, 11) ^ rotr(E, 25);
      const T1 = H + sigma1 + Chi(E, F, G) + SHA256_K[i] + SHA256_W[i] | 0;
      const sigma0 = rotr(A, 2) ^ rotr(A, 13) ^ rotr(A, 22);
      const T2 = sigma0 + Maj(A, B, C) | 0;
      H = G;
      G = F;
      F = E;
      E = D + T1 | 0;
      D = C;
      C = B;
      B = A;
      A = T1 + T2 | 0;
    }
    A = A + this.A | 0;
    B = B + this.B | 0;
    C = C + this.C | 0;
    D = D + this.D | 0;
    E = E + this.E | 0;
    F = F + this.F | 0;
    G = G + this.G | 0;
    H = H + this.H | 0;
    this.set(A, B, C, D, E, F, G, H);
  }
  roundClean() {
    clean(SHA256_W);
  }
  destroy() {
    this.set(0, 0, 0, 0, 0, 0, 0, 0);
    clean(this.buffer);
  }
};
var sha256 = /* @__PURE__ */ createHasher(() => new SHA256());

// src/file-hint.mjs
function fileHint(text) {
  const normalized = text.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n");
  const bytes = new TextEncoder().encode(normalized);
  let lines = 1;
  for (let i = 0; i < normalized.length; i++) if (normalized.charCodeAt(i) === 10) lines++;
  return { hash: bytesToHex(sha256(bytes)), bytes: bytes.length, lines };
}

// src/worker/dotnet.mjs
import path from "node:path";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { existsSync } from "node:fs";
var run = promisify(execFile);
function dotnet() {
  const exe = process.platform === "win32" ? "dotnet.exe" : "dotnet";
  const dirs = [
    ...(process.env.PATH || "").split(path.delimiter),
    process.env.DOTNET_ROOT,
    "/opt/homebrew/bin",
    "/usr/local/share/dotnet",
    "/usr/share/dotnet",
    process.env.ProgramFiles && path.join(process.env.ProgramFiles, "dotnet")
  ];
  return dirs.filter(Boolean).map((dir) => path.join(dir, exe)).find((file) => path.isAbsolute(file) && existsSync(file)) || exe;
}

// src/worker/helpers.mjs
import { existsSync as existsSync2 } from "node:fs";
import { cp, mkdir, mkdtemp, readFile, rename, rm } from "node:fs/promises";
import os from "node:os";
import path2 from "node:path";
async function buildHelpers(source2, output, artifacts) {
  const manifest = JSON.parse(await readFile(path2.join(source2, "dotnet-tools.json"), "utf8"));
  const packages = path2.resolve(artifacts, "packages");
  const publish = (project, dest, properties = []) => run(dotnet(), [
    "publish",
    project,
    "-c",
    "Release",
    "--artifacts-path",
    artifacts,
    "-p:DebugType=None",
    "-o",
    dest,
    ...properties
  ], { cwd: source2, windowsHide: true });
  await publish(
    "Orca.Roslyn.fsproj",
    path2.join(artifacts, "roslyn-host"),
    ["-p:CSharpLsVersion=" + manifest.tools["csharp-ls"].version, "-p:RestorePackagesPath=" + packages]
  );
  const runtime = path2.join(packages, "csharp-ls", manifest.tools["csharp-ls"].version, "tools", "net10.0", "any");
  await mkdir(output, { recursive: true });
  await cp(runtime, output, {
    recursive: true,
    filter: (file) => !file.endsWith(".resources.dll") && (process.platform === "win32" || path2.basename(file) !== "BuildHost-net472")
  });
  for (const file of ["Orca.Roslyn.dll", "Orca.Roslyn.runtimeconfig.json"])
    await cp(path2.join(artifacts, "roslyn-host", file), path2.join(output, file));
  await cp(path2.join(source2, "dotnet-tools.json"), path2.join(output, "dotnet-tools.json"));
}
var pending = /* @__PURE__ */ new Map();
async function prepare(source2) {
  if (existsSync2(path2.join(source2, "Orca.Roslyn.dll"))) return source2;
  const manifest = JSON.parse(await readFile(path2.join(source2, "../orca-plugin.json"), "utf8"));
  const cache = process.platform === "win32" ? process.env.LOCALAPPDATA || os.homedir() : process.env.XDG_CACHE_HOME || path2.join(os.homedir(), process.platform === "darwin" ? "Library/Caches" : ".cache");
  const parent = path2.join(cache, "orca-dotnet", "helpers");
  const dest = path2.join(parent, manifest.version + "-private");
  if (existsSync2(path2.join(dest, "Orca.Roslyn.dll"))) return dest;
  await mkdir(parent, { recursive: true });
  const stage = await mkdtemp(path2.join(parent, ".build-"));
  try {
    const output = path2.join(stage, "server");
    await buildHelpers(source2, output, path2.join(stage, "artifacts"));
    try {
      await rename(output, dest);
    } catch (error) {
      if (!existsSync2(path2.join(dest, "Orca.Roslyn.dll"))) throw error;
    }
    return dest;
  } catch (error) {
    throw new Error("C# navigation needs a .NET 10 or 11 SDK and first-run NuGet access. Check both and retry.\n" + (error.stderr?.trim() || error.stdout?.trim() || error.message), { cause: error });
  } finally {
    await rm(stage, { recursive: true, force: true });
  }
}
function helperDirectory(source2) {
  if (!pending.has(source2)) {
    pending.set(source2, prepare(source2).catch((error) => {
      pending.delete(source2);
      throw error;
    }));
  }
  return pending.get(source2);
}

// src/worker/workspace.mjs
var ignored = /* @__PURE__ */ new Set([".git", ".vs", ".idea", ".orca", "bin", "obj", "node_modules", "packages"]);
function inside(root, file) {
  const rel = path3.relative(root, file);
  return rel !== ".." && !rel.startsWith(".." + path3.sep) && !path3.isAbsolute(rel);
}
async function resolveFile(root, relative, extension) {
  if (typeof relative !== "string" || path3.isAbsolute(relative) || !extension.test(relative))
    throw Error("Choose a workspace file.");
  const file = await realpath(path3.resolve(root, relative));
  if (!inside(root, file) || !(await stat(file)).isFile()) throw Error("Choose a file inside this workspace.");
  return file;
}
async function indexWorkspace(root, includeSources = true) {
  const paths = [], files = [], projects = [], solutions = [];
  async function visit(dir) {
    for (const entry of await readdir(dir, { withFileTypes: true })) {
      const file = path3.join(dir, entry.name);
      if (entry.isDirectory() && !ignored.has(entry.name)) await visit(file);
      else if (entry.isFile()) {
        const rel = path3.relative(root, file);
        if (includeSources) paths.push(rel);
        if (includeSources && /\.csx?$/i.test(file)) files.push(rel);
        else if (/\.csproj$/i.test(file)) projects.push(rel);
        else if (/\.slnx?$/i.test(file)) solutions.push(rel);
      }
    }
  }
  await visit(root);
  return { paths: paths.sort(), files: files.sort(), projects: projects.sort(), solutions: solutions.sort() };
}
async function candidates(root, index, input, suggested = []) {
  const query = String(input.query || "").toLowerCase();
  const paths = [.../* @__PURE__ */ new Set([...suggested, ...index.files])].filter((rel) => rel.toLowerCase().includes(query));
  if (!input.hash) return paths.slice(0, 100).map((path8) => ({ path: path8, matches: false }));
  async function check(rel) {
    index.sizes ??= /* @__PURE__ */ new Map();
    if (!index.sizes.has(rel))
      index.sizes.set(rel, stat(path3.join(root, rel)).then((info) => info.size, () => null));
    const size = await index.sizes.get(rel);
    if (size >= input.bytes && size <= input.bytes + input.lines + 3) {
      const file = await resolveFile(root, rel, /\.csx?$/i).catch(() => null);
      if (file) {
        const text = await readFile2(file, "utf8").catch(() => void 0);
        if (text !== void 0) return { path: rel, matches: fileHint(text).hash === input.hash };
      }
    }
    return { path: rel, matches: false };
  }
  const matching = [], others = [];
  for (let offset = 0; offset < paths.length && matching.length < 100; offset += 32) {
    const batch = await Promise.all(paths.slice(offset, offset + 32).map(check));
    for (const row2 of batch) {
      const group = row2.matches ? matching : others;
      if (group.length < 100) group.push(row2);
    }
  }
  return [...matching, ...others].slice(0, 100);
}
var packageDirectories = /* @__PURE__ */ new Map();
async function roslynHostArgs(toolDir2, signal) {
  signal?.throwIfAborted();
  const helpers = await helperDirectory(toolDir2);
  signal?.throwIfAborted();
  const deps = path3.join(helpers, "CSharpLanguageServer.deps.json");
  if (await access(deps).then(() => true, (error) => {
    if (error.code !== "ENOENT") throw error;
    return false;
  }))
    return ["exec", "--depsfile", deps, "--runtimeconfig", path3.join(helpers, "Orca.Roslyn.runtimeconfig.json"), path3.join(helpers, "Orca.Roslyn.dll")];
  const manifest = JSON.parse(await readFile2(path3.join(toolDir2, "dotnet-tools.json"), "utf8"));
  signal?.throwIfAborted();
  const cli = dotnet();
  const key = createHash("sha256").update(JSON.stringify([path3.resolve(toolDir2), cli, process.env])).digest("hex");
  let cache = packageDirectories.get(key);
  if (!cache) {
    const { stdout } = await run(
      cli,
      ["nuget", "locals", "global-packages", "--list", "--force-english-output"],
      { cwd: toolDir2, signal }
    );
    cache = stdout.match(/^global-packages:[ \t]*(.*)$/m)?.[1].trim();
    if (!cache) throw Error("Could not locate the .NET global packages folder.");
  }
  const runtime = path3.join(
    cache,
    "csharp-ls",
    manifest.tools["csharp-ls"].version,
    "tools",
    "net10.0",
    "any",
    "CSharpLanguageServer"
  );
  await access(runtime + ".deps.json").catch(() => {
    packageDirectories.delete(key);
    throw Error("Run dotnet tool restore to install csharp-ls.");
  });
  signal?.throwIfAborted();
  packageDirectories.set(key, cache);
  return [
    "exec",
    "--depsfile",
    runtime + ".deps.json",
    "--runtimeconfig",
    path3.join(helpers, "Orca.Roslyn.runtimeconfig.json"),
    path3.join(helpers, "Orca.Roslyn.dll")
  ];
}
async function findProjectTarget(root, index, relative, { toolDir: toolDir2, project, target, signal }) {
  const proximity = (project2) => {
    const dir = path3.dirname(project2);
    return inside(dir, relative) ? dir.length : -1;
  };
  const projects = project ? [project] : [...index.projects].sort((a, b) => proximity(b) - proximity(a));
  return projectQuery(
    root,
    toolDir2,
    "--project-targets",
    { file: relative, projects, solutions: index.solutions, preferred: target },
    signal
  );
}
function restoreInputs(root, target, toolDir2) {
  return projectQuery(root, toolDir2, "--restore-inputs", target);
}
async function projectQuery(root, toolDir2, command, input, signal) {
  const host = await roslynHostArgs(toolDir2, signal);
  const lookup = run(dotnet(), [...host, command], { cwd: root, signal, windowsHide: true });
  lookup.child.stdin.on("error", () => {
  });
  lookup.child.stdin.end(JSON.stringify(input));
  const { stdout } = await lookup;
  return JSON.parse(stdout);
}

// src/worker/source-navigation.mjs
var readable = /\.(?:csx?|fs[ix]?|vb|razor|cshtml|a?xaml)$/i;
var managed = /\.(?:cs|fs[ix]?|vb)$/i;
var markup = /\.(?:razor|cshtml|a?xaml)$/i;
var word = /[\p{L}_][\p{L}\p{N}_]*/gu;
var stem = (file) => path4.basename(file).replace(/\.(?:razor|cshtml|a?xaml)\.(?:cs|vb|fs)$/i, "").replace(/\.[^.]+$/, "");
var equal = (a, b, fold) => fold ? a.toLowerCase() === b.toLowerCase() : a === b;
var row = (file, name, line, character) => ({
  path: file,
  label: name,
  range: { start: { line, character }, end: { line, character: character + name.length } }
});
function mask(text, file) {
  const blanks = (value) => value.replace(/[^\r\n]/g, " ");
  if (markup.test(file)) return text.replace(/<!--[\s\S]*?(?:-->|$)|@\*[\s\S]*?(?:\*@|$)/g, blanks);
  if (/\.vb$/i.test(file)) return text.replace(/"(?:[^"\n]|"")*"|'.*/g, blanks);
  if (/\.fs[ix]?$/i.test(file)) text = text.replace(/\(\*[\s\S]*?(?:\*\)|$)/g, blanks);
  return text.replace(
    /\/\/.*|\/\*[\s\S]*?(?:\*\/|$)|"""[\s\S]*?(?:"""|$)|@"(?:[^"]|"")*"|"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)'/g,
    blanks
  );
}
function declaration(file, line) {
  if (/\.fs[ix]?$/i.test(file))
    return /(?:^|\s)(?:type|module|exception|let|val|member|override|abstract|and)\s+(?:(?:inline|private|rec|mutable|internal|public|member|static)\s+)*(?:[\w']+\.)?([\w']+)/u.exec(
      line
    );
  if (/\.vb$/i.test(file))
    return /^(?!\s*(?:End|Exit)\b)\s*(?:(?:Public|Private|Protected|Shared|Friend|Partial|ReadOnly|WriteOnly|Overrides|Overloads|Async|MustOverride|Default|NotInheritable)\s+)*(?:Class|Module|Structure|Interface|Enum|Function|Sub|Property|Event|Dim|Const)\s+\[?(\w+)/i.exec(
      line
    );
  return /\b(?:class|struct|enum|interface|record(?:\s+(?:class|struct))?)\s+(\w+)|(?:^|[;{}\]])\s*(?:(?:public|protected|private|internal|static|readonly|async|partial|virtual|override|required|sealed)\s+)*[\w.<>,?\[\]]+\s+(\w+)(?=\s*(?:\(|\{|=>|;|=))/u.exec(
    line
  );
}
function bindingType(text, offset) {
  const stack = [];
  for (const match of text.matchAll(/<!--[\s\S]*?-->|<\/?[\w.:_-]+(?:[^<>"']|"[^"]*"|'[^']*')*>/g)) {
    if (match.index > offset) break;
    const tag = match[0];
    if (tag.startsWith("<!--")) continue;
    if (tag.startsWith("</")) {
      stack.pop();
      continue;
    }
    const type = /\bx:DataType\s*=\s*["'](?:\{x:Type\s+)?(?:[\w.]+:)?([\w.]+)/.exec(tag)?.[1];
    const current = type || stack.at(-1);
    if (match.index + tag.length > offset) return current;
    if (!tag.endsWith("/>")) stack.push(current);
  }
  return stack.at(-1);
}
function context(file, text, pos) {
  text = text.replace(/\r\n?/g, "\n");
  const lines = text.split("\n");
  const line = lines[pos.line] || "";
  const found = [...line.matchAll(word)].find(
    (m) => m.index <= pos.character && pos.character <= m.index + m[0].length
  );
  if (!found) return null;
  const name = found[0];
  const before = line.slice(0, found.index);
  if (/\.a?xaml$/i.test(file)) {
    const type = bindingType(
      text,
      lines.slice(0, pos.line).reduce((sum, l) => sum + l.length + 1, 0) + found.index
    );
    const binding = /\{(?:x:Bind|Binding|CompiledBinding)\b[^}]*$/i.test(before);
    const handler = !binding && /\w+\s*=\s*["']$/.test(before);
    if (binding || handler)
      return {
        name,
        owner: binding && type ? type.split(".").pop() : handler ? stem(file) : stem(file).replace(/View$/, "") + "ViewModel"
      };
  }
  if (/\.(razor|cshtml)$/i.test(file)) {
    const prefix = lines.slice(0, pos.line).concat(before).join("\n");
    const tag = /<\/?(?:[\w.]+\.)?([A-Z]\w*)\b([^<>]*)$/.exec(prefix);
    const component = /<\/?(?:([\w.]+)\.)?$/.exec(before);
    if (component) return { name, component: true, namespace: component[1] };
    if (tag && /^\s*=/.test(line.slice(found.index + name.length))) return { name, owner: tag[1], parameter: true };
    if (before.endsWith("@") || before.endsWith("@(")) return { name, owner: stem(file) };
  }
  return { name };
}
function inFile(file, text, query, method) {
  const fold = /\.vb$/i.test(file) || query.fold;
  const matches = (value) => equal(value, query.name, fold);
  const results = [];
  if (query.namespace && !new RegExp("(?:^|\\n)@namespace\\s+" + query.namespace.replaceAll(".", "\\.") + "(?:\\s|$)").test(text) && !path4.dirname(file).replaceAll(path4.sep, ".").endsWith(query.namespace.split(".").pop()))
    return [];
  if (query.component && method !== "references" && /\.razor$/i.test(file) && matches(stem(file)))
    return [
      {
        ...row(file, query.name, 0, 0),
        range: { start: { line: 0, character: 0 }, end: { line: 0, character: 0 } }
      }
    ];
  const lines = mask(text, file).split(/\r?\n/);
  let owner = stem(file), parameter = false, contractIndent = -1;
  for (const [i, line] of lines.entries()) {
    if (method === "references") {
      for (const token of line.matchAll(word))
        if (matches(token[0])) results.push(row(file, token[0], i, token.index));
      continue;
    }
    const decl = declaration(file, line);
    const name = decl?.[1] || decl?.[2];
    if (/\b(?:class|type|structure|module|interface|record)\s+/i.test(line) && name) owner = name;
    if (method === "implementation") {
      if (query.contract) {
        if (/\.vb$/i.test(file)) {
          const implementsMember = /\bImplements\s+([\w.]+)\.(\w+)/i.exec(line);
          if (name && implementsMember && equal(implementsMember[1].split(".").pop(), query.contract, true) && matches(implementsMember[2]))
            results.push(row(file, name, i, decl.index + decl[0].lastIndexOf(name)));
        } else {
          const indent = line.search(/\S/);
          if (indent >= 0 && indent <= contractIndent) contractIndent = -1;
          const block = /^\s*interface\s+([\w.]+)(?:<[^>]+>)?\s+with\b/.exec(line);
          if (block && block[1].split(".").pop() === query.contract) contractIndent = indent;
          if (contractIndent >= 0 && name && matches(name) && /\bmember\b/.test(line))
            results.push(row(file, name, i, decl.index + decl[0].lastIndexOf(name)));
        }
        continue;
      }
      const base = /\b(?:implements|inherits|interface|inherit)\s+|\b(?:class|struct|record)\s+\w+\s*:\s*/i.exec(
        line
      );
      if (base && !/^\s*(?:public\s+)?interface\s+\w+\s*$/i.test(line)) {
        const rest = line.slice(base.index + base[0].length);
        const token = [...rest.matchAll(word)].find((m) => matches(m[0]));
        if (token) results.push(row(file, token[0], i, base.index + base[0].length + token.index));
      }
      continue;
    }
    if (/\[(?:[\w.]+\.)?(?:Cascading)?Parameter(?:Attribute)?\b/.test(line)) parameter = true;
    if (!name) continue;
    if ((method === "documentSymbol" || matches(name)) && (!query.owner || equal(owner, query.owner, fold)) && (!query.parameter || parameter))
      results.push(row(file, name, i, decl.index + decl[0].lastIndexOf(name)));
    parameter = false;
  }
  return results;
}
function bit(name) {
  let hash = 0;
  for (const c of name.toLowerCase()) hash = Math.imul(hash, 31) + c.charCodeAt(0);
  return hash & 2047;
}
function remember(index, file, value) {
  if (!index.signatures || index.signatures.size >= 16384 || index.signatures.has(file)) return;
  const bits = new Uint8Array(256);
  for (const token of value.matchAll(word)) {
    const n = bit(token[0]);
    bits[n >> 3] |= 1 << (n & 7);
  }
  index.signatures.set(file, bits);
}
async function source(root, file, signal) {
  const full = await resolveFile(root, file, readable);
  return readFile3(full, { encoding: "utf8", signal });
}
async function sourceLocations(ws, index, file, position, method, signal, live, contract) {
  const text = live ?? await source(ws.root, file, signal);
  if (method === "documentSymbol")
    return inFile(file, text, {}, method).map((r) => ({ name: r.label, range: r.range }));
  const query = context(file, text, position);
  if (!query) return [];
  query.fold = /\.vb$/i.test(file);
  if (contract?.length) {
    query.name = contract.at(-1);
    if (contract.length === 2) query.contract = contract[0];
  }
  const needle = bit(query.name);
  const cross = /\.cs$/i.test(file);
  const reference = method === "references";
  const paths = index.paths.filter((f) => {
    if (!readable.test(f) || cross && /\.csx?$/i.test(f)) return false;
    if (f === file || query.component) return true;
    const bits = index.signatures?.get(f);
    return !bits || bits[needle >> 3] & 1 << (needle & 7);
  });
  const scope = query.component && !reference ? paths.filter((f) => /\.razor$/i.test(f) && stem(f) === query.name) : query.owner && !reference ? paths.filter((f) => stem(f) === query.owner) : paths;
  const hits = [];
  const scan = async (files) => {
    for (let i = 0; i < files.length; i += 8) {
      signal?.throwIfAborted();
      const groups = await Promise.all(
        files.slice(i, i + 8).map(async (f) => {
          if (method === "implementation" && !managed.test(f) || cross && !reference && markup.test(f) && !query.component)
            return [];
          const epoch = index.signatures?.epoch;
          const value = f === file ? text : await source(ws.root, f, signal).catch((error) => {
            if (error.code === "ENOENT") return null;
            throw error;
          });
          if (value && f !== file && epoch === index.signatures?.epoch) remember(index, f, value);
          if (!value || !(query.fold || /\.vb$/i.test(f) ? value.toLowerCase().includes(query.name.toLowerCase()) : value.includes(query.name)) && !(query.component && stem(f) === query.name))
            return [];
          return inFile(f, value, query, method);
        })
      );
      for (const group of groups) hits.push(...group);
      if (hits.length > 500) throw Error("More than 500 source matches. Choose a more specific symbol.");
    }
  };
  if (!reference && !query.component && !query.owner && !cross && method === "definition") {
    const local = inFile(file, text, query, method);
    if (local.length) return local;
  }
  if (!reference && !query.owner && !query.component && method === "definition") {
    const named = scope.filter((f) => equal(stem(f), query.name, query.fold || /\.vb$/i.test(f)));
    if (named.length) {
      await scan(named);
      if (hits.length) return hits;
    }
  }
  await scan(scope);
  if (!hits.length && !reference && query.owner)
    await scan(paths.filter((f) => !scope.includes(f) && managed.test(f)));
  return hits;
}

// src/worker/main.mjs
import path7 from "node:path";
import { randomUUID } from "node:crypto";
import { readFile as readFile4, realpath as realpath2, stat as stat2 } from "node:fs/promises";
import { fileURLToPath, pathToFileURL as pathToFileURL2 } from "node:url";

// src/worker/search.mjs
import path5 from "node:path";
import { lstatSync, watch } from "node:fs";
function workspaceIndex(root, onRestore, subscribe = watch) {
  let index, inventorySnapshot, knownSources, restoreTimer, activeRestores = 0;
  const sizes = /* @__PURE__ */ new Map();
  let signatures = /* @__PURE__ */ new Map();
  const assets = /* @__PURE__ */ new Set(), targets = /* @__PURE__ */ new Set();
  function scheduleRestore() {
    clearTimeout(restoreTimer);
    if (activeRestores || !(assets.size || targets.size)) return;
    restoreTimer = setTimeout(() => {
      const changes = { assets: [...assets], targets: [...targets] };
      assets.clear();
      targets.clear();
      onRestore?.(changes);
    }, 500);
  }
  const state = {
    generation: 0,
    membership: 0,
    beginRestore() {
      activeRestores++;
      clearTimeout(restoreTimer);
    },
    endRestore(target) {
      activeRestores--;
      if (target) targets.add(target);
      scheduleRestore();
    },
    owners: /* @__PURE__ */ new Map(),
    invalidate(membership = false) {
      if (membership) {
        state.membership++;
        state.owners.clear();
        knownSources = null;
      }
      state.generation++;
      signatures = /* @__PURE__ */ new Map();
      sizes.clear();
      index = null;
    },
    read(fresh = false) {
      if (!index || fresh) {
        if (fresh) sizes.clear();
        const pending2 = indexWorkspace(root).then((inventory) => {
          if (index !== pending2) return state.read();
          if (inventorySnapshot && inventory.paths.length === inventorySnapshot.paths.length && inventory.paths.every((name, i) => name === inventorySnapshot.paths[i])) {
            inventorySnapshot.signatures = watcher ? signatures : null;
            delete inventorySnapshot.related;
            knownSources ??= new Set(inventory.files);
            return inventorySnapshot;
          }
          if (knownSources && (inventory.files.length !== knownSources.size || inventory.files.some((file) => !knownSources.has(file)) || inventory.projects.length !== inventorySnapshot.projects.length || inventory.solutions.length !== inventorySnapshot.solutions.length)) {
            state.membership++;
            state.generation++;
            state.owners.clear();
          }
          knownSources = new Set(inventory.files);
          inventorySnapshot = { ...inventory, sizes, signatures: watcher ? signatures : null };
          return inventorySnapshot;
        }).catch((error) => {
          if (index === pending2) index = null;
          throw error;
        });
        index = pending2;
      }
      return index;
    },
    close() {
      clearTimeout(restoreTimer);
      watcher?.close();
    }
  };
  let watcher;
  try {
    watcher = subscribe(root, { recursive: true, persistent: false }, (event, name) => {
      if (name && path5.basename(name) === "project.assets.json") {
        assets.add(path5.resolve(root, name));
        scheduleRestore();
        return;
      }
      if (name && /\.nuget\.g\.(props|targets)$/i.test(name)) return;
      if (name && /(?:^|[/\\])(?:\.git|\.orca|bin|obj|node_modules|packages)(?:[/\\]|$)/.test(name)) return;
      if (name && /\.(?:csx?|fs[ix]?|vb|razor|cshtml|a?xaml)$/i.test(name)) {
        signatures.delete(path5.normalize(name));
        signatures.epoch = (signatures.epoch || 0) + 1;
      }
      const source2 = name && /\.csx?$/i.test(name);
      if (source2 && knownSources?.has(path5.normalize(name))) {
        let stillPresent = event === "change";
        if (!stillPresent) {
          try {
            stillPresent = lstatSync(path5.join(root, name), { throwIfNoEntry: false })?.isFile();
          } catch {
          }
        }
        if (stillPresent) {
          sizes.delete(path5.normalize(name));
          state.generation++;
          return;
        }
      }
      const projectChange = !name || /\.(?:csproj|slnx?|props|targets|projitems)$/i.test(name);
      if (projectChange || event === "rename" || source2) {
        const hasProjects = inventorySnapshot?.projects.length || inventorySnapshot?.solutions.length;
        state.invalidate(Boolean(hasProjects && (projectChange || source2 || !path5.extname(name))));
      }
    });
    watcher.on("error", () => {
      watcher.close();
      watcher = null;
      state.invalidate(true);
    });
  } catch {
  }
  state.refreshIfUnwatched = () => {
    if (!watcher) state.invalidate(true);
  };
  return state;
}
function fileRow(file) {
  return { path: file, name: path5.basename(file), detail: path5.dirname(file) };
}
function fileScore({ name, stem: stem2, full }, query) {
  if (name === query || stem2 === query) return 0;
  if (name.startsWith(query)) return 1;
  if (name.includes(query)) return 2;
  if (full.includes(query)) return 3;
  let i = 0;
  for (const char of name) {
    if (query[i] === char && ++i === query.length) return 4;
  }
  return -1;
}
function searchFiles(index, input) {
  const query = input.trim().toLowerCase().replaceAll("\\", "/");
  if (!query) return index.paths.slice(0, 100).sort((a, b) => a.length - b.length).map(fileRow);
  index.searchKeys ??= index.paths.map((file) => {
    const full = file.toLowerCase().replaceAll("\\", "/");
    const name = path5.posix.basename(full);
    return { file, full, name, stem: name.replace(/\.[^.]+$/, "") };
  });
  const previous = index.lastFileSearch;
  const candidates2 = previous && query.startsWith(previous.query) ? previous.matches : index.searchKeys;
  const matches = [], ranked = [];
  for (const entry of candidates2) {
    const score = fileScore(entry, query);
    if (score < 0) continue;
    matches.push(entry);
    ranked.push({ file: entry.file, score });
  }
  index.lastFileSearch = { query, matches };
  return ranked.sort((a, b) => a.score - b.score || a.file.length - b.file.length).slice(0, 100).map(({ file }) => fileRow(file));
}

// src/worker/roslyn.mjs
var import_node = __toESM(require_main(), 1);
import path6 from "node:path";
import { spawn } from "node:child_process";
import { pathToFileURL } from "node:url";
var Roslyn = class {
  constructor(options) {
    this.documents = /* @__PURE__ */ new Map();
    this.pending = 0;
    this.ready = this.start(options).catch((error) => {
      if (!this.closed) {
        this.closed = true;
        this.child?.kill();
        this.rpc?.dispose();
        options.onExit?.(error.message);
      }
      throw error;
    });
    this.ready.catch(() => {
    });
  }
  async start({ root, target, toolDir: toolDir2, log = () => {
  }, onExit = () => {
  }, refresh = () => {
  } }) {
    const host = await roslynHostArgs(toolDir2);
    if (this.closed) throw Error("Roslyn stopped.");
    const uri = pathToFileURL(root).href;
    const folders = [{ uri, name: path6.basename(root) }];
    const solution = /\.slnx?$/i.test(target) ? [path6.join(root, target)] : [];
    const projectRoot = solution.length ? root : path6.dirname(path6.join(root, target));
    if (!solution.length)
      folders[0] = { uri: pathToFileURL(projectRoot).href, name: path6.basename(projectRoot) };
    const child = spawn(
      dotnet(),
      [...host, ...solution],
      {
        cwd: toolDir2,
        stdio: "pipe",
        windowsHide: true
      }
    );
    this.child = child;
    this.rpc = (0, import_node.createMessageConnection)(
      new import_node.StreamMessageReader(child.stdout),
      new import_node.StreamMessageWriter(child.stdin)
    );
    let buffer = "", loadStart, warnings = 0;
    this.rpc.onNotification("window/logMessage", ({ message }) => {
      if (/^csharp-ls: Loading (solution|project)/.test(message)) {
        loadStart = performance.now();
        warnings = 0;
        log("loading workspace");
      } else if (/^csharp-ls: Finished loading/.test(message)) {
        log("workspace loaded" + (loadStart ? " " + Math.round(performance.now() - loadStart) + "ms" : "") + " diagnostics=" + warnings);
      } else if (/msbuildWorkspace.Diagnostics/.test(message)) {
        warnings++;
        if (warnings <= 3) log("MSBuild " + (message.includes("[Failure]") ? "failure" : "warning") + " " + (message.match(/\b(?:MSB|NETSDK|NU)\d{4}\b/)?.[0] || "during workspace load"));
      }
    });
    child.stderr.on("data", (chunk) => {
      const lines = (buffer + chunk).split(/\r?\n/);
      buffer = lines.pop().slice(-512);
      for (const line of lines)
        if (/^orca-nav (missing-analyzers \d+|(?:decompile-fallback|failure) [A-Za-z]+Exception)$/.test(line)) log(line.slice(9));
    });
    const ended = (reason) => {
      if (this.closed) return;
      this.closed = true;
      this.rpc.dispose();
      onExit(reason);
    };
    child.on("error", (e) => ended(e.message));
    child.on("exit", (code, signal) => {
      if (!this.closed) log("Roslyn exited " + (signal || code));
      ended("Roslyn stopped. Check plugin logs and the installed .NET SDK.");
    });
    this.rpc.onError(() => log("Roslyn transport error"));
    this.rpc.onClose(() => ended("Roslyn disconnected."));
    this.rpc.onRequest("workspace/configuration", ({ items }) => items.map(() => ({})));
    this.rpc.onRequest("workspace/workspaceFolders", () => folders);
    for (const method of [
      "client/registerCapability",
      "client/unregisterCapability",
      "window/workDoneProgress/create"
    ])
      this.rpc.onRequest(method, () => null);
    this.rpc.onRequest("workspace/diagnostic/refresh", () => {
      refresh();
      return null;
    });
    this.rpc.listen();
    return this.rpc.sendRequest("initialize", {
      processId: process.pid,
      rootUri: folders[0].uri,
      workspaceFolders: folders,
      capabilities: {
        general: { positionEncodings: ["utf-16"] },
        workspace: { configuration: true, workspaceFolders: true },
        textDocument: {
          documentSymbol: { hierarchicalDocumentSymbolSupport: true }
        }
      }
    }).then(({ capabilities }) => {
      this.tokenLegend = capabilities.semanticTokensProvider?.legend?.tokenTypes || [];
      return this.rpc.sendNotification("initialized", {});
    });
  }
  async sync(uri, text) {
    await this.ready;
    const prev = this.documents.get(uri);
    if (prev?.text === text) return;
    const version = (prev?.version || 0) + 1;
    this.documents.set(uri, { version, text });
    const textDocument = { uri, version };
    if (!prev)
      await this.rpc.sendNotification("textDocument/didOpen", {
        textDocument: { ...textDocument, languageId: "csharp", text }
      });
    else
      await this.rpc.sendNotification("textDocument/didChange", { textDocument, contentChanges: [{ text }] });
  }
  async closeDocument(uri) {
    if (!this.closed && this.documents.delete(uri))
      await this.rpc.sendNotification("textDocument/didClose", { textDocument: { uri } });
  }
  async request(method, uri, params, signal) {
    return this.sendRequest("textDocument/" + method, { ...params, textDocument: { uri } }, signal);
  }
  async sendRequest(method, params, signal) {
    await this.ready;
    signal?.throwIfAborted();
    const source2 = new import_node.CancellationTokenSource();
    const cancel = () => source2.cancel();
    signal?.addEventListener("abort", cancel, { once: true });
    this.pending++;
    try {
      return await this.rpc.sendRequest(method, params, source2.token);
    } finally {
      signal?.removeEventListener("abort", cancel);
      this.pending--;
      source2.dispose();
    }
  }
  stop() {
    this.closed = true;
    this.child?.kill();
    this.rpc?.dispose();
  }
};

// src/worker/main.mjs
var navigation = /* @__PURE__ */ new Set(["definition", "implementation", "references"]);
var methods = /* @__PURE__ */ new Set([...navigation, "semanticTokens/range", "documentSymbol"]);
var toolDir = fileURLToPath(new URL("./server/", import.meta.url));
var shutdown;
function createWorker(orca, serverDir = toolDir, startServer = (options) => new Roslyn(options)) {
  const log = (message) => orca.log?.("[navigation] " + message);
  const elapsed = (start) => Math.round(performance.now() - start) + "ms";
  function failure(error) {
    if (error?.name === "AbortError") return "cancelled";
    const kind = /Internal error: ([A-Za-z]+Exception)\b/.exec(error?.message)?.[1];
    return kind || (Number.isInteger(error?.code) ? "rpc " + error.code : "failed");
  }
  const passive = /* @__PURE__ */ new Map(), readers = /* @__PURE__ */ new Map(), tabs = /* @__PURE__ */ new Map(), previews = /* @__PURE__ */ new Map(), editorRoutes = /* @__PURE__ */ new Map(), servers = /* @__PURE__ */ new Map(), choices = /* @__PURE__ */ new Map(), jumps = /* @__PURE__ */ new Map();
  const indexes = /* @__PURE__ */ new Map(), preparing = /* @__PURE__ */ new Map(), searches = /* @__PURE__ */ new Map(), lastTargets = /* @__PURE__ */ new Map();
  function indexFor(ws) {
    if (!indexes.has(ws.root)) {
      indexes.set(ws.root, workspaceIndex(ws.root, (changes) => {
        refreshRestored(ws, changes).catch((error) => log("workspace " + failure(error)));
      }));
    }
    return indexes.get(ws.root);
  }
  let stopped = false;
  const key = (...parts) => JSON.stringify(parts);
  function post(tab, event, data) {
    const route = editorRoutes.get(tab.id);
    orca.panels.post(
      event,
      route ? { ...data, editorInstance: route.instance } : data,
      { panel: route?.panel ?? tab.id }
    );
  }
  async function workspace(workspaceId) {
    const id = workspaceId ?? (await orca.host.call("workspace.readContext"))?.workspaceId;
    const { workspaces } = await orca.host.call("workspace.list");
    const ws = workspaces.find((w) => w.id === id);
    if (!ws || ws.hostId && ws.hostId !== "local")
      throw Error("Open a local Orca workspace to connect Roslyn.");
    return { id: ws.id, name: ws.name, root: await realpath2(ws.path) };
  }
  async function refreshRestored(ws, { assets, targets }) {
    if (stopped) return;
    const sessions = [...servers].filter(([, server]) => server.root === ws.root);
    if (!sessions.length) return;
    const inputs = /* @__PURE__ */ new Map();
    function graph(target) {
      if (!inputs.has(target)) inputs.set(target, restoreInputs(ws.root, target, serverDir));
      return inputs.get(target);
    }
    const changed = new Set(assets);
    let unknownTarget = false;
    if (!changed.size) {
      for (const target of targets) {
        try {
          for (const asset of await graph(target)) changed.add(asset);
        } catch (error) {
          unknownTarget = true;
          log("workspace " + failure(error));
        }
      }
    }
    await Promise.all(sessions.map(async ([group, server]) => {
      let affected = unknownTarget || targets.includes(server.target);
      if (!affected) {
        try {
          server.restoreInputs ??= graph(server.target);
          affected = (await server.restoreInputs).some((file) => changed.has(file));
        } catch (error) {
          log("workspace " + failure(error));
          affected = true;
        }
      }
      if (!affected || stopped || servers.get(group) !== server || server.restored) return;
      server.restored = true;
      for (const tab of tabs.values()) if (tab.group === group) post(tab, "refresh", {});
    }));
  }
  function takeJump(tab) {
    const id = key(tab.ws.id, tab.file), jump = jumps.get(id);
    jumps.delete(id);
    return jump?.expires > Date.now() ? jump.range : null;
  }
  function resetIdle(group, server) {
    clearTimeout(server.suspendTimer);
    server.suspendTimer = setTimeout(() => {
      if (servers.get(group) !== server) return;
      if (server.pending || [...searches.values()].some((s) => s.page?.server === server)) return resetIdle(group, server);
      servers.delete(group);
      clearTimeout(server.idleTimer);
      log("idle shutdown");
      server.stop();
      for (const tab of tabs.values()) if (tab.group === group) {
        tabs.delete(tab.id);
        clearTimeout(tab.expiry);
        post(tab, "idle", {});
      }
    }, 12e4);
    server.suspendTimer.unref();
  }
  async function service(tab) {
    const { group } = tab;
    const { membership } = indexFor(tab.ws);
    let server = servers.get(group);
    if (server && (server.membership !== membership || server.restored)) {
      servers.delete(group);
      clearTimeout(server.idleTimer);
      clearTimeout(server.suspendTimer);
      server.stop();
      server = null;
    }
    if (!server) {
      const started = performance.now();
      log("starting Roslyn " + (/\.slnx?$/i.test(tab.target) ? "solution" : "project"));
      server = startServer({
        root: tab.ws.root,
        target: tab.target,
        toolDir: serverDir,
        log,
        refresh: () => {
          for (const t of tabs.values()) if (t.group === group) post(t, "refresh", {});
        },
        onExit: (reason) => {
          if (servers.get(group) !== server) return;
          servers.delete(group);
          clearTimeout(server.suspendTimer);
          for (const t of tabs.values())
            if (t.group === group) post(t, "disconnected", { reason: reason.slice(-500) });
        }
      });
      server.ready?.then(() => log("Roslyn initialized " + elapsed(started)), (error) => log("Roslyn startup " + failure(error)));
      server.membership = membership;
      server.target = tab.target;
      server.root = tab.ws.root;
      servers.set(group, server);
      server.replay = Promise.all(
        [...tabs.values()].filter((t) => t.group === group && t.text !== void 0).map((t) => server.sync(t.uri, t.text))
      );
    }
    clearTimeout(server.idleTimer);
    await Promise.all([server.ready, server.replay]);
    if (servers.get(group) === server) resetIdle(group, server);
    return server;
  }
  function retireWhenIdle(group, server) {
    const idle = () => servers.get(group) === server && ![...searches.values()].some((session) => session.page?.server === server) && ![...tabs.values(), ...previews.values()].some((tab) => tab.group === group);
    if (!server || !idle()) return;
    clearTimeout(server.idleTimer);
    server.idleTimer = setTimeout(() => {
      if (!idle()) return;
      servers.delete(group);
      clearTimeout(server.suspendTimer);
      server.stop();
    }, 3e4);
    server.idleTimer.unref();
  }
  function releasePreview(id) {
    const preview = previews.get(id);
    if (!preview) return;
    clearTimeout(preview.expiry);
    previews.delete(id);
    retireWhenIdle(preview.group, servers.get(preview.group));
  }
  async function release(id, clearChoice = true) {
    if (clearChoice) choices.delete(id);
    preparing.get(id)?.abort();
    releasePreview(id);
    const tab = tabs.get(id);
    if (!tab) return;
    clearTimeout(tab.expiry);
    tabs.delete(id);
    const server = servers.get(tab.group);
    await server?.closeDocument(tab.uri);
    retireWhenIdle(tab.group, server);
  }
  function location(ws, item) {
    const uri = item?.uri || item?.targetUri;
    const range = item?.targetSelectionRange || item?.range;
    if (!uri?.startsWith("file:") || !range) return null;
    const file = fileURLToPath(uri);
    if (!inside(ws.root, file) || !/\.csx?$/i.test(file)) return null;
    return { path: path7.relative(ws.root, file), range, ...item.label ? { label: item.label } : {} };
  }
  async function workspaceLocations(ws, result, signal) {
    const rows = [result || []].flat().map((item) => location(ws, item)).filter(Boolean);
    const paths = [...new Set(rows.map((row2) => row2.path))];
    const safe = /* @__PURE__ */ new Map();
    for (let i = 0; i < paths.length; i += 32) {
      signal?.throwIfAborted();
      await Promise.all(
        paths.slice(i, i + 32).map(async (rel) => {
          const file = await resolveFile(ws.root, rel, readable).catch(() => null);
          if (file) safe.set(rel, path7.relative(ws.root, file));
        })
      );
    }
    return rows.filter((row2) => safe.has(row2.path)).map((row2) => ({ ...row2, path: safe.get(row2.path) }));
  }
  const register = (name, fn) => orca.panels.handle(name, async (input, { panel, signal }) => {
    const start = performance.now();
    const action = (name === "feature" || name === "sourceFeature") && methods.has(input?.method) ? input.method : name;
    try {
      const perDocument = panel.surface === "editor" && panel.documentId;
      const id = perDocument ? key(panel.id, panel.documentId) : panel.id;
      if (perDocument && input?.editorInstance)
        editorRoutes.set(id, { panel: panel.id, instance: input.editorInstance });
      const value = await fn(input || {}, id, signal, panel);
      if (name === "close") editorRoutes.delete(id);
      if (navigation.has(action) || ["prepare", "open", "search", "documentSymbol", "restore"].includes(action) || action === "semanticTokens/range" && performance.now() - start > 500) {
        const count = Array.isArray(value) ? " results=" + value.length : value?.transfer ? " chunked" : "";
        log(action + " " + elapsed(start) + count);
      }
      return { value: value ?? null };
    } catch (e) {
      log(action + " " + elapsed(start) + " " + failure(e));
      return { error: e.message || String(e), ...e.code === "unbound" ? { code: e.code } : {} };
    }
  });
  async function ownerFor(ws, index, file, signal, preferred) {
    const jump = jumps.get(key(ws.id, file));
    const hint = jump?.expires > Date.now() ? jump : preferred;
    const cache = indexFor(ws);
    const membership = cache.membership;
    if (hint?.owner && hint.membership === membership) return hint.owner;
    const project = hint?.project;
    const target = hint?.target;
    const cacheKey = key(file, project, target);
    if (cache.owners.has(cacheKey)) return cache.owners.get(cacheKey);
    const group = key(ws.id, target);
    const loaded = !project && target && index.solutions.includes(target) && servers.get(group);
    if (loaded && loaded.root === ws.root && loaded.membership === membership && !loaded.restored && !loaded.closed) {
      const matches = await loaded.sendRequest("orca/documentOwner", { file }, signal).catch(() => null);
      signal?.throwIfAborted();
      if (matches?.length === 1 && servers.get(group) === loaded && !loaded.restored && cache.membership === membership) {
        const match = matches[0];
        const relative = path7.relative(ws.root, match.project);
        if (index.projects.includes(relative) && inside(path7.dirname(match.project), file))
          return { project: relative, target, display: match.display };
      }
    }
    const owner = await findProjectTarget(
      ws.root,
      index,
      path7.relative(ws.root, file),
      { toolDir: serverDir, project, target, signal }
    );
    if (owner && membership === cache.membership) cache.owners.set(cacheKey, owner);
    return owner;
  }
  function documentIdentity(panel) {
    const identity = panel.surface === "editor" && panel.document;
    if (!identity) return null;
    if (!identity.workspaceId || !identity.path || identity.hostId && identity.hostId !== "local")
      throw Error("Open a local workspace file to connect Roslyn.");
    return identity;
  }
  register("reader", async (_, id, signal, panel) => {
    const identity = documentIdentity(panel);
    if (!identity) return { pending: [...jumps.values()].some((j) => j.expires > Date.now()) };
    const ws = await workspace(identity.workspaceId);
    const file = await resolveFile(ws.root, identity.path, readable);
    const reader = { ws, file, path: path7.relative(ws.root, file), id };
    const pending2 = jumps.get(key(ws.id, file));
    if (/\.csx?$/i.test(file)) {
      passive.set(id, reader);
      return { path: reader.path, pending: pending2?.expires > Date.now() };
    }
    readers.set(id, reader);
    return { path: reader.path, workspaceId: ws.id, range: takeJump(reader) };
  });
  register("sourceFeature", async ({ method, params }, id, signal) => {
    const reader = readers.get(id);
    if (!reader || !navigation.has(method) && method !== "documentSymbol") throw Error("Reopen the source file.");
    const { ws } = reader;
    const current = await workspace(ws.id);
    if (current.root !== ws.root) throw Error("Workspace changed.");
    const index = await indexFor(ws).read();
    const rows = await sourceLocations(ws, index, reader.path, params.position, method, signal);
    if (method === "references") for (const row2 of rows) row2.label += " \xB7 source candidate";
    if (readers.get(id) !== reader) return null;
    const json = JSON.stringify(rows);
    if (Buffer.byteLength(json) <= 2e5) return rows;
    const token = randomUUID();
    reader.responses ??= /* @__PURE__ */ new Map();
    reader.responses.set(method, { token, json });
    return { transfer: token, length: json.length };
  });
  register("prepare", async ({ warm = true, background = false, ...input }, id, signal, panel) => {
    if (!input.hash || !input.bytes && !documentIdentity(panel)) return;
    const previousTab = tabs.get(id);
    preparing.get(id)?.abort();
    releasePreview(id);
    const controller = new AbortController();
    preparing.set(id, controller);
    signal = signal ? AbortSignal.any([signal, controller.signal]) : controller.signal;
    const cancelled = () => signal.aborted || stopped;
    let group, server;
    try {
      const identity = documentIdentity(panel);
      const ws = await workspace(identity?.workspaceId);
      const cache = indexFor(ws);
      cache.refreshIfUnwatched();
      const { generation, membership } = cache;
      const index = await cache.read(!identity);
      if (cancelled()) return;
      let relative = identity?.path;
      if (!identity) {
        const matches = (await candidates(ws.root, index, input)).filter((row2) => row2.matches);
        if (background && matches.length > 1) return { ambiguous: true };
        if (matches.length !== 1) return;
        relative = matches[0].path;
      }
      if (!/\.cs$/i.test(relative)) return;
      const file = await resolveFile(ws.root, relative, /\.cs$/i);
      const pending2 = jumps.get(key(ws.id, file));
      if (pending2?.range && pending2.expires > Date.now())
        post({ id }, "destination", { hash: input.hash, range: pending2.range });
      const owner = await ownerFor(ws, index, file, signal);
      if (!owner || cancelled()) return;
      group = key(ws.id, owner.target);
      if (warm) {
        server = await service({ ws, target: owner.target, group });
        if (servers.get(group) !== server) return;
      }
      if (cancelled() || tabs.get(id) !== previousTab) return;
      const preview = { ws, group, file, owner, generation, membership, hint: input, identity };
      previews.set(id, preview);
      expireLease(id, preview);
      return true;
    } finally {
      if (preparing.get(id) === controller) preparing.delete(id);
      retireWhenIdle(group, server);
    }
  });
  register("files", async (input, id) => {
    let choice = choices.get(id);
    if (!choice || input.reset) {
      const ws2 = await workspace();
      const cache = indexFor(ws2);
      const hint = input.reset && input.hash && !input.query ? input : null;
      choice = {
        ws: ws2,
        hint,
        generation: cache.generation,
        membership: cache.membership,
        index: await cache.read(Boolean(hint))
      };
      choices.set(id, choice);
    }
    const { ws, index } = choice;
    const suggested = [...jumps.entries()].filter(([, j]) => j.expires > Date.now() && j.workspaceId === ws.id).reverse().map(([, j]) => j.path);
    const files = await candidates(ws.root, index, input, suggested);
    if (choice.hint && input.reset && !input.query) {
      const matches = files.filter((row2) => row2.matches);
      if (matches.length === 1) choice.unique = matches[0].path;
    }
    return { workspace: ws.name, files, suggested };
  });
  register("openCandidate", async ({ path: rel }, id) => {
    const choice = choices.get(id);
    if (!choice?.index.files.includes(rel)) throw Error("Refresh the workspace file list.");
    await openFile(choice.ws, rel, null);
  });
  register("targets", async ({ path: rel }, id, signal) => {
    const choice = choices.get(id);
    if (!choice) throw Error("Refresh the workspace file list.");
    const lookup = choice.lookup = /* @__PURE__ */ Symbol();
    choice.owner = null;
    const file = await resolveFile(choice.ws.root, rel, /\.cs$/i);
    const owner = await ownerFor(choice.ws, choice.index, file, signal);
    if (signal?.aborted || choices.get(id) !== choice || lookup !== choice.lookup)
      throw Error("Project lookup cancelled.");
    choice.file = file;
    choice.owner = owner;
    return owner ? [owner.target] : [];
  });
  register("autoBind", ({ hash }, id, signal, panel) => verifiedBind(id, previews, hash, signal, documentIdentity(panel)));
  async function verifiedBind(id, pending2, hash, signal, identity) {
    const choice = pending2.get(id);
    if (!choice?.owner || choice.hint?.hash !== hash) return null;
    if (identity?.path !== choice.identity?.path || identity?.workspaceId !== choice.identity?.workspaceId) return null;
    const ws = await workspace(identity?.workspaceId);
    if (ws.id !== choice.ws.id || ws.root !== choice.ws.root) return null;
    const cache = indexFor(ws);
    if (cache.generation !== choice.generation) {
      const generation = cache.generation;
      const index = await cache.read(!identity);
      if (identity) {
        if (await resolveFile(ws.root, identity.path, /\.cs$/i) !== choice.file) return null;
      } else {
        const matches = (await candidates(ws.root, index, choice.hint)).filter((row2) => row2.matches);
        if (matches.length !== 1 || path7.resolve(ws.root, matches[0].path) !== choice.file) return null;
      }
      if (cache.membership !== choice.membership) {
        choice.owner = await ownerFor(ws, index, choice.file, signal);
        if (!choice.owner) return null;
      }
      if (cache.generation !== generation) return { retry: true };
    }
    if (pending2.get(id) !== choice || signal?.aborted) return null;
    return bind(id, choice.owner.target, choice);
  }
  register("bind", async ({ target, hash }, id, signal) => {
    const choice = choices.get(id);
    if (!hash) return bind(id, target, choice);
    if (choice?.unique && path7.resolve(choice.ws.root, choice.unique) === choice.file) {
      const result = await verifiedBind(id, choices, hash, signal);
      if (result?.target) return result;
    }
    throw Error("The workspace changed. Try navigation again.");
  });
  async function bind(id, target, choice) {
    if (!choice?.owner || choice.owner.target !== target) throw Error("Refresh the current file connection.");
    const { ws, file } = choice;
    await release(id);
    if ([...tabs.values()].some((t) => t.ws.id === ws.id && t.file === file))
      throw Error("This file is already connected in another C# tab.");
    const membership = indexFor(ws).membership;
    const jump = jumps.get(key(ws.id, file));
    const owner = jump?.owner && jump.expires > Date.now() && jump.membership === membership ? jump.owner : choice.owner;
    const tab = {
      id,
      ws,
      file,
      project: owner.project,
      target: owner.target,
      group: key(ws.id, owner.target),
      uri: pathToFileURL2(file).href,
      revision: -1,
      membership
    };
    tabs.set(id, tab);
    lastTargets.set(ws.id, owner.target);
    return { workspaceId: ws.id, path: path7.relative(ws.root, file), ...owner, range: takeJump(tab) };
  }
  function binding(id) {
    const tab = tabs.get(id);
    if (!tab) throw Object.assign(Error("Reconnect this file to its workspace."), { code: "unbound" });
    return tab;
  }
  async function applyOwner(tab, owner, generation) {
    if (owner.target !== tab.target) {
      const previous = tab.group, server = servers.get(previous);
      await server?.closeDocument(tab.uri);
      tab.target = owner.target;
      tab.group = key(tab.ws.id, owner.target);
      retireWhenIdle(previous, server);
      if (tab.text !== void 0) await (await service(tab)).sync(tab.uri, tab.text);
    }
    tab.project = owner.project;
    tab.membership = generation;
    lastTargets.set(tab.ws.id, owner.target);
    post(tab, "scope", { ...owner, path: path7.relative(tab.ws.root, tab.file) });
  }
  async function checkMembership(tab) {
    const cache = indexFor(tab.ws);
    if (tab.membership === cache.membership) return;
    if (tab.checking) return tab.checking;
    const generation = cache.membership;
    tab.checking = (async () => {
      const index = await cache.read();
      const previous = index.projects.includes(tab.project) ? await ownerFor(tab.ws, index, tab.file, void 0, { project: tab.project, target: tab.target }) : null;
      const owner = previous ?? await ownerFor(tab.ws, index, tab.file);
      if (tabs.get(tab.id) !== tab) throw Error("The active file changed.");
      if (!owner) throw Error("No C# project contains " + path7.relative(tab.ws.root, tab.file));
      await applyOwner(tab, owner, generation);
    })();
    try {
      await tab.checking;
    } finally {
      tab.checking = null;
    }
  }
  register("sync", async ({ revision, text, part, last, connection }, id, signal, panel) => {
    let resumed;
    if (!tabs.has(id) && part === 0 && connection?.workspaceId) {
      const identity = documentIdentity(panel);
      if (identity && (identity.workspaceId !== connection.workspaceId || identity.path !== connection.path))
        throw Error("The active document changed. Reconnect this file.");
      const ws = await workspace(connection.workspaceId);
      const file = await resolveFile(ws.root, connection.path, /\.cs$/i);
      const index = await indexFor(ws).read();
      const options = { toolDir: serverDir, target: connection.target, signal };
      const previous = index.projects.includes(connection.project) ? await findProjectTarget(ws.root, index, connection.path, { ...options, project: connection.project }) : null;
      const owner = previous ?? await findProjectTarget(ws.root, index, connection.path, options);
      signal?.throwIfAborted();
      if (!owner) throw Error("No C# project contains " + connection.path);
      resumed = await bind(id, owner.target, { ws, file, owner });
    }
    const tab = binding(id);
    if (revision < tab.revision) return;
    if (part === 0) tab.buffer = { revision, chunks: [] };
    if (tab.buffer?.revision !== revision || part !== tab.buffer.chunks.length)
      throw Error("Retry document synchronization.");
    tab.buffer.chunks.push(text);
    if (!last) return resumed;
    tab.text = tab.buffer.chunks.join("");
    tab.buffer = null;
    tab.revision = revision;
    await checkMembership(tab);
    const server = await service(tab);
    await server.sync(tab.uri, tab.text);
    return resumed;
  });
  register("feature", async ({ method, params, revision }, id, signal) => {
    const tab = binding(id);
    if (!methods.has(method)) throw Error("Unknown C# editor action.");
    if (revision !== tab.revision) return null;
    await checkMembership(tab);
    const server = await service(tab);
    const { preferExternal, ...request } = params;
    const lookup = { textDocument: { uri: tab.uri }, position: params.position };
    const external = method === "definition" || method === "implementation" && preferExternal ? await server.sendRequest("orca/externalDefinition", { ...lookup, metadataOnly: true }, signal) : null;
    if (revision !== tab.revision || tabs.get(id) !== tab) return null;
    let result;
    if (external) {
      log(external.title.includes("Decompiled") ? "framework decompiled" : "external metadata");
      result = [{ path: external.title, range: external.range, source: external.source }];
    } else if (method === "references") {
      result = await server.sendRequest("orca/references", { ...lookup, context: params.context ?? { includeDeclaration: true } }, signal);
    } else {
      result = await server.request(method, tab.uri, request, signal);
    }
    if (revision !== tab.revision || tabs.get(id) !== tab) return null;
    if (method === "semanticTokens/range" && result)
      result = { data: result.data, legend: server.tokenLegend };
    if (navigation.has(method) && !external) {
      result = await workspaceLocations(tab.ws, result, signal);
      if (method !== "definition" || !result.length) {
        const index = await indexFor(tab.ws).read();
        index.related ??= { paths: index.paths.filter((f) => readable.test(f) && !/\.csx?$/i.test(f)), signatures: index.signatures };
        const contract = method === "implementation" && index.related.paths.some((p) => /\.(fs[ix]?|vb)$/i.test(p)) ? await server.sendRequest("orca/contract", { textDocument: { uri: tab.uri }, position: params.position }, signal) : null;
        if (index.related.paths.length && (method !== "implementation" || contract?.length)) {
          const other = await sourceLocations(tab.ws, index.related, path7.relative(tab.ws.root, tab.file), params.position, method, signal, tab.text, contract);
          if (tabs.get(id) !== tab || tab.revision !== revision) return null;
          result.push(...other.map((r) => ({ ...r, label: r.label + " \xB7 source candidate" })));
        }
      }
      if (method === "definition" && !result.length) {
        const document = await server.sendRequest("orca/externalDefinition", { textDocument: { uri: tab.uri }, position: params.position }, signal);
        if (tabs.get(id) !== tab || tab.revision !== revision) return null;
        if (document) result = [{ path: document.title, range: document.range, source: document.source }];
      }
    }
    const json = JSON.stringify(result ?? null);
    if (Buffer.byteLength(json) <= 2e5) return result;
    const token = randomUUID();
    tab.responses ??= /* @__PURE__ */ new Map();
    tab.responses.set(method, { token, json });
    return { transfer: token, length: json.length };
  });
  register("preview", async ({ path: rel, range }, id, signal) => {
    const tab = readers.get(id) || binding(id);
    const file = await resolveFile(tab.ws.root, rel, readable);
    const live = servers.get(tab.group)?.documents.get(pathToFileURL2(file).href);
    const info = live || await stat2(file);
    const version = live ? "live:" + live.version : "disk:" + info.mtimeMs + ":" + info.size;
    if (tab.preview?.file !== file || tab.preview.version !== version) {
      const text = live?.text ?? await readFile4(file, { encoding: "utf8", signal });
      tab.preview = { file, version, lines: text.split(/\r?\n/) };
    }
    const firstLine = Math.max(0, range.start.line - 3);
    const offsets = [];
    const lines = tab.preview.lines.slice(firstLine, range.start.line + 4).map((text, i) => {
      const column = firstLine + i === range.start.line ? range.start.character : 0;
      const start = text.length > 4e3 ? Math.max(0, column - 200) : 0;
      offsets.push(start);
      return text.slice(start, start + 4e3);
    });
    return { firstLine, lines, offsets };
  });
  function releaseSymbolPage(page) {
    if (!page || page.server.closed) return;
    page.server.sendRequest("orca/releaseSymbolPage", { token: page.token }).catch((error) => {
      if (!page.server.closed) log("workspace " + failure(error));
    });
    retireWhenIdle(page.group, page.server);
  }
  function resetSearch(session) {
    const page = session.page;
    session.page = null;
    session.sequence = /* @__PURE__ */ Symbol();
    releaseSymbolPage(page);
  }
  function endSearch(id) {
    const session = searches.get(id);
    if (session) resetSearch(session);
    searches.delete(id);
  }
  register("endSearch", ({ token }, id) => {
    if (searches.get(id)?.token === token) endSearch(id);
  });
  register("startSearch", async (_, id) => {
    const ws = await workspace();
    const cache = indexFor(ws);
    cache.refreshIfUnwatched();
    const index = await cache.read();
    const tab = tabs.get(id);
    if (tab?.ws.id === ws.id) await checkMembership(tab);
    const target = tab?.ws.id === ws.id && tab.target || lastTargets.get(ws.id) || index.solutions.length === 1 && index.solutions[0] || index.projects.length === 1 && index.projects[0] || null;
    const session = { ws, target, token: randomUUID() };
    endSearch(id);
    searches.set(id, session);
    return { token: session.token, workspace: ws.name, target };
  });
  register("search", async ({ token, query, offset = 0 }, id, signal) => {
    const session = searches.get(id);
    if (session?.token !== token) throw Error("Open Quick Open again.");
    const { ws } = session;
    if (!offset) resetSearch(session);
    if (!query.startsWith("#")) return { rows: searchFiles(await indexFor(ws).read(), query) };
    const pattern = query.slice(1).trim();
    const sourceReader = readers.get(id);
    if (sourceReader && sourceReader.ws.id === ws.id) {
      const symbols = await sourceLocations(ws, await indexFor(ws).read(), sourceReader.path, null, "documentSymbol", signal);
      return { rows: symbols.filter((s) => s.name.toLowerCase().includes(pattern.toLowerCase())).slice(0, 100).map((s) => ({ ...s, path: sourceReader.path, detail: sourceReader.path })), target: sourceReader.path };
    }
    const tab = tabs.get(id);
    session.target ||= tab?.ws.id === ws.id && tab.target || lastTargets.get(ws.id);
    const target = session.target;
    if (!pattern || !target) return { rows: [], target: target || null };
    if (offset && (session.page?.pattern !== pattern || session.page.server.closed))
      throw Error("Search changed. Run the query again.");
    const sequence = session.sequence;
    const group = key(ws.id, target);
    const page = offset ? session.page : { token: randomUUID(), pattern, group, server: await service({ ws, target, group }) };
    try {
      const result = await page.server.sendRequest("orca/workspaceSymbolPage", {
        query: pattern,
        root: ws.root,
        offset,
        token: page.token
      }, signal);
      if (!offset && result.more) {
        if (searches.get(id) === session && session.sequence === sequence && !signal?.aborted) session.page = page;
        else releaseSymbolPage(page);
      }
      const rows = [];
      for (const symbol of result.rows) {
        const loc = location(ws, symbol.location);
        if (loc) rows.push({ ...loc, name: symbol.name, kind: symbol.kind, detail: symbol.containerName || "" });
      }
      return { rows, target, more: result.more };
    } catch (error) {
      if (!offset) releaseSymbolPage(page);
      throw error;
    } finally {
      retireWhenIdle(group, page.server);
    }
  });
  register("openSearch", async ({ token, path: rel, range }, id) => {
    const session = searches.get(id);
    if (session?.token !== token) throw Error("Open Quick Open again.");
    const ws = await workspace();
    if (ws.root !== session.ws.root || ws.id !== session.ws.id) throw Error("The active workspace changed.");
    if (readable.test(rel)) return openFile(ws, rel, range, { target: session.target });
    await resolveFile(ws.root, rel, /./);
    await orca.host.call("editor.open", { workspaceId: ws.id, path: rel });
  });
  register("resultPart", ({ method, token, offset }, id) => {
    const tab = readers.get(id) || binding(id);
    const response = tab.responses?.get(method);
    if (!response || response.token !== token) return null;
    const part = response.json.slice(offset, offset + 24e3);
    if (offset + part.length >= response.json.length) tab.responses.delete(method);
    return part;
  });
  async function openFile(ws, rel, range, context2) {
    const file = await resolveFile(ws.root, rel, readable);
    for (const [k2, j] of jumps) if (j.expires <= Date.now()) jumps.delete(k2);
    const k = key(ws.id, file);
    jumps.delete(k);
    const jump = { workspaceId: ws.id, path: rel, ...context2, range, expires: Date.now() + 12e4 };
    jumps.set(k, jump);
    try {
      await orca.host.call("editor.open", { workspaceId: ws.id, path: rel });
    } catch (e) {
      if (jumps.get(k) === jump) jumps.delete(k);
      throw e;
    }
    const dest = [...tabs.values(), ...readers.values(), ...passive.values()].find((t) => t.ws.id === ws.id && t.file === file);
    if (dest && jumps.get(k) === jump) {
      if (jump.owner && jump.membership === indexFor(ws).membership && (dest.project !== jump.owner.project || dest.target !== jump.owner.target)) {
        await applyOwner(dest, jump.owner, jump.membership);
        post(dest, "refresh", {});
      }
      const selection = takeJump(dest);
      if (selection) post(dest, "reveal", { range: selection });
    }
  }
  register("open", ({ path: rel, range }, id) => {
    const tab = readers.get(id) || binding(id);
    return openFile(tab.ws, rel, range, { target: tab.target });
  });
  function expireLease(id, tab) {
    tab.expiry = setTimeout(() => {
      if (previews.get(id) === tab) releasePreview(id);
      else if (tabs.get(id) === tab) release(id, false).catch((e) => log("release " + failure(e)));
    }, 1e4);
    tab.expiry.unref();
  }
  register("lease", async (_, id, signal) => {
    const tab = previews.get(id) || binding(id);
    clearTimeout(tab.expiry);
    const token = tab.lease = /* @__PURE__ */ Symbol();
    await new Promise((resolve) => {
      const finish = () => {
        clearTimeout(timer);
        signal.removeEventListener("abort", finish);
        resolve();
      };
      const timer = setTimeout(finish, 4e4);
      signal.addEventListener("abort", finish, { once: true });
      if (signal.aborted) finish();
    });
    if ((tabs.get(id) || previews.get(id)) === tab && tab.lease === token) expireLease(id, tab);
    return true;
  });
  register("close", (_, id) => {
    passive.delete(id);
    readers.delete(id);
    endSearch(id);
    return release(id);
  });
  return () => {
    stopped = true;
    for (const task of preparing.values()) task.abort();
    for (const cache of indexes.values()) cache.close();
    for (const server of servers.values()) {
      clearTimeout(server.idleTimer);
      clearTimeout(server.suspendTimer);
      server.stop();
    }
    servers.clear();
    for (const tab of [...tabs.values(), ...previews.values()]) clearTimeout(tab.expiry);
    passive.clear();
    readers.clear();
    tabs.clear();
    previews.clear();
  };
}
function activate(orca) {
  shutdown = createWorker(orca);
}
function deactivate() {
  shutdown?.();
}
export {
  Roslyn,
  createWorker,
  deactivate,
  activate as default
};
/*! Bundled license information:

@noble/hashes/esm/utils.js:
  (*! noble-hashes - MIT License (c) 2022 Paul Miller (paulmillr.com) *)
*/
