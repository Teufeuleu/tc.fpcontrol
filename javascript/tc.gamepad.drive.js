/* SPDX-License-Identifier: GPL-3.0-or-later */
/*
tc.gamepad.drive - conditions gamepad sticks / triggers / shoulder buttons into messages for
[tc.fpcontrol] / [jit.anim.drive] (or anything else).

Inlet: [gamepad] messages (axis_left_x, button_left_shoulder...) or generic inputs
  (lstick x y, rstick x y, triggers l r, shoulders l r, lclick 0/1, rclick 0/1), attributes,
  dictionary / read / export / dump / bang.
Outlet 0: mapped messages (default: `move x elev z`, `turn pitch yaw 0`).
Outlet 1: input messages that aren't used (unmapped controls, buttons, dpad...).
Outlet 2: `dictionary <name>` with the current mapping and preferences (on bang / dump).

PIPELINE (per input message)
1. layout southpaw swaps left and right sticks (and stick clicks) as they come in.
2. invert_look inverts the rstick Y input.
3. Sticks: scaled radial dead zone (https://github.com/Minimuino/thumbstick-deadzones), response
   curve on the magnitude, clip each component to [-1, 1], times sensitivity, times boost while the
   stick is clicked.
   Triggers / shoulders (1D): the strongest side wins, left negative, right positive, each side
   times its sensitivity.
4. Mapping: each control writes its components into a message (see MAPPING). Controls sharing a
   message name are summed into a single message, sent only if its value changed.
Preferences only affect the next inputs: changing them sends nothing.

MAPPING (attributes lstick_map, rstick_map, triggers_map, shoulders_map)
  <message> <axes> | none
  Sticks take two axes (stick X, stick Y), 1D controls one (optional).
  Axes: x y z -x -y -z -> component of a 3-value message (negated with -),
        v -v           -> single value message,
        _              -> component not used.
  A 1D control without axis is a single value message: `triggers_map zoom` -> `zoom 0.3`.
  A message is either 3 values or a single value: mixing both for the same name is an error.
  Changing the mapping sends nothing: zeroing a receiver that won't get messages anymore is up to
  the user.

Any attribute message without argument sets the attribute back to its default.

CONFIGS / DICTS
  dictionary <name>, read [file], export [file] [mapping|prefs], dump / bang.
  Dict keys are the attribute names; every key is optional, unknown keys are reported.
  The configs in the package's misc folder only contain the mapping keys (all four), so loading
  one keeps the user preferences (dead zones, sensitivities, invert_look...).
*/

autowatch = 1;
inlets = 1;
outlets = 3;
setinletassist(0, "gamepad messages, generic inputs (lstick, rstick, triggers, shoulders), attributes, dictionary, read, export, dump");
setoutletassist(0, "Mapped messages (move / turn by default)");
setoutletassist(1, "Unused input messages");
setoutletassist(2, "dictionary: current mapping and preferences (on bang / dump)");

const CONTROLS = ["lstick", "rstick", "triggers", "shoulders"];
const STICKS = { lstick: 1, rstick: 1 };
const DEFAULT_MAPPING = {
    lstick: ["move", "x", "-z"],
    rstick: ["turn", "-y", "x"],
    triggers: ["move", "y"],
    shoulders: ["none"],
};
const DEFAULT_PREFS = {
    deadzone: [0.01, 0.01],
    stick_sensitivity: [0.4, 3],
    trigger_sensitivity: [0.4, 0.4],
    shoulder_sensitivity: [1, 1],
    curve: [1, 1],
    boost: [1, 1],
    invert_look: 0,
    layout: 0,
};
const LAYOUTS = ["default", "southpaw"];

/////////////////////////////////////////////
// ATTRIBUTES
/////////////////////////////////////////////
// A message with no argument sets the attribute back to its default.

