/* SPDX-License-Identifier: GPL-3.0-or-later */
/*
This js file is meant to be used in Cycling'74 Max with the [v8] object.
It provides a way to control cameras in a typical first-person fashion,
and move and turn objects in view-space.

Copyright (C) 2025 Théophile Clet <contact@tflcl.xyz> - https://tflcl.xyz

This program is free software: you can redistribute it and/or modify
it under the terms of the GNU General Public License as published by
the Free Software Foundation, either version 3 of the License, or
(at your option) any later version.

This program is distributed in the hope that it will be useful,
but WITHOUT ANY WARRANTY; without even the implied warranty of
MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
GNU General Public License for more details:
<https://www.gnu.org/licenses/gpl-3.0.txt>.
*/

/*
HOW IT WORKS

The target is never re-parented. Instead:
- A jit.anim.drive drives a private "accumulator" jit.anim.node. That keeps the exact
  speed / easing / units behaviour of jit.anim.drive.
- Every frame (context draw/swap event), we read how much the accumulator moved and turned
  since the last frame, reset it to identity, and apply that delta to the real target,
  using axes computed from the *current* orientation of the target (or of the camera).
- The result is written back to the target in its parent's space.
- The output of an external jit.anim.drive (anim_move / anim_turn) is already eased and timed: it skips
  our own drive and is added as is to the delta of the frame (see InputChannel.add_move / add_turn).
- While the context isn't rendering, nothing should move: see "PAUSES" at the end of this file.

The camera (`camera` attribute) has its own input, camera_move / camera_turn, with its own drive and
accumulator (see InputChannel), so one stick can move the target and another one the camera.
With `camera_mode` 1 (Orbit), the camera follows the target and turns around it (third-person view).

All the rotation / parent-space maths is delegated to jit.anim.node itself (localtoworld,
localtoworld_quat, worldtolocal, worldtolocal_quat, rotate), plain vector maths to FF_Vector.

Targets are always resolved to a jit.anim.node (see Target). A jit.gl object's transform
attributes are forwarded to the node returned by its `getanim` - its built-in node, or the
user-attached one if any - so controlling a gl object means controlling that node.
Note: a node only takes one gl object, but whatever is attached to its child nodes moves with it.
*/

autowatch = 1;
outlets = 2;

const g = new Global("tc.fpcontrol");
const instance = (() => {
    if (g.instance_count) {
        g.instance_count += 1
    } else {
        g.instance_count = 1;
    }
    return g.instance_count
})();

let world_bangs = false; // is the world banging?
const ctx_finder = require("implicit.context.js");
ctx_finder.register_drawto(this, dosetdrawto, set_root);

include("FF_Vector.js");

var ease = 0.1;
declareattribute({
	name: "ease",
	setter: "set_ease",
	label: "Ease",
	type: "float",
	min: 0.0,
	default: 0.1,
});

// What to control. `control <name>` / `control_camera <name>` set both target and targettype.
var target = "";
declareattribute({
	name: "target",
	setter: "set_target",
	label: "Target",
	type: "string",
});

var targettype = 0;
declareattribute({
	name: "targettype",
	setter: "set_targettype",
	style: "enumindex",
	enumvals: ["Object", "Camera"],
	label: "Target type",
});

// Which node of the target's hierarchy (the target itself or one of its ancestors) receives
// the translation / yaw / pitch+roll. Empty means that channel is not controlled.
// Setting `target` (or `control <name>`) sets all three to the target.
// `rotation_node <name>` sets both yaw_node and pitch_node; a role message without argument releases it.
var position_node = "";
declareattribute({
	name: "position_node",
	setter: "set_position_node",
	label: "Position node",
	type: "string",
});

var yaw_node = "";
declareattribute({
	name: "yaw_node",
	setter: "set_yaw_node",
	label: "Yaw node",
	type: "string",
});

var pitch_node = "";
declareattribute({
	name: "pitch_node",
	setter: "set_pitch_node",
	label: "Pitch node",
	type: "string",
});

var camera = "";
declareattribute({
	name: "camera",
	setter: "set_camera",
	label: "Camera",
	type: "string",
});

// What camera_move / camera_turn do. Free: the camera moves and turns on its own.
// Orbit: it follows the target and turns around it.
const CAMERA_MODES = ["Free", "Orbit"];
var camera_mode = 0;
declareattribute({
	name: "camera_mode",
	setter: "set_camera_mode",
	style: "enumindex",
	enumvals: CAMERA_MODES,
	label: "Camera Mode",
	default: 0,
});

var flymode = 0;
declareattribute({
	name: "flymode",
	setter: "set_flymode",
	style: "onoff",
	default: 0,
});

var controlmode = 0;
declareattribute({
    name: "controlmode",
    setter: "set_controlmode",
    style: "enumindex",
    enumvals: ["View space", "Object space"],
    label: "Control Mode",
})

var show_bounds = 1;
declareattribute({
	name: "show_bounds",
	setter: "set_show_bounds",
	style: "onoff",
	default: 1,
});

// Enables dbg_eval (used by test/tc.debug.bridge.js). Keep off outside of development:
// it runs any JS code it receives.
var debug = 0;
declareattribute({
	name: "debug",
	style: "onoff",
	default: 0,
});

const ANIMABLE_GL_OBJECTS = [
	"jit_gl_node",
	"jit_gl_mesh",
	"jit_gl_gridshape",
	"jit_gl_model",
	"jit_gl_plato",
	"jit_gl_nurbs",
	"jit_gl_text",
	"jit_gl_videoplane",
	"jit_gl_graph",
	"jit_gl_sketch",
	"jit_gl_path",
	"jit_gl_lua",
	"jit_gl_isosurf",
	"jit_gl_cornerpin",
	"jit_gl_skybox",
	"jit_gl_volume",
	"jit_gl_multiple",
	"jit_gl_light",
	"jit_gl_camera",
];

const WORLD_UP = new FF_Vector(0, 1, 0);
const EPSILON = 1e-6;
const ORBIT_MAX_PITCH = 85; // degrees above / below the target
const ORBIT_MIN_DISTANCE = 0.1;

let controllable_objects = []; // Used for listing all controllable objects in a patch

let top_level_patcher;
let ctlr;
let anim_math; // AnimMath instance, see below

/////////////////////////////////////////////
// ROTATION MATHS, delegated to a scratch jit.anim.node
/////////////////////////////////////////////

class AnimMath {
    constructor() {
        this.node = new JitterObject("jit.anim.node");
        this.node.name = "fp_math_node_" + instance;
        this.node.position = [0, 0, 0];
        this.node.scale = [1, 1, 1];
        this.proxy = new JitterObject("jit.proxy"); // Used for methods returning values
        this.proxy.name = this.node.name;
    }

