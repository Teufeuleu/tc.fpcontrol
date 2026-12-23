/*
Benchmark / tests for [tc.gamepad.drive], used by test/gamepad.drive.bench.maxpat.

Outlets: 0 [gamepad.drive] (gen abstraction), 1 [v8 tc.gamepad.drive], 2 [gate 1] control (the
drives' outputs come back through it into inlet 1), 3 results, 4 unconnected (baseline), 5 drive at
defaults (its dict outlet comes back into inlet 1), 6 test drive (its 3 outlets come back as o0 / o1 / o2).

Messages:
  verify [n] [seed]        -> same n random gamepad messages to the abstraction and the v8 objects,
                              compares the outputs.
  run [n] [rounds] [seed]  -> times n messages through the abstraction and the v8 objects.
                              A baseline (same messages to an unconnected outlet) is subtracted.
  check_configs            -> the drive's default mapping matches misc/tc.gamepad.drive.firstperson.json,
                              and reading a config changes the mapping only.
  t <message...>           -> sends a message to the test drive, reports everything it outputs.
*/

autowatch = 1;
inlets = 2;
outlets = 7;
setinletassist(1, "Outputs of the drives");

const AXES = ["axis_left_x", "axis_left_y", "axis_left_trigger", "axis_right_trigger", "axis_right_x", "axis_right_y"];
const now = typeof performance !== "undefined" && performance.now ? () => performance.now() : () => Date.now();

let collected = [];