// Mapping: <message> <axes> | none
var lstick_map = DEFAULT_MAPPING.lstick.slice();
declareattribute({ name: "lstick_map", setter: "set_lstick_map", label: "Left stick mapping", default: DEFAULT_MAPPING.lstick });
var rstick_map = DEFAULT_MAPPING.rstick.slice();
declareattribute({ name: "rstick_map", setter: "set_rstick_map", label: "Right stick mapping", default: DEFAULT_MAPPING.rstick });
var triggers_map = DEFAULT_MAPPING.triggers.slice();
declareattribute({ name: "triggers_map", setter: "set_triggers_map", label: "Triggers mapping", default: DEFAULT_MAPPING.triggers });
var shoulders_map = DEFAULT_MAPPING.shoulders.slice();
declareattribute({ name: "shoulders_map", setter: "set_shoulders_map", label: "Shoulders mapping", default: DEFAULT_MAPPING.shoulders });

// Preferences. 1 value applies to both sides, 2 values: [lstick, rstick] or [left, right].
var deadzone = DEFAULT_PREFS.deadzone.slice();
declareattribute({ name: "deadzone", setter: "set_deadzone", label: "Dead zone (lstick rstick)", type: "float", default: DEFAULT_PREFS.deadzone });
var stick_sensitivity = DEFAULT_PREFS.stick_sensitivity.slice();
declareattribute({ name: "stick_sensitivity", setter: "set_stick_sensitivity", label: "Stick sensitivity (lstick rstick)", type: "float", default: DEFAULT_PREFS.stick_sensitivity });
var trigger_sensitivity = DEFAULT_PREFS.trigger_sensitivity.slice();
declareattribute({ name: "trigger_sensitivity", setter: "set_trigger_sensitivity", label: "Trigger sensitivity (left right)", type: "float", default: DEFAULT_PREFS.trigger_sensitivity });
var shoulder_sensitivity = DEFAULT_PREFS.shoulder_sensitivity.slice();
declareattribute({ name: "shoulder_sensitivity", setter: "set_shoulder_sensitivity", label: "Shoulder sensitivity (left right)", type: "float", default: DEFAULT_PREFS.shoulder_sensitivity });
var curve = DEFAULT_PREFS.curve.slice();
declareattribute({ name: "curve", setter: "set_curve", label: "Response curve (lstick rstick)", type: "float", default: DEFAULT_PREFS.curve });
var boost = DEFAULT_PREFS.boost.slice();
declareattribute({ name: "boost", setter: "set_boost", label: "Boost while clicked (lstick rstick)", type: "float", default: DEFAULT_PREFS.boost });
var invert_look = DEFAULT_PREFS.invert_look;
declareattribute({ name: "invert_look", setter: "set_invert_look", label: "Invert look (rstick Y)", style: "onoff", default: DEFAULT_PREFS.invert_look });
var layout = DEFAULT_PREFS.layout;
declareattribute({ name: "layout", setter: "set_layout", label: "Layout", style: "enumindex", enumvals: LAYOUTS, default: DEFAULT_PREFS.layout });

/////////////////////////////////////////////
// STATE
/////////////////////////////////////////////

// Raw inputs per role (after the layout swap)
const raw = { lstick: [0, 0], rstick: [0, 0], triggers: [0, 0], shoulders: [0, 0] };
const click = { lstick: 0, rstick: 0 };
// Processed values: sticks [x, y], 1D [v]
const value = { lstick: [0, 0], rstick: [0, 0], triggers: [0], shoulders: [0] };

// Compiled mapping:
// messages[name] = { name, scalar, writes: [{ control, src, comp, axis, sign }], sent, l0, l1, l2 (last sent) }
// routes[control] = messages the control writes into
let messages = {};
let routes = { lstick: [], rstick: [], triggers: [], shoulders: [] };

/////////////////////////////////////////////
// MAPPING
/////////////////////////////////////////////

// axis -> [component (-1: single value), sign]
const AXES = { x: [0, 1], y: [1, 1], z: [2, 1], "-x": [0, -1], "-y": [1, -1], "-z": [2, -1], v: [-1, 1], "-v": [-1, -1] };