    // Rotates FF_Vector v by quaternion quat
    rotate_vector(quat, v) {
        this.node.quat = quat;
        this.node.update_node();
        return new FF_Vector(as_vec(this.proxy.send("localtoworld", v.toArray()), v.toArray()));
    }

    // Applies world-space rotation vectors (FF_Vector, axis * angle in degrees) to quat, in order
    rotate_world(quat, rotvecs) {
        for (const r of rotvecs) {
            const angle = r.length();
            if (angle < EPSILON) continue;
            this.node.rotate = [angle, r.x / angle, r.y / angle, r.z / angle];
            this.node.update_node();
            quat = as_vec(this.proxy.send("localtoworld_quat", quat), quat); // rotation * quat
        }
        return quat;
    }

    free() {
        this.proxy.freepeer();
        this.node.freepeer();
    }
}

/////////////////////////////////////////////
// TARGET RESOLUTION
/////////////////////////////////////////////

// Wraps the jit.anim.node behind a name: a jit.anim.node itself, or an animable jit.gl object.
class Target {
    constructor(name) {
        this.name = name;
        this.cls = "";
        this.node_name = "";
        this.node = null; // jit.proxy of the jit.anim.node we read from and write to
        this.gl = null;   // jit.proxy of the jit.gl object, if that's what `name` is
        this.last_right_h = new FF_Vector(1, 0, 0); // last valid horizontal right vector, see heading_axes()
        this.valid = this.resolve();
    }

    // A jit.gl object's transform attributes are forwarded to the node returned by its `getanim`,
    // whether that's its built-in node or a user-attached one: so we always work on that node.
    resolve() {
        this.free();
        if (!this.name) return false;
        const p = make_proxy(this.name);
        const cls = p.class;
        let node_name = "";
        if (cls === "jit_anim_node") {
            node_name = this.name;
        } else if (cls && is_controllable(cls)) {
            node_name = as_name(p.send("getanim"));
        }
        if (!node_name) {
            p.freepeer();
            return false;
        }
        if (cls === "jit_anim_node") p.freepeer();
        else this.gl = p;
        this.cls = cls;
        this.node_name = node_name;
        this.node = make_proxy(node_name);
        return true;
    }

    // Has our jit.gl object been attached to another node since resolve()?
    // Happens when its @anim changes, but also when a patch opens: a node connected with a patch cord
    // is only attached a few frames after the world starts, until then we get the built-in node.
    reattached() {
        if (!this.gl) return false;
        const node_name = as_name(this.gl.send("getanim"));
        return !!node_name && node_name !== this.node_name;
    }

    // Names of our node and all its ancestors, from the node up to the root
    chain_names() {
        const names = [this.node_name];
        let name = as_name(this.node.send("getanim"));
        while (name && names.length < 64) {
            names.push(name);
            const p = make_proxy(name);
            name = as_name(p.send("getanim"));
            p.freepeer();
        }
        return names;
    }

    // World transforms of jit.anim.nodes are only recomputed lazily, so before reading them
    // we refresh the whole chain, from the root down to our node.
    // Returns the parent node's proxy (or null) - the caller must free it.
    refresh() {
        const chain = [];
        let name = as_name(this.node.send("getanim"));
        while (name && chain.length < 64) {
            const p = make_proxy(name);
            chain.push(p);
            name = as_name(p.send("getanim"));
        }
        for (let i = chain.length - 1; i >= 0; i--) chain[i].send("update_node");
        this.node.send("update_node");
        const parent = chain.shift() || null;
        for (const p of chain) p.freepeer();
        return parent;
    }

    // World transform as { pos: [3], quat: [4], scale: [3] }
    world() {
        const parent = this.refresh();
        if (parent) parent.freepeer();
        return {
            pos: as_vec(this.node.send("getworldpos"), [0, 0, 0]),
            quat: as_vec(this.node.send("getworldquat"), [0, 0, 0, 1]),
            scale: as_vec(this.node.send("getworldscale"), [1, 1, 1]),
        };
    }

    // Moves the node by `delta` (FF_Vector), in world space.
    // Only the delta is converted to the parent's space and added to the local position:
    // with an `anchor`, worldpos is not parent * position, so writing back a converted worldpos
    // would add the anchor offset again on every call (the node drifts away).
    translate(delta) {
        const parent = this.refresh();
        let d = delta.toArray();
        if (parent) {
            // Difference of two converted points: only the parent's linear part (rotation, scale) remains
            const p0 = as_vec(parent.send("getworldpos"), [0, 0, 0]);
            const p1 = [p0[0] + d[0], p0[1] + d[1], p0[2] + d[2]];
            const l0 = as_vec(parent.send("worldtolocal", p0), p0);
            const l1 = as_vec(parent.send("worldtolocal", p1), p1);
            d = [l1[0] - l0[0], l1[1] - l0[1], l1[2] - l0[2]];
            parent.freepeer();
        }
        const pos = as_vec(this.node.send("getposition"), [0, 0, 0]);
        this.node.send("position", [pos[0] + d[0], pos[1] + d[1], pos[2] + d[2]]);
        this.node.send("update_node");
    }

    // Rotates the node by world-space rotation vectors (FF_Vector, axis * degrees), around its origin
    rotate(rotvecs) {
        const parent = this.refresh();
        let quat = anim_math.rotate_world(as_vec(this.node.send("getworldquat"), [0, 0, 0, 1]), rotvecs);
        if (parent) {
            quat = as_vec(parent.send("worldtolocal_quat", quat), quat);
            parent.freepeer();
        }
        this.node.send("quat", quat);
        this.node.send("update_node");
    }

    // Sets the node's world orientation
    set_world_quat(quat) {
        const parent = this.refresh();
        if (parent) {
            quat = as_vec(parent.send("worldtolocal_quat", quat), quat);
            parent.freepeer();
        }
        this.node.send("quat", quat);
        this.node.send("update_node");
    }

    // Horizontal right/back axes (FF_Vector), derived from the right vector of `quat`.
    // The right vector stays horizontal with yaw/pitch, so this doesn't flip when going
    // upside down (unlike deriving it from the view direction).
    heading_axes(quat) {
        const right = anim_math.rotate_vector(quat, new FF_Vector(1, 0, 0));
        right.y = 0;
        if (right.length() > 1e-4) {
            right.normalize();
            this.last_right_h = right;
        }
        const right_h = this.last_right_h.getCopy();
        const back_h = right_h.crossNew(WORLD_UP);
        return { right_h, back_h };
    }