// Deterministic PRNG (mulberry32)
function prng(seed) {
    return function () {
        seed |= 0;
        seed = (seed + 0x6d2b79f5) | 0;
        let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

// Random gamepad stream: a random axis per message, sticks in [-1, 1], triggers in [0, 1].
// ~20% of values inside the dead zone, ~10% repeated (exercises the change filter).
function make_stream(n, seed) {
    const rnd = prng(seed);
    const names = new Array(n);
    const values = new Float64Array(n);
    const last = {};
    for (let i = 0; i < n; i++) {
        const name = AXES[Math.floor(rnd() * AXES.length)];
        const trigger = name.endsWith("trigger");
        let v;
        const r = rnd();
        if (r < 0.1 && name in last) v = last[name];
        else if (r < 0.3) v = (trigger ? rnd() : rnd() * 2 - 1) * 0.1;
        else v = trigger ? rnd() : rnd() * 2 - 1;
        last[name] = v;
        names[i] = name;
        values[i] = v;
    }
    return { names, values };
}

// Puts a drive in a known state: all axes at 0, last outputs = zeros. Gate must be closed.
function prime(out) {
    for (const a of AXES) outlet(out, a, 0.5);
    for (const a of AXES) outlet(out, a, 0);
}

function feed(out, stream) {
    const { names, values } = stream;
    const n = names.length;
    const t0 = now();
    for (let i = 0; i < n; i++) outlet(out, names[i], values[i]);
    return now() - t0;
}

let last_dict = null;
function dictionary(name) {
    if (inlet === 1) last_dict = name;
}

function anything() {
    if (inlet === 1) collected.push([messagename, ...arrayfromargs(arguments)]);
    else error("tc.gamepad.bench: unknown message " + messagename + "\n");
}

function list() {
    if (inlet === 1) collected.push(arrayfromargs(arguments));
}

function run_through(out, stream) {
    outlet(2, 0);
    prime(out);
    collected = [];
    outlet(2, 1);
    feed(out, stream);
    outlet(2, 0);
    const res = collected;
    collected = [];
    return res;
}

function compare(a, b) {
    let mismatches = 0;
    let max_err = 0;
    const examples = [];
    const len = Math.max(a.length, b.length);
    for (let i = 0; i < len; i++) {
        const x = a[i], y = b[i];
        let bad = !x || !y || x.length !== y.length || x[0] !== y[0];
        if (!bad) {
            for (let k = 1; k < x.length; k++) {
                const err = Math.abs(x[k] - y[k]);
                if (!(err <= 1e-9)) bad = true;
                if (err > max_err) max_err = err;
            }
        }
        if (bad) {
            mismatches++;
            if (examples.length < 5) examples.push({ i, gen: x, v8: y });
        }
    }
    return { gen_outputs: a.length, v8_outputs: b.length, mismatches, max_err, examples };
}

function verify(n, seed) {
    if (inlet !== 0) return;
    n = n || 5000;
    seed = seed || 1;
    const stream = make_stream(n, seed);
    const a = run_through(0, stream);
    report("verify", Object.assign({ n, seed }, compare(a, run_through(1, stream))));
}

function median(a) {
    const s = a.slice().sort((x, y) => x - y);
    const m = s.length >> 1;
    return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

function run(n, rounds, seed) {
    if (inlet !== 0) return;
    n = n || 100000;
    rounds = rounds || 10;
    seed = seed || 1;
    const stream = make_stream(n, seed);
    outlet(2, 0);
    // warmup (JIT, caches)
    prime(0); feed(0, make_stream(2000, seed + 1));
    prime(1); feed(1, make_stream(2000, seed + 1));
    feed(4, stream);
    const t = { gen: [], v8: [], baseline: [] };
    for (let r = 0; r < rounds; r++) {
        // alternate the order to even out drift
        const order = [[0, "gen"], [1, "v8"]];
        if (r % 2) order.reverse();
        for (const [out, key] of order) {
            prime(out);
            t[key].push(feed(out, stream));
        }
        t.baseline.push(feed(4, stream));
    }
    const res = { n, rounds, timer: typeof performance !== "undefined" ? "performance.now" : "Date.now" };
    const base = median(t.baseline);
    for (const key of ["gen", "v8", "baseline"]) {
        const med = median(t[key]);
        res[key] = {
            median_ms: +med.toFixed(3),
            min_ms: +Math.min(...t[key]).toFixed(3),
            us_per_msg: +((med * 1000) / n).toFixed(4),
            us_per_msg_minus_baseline: key === "baseline" ? undefined : +(((med - base) * 1000) / n).toFixed(4),
        };
    }
    res.ratio_gen_over_v8 = +((median(t.gen) - base) / (median(t.v8) - base)).toFixed(3);
    report("run", res);
}

function dump_defaults_drive() {
    last_dict = null;
    outlet(5, "dump");
    return last_dict ? JSON.parse(new Dict(last_dict).stringify()) : null;
}

// Configs are in the package's misc folder (not in the search path)
function read_json(file) {
    const f = new File("tc.gamepad.bench.js");
    const folder = f.foldername.replace(/[\/\\]javascript$/, "");
    f.close();
    const d = new Dict();
    d.import_json(folder + "/misc/" + file);
    return JSON.parse(d.stringify());
}

function check_configs() {
    if (inlet !== 0) return;
    const MAPPING = ["lstick_map", "rstick_map", "triggers_map", "shoulders_map"];
    const res = { problems: [] };
    const defaults = dump_defaults_drive();
    if (!defaults) {
        report("check_configs", { problems: ["no dict from the defaults drive"] });
        return;
    }
    res.defaults = defaults;
    for (const name of ["firstperson", "thirdperson"]) {
        const file = "tc.gamepad.drive." + name + ".json";
        const config = read_json(file);
        const keys = Object.keys(config).sort();
        if (JSON.stringify(keys) !== JSON.stringify(MAPPING.slice().sort())) res.problems.push(file + ": keys " + keys);
        if (name === "firstperson") {
            for (const k of MAPPING) {
                if (JSON.stringify(config[k]) !== JSON.stringify(defaults[k])) res.problems.push(file + ": " + k + " differs from the default");
            }
        }
        // reading a config changes the mapping only
        outlet(5, "read", file);
        const after = dump_defaults_drive();
        for (const k of Object.keys(after)) {
            const expected = k in config ? config[k] : defaults[k];
            if (JSON.stringify(after[k]) !== JSON.stringify(expected)) res.problems.push("after read " + file + ": " + k + " = " + JSON.stringify(after[k]));
        }
    }
    outlet(5, "read", "tc.gamepad.drive.firstperson.json");
    res.ok = res.problems.length === 0;
    report("check_configs", res);
}

// t <message...>: message to the test drive, reports its outputs
function t() {
    if (inlet !== 0) return;
    const args = arrayfromargs(arguments);
    collected = [];
    outlet(6, ...args);
    const out = collected.map((m) => {
        if (m[1] === "dictionary") return [m[0], JSON.parse(new Dict(m[2]).stringify())];
        return m;
    });
    collected = [];
    report("t", { sent: args, out });
}

function report(kind, obj) {
    const json = JSON.stringify(obj);
    post("tc.gamepad.bench " + kind + ": " + json + "\n");
    outlet(3, "bench_" + kind, json);
}