// Returns { error } or { message, writes: [{ comp, axis, sign }] } (message null for none).
function parse_mapping(control, args) {
    if (!args.length || args[0] === "none") return { message: null, writes: [] };
    const message = args[0];
    if (!isNaN(Number(message))) return { error: "the message name must be a symbol" };
    const dims = STICKS[control] ? 2 : 1;
    let axes = args.slice(1);
    if (dims === 1 && axes.length === 0) axes = ["v"];
    if (axes.length !== dims) {
        return { error: dims === 2 ? "a stick takes 2 axes after the message name (stick X, stick Y)" : "a 1D control takes at most 1 axis after the message name" };
    }
    const writes = [];
    for (let comp = 0; comp < dims; comp++) {
        if (axes[comp] === "_") continue;
        const a = AXES[axes[comp]];
        if (!a) return { error: "unknown axis '" + axes[comp] + "' (x y z -x -y -z v -v _)" };
        writes.push({ comp, axis: a[0], sign: a[1] });
    }
    return { message, writes };
}
parse_mapping.local = 1;

// Builds messages / routes from a full mapping ({ lstick: [...], ... }). Returns an error string, or
// null once applied.
function compile(mapping) {
    const new_messages = {};
    const new_routes = { lstick: [], rstick: [], triggers: [], shoulders: [] };
    for (const control of CONTROLS) {
        const p = parse_mapping(control, mapping[control]);
        if (p.error) return control + "_map: " + p.error;
        if (!p.message) continue;
        for (const w of p.writes) {
            const scalar = w.axis < 0;
            let m = new_messages[p.message];
            if (!m) m = new_messages[p.message] = { name: p.message, scalar, writes: [], sent: false, l0: 0, l1: 0, l2: 0 };
            if (m.scalar !== scalar) return "'" + p.message + "' is used both as a single value and as a 3-value message";
            m.writes.push({ control, src: value[control], comp: w.comp, axis: w.axis, sign: w.sign });
            if (new_routes[control].indexOf(m) < 0) new_routes[control].push(m);
        }
    }
    messages = new_messages;
    routes = new_routes;
    lstick_map = mapping.lstick;
    rstick_map = mapping.rstick;
    triggers_map = mapping.triggers;
    shoulders_map = mapping.shoulders;
    return null;
}
compile.local = 1;

function current_mapping() {
    return { lstick: lstick_map, rstick: rstick_map, triggers: triggers_map, shoulders: shoulders_map };
}
current_mapping.local = 1;

// Mapping arguments as strings (Max may hand numbers or symbols, dicts strings or arrays)
function mapping_args(v) {
    if (typeof v === "string") v = v.trim().split(/\s+/);
    if (!Array.isArray(v)) v = [v];
    return v.length ? v.map(String) : ["none"];
}
mapping_args.local = 1;

// No argument: default mapping.
function set_mapping(control, args) {
    const mapping = current_mapping();
    mapping[control] = args.length ? mapping_args(args) : DEFAULT_MAPPING[control].slice();
    const err = compile(mapping);
    if (err) error("tc.gamepad.drive: " + err + "\n");
}
set_mapping.local = 1;

function set_lstick_map() { set_mapping("lstick", arrayfromargs(arguments)); }
function set_rstick_map() { set_mapping("rstick", arrayfromargs(arguments)); }
function set_triggers_map() { set_mapping("triggers", arrayfromargs(arguments)); }
function set_shoulders_map() { set_mapping("shoulders", arrayfromargs(arguments)); }

/////////////////////////////////////////////
// PREFERENCES
/////////////////////////////////////////////

// 1 value: both sides. 2 values: positional. No value: default.
function pair(key, args, min, max) {
    if (!args.length) return DEFAULT_PREFS[key].slice();
    const out = args.length === 1 ? [args[0], args[0]] : args.slice(0, 2);
    return out.map((v) => {
        v = Number(v);
        return !(v >= min) ? min : v > max ? max : v; // !(v >= min) also catches NaN
    });
}
pair.local = 1;