    free() {
        if (this.node) this.node.freepeer();
        this.node = null;
        if (this.gl) this.gl.freepeer();
        this.gl = null;
    }
}

function make_proxy(name) {
    if (!name) return null;
    const p = new JitterObject("jit.proxy");
    p.name = name;
    return p;
}
make_proxy.local = 1;

/////////////////////////////////////////////
// INPUT
/////////////////////////////////////////////

// A jit.anim.drive and the accumulator node it drives. The node is reset every frame: its transform
// is the movement/rotation requested since the last frame, in input space.
class InputChannel {
    constructor(node_name, drawto) {
        this.node = new JitterObject("jit.anim.node");
        this.node.name = node_name;
        this.node.movemode = "parent";
        this.node.turnmode = "parent";

        this.drive = new JitterObject("jit.anim.drive");
        this.drive.drawto = drawto;
        this.drive.ease = ease;
        this.drive.targetname = node_name;

        // Last speeds asked for, given back to the drive by resume()
        this.move_speed = [0, 0, 0];
        this.turn_speed = [0, 0, 0];

        // Displacements received since the last flush, see add_move() / add_turn()
        this.added_pos = new FF_Vector(0, 0, 0);
        this.added_rot = new FF_Vector(0, 0, 0);
    }

    // Speeds, eased by our drive
    move(x = 0, y = 0, z = 0) {
        this.move_speed = [x, y, z];
        this.drive.move(x, y, z);
    }

    turn(x = 0, y = 0, z = 0) {
        this.turn_speed = [x, y, z];
        this.drive.turn(x, y, z);
    }

    // Displacements (units / degrees), applied as is on the next frame: no speed, no easing
    add_move(x, y, z) {
        this.added_pos.add(new FF_Vector(x, y, z));
    }

    add_turn(x, y, z) {
        this.added_rot.add(new FF_Vector(x, y, z));
    }

    // Read and reset what the drive did to the accumulator since last call, plus the added displacements.
    // d_rot is a rotation vector (axis * degrees)
    flush() {
        const d_pos = new FF_Vector(as_vec(this.node.position, [0, 0, 0]));
        // rotate is angle-axis: [angle in degrees, x, y, z]
        let [angle, ax, ay, az] = as_vec(this.node.rotate, [0, 0, 0, 1]);
        if (angle > 180) angle -= 360; // shortest path
        const d_rot = new FF_Vector(ax, ay, az);
        if (d_rot.length() > EPSILON) {
            d_rot.normalize();
            d_rot.mult(angle);
        } else {
            d_rot.set(0, 0, 0);
        }
        this.node.position = [0, 0, 0];
        this.node.quat = [0, 0, 0, 1];
        d_pos.add(this.added_pos);
        d_rot.add(this.added_rot);
        this.added_pos.set(0, 0, 0);
        this.added_rot.set(0, 0, 0);
        return { d_pos, d_rot };
    }

    // Stop any ongoing motion
    stop() {
        this.move(0, 0, 0);
        this.turn(0, 0, 0);
        this.flush();
    }

    // After a pause: the drive would apply its speed over the whole time it wasn't updated.
    // Resetting it makes it forget that time. anim_reset only takes effect on the drive's next update, and cancels
    // the speeds set before that: so they are given back on the next frame, by resume().
    reset_drive() {
        this.drive.anim_reset();
        this.flush();
    }

    // The frame after reset_drive(): start again from now, at the last speeds asked for
    resume() {
        this.flush();
        this.drive.move(...this.move_speed);
        this.drive.turn(...this.turn_speed);
    }

    free() {
        this.drive.freepeer();
        this.node.freepeer();
    }
}

/////////////////////////////////////////////
// CONTROLLER
/////////////////////////////////////////////

class Controller {
	constructor(drawto) {
		this.ease = ease;
		this.flymode = flymode == 1;
		this.control_obj_type = ""; // 'cam' if the camera is the target, 'obj' otherwise

        this.target = null; // Target being controlled
        this.leaf = null;   // Deepest node among the target and the role nodes: orientation is read from it, see apply_roles(). Bounds stay on the target.
        this.roles = { position: null, yaw: null, pitch: null }; // Target receiving each role's changes (null: not controlled)
        this.saved = { position: null, yaw: null, pitch: null }; // State of each role's node when it was assigned, see save_role()
        this.cam = null;    // Target used as the view-space reference

        this.cam_saved = null; // Camera pose reset_camera() goes back to, see save_camera()
        this.pivot = null;     // Tracking of the target's position in orbit mode, see follow()

        this.input = new InputChannel("fp_acc_node_" + instance, drawto);         // move / turn
        this.cam_input = new InputChannel("fp_cam_acc_node_" + instance, drawto); // camera_move / camera_turn

        // For displaying bounds, we rely on our own jit.gl.mesh cube. It's simpler than keeping track of each objects draw_bounds attribute, and we can customize its appearance.
        this.show_bounds = show_bounds;
        this.cube_matrix = new JitterMatrix(3, "float32", 8);
        const cube_points = new Float32Array([-1., -1., 1., 1., -1., 1., 1., 1., 1., -1., 1., 1., -1., -1., -1., 1., -1., -1., 1., 1., -1., -1., 1., -1.]);
        this.cube_matrix.copyarraytomatrix(cube_points);
        this.cube_indexes = new JitterMatrix(1, "char", 24);
        const cube_point_indexes = new Uint8Array([0, 1, 1, 2, 2, 3, 3, 0, 0, 4, 1, 5, 2, 6, 3, 7, 4, 5, 5, 6, 6, 7, 7, 4]);
        this.cube_indexes.copyarraytomatrix(cube_point_indexes);
        this.bounds = new JitterObject("jit.gl.mesh");
        this.bounds.drawto = drawto;
        this.bounds.draw_mode = "lines";
        this.bounds.line_width = 2;
        this.bounds.vertex_matrix(this.cube_matrix.name);
        this.bounds.index_matrix(this.cube_indexes.name);
        this.bounds.enable = 0;

        this.dummy_node = new JitterObject("jit.anim.node"); // Only used to output a worldtransform
	}