function set_deadzone() { deadzone = pair("deadzone", arrayfromargs(arguments), 0, 1); }
function set_stick_sensitivity() { stick_sensitivity = pair("stick_sensitivity", arrayfromargs(arguments), 0, Infinity); }
function set_trigger_sensitivity() { trigger_sensitivity = pair("trigger_sensitivity", arrayfromargs(arguments), 0, Infinity); }
function set_shoulder_sensitivity() { shoulder_sensitivity = pair("shoulder_sensitivity", arrayfromargs(arguments), 0, Infinity); }
function set_curve() { curve = pair("curve", arrayfromargs(arguments), 0.01, Infinity); }
function set_boost() { boost = pair("boost", arrayfromargs(arguments), 0, Infinity); }
function set_invert_look(v) { invert_look = arguments.length ? (v ? 1 : 0) : DEFAULT_PREFS.invert_look; }
function set_layout(v) {
    if (!arguments.length) {
        layout = DEFAULT_PREFS.layout;
        return;
    }
    const i = typeof v === "string" ? LAYOUTS.indexOf(v) : Math.trunc(v);
    if (!(i >= 0 && i < LAYOUTS.length)) {
        error("tc.gamepad.drive: unknown layout " + v + " (" + LAYOUTS.join(", ") + ")\n");
        return;
    }
    layout = i;
}

function prefs() {
    return {
        deadzone: deadzone.slice(),
        stick_sensitivity: stick_sensitivity.slice(),
        trigger_sensitivity: trigger_sensitivity.slice(),
        shoulder_sensitivity: shoulder_sensitivity.slice(),
        curve: curve.slice(),
        boost: boost.slice(),
        invert_look,
        layout: LAYOUTS[layout],
    };
}
prefs.local = 1;

// Setters are only called through their attributes
set_lstick_map.local = 1;
set_rstick_map.local = 1;
set_triggers_map.local = 1;
set_shoulders_map.local = 1;
set_deadzone.local = 1;
set_stick_sensitivity.local = 1;
set_trigger_sensitivity.local = 1;
set_shoulder_sensitivity.local = 1;
set_curve.local = 1;
set_boost.local = 1;
set_invert_look.local = 1;
set_layout.local = 1;

const PREF_SETTERS = {
    deadzone: set_deadzone,
    stick_sensitivity: set_stick_sensitivity,
    trigger_sensitivity: set_trigger_sensitivity,
    shoulder_sensitivity: set_shoulder_sensitivity,
    curve: set_curve,
    boost: set_boost,
    invert_look: set_invert_look,
    layout: set_layout,
};

/////////////////////////////////////////////
// PROCESSING
/////////////////////////////////////////////

function role(physical) {
    if (layout === 1) {
        if (physical === "lstick") return "rstick";
        if (physical === "rstick") return "lstick";
    }
    return physical;
}
role.local = 1;

function is_mapped(control) {
    return routes[control].length > 0;
}
is_mapped.local = 1;

// Stores a raw input (comp 0 / 1, or null for both a and b) and sends what it changes.
function set_raw(physical, a, b, comp) {
    const control = role(physical);
    const r = raw[control];
    if (comp === null) {
        r[0] = a;
        r[1] = b;
    } else r[comp] = a;
    if (STICKS[control]) process_stick(control);
    else process_1d(control);
    send(control);
}
set_raw.local = 1;

function process_stick(control) {
    const i = control === "lstick" ? 0 : 1;
    const x = raw[control][0];
    const y = control === "rstick" && invert_look ? -raw[control][1] : raw[control][1];
    const dz = deadzone[i];
    const mag = Math.sqrt(x * x + y * y);
    let ox = 0, oy = 0;
    // mag > 0 and dz < 1: where gen's division returned 0, JS would give NaN / Infinity
    if (mag >= dz && mag > 0 && dz < 1) {
        let scaled = (mag - dz) / (1 - dz);
        if (curve[i] !== 1) scaled = Math.pow(scaled, curve[i]);
        const k = scaled / mag;
        ox = x * k;
        oy = y * k;
    }
    ox = ox < -1 ? -1 : ox > 1 ? 1 : ox;
    oy = oy < -1 ? -1 : oy > 1 ? 1 : oy;
    const s = stick_sensitivity[i] * (click[control] ? boost[i] : 1);
    value[control][0] = ox * s;
    value[control][1] = oy * s;
}
process_stick.local = 1;

function process_1d(control) {
    const sens = control === "triggers" ? trigger_sensitivity : shoulder_sensitivity;
    const l = raw[control][0];
    const r = raw[control][1];
    const v = l > r ? -l * sens[0] : r * sens[1];
    value[control][0] = v;
}
process_1d.local = 1;

function send(control) {
    const ms = routes[control];
    for (let i = 0; i < ms.length; i++) {
        const m = ms[i];
        const writes = m.writes;
        if (m.scalar) {
            let v = 0;
            for (let j = 0; j < writes.length; j++) v += writes[j].sign * writes[j].src[writes[j].comp];
            if (m.sent && m.l0 === v) continue;
            m.sent = true;
            m.l0 = v;
            outlet(0, m.name, v);
        } else {
            let x = 0, y = 0, z = 0;
            for (let j = 0; j < writes.length; j++) {
                const w = writes[j];
                const v = w.sign * w.src[w.comp];
                if (w.axis === 0) x += v;
                else if (w.axis === 1) y += v;
                else z += v;
            }
            if (m.sent && m.l0 === x && m.l1 === y && m.l2 === z) continue;
            m.sent = true;
            m.l0 = x;
            m.l1 = y;
            m.l2 = z;
            outlet(0, m.name, x, y, z);
        }
    }
}
send.local = 1;

// [gamepad] axis / shoulder message: feeds its control, or passes through if it isn't mapped
// (the raw state is kept anyway, in case the control gets mapped later).
function gamepad_input(physical, v, comp) {
    if (!is_mapped(role(physical))) {
        raw[role(physical)][comp] = v;
        outlet(1, messagename, v);
        return;
    }
    set_raw(physical, v, 0, comp);
}
gamepad_input.local = 1;

// Stick click: boost. Passes through if the stick has no boost or isn't mapped.
function stick_click(physical, v) {
    const control = role(physical);
    click[control] = v ? 1 : 0;
    if (boost[control === "lstick" ? 0 : 1] === 1 || !is_mapped(control)) {
        outlet(1, messagename, v);
        return;
    }
    process_stick(control);
    send(control);
}
stick_click.local = 1;

function axis_left_x(v) { gamepad_input("lstick", v, 0); }
function axis_left_y(v) { gamepad_input("lstick", v, 1); }
function axis_right_x(v) { gamepad_input("rstick", v, 0); }
function axis_right_y(v) { gamepad_input("rstick", v, 1); }
function axis_left_trigger(v) { gamepad_input("triggers", v, 0); }
function axis_right_trigger(v) { gamepad_input("triggers", v, 1); }
function button_left_shoulder(v) { gamepad_input("shoulders", v, 0); }
function button_right_shoulder(v) { gamepad_input("shoulders", v, 1); }
function button_left_stick(v) { stick_click("lstick", v); }
function button_right_stick(v) { stick_click("rstick", v); }
function lclick(v) { stick_click("lstick", v); }
function rclick(v) { stick_click("rstick", v); }

// Generic inputs: lstick x y, rstick x y, triggers l r, shoulders l r
function generic_input(control, args) {
    if (!args.length || args.length > 2 || args.some((a) => typeof a !== "number")) {
        error("tc.gamepad.drive: " + control + " takes 1 or 2 numbers\n");
        return;
    }
    if (!is_mapped(role(control))) outlet(1, control, ...args);
    set_raw(control, args[0], args.length > 1 ? args[1] : 0, null);
}
generic_input.local = 1;