	// (Re)builds the target from the `target` / `targettype` attributes, then the roles.
	// No re-parenting: we just remember which nodes to write to.
	// keep_saved: keep the saved states of roles whose node doesn't change (targettype change, resync)
	apply(keep_saved = false) {
        if (!keep_saved) this.saved = { position: null, yaw: null, pitch: null };
        this.release();
        if (!target) {
            outlet(0, "control");
            return false;
        }
        const t = new Target(target);
        if (!t.valid) {
            error(`tc.fpcontrol: ${target} is not a jit.anim.node or an animable jit.gl object\n`);
            target = "";
            return false;
        }
        this.target = t;
        this.control_obj_type = targettype ? "cam" : "obj";
        if (this.control_obj_type === "obj" && !this.cam) {
            post(`tc.fpcontrol: no camera defined, view-space control will use world axes\n`);
        }
        this.apply_roles();
        this.input.flush(); // Don't apply input received before taking control
        if (!keep_saved || !this.cam_saved) this.save_camera();
		this.set_bounds();
        outlet(0, "control", target);
        return true;
	}

    // (Re)builds the role nodes from the position_node / yaw_node / pitch_node attributes.
    // Empty: not controlled. Otherwise it must be the target's own node, one of its ancestors or
    // one of its descendants, and all role nodes must lie on a single parent-child chain
    // (e.g. position on a body node, rotation on a child "head" node). If not, it's reported
    // and left uncontrolled.
    // The deepest node of that chain becomes the leaf: orientation is read from it (bounds stay on the target).
    apply_roles() {
        this.free_roles();
        if (!this.target) return;
        this.leaf = this.target;
        let leaf_chain = this.target.chain_names();
        const resolve_role = (attr, value) => {
            if (!value) return null;
            const n = new Target(value);
            if (n.valid) {
                if (leaf_chain.includes(n.node_name)) return n; // the leaf or one of its ancestors
                const n_chain = n.chain_names();
                if (n_chain.includes(this.leaf.node_name)) { // below the current leaf: deepest so far
                    this.leaf = n;
                    leaf_chain = n_chain;
                    return n;
                }
                n.free();
            }
            error(`tc.fpcontrol: ${attr} ${value} is not on the same parent-child chain as ${target} and the other roles, not controlled\n`);
            return undefined;
        };
        this.roles.position = resolve_role("position_node", position_node);
        if (this.roles.position === undefined) { this.roles.position = null; position_node = ""; }
        this.roles.yaw = resolve_role("yaw_node", yaw_node);
        if (this.roles.yaw === undefined) { this.roles.yaw = null; yaw_node = ""; }
        this.roles.pitch = resolve_role("pitch_node", pitch_node);
        if (this.roles.pitch === undefined) { this.roles.pitch = null; pitch_node = ""; }
        for (const k in this.roles) this.save_role(k);
    }

    // Saves the world state of a role's node, unless it was already saved for that same node.
    // Saved in world space, consistent with how yaw (around world up) and moves are applied.
    save_role(role, force = false) {
        const t = this.roles[role];
        if (!t) return;
        const saved = this.saved[role];
        if (!force && saved && saved.node_name === t.node_name) return;
        const W = t.world();
        this.saved[role] = { node_name: t.node_name, pos: W.pos, quat: W.quat, heading: heading_angle(W.quat) };
    }

    // Saves the current state of all controlled roles, as if the target had just been set
    save_state() {
        for (const k in this.roles) this.save_role(k, true);
        this.save_camera();
    }

    // The saved state of a role, if it is controlled and was saved for its current node
    saved_for(role) {
        const t = this.roles[role];
        const saved = this.saved[role];
        return t && saved && saved.node_name === t.node_name ? saved : null;
    }

    // Turns the yaw node around world up, back to its saved heading. Its pitch/roll are kept.
    reset_yaw() {
        const saved = this.saved_for("yaw");
        if (!saved) return;
        const t = this.roles.yaw;
        let angle = saved.heading - heading_angle(t.world().quat);
        angle = ((angle + 540) % 360) - 180; // shortest way
        t.rotate([WORLD_UP.multNew(angle)]);
    }

    // Gives the pitch node back its saved pitch/roll, keeping its current heading.
    // world quat = yaw(current heading - saved heading) * saved world quat
    reset_pitch() {
        const saved = this.saved_for("pitch");
        if (!saved) return;
        const t = this.roles.pitch;
        const angle = heading_angle(t.world().quat) - saved.heading;
        t.set_world_quat(anim_math.rotate_world(saved.quat, [WORLD_UP.multNew(angle)]));
    }

    reset_rotation() {
        this.reset_yaw(); // yaw first: it may carry the pitch node along
        this.reset_pitch();
    }

    // Moves the position node back to its saved world position
    reset_position() {
        const saved = this.saved_for("position");
        if (!saved) return;
        const t = this.roles.position;
        const current = new FF_Vector(t.world().pos);
        t.translate(new FF_Vector(saved.pos).subNew(current));
    }

    // The Target receiving a role's changes, or null if that role is not controlled
    role(name) {
        return this.roles[name];
    }

    free_roles() {
        for (const k in this.roles) {
            if (this.roles[k]) this.roles[k].free();
            this.roles[k] = null;
        }
        this.leaf = this.target;
    }

    release() {
        this.stop_follow();
        this.free_roles();
        if (this.target) {
            this.target.free();
            this.target = null;
        }
        this.leaf = null;
        this.set_bounds();
    }

    // keep_saved: keep the pose reset_camera() goes back to (resync)
    camera(obj_name, keep_saved = false) {
        if (this.cam && obj_name === this.cam.name) return;
        this.stop_follow();
        if (!keep_saved) this.cam_saved = null;
        if (this.cam) {
            this.cam.free();
            this.cam = null;
        }
        camera = "";
        if (!obj_name) return;
        const t = new Target(obj_name);
        if (t.valid) {
            this.cam = t;
            camera = obj_name;
            this.cam_input.flush(); // Don't apply input received before
            if (!this.cam_saved) this.save_camera();
        } else {
            error(`tc.fpcontrol: camera ${obj_name} is not a jit.anim.node or an animable jit.gl object\n`);
        }
    }

    // Is the camera itself being steered as the target? Both inputs then do the same thing.
    camera_is_target() {
        return !!(this.cam && this.target) && this.control_obj_type === "cam" && this.cam.node_name === this.target.node_name;
    }

    // Starts tracking the target's position, for follow().
    // It's tracked in the space of the closest node that carries both the camera and the target, if any:
    // what that node does already moves the camera, it must not follow it a second time.
    start_follow() {
        const target_chain = this.target.chain_names();
        // No orbit around the camera itself, or around something the camera carries
        const orbit = !target_chain.includes(this.cam.node_name);
        const common = this.cam.chain_names().find(name => target_chain.includes(name));
        const pivot = { orbit, space: orbit && common ? new Target(common) : null, pos: null };
        this.pivot = pivot;
        if (orbit) pivot.pos = this.pivot_position();
    }

    stop_follow() {
        if (this.pivot && this.pivot.space) this.pivot.space.free();
        this.pivot = null;
    }

    // The target's position, in the space it is tracked in
    pivot_position() {
        const pos = this.target.world().pos; // refreshes the common node too
        return this.pivot.space ? as_vec(this.pivot.space.node.send("worldtolocal", pos), pos) : pos;
    }

    // Orbit mode: moves the camera by what the target moved since the last call, whatever moved it.
    // Returns false if the camera isn't orbiting (free mode, no target...).
    follow() {
        if (camera_mode !== 1 || !this.cam || !this.target) return false;
        if (!this.pivot) this.start_follow();
        if (!this.pivot.orbit) return false;
        const space = this.pivot.space;
        const last = this.pivot.pos;
        const pos = this.pivot_position();
        this.pivot.pos = pos;
        const to_world = (p) => new FF_Vector(space ? as_vec(space.node.send("localtoworld", p), p) : p);
        const delta = to_world(pos).subNew(to_world(last));
        if (delta.length() > EPSILON) this.cam.translate(delta);
        return true;
    }

    // Saves the camera's pose, and its offset from the target if there is one
    save_camera() {
        if (!this.cam) return;
        this.follow(); // the target may have moved since the last frame
        const W = this.cam.world();
        const offset = this.target ? new FF_Vector(W.pos).subNew(new FF_Vector(this.target.world().pos)) : null;
        this.cam_saved = { pos: W.pos, quat: W.quat, offset };
    }

    // Brings the camera back to its saved pose: relative to the target's current position when orbiting
    reset_camera() {
        this.cam_input.stop();
        if (this.camera_is_target()) {
            this.reset();
            return;
        }
        if (!this.cam || !this.cam_saved) return;
        const orbiting = this.follow();
        const { quat, offset } = this.cam_saved;
        let pos = new FF_Vector(this.cam_saved.pos);
        if (orbiting && offset) pos = new FF_Vector(this.target.world().pos).addNew(offset);
        this.cam.set_world_quat(quat);
        this.cam.translate(pos.subNew(new FF_Vector(this.cam.world().pos)));
    }

    // Switches to the new nodes of the jit.gl objects that were attached to another one, see Target.reattached().
    // What moves from now on is the new node, so its current pose becomes the saved one.
    follow_attachments() {
        const cam = this.cam && this.cam.reattached();
        const target = this.target && this.target.reattached();
        const roles = Object.values(this.roles).some((t) => t && t.reattached());
        if (!cam && !target && !roles) return;
        this.stop_follow();
        if (cam) this.cam.resolve();
        if (target) this.target.resolve();
        if (target || roles) this.apply_roles();
        this.set_bounds();
        if (cam) {
            this.save_camera();
        } else if (target && this.cam_saved) {
            // The camera didn't change: only its offset from the target did
            this.cam_saved.offset = new FF_Vector(this.cam_saved.pos).subNew(new FF_Vector(this.target.world().pos));
        }
    }

    // Called every frame
    update() {
        this.follow_attachments();
        const input = this.input.flush();
        const cam_input = this.cam_input.flush();
        const cam_is_target = this.camera_is_target();
        if (cam_is_target) {
            input.d_pos.add(cam_input.d_pos);
            input.d_rot.add(cam_input.d_rot);
        }
        // The target first: in orbit mode, the camera then follows it within the same frame.
        if (this.target && has_motion(input)) this.move_target(input);
        if (this.cam && !cam_is_target) this.move_camera(cam_input);
        this.update_bounds();
    }

    // Applies an input to the target, through its role nodes
    move_target({ d_pos, d_rot }) {
        let rots;  // world-space rotations, applied in order: [role, FF_Vector axis * degrees]
        let delta; // world-space translation

        if (this.control_obj_type === "cam") {
            // orientation comes from the deepest controlled node
            ({ rots, delta } = this.steer(this.leaf, d_pos, d_rot, !!this.role("pitch")));
        } else {
            // Objects are turned "by their body": the side facing the viewer follows the stick.
            // Lights are aimed instead (like the camera): where they point follows the stick,
            // which is the opposite rotation since they usually point away from the viewer.
            // TODO: make this a generic option (e.g. an `aim` attribute) instead of a class exception.
            const s = this.target.cls === "jit_gl_light" ? 1 : -1;
            if (controlmode == 0) {
                // View space: axes come from the camera's horizontal heading.
                let right_h = new FF_Vector(1, 0, 0), back_h = new FF_Vector(0, 0, 1);
                if (this.cam) {
                    ({ right_h, back_h } = this.cam.heading_axes(this.cam.world().quat));
                }
                rots = [["pitch", right_h.multNew(s * d_rot.x)], ["yaw", WORLD_UP.multNew(s * d_rot.y)]];
                delta = combine(right_h, d_pos.x, WORLD_UP, d_pos.y, back_h, d_pos.z);

            } else {
                // Object space: everything along the object's own axes.
                // (rotating around a local axis == rotating around that axis expressed in world space)
                const quat = this.leaf.world().quat;
                const right = anim_math.rotate_vector(quat, new FF_Vector(1, 0, 0));
                const up = anim_math.rotate_vector(quat, new FF_Vector(0, 1, 0));
                rots = [["pitch", right.multNew(s * d_rot.x)], ["yaw", up.multNew(s * d_rot.y)]];
                delta = anim_math.rotate_vector(quat, d_pos);
            }
        }

        // A world-space change applied to any ancestor is passed on as-is to the target,
        // so each change can go to its role's node. Rotations pivot around that node's origin.
        // Uncontrolled roles (empty attribute) are skipped.
        for (const [role, r] of rots) {
            const node = this.role(role);
            if (node && r.length() > EPSILON) node.rotate([r]);
        }
        const pos_node = this.role("position");
        if (pos_node && delta.length() > EPSILON) pos_node.translate(delta);
    }

    // Steers `t` (Target) from its own point of view (walk or fly mode). Returns the changes to apply:
    // { rots: [[role, FF_Vector axis * degrees]...] in order, delta: FF_Vector }, in world space.
    // level: cancel roll errors
    steer(t, d_pos, d_rot, level) {
        const quat = t.world().quat;
        let rots, delta;
        if (this.flymode) {
            // Pitch around the actual right axis, then yaw around world up: no roll.
            const right = anim_math.rotate_vector(quat, new FF_Vector(1, 0, 0));
            rots = [["pitch", right.multNew(d_rot.x)], ["yaw", WORLD_UP.multNew(d_rot.y)]];
            delta = anim_math.rotate_vector(quat, d_pos); // Move toward where we look
        } else {
            // Pitch around horizontal right, roll around horizontal back, then yaw around world up.
            // Pitching before yawing keeps the right axis exactly horizontal: no roll creeps in.
            const { right_h, back_h } = t.heading_axes(quat);
            rots = [
                ["pitch", right_h.multNew(d_rot.x)],
                ["pitch", back_h.multNew(d_rot.z)],
                ["yaw", WORLD_UP.multNew(d_rot.y)],
            ];
            // Move on the horizontal plane, Y is world up
            delta = combine(right_h, d_pos.x, WORLD_UP, d_pos.y, back_h, d_pos.z);
        }
        // Predict the resulting orientation to cancel accumulated roll errors
        const correction = level ? this.relevel(anim_math.rotate_world(quat, rots.map(r => r[1]))) : null;
        if (correction) rots.push(["pitch", correction]);
        return { rots, delta };
    }