function lstick() { generic_input("lstick", arrayfromargs(arguments)); }
function rstick() { generic_input("rstick", arrayfromargs(arguments)); }
function triggers() { generic_input("triggers", arrayfromargs(arguments)); }
function shoulders() { generic_input("shoulders", arrayfromargs(arguments)); }

function anything() {
    outlet(1, messagename, ...arrayfromargs(arguments));
}
function msg_int(v) { outlet(1, v); }
function msg_float(v) { outlet(1, v); }
function list() { outlet(1, ...arrayfromargs(arguments)); }

/////////////////////////////////////////////
// DICTIONARIES
/////////////////////////////////////////////

const out_dict = new Dict();

// Dict keys are the attribute names. subset: "mapping", "prefs" or null (both).
function state(subset) {
    let o = {};
    if (subset !== "prefs") {
        const mapping = current_mapping();
        for (const c of CONTROLS) o[c + "_map"] = mapping[c].slice();
    }
    if (subset !== "mapping") o = Object.assign(o, prefs());
    return o;
}
state.local = 1;

function apply(obj, source) {
    for (const k of Object.keys(obj)) {
        if (!(k.endsWith("_map") && CONTROLS.indexOf(k.slice(0, -4)) >= 0) && !PREF_SETTERS[k]) {
            error("tc.gamepad.drive: " + source + ": unknown key '" + k + "'\n");
        }
    }
    // All mapping keys at once: a config renaming messages must not fail on an intermediate state.
    const mapping = current_mapping();
    let mapping_given = false;
    for (const c of CONTROLS) {
        if (c + "_map" in obj) {
            mapping[c] = mapping_args(obj[c + "_map"]);
            mapping_given = true;
        }
    }
    if (mapping_given) {
        const err = compile(mapping);
        if (err) error("tc.gamepad.drive: " + source + ": " + err + " (mapping not loaded)\n");
    }
    for (const k in PREF_SETTERS) {
        if (k in obj) PREF_SETTERS[k](...(Array.isArray(obj[k]) ? obj[k] : [obj[k]]));
    }
}
apply.local = 1;

function dict_to_object(d) {
    return JSON.parse(d.stringify());
}
dict_to_object.local = 1;

function dictionary(name) {
    apply(dict_to_object(new Dict(name)), "dictionary " + name);
}

// The package's misc folder isn't in Max's search path: bare file names are also looked up there.
function misc_path(name) {
    const f = new File("tc.gamepad.drive.js");
    const folder = f.isopen ? f.foldername : null;
    f.close();
    return folder ? folder.replace(/[\/\\]javascript$/, "") + "/misc/" + name : null;
}
misc_path.local = 1;

function read(path) {
    const d = new Dict();
    if (path === undefined) d.import_json();
    else {
        path = String(path);
        d.import_json(path);
        if (!d.getkeys() && !/[\/\\:]/.test(path) && misc_path(path)) d.import_json(misc_path(path));
    }
    if (!d.getkeys()) return; // cancelled dialog, or nothing read (Max reports file errors)
    apply(dict_to_object(d), "read");
}

// export [file] [mapping|prefs]. `export` is a reserved word in JS, hence the property.
this["export"] = function () {
    const args = arrayfromargs(arguments);
    let subset = null;
    const last = args[args.length - 1];
    if (last === "mapping" || last === "prefs") subset = args.pop();
    const d = new Dict();
    d.parse(JSON.stringify(state(subset)));
    if (args.length) d.export_json(String(args[0]));
    else d.export_json();
};

function dump() {
    out_dict.parse(JSON.stringify(state(null)));
    outlet(2, "dictionary", out_dict.name);
}

function bang() {
    dump();
}

/////////////////////////////////////////////
// INIT
/////////////////////////////////////////////

compile(current_mapping());