    // Applies an input to the camera, when it isn't the target
    move_camera({ d_pos, d_rot }) {
        const orbiting = this.follow();
        const moved = has_motion({ d_pos, d_rot });
        if (moved && orbiting) {
            this.orbit(d_pos, d_rot);
        } else if (moved) {
            const { rots, delta } = this.steer(this.cam, d_pos, d_rot, true);
            this.cam.rotate(rots.map(r => r[1]));
            this.cam.translate(delta);
        }
        // With locklook, each re-aiming takes the shortest rotation, which tilts the horizon.
        if ((moved || orbiting) && Number(as_name(this.cam.node.send("getlocklook")))) {
            const correction = this.relevel(this.cam.world().quat, true);
            if (correction) this.cam.rotate([correction]);
        }
    }

    // Turns the camera around the target. Its position and orientation get the same rotation, so the
    // target stays at the same place on screen, centered or not.
    // d_pos z changes the distance, x / y shift the camera along its own right / up axes.
    orbit(d_pos, d_rot) {
        const W = this.cam.world();
        const { right_h, back_h } = this.cam.heading_axes(W.quat);
        const current = new FF_Vector(W.pos).subNew(new FF_Vector(this.target.world().pos));

        // Distance, then shift
        let offset = current.getCopy();
        const dist = offset.length();
        if (dist > EPSILON) {
            offset.mult(Math.max(dist + d_pos.z, Math.min(dist, ORBIT_MIN_DISTANCE)) / dist);
        }
        offset.add(anim_math.rotate_vector(W.quat, new FF_Vector(d_pos.x, d_pos.y, 0)));

        // Keep the camera from going over the top / under the bottom: pitching by a degrees adds a to
        // its pitch, and removes a from its elevation around the target.
        const forward = anim_math.rotate_vector(W.quat, new FF_Vector(0, 0, -1));
        const pitch = Math.atan2(forward.y, -forward.dot(back_h)) * 180 / Math.PI;
        const elevation = Math.atan2(offset.y, offset.dot(back_h)) * 180 / Math.PI;
        const d_pitch = -limit_step(elevation, -limit_step(pitch, d_rot.x));

        const rots = [right_h.multNew(d_pitch), WORLD_UP.multNew(d_rot.y)];
        offset = anim_math.rotate_vector(anim_math.rotate_world([0, 0, 0, 1], rots), offset);
        const correction = this.relevel(anim_math.rotate_world(W.quat, rots));
        if (correction) rots.push(correction); // orientation only
        this.cam.rotate(rots);
        this.cam.translate(offset.subNew(current));
    }

    // Jitter stores quaternions in single precision, so tiny roll errors accumulate over time.
    // Cancel them by rotating around the view axis until the right vector is horizontal again.
    // In walk mode, only do it for tiny rolls so that intentional roll (turn z) is preserved.
    // force: whatever the roll.
    // Returns the world-space correction rotation (FF_Vector axis * degrees), or null.
    relevel(quat, force = false) {
        const right = anim_math.rotate_vector(quat, new FF_Vector(1, 0, 0));
        const up = anim_math.rotate_vector(quat, new FF_Vector(0, 1, 0));
        if (Math.abs(right.y) < 1e-7 || (!force && !this.flymode && Math.abs(right.y) > 0.01)) return null;
        const forward = anim_math.rotate_vector(quat, new FF_Vector(0, 0, -1));
        const angle = Math.atan2(right.y, up.y) * 180 / Math.PI;
        return forward.multNew(angle);
    }

	move(x, y, z) {
		this.input.move(x, y, z);
	}

	turn(x, y, z) {
		this.input.turn(x, y, z);
	}

	camera_move(x, y, z) {
		this.cam_input.move(x, y, z);
	}

	camera_turn(x, y, z) {
		this.cam_input.turn(x, y, z);
	}

	elev(y) {
		this.input.move(0, y, 0);
	}

    // The context renders again after a pause: see handle_pause()
    reset_drives() {
        this.input.reset_drive();
        this.cam_input.reset_drive();
    }

    resume_input() {
        this.input.resume();
        this.cam_input.resume();
    }

	set_flymode(v) {
		// When enabled, the camera can move toward any direction it faces.
		// When disabled, it should not move on the world y axis ("walk mode") unless explicitely sending move messages with non-null Y component.
		this.flymode = v == 1;
	}

	set_drawto(v) {
		this.input.drive.drawto = v;
		this.cam_input.drive.drawto = v;
		this.bounds.drawto = v;
	}

	set_ease(v) {
		this.ease = v;
		this.input.drive.ease = this.ease;
		this.cam_input.drive.ease = this.ease;
	}

    // Stop any ongoing motion, and bring every controlled role back to its saved state
	reset() {
        this.input.stop();
        this.reset_rotation(); // rotations first: they may move the position node
        this.reset_position();
	}

    // Re-resolve targets, e.g. after an object was deleted and created again with the same name
    // (a change of @anim is detected, see follow_attachments)
	resync() {
        if (this.cam) {
            const name = this.cam.name;
            this.cam.free();
            this.cam = null;
            this.camera(name, true);
        }
		if (target) this.apply(true);
    }

    set_show_bounds(v) {
        this.show_bounds = v ? 1 : 0;
        this.set_bounds();
    }

    set_bounds() {
        if (this.show_bounds && this.target && this.control_obj_type === "obj") {
            this.bounds.color = this.target.cls === "jit_anim_node" ? [1, 0, 1, 1] : [1, 1, 1, 1];
            this.bounds.enable = 1;
            this.update_bounds();
        } else {
            this.bounds.enable = 0;
        }
    }

    // Bounds stay on the target (the object given to `control`), even if a role node is deeper
    update_bounds() {
        if (!this.bounds.enable || !this.target) return;
        const W = this.target.world();
        this.bounds.position = W.pos;
        this.bounds.quat = W.quat;
        this.bounds.scale = W.scale;
    }

    world_transform() {
        if (!this.leaf) return null;
        const W = this.leaf.world();
        this.dummy_node.position = W.pos;
        this.dummy_node.quat = W.quat;
        this.dummy_node.scale = W.scale;
        this.dummy_node.update_node();
        return this.dummy_node.worldtransform;
    }

	destroy() {
        this.release();
        if (this.cam) this.cam.free();
        this.cam = null;
		this.input.free();
		this.cam_input.free();
        this.cube_indexes.freepeer();
        this.cube_matrix.freepeer();
        this.bounds.freepeer();
        this.dummy_node.freepeer();
	}
}

loadbang();

// Select the object to use as basis for view-space transforms
function set_camera(name) {
	camera = name || "";
	if (world_bangs) {
	    ctlr.camera(camera);
	}
}
set_camera.local = 1;

// No argument: back to free
function set_camera_mode(v) {
	const i = typeof v === "string" ? CAMERA_MODES.findIndex((m) => m.toLowerCase() === v.toLowerCase()) : Math.trunc(v || 0);
	if (!(i >= 0 && i < CAMERA_MODES.length)) {
		error(`tc.fpcontrol: unknown camera_mode ${v} (${CAMERA_MODES.join(", ")})\n`);
		return;
	}
	camera_mode = i;
	if (ctlr) ctlr.stop_follow(); // don't catch up with what the target did in free mode
}
set_camera_mode.local = 1;

// Select which object to control in view-space (no argument: release the target)
function control(obj_name) {
	targettype = 0;
	set_target(obj_name);
}

// Select which camera to control
function control_camera(obj_name) {
	if (obj_name !== undefined) {
		targettype = 1;
		set_target(obj_name);
	}
}

// Roles explicitly set by the box's attributes, before the first frame: set_target won't override them
const roles_set_at_init = { position: false, yaw: false, pitch: false };

// Setting the target sets all roles to it. Before the first frame (i.e. while the box's
// attributes are being applied), roles given as attributes are kept, whatever the order.
function set_target(name) {
	target = name ? String(name) : "";
	if (!roles_set_at_init.position || world_bangs) position_node = target;
	if (!roles_set_at_init.yaw || world_bangs) yaw_node = target;
	if (!roles_set_at_init.pitch || world_bangs) pitch_node = target;
	if (world_bangs) ctlr.apply();
}
set_target.local = 1;

function set_targettype(v) {
	targettype = v > 0 ? 1 : 0;
	if (world_bangs && target) ctlr.apply(true);
}
set_targettype.local = 1;

// No argument: that role is not controlled anymore
function set_position_node(name) {
	position_node = name ? String(name) : "";
	if (!world_bangs) roles_set_at_init.position = true;
	else ctlr.apply_roles();
}
set_position_node.local = 1;

function set_yaw_node(name) {
	yaw_node = name ? String(name) : "";
	if (!world_bangs) roles_set_at_init.yaw = true;
	else ctlr.apply_roles();
}
set_yaw_node.local = 1;

function set_pitch_node(name) {
	pitch_node = name ? String(name) : "";
	if (!world_bangs) roles_set_at_init.pitch = true;
	else ctlr.apply_roles();
}
set_pitch_node.local = 1;

// Shortcut: the same node receives yaw and pitch (no argument: rotation not controlled)
function rotation_node(name) {
	yaw_node = pitch_node = name ? String(name) : "";
	if (!world_bangs) roles_set_at_init.yaw = roles_set_at_init.pitch = true;
	else ctlr.apply_roles();
}

// Output from the second outlet a list of all controllable jit.gl and jit.anim.node objects in the entire patcher hierarchy
function controllable() {
	controllable_objects = [];
	top_level_patcher.applydeepif(
		add_to_controllable_list,
		is_controllable_applydeepif
	);
	outlet(1, "controllable");
	for (let obj of controllable_objects) {
		outlet(1, obj.maxclass, obj.getattr("name"));
	}
	outlet(1, "done");
}

function add_to_controllable_list(obj) {
	controllable_objects.push(obj);
}
add_to_controllable_list.local = 1;

function is_controllable_applydeepif(obj) {
	return (
		obj.maxclass == "jit.anim.node" ||
		is_controllable(obj.maxclass.replaceAll(".", "_"))
	);
}
is_controllable_applydeepif.local = 1;

function resync() {
	ctlr.resync();
}

// Bring the target back to the state it had when it was set as target (or at the last save_state).
// Only controlled roles are affected.
function reset() {
	ctlr.reset();
}

function reset_position() {
	ctlr.reset_position();
}

function reset_yaw() {
	ctlr.reset_yaw();
}

// Pitch and roll
function reset_pitch() {
	ctlr.reset_pitch();
}

function reset_rotation() {
	ctlr.reset_rotation();
}

// Bring the camera back to the pose it had when the camera or the target was set (or at the last save_state)
function reset_camera() {
	ctlr.reset_camera();
}

// Save the current state as the one reset* messages go back to
function save_state() {
	ctlr.save_state();
}

function move(x, y, z) {
	ctlr.move(x, y, z);
}

function turn(x, y, z) {
	ctlr.turn(x, y, z);
}

// Same as move / turn, for the camera (see camera_mode)
function camera_move(x, y, z) {
	ctlr.camera_move(x, y, z);
}

function camera_turn(x, y, z) {
	ctlr.camera_turn(x, y, z);
}

function elev(v) {
	ctlr.elev(v);
}

// Output of an external jit.anim.drive: t is the delta to multiply x y z by. The drive already does the
// easing, so the result is applied directly, whatever our `ease`.
function anim_move(x, y, z, t = 1) {
	ctlr.input.add_move(x * t, y * t, z * t);
}

function anim_turn(x, y, z, t = 1) {
	ctlr.input.add_turn(x * t, y * t, z * t);
}

function set_ease(v) {
	ctlr.set_ease(v);
	ease = v;
}
set_ease.local = 1;

function set_flymode(v) {
	flymode = v == undefined ? !flymode : v == 1; // If flymode with no argument is provided, act as a toggle
	ctlr.set_flymode(flymode);
}
set_flymode.local = 1;

function set_show_bounds(v) {
	show_bounds = v == true;
	ctlr.set_show_bounds(show_bounds);
}
set_show_bounds.local = 1;

function set_controlmode(v) {
    controlmode = v > 0 ? 1 : 0;
}
set_controlmode.local = 1;

function bang() {
    const t = ctlr.world_transform();
	if (t) outlet(0, t);
}

function loadbang() {
	if (!top_level_patcher) {
		top_level_patcher = get_top_level_patcher();
		anim_math = new AnimMath();
		ctlr = new Controller(drawto);
	}
}

function notifydeleted() {
	ctlr.destroy();
	anim_math.free();
	ctx_finder.dispose();
	if (ctx_lstnr) ctx_lstnr.freepeer();
}

/////////////////////////////////////////////
// DEBUG: evaluate code sent by test/tc.debug.bridge.js (node.script), reply on outlet 0.
// Only active with @debug 1.
/////////////////////////////////////////////

function dbg_eval(id, code) {
    if (!debug) {
        error("tc.fpcontrol: dbg_eval is disabled, set @debug 1 to enable it\n");
        outlet(0, "dbg_result", id, JSON.stringify({ error: "dbg_eval disabled, set @debug 1" }));
        return;
    }
    let result;
    try {
        const value = eval(code);
        result = JSON.stringify(value === undefined ? null : value, (k, v) =>
            ArrayBuffer.isView(v) ? Array.from(v) : v
        );
    } catch (e) {
        result = JSON.stringify({ error: String(e), stack: e && e.stack });
    }
    outlet(0, "dbg_result", id, result === undefined ? "null" : result);
}

/////////////////////////////////////////////
// HELPER METHODS
/////////////////////////////////////////////

function is_controllable(obj_class) {
	// Using jit.proxy syntax (ie 'jit_gl_mesh' and not 'jit.gl.mesh')
	return ANIMABLE_GL_OBJECTS.includes(obj_class);
}
is_controllable.local = 1;

function get_top_level_patcher() {
	let prev = 0;
	let owner = this.patcher.box;
	while (owner) {
		prev = owner;
		owner = owner.patcher.box;
	}
	return prev ? prev.patcher : this.patcher;
}
get_top_level_patcher.local = 1;

// Normalizes a name returned by a getter (may come as a string or a one-element array)
function as_name(v) {
    if (Array.isArray(v)) v = v[0];
    if (v === undefined || v === null) return "";
    return String(v);
}
as_name.local = 1;

// Normalizes a numeric list returned by a getter, with a fallback if it's missing/malformed
function as_vec(v, fallback) {
    if (!v || v.length < fallback.length) return fallback.slice();
    const out = [];
    for (let i = 0; i < fallback.length; i++) out.push(Number(v[i]));
    return out;
}
as_vec.local = 1;

// Heading of an orientation: its rotation around world up, in degrees.
// Taken from the right vector, which stays horizontal with yaw/pitch (no flip past vertical);
// falls back to the view direction if the right vector is vertical (90 degrees roll).
function heading_angle(quat) {
    const right = anim_math.rotate_vector(quat, new FF_Vector(1, 0, 0));
    if (Math.hypot(right.x, right.z) > 1e-4) {
        return Math.atan2(-right.z, right.x) * 180 / Math.PI; // yaw(a) maps x to (cos a, 0, -sin a)
    }
    const forward = anim_math.rotate_vector(quat, new FF_Vector(0, 0, -1));
    return Math.atan2(-forward.x, -forward.z) * 180 / Math.PI; // yaw(a) maps -z to (-sin a, 0, -cos a)
}
heading_angle.local = 1;

// Does this input ({ d_pos, d_rot }) do anything?
function has_motion({ d_pos, d_rot }) {
    return d_pos.length() > EPSILON || d_rot.length() > EPSILON;
}
has_motion.local = 1;

// Limits `step` so that angle + step stays within +/- ORBIT_MAX_PITCH.
// If it's already out of it, it can only come back.
function limit_step(angle, step) {
    const min = Math.min(-ORBIT_MAX_PITCH, angle);
    const max = Math.max(ORBIT_MAX_PITCH, angle);
    return Math.min(max, Math.max(min, angle + step)) - angle;
}
limit_step.local = 1;

// a * sa + b * sb + c * sc, for FF_Vectors a, b, c
function combine(a, sa, b, sb, c, sc) {
    const out = a.multNew(sa);
    out.add(b.multNew(sb));
    out.add(c.multNew(sc));
    return out;
}
combine.local = 1;

/////////////////////////////////////////////
// GL Context
/////////////////////////////////////////////
let ctx_root;
let ctx_lstnr;
let frame_event = null; // the context event we update on (the first of draw/swap we see)
function set_root(new_root) {
    ctx_root = new_root;
    if (ctx_lstnr) {
        ctx_lstnr.freepeer();
        ctx_lstnr = null;
    }
    ctx_lstnr = new JitterListener(new_root, ctx_callback);
}
set_root.local = 1;

// PAUSES
// While the context isn't rendering (e.g. a disabled jit.world) we get no event and the drives aren't
// updated, but messages still come in. On the first frame after that, a drive applies its speed over the
// whole elapsed time, and the target jumps. So on that frame we reset the drives and drop what was received
// meanwhile, and on the next one we give them their speeds back. That next frame's input is dropped too: a drive
// may be updated after us in a given frame, in which case its jump only gets here one frame later.
const PAUSE_MS = 500; // no frame for that long: the context was paused
let last_frame_time = 0;
let last_interval = 0;
let resuming = false; // drives were reset on the last frame
function handle_pause() {
    const now = Date.now();
    const interval = now - last_frame_time; // huge on the very first frame, which is handled the same way
    // Consecutive long intervals are a slow rendering (e.g. offline capture), not a pause
    if (interval > PAUSE_MS && last_interval <= PAUSE_MS) {
        ctlr.reset_drives();
        resuming = true;
    } else if (resuming) {
        ctlr.resume_input();
        resuming = false;
    }
    last_frame_time = now;
    last_interval = interval;
}
handle_pause.local = 1;

function ctx_callback(event) {
    switch (event.eventname) {
        case "swap": case "draw":
            if (!world_bangs) {
                // First world bang: world initialized, we can set the camera
                world_bangs = true;
                set_camera(camera);
                if (target) ctlr.apply(); // roles were already set from the box attributes
            }
            // Update once per frame only: reading world transforms twice in the same frame
            // could give stale values, and the second write would cancel the first.
            if (!frame_event) frame_event = event.eventname;
            if (event.eventname === frame_event) {
                handle_pause();
                ctlr.update();
            }
            break;
        default:
            break;
    }
}
ctx_callback.local = 1;

// Note: implicit.context.js turns `drawto` into a getter that already returns `arg` when this
// is called, so we can't compare against it: we track what we applied ourselves.
let applied_drawto = "";
function dosetdrawto(arg) {
	if (!arg || arg === applied_drawto) return; // bounce
	applied_drawto = arg;
	ctlr.set_drawto(arg);
}
dosetdrawto.local = 1;
