# tc.fpcontrol

Max 9 package (min 9.1.4): first-person control of jit.gl cameras / objects / jit.anim.node hierarchies,
"intuitively" in view space, from gamepad or jit.anim.drive-style `move` / `turn` / `elev` messages.

## Layout

- `javascript/tc.controller.js` — the main object, runs in Max's **[v8]** (not Node). `init/tc.fpcontrol_init.txt`
  aliases it as `[tc.fpcontrol]`. The header comment ("HOW IT WORKS") is the reference for the design.
- `javascript/tc.gamepad.drive.js` — `[tc.gamepad.drive]` (define in the init file): gamepad / generic stick inputs →
  mapped messages (`@lstick_map @rstick_map @triggers_map @shoulders_map`: `<message> <axes>` | `none`; inputs are the
  messages `lstick x y`, `rstick`, `triggers`, `shoulders`), prefs, dict `dictionary` / `read` / `export` / `dump`.
  An attribute message without argument restores its default. Internal functions and setters are `.local = 1`.
  Help `help/tc.gamepad.drive.maxhelp`, ref `docs/tc.gamepad.drive.maxref.xml`, mapping configs (not "presets":
  confusing with pattrstorage) `misc/tc.gamepad.drive.*.json` (`misc` is not in Max's search path: `read` falls back to it).
  `[gamepad]` stick Y is positive up; `move z` positive is backward.
- `test/` — development files, in the repo but left out of the release archives.
- `test/gamepad.drive.maxpat` — former gen abstraction, kept as the reference for
  `test/gamepad.drive.bench.maxpat` + `test/tc.gamepad.bench.js` (verify / run / check_configs / `t <msg>`;
  insert it in debug.maxpat with `script newdefault benchbox 900 650 gamepad.drive.bench` + connect to `bridge`).
- `test/tc.debug.bridge.js` + `test/debug.maxpat` — debug/test harness (see Testing).
- `help/tc.fpcontrol.maxhelp` — help patch (tabs: basic, objects, rigs, reset, 1st person, 3rd person, ?; tab varnames
  `basic_tab` / `q_tab` are required, otherwise helpstarter.js adds duplicate tabs). Each tab has its own `jit.pworld`,
  enabled by `[active]` (only the visible tab renders; `sel 0` also stops the drives, otherwise they catch up on the elapsed
  time and the target jumps when the tab comes back) and its objects in `[p scene]`. Names are global, so they are prefixed
  per tab: `basic_`, `obj_`, `rig_`, `reset_`, `fp_`, `tp_`. Keyboard / mouse in the demos: `[jit.anim.drive @ui_listen 1]`
  with an explicit `@drawto`, scaled in `[p keys_mouse]` (its `anim_move` is +/-1 = 30 units/s). Ref `docs/tc.fpcontrol.maxref.xml`. `README.md` — user docs.
- `package-info.json` — bump `version` for each release, then push a tag with the same version (`1.0.0` or
  `v1.0.0`): `.github/workflows/release.yml` publishes the release and its zip, on GitHub and on Gitea. `.gitattributes` keeps development files (`AGENTS.md`, `CLAUDE.md`, `test/`...)
  out of the release archives.

## Rules

- Prefer Max's built-in files over hand-written maths/utilities. Already used:
  - `include("FF_Vector.js")` — `/Applications/Max 9.2.2.app/Contents/Resources/C74/packages/Jitter Tools/jsextensions/FF_Vector.js`
  - `require("implicit.context.js")` — `.../Jitter Tools/javascript/implicit.context.js` (drawto/root tracking)
  - jit.anim.node methods for rotation/parent-space maths (`localtoworld`, `localtoworld_quat`, `worldtolocal`, `worldtolocal_quat`).
- Never commit unless explicitly asked. The user commits themselves.
- Code can't be run outside Max: test through the debug bridge, in the running patch.

## Architecture (tc.controller.js)

- **Input path** (`class InputChannel`): a `jit.anim.drive` drives a private accumulator node (movemode/turnmode
  `parent`). Two channels: `ctlr.input` (`fp_acc_node_<instance>`, move / turn) and `ctlr.cam_input`
  (`fp_cam_acc_node_<instance>`, camera_move / camera_turn). Each frame `InputChannel.flush()` reads its `position` and `rotate` (angle-axis, degrees), resets
  it, and `Controller.update()` applies the delta to the target. This keeps the drive's easing/speed/units.
  `anim_move` / `anim_turn` `x y z delta` (output of an external jit.anim.drive) bypass our drive: `x*delta...` is
  added to the next `flush()`, without easing. Always set speeds through `InputChannel.move/turn` (they are remembered).
- **Pauses** (`handle_pause`): a drive that wasn't updated (disabled world) applies its speed over the whole elapsed time
  on the next frame. After 500 ms without a frame, the drives are reset (`anim_reset`), then given their last speeds
  back one frame later (`anim_reset` is deferred to the drive's next update and cancels any `move` sent before it). The input
  of both frames is dropped.
- **Frame hook**: a JitterListener on the context root (`set_root` / `ctx_callback`). `update()` runs only for the first
  event name seen (`frame_event`, in practice "swap"), otherwise updates are doubled/stale. The first frame sets
  `world_bangs`, applies the camera and the target.
- **Target** (`class Target`): always resolved to a jit.anim.node. An anim node is used as is; a jit.gl object resolves
  through `getanim` (its built-in node or the user-attached one — they can't be told apart, and the gl object's
  transform attributes are forwarded to it anyway). A node only takes one gl object ("does not allow multiple
  ob3d attachments"), but its child nodes and their objects move with it. Never re-parents anything.
- **Attachment changes**: `Controller.follow_attachments()` (every frame) compares each gl object's `getanim` with the node
  in use and switches to the new one, saving its pose. Needed when a patch opens too: nodes connected with patch cords are
  attached a variable number of frames after the world starts. `resync` is only needed for deleted / recreated objects.
- **Lazy world transforms**: jit.anim.node recomputes world transforms lazily. `Target.refresh()` sends `update_node`
  from the chain root down before reading; write paths `update_node` after writing. Forgetting this gives stale values.
- **AnimMath**: scratch node `fp_math_node_<instance>` + jit.proxy. `rotate_vector(quat, v)` (via `localtoworld`),
  `rotate_world(quat, rotvecs)` (sets `rotate`, then `localtoworld_quat`, i.e. pre-multiplies).
- **Roles**: `position`, `yaw`, `pitch`, each bound to a node name (attributes `position_node`, `yaw_node`,
  `pitch_node`); empty = channel not controlled. Supports rigs (e.g. body node for position+yaw, head node for pitch).
  Role nodes must be the target, an ancestor or a descendant of it, all on a single parent-child chain (e.g. position on
  a body, rotation on a child node); otherwise error + attribute reset to "". The deepest node of that chain is the
  `leaf` (`Controller.leaf`): orientation (object-space axes, camera heading) and `bang` output are read from it.
  Bounds stay on the target itself.
  Changes are applied in world space per role node (`Target.translate`, `Target.rotate`); uncontrolled roles are skipped.
- **Axes**:
  - Camera walk mode: rotations `[pitch around right_h, roll around back_h, yaw around WORLD_UP]`, pitch applied
    before yaw (avoids roll); translation on horizontal axes (`heading_axes`).
  - Camera fly mode: pitch around actual right vector then yaw around up; translation = `rotate_vector(quat, d_pos)`.
  - Objects, View space (`controlmode` 0): axes from the camera heading. Object space (1): object's own local axes.
  - Objects turn "by their body" (rotation sign inverted vs camera: the side facing the viewer follows the stick).
    Exception: a `jit.gl.light` target (class `jit_gl_light`, i.e. controlled by the light's name, not its anim node's)
    is aimed like the camera (not inverted), since lights point away from the viewer. TODO: generic `aim` attribute.
- **Second channel (camera)**: `update()` moves the target (`move_target`), then the camera (`move_camera`), so that an
  orbiting camera follows within the same frame. `steer()` is the walk/fly maths shared by a camera target and the free
  camera. If the camera is the target (type Camera), both inputs are summed.
  - `camera_mode` 1 (Orbit): `follow()` translates the camera by what the target moved, whatever moved it, tracked in the
    space of the closest node carrying both (`this.pivot`; otherwise a camera carried by the rig would move twice).
    `orbit()` gives the same rotation to the camera's offset and orientation: framing is kept without locklook. Pitch and
    elevation limited to ±85°. Falls back to Free without target or if the target is a descendant of the camera.
  - `stop_follow()` must be called whenever tracking has to restart (target, camera or mode change), or the camera jumps.
  - `cam_saved` (`reset_camera`): world pose + offset from the target, the offset being used when orbiting.
- **relevel()**: cancels float32 roll drift around the forward axis (always in fly mode, in walk mode only if
  |right.y| < 0.01; only if the pitch role is controlled). Without it roll drifts ~7e-4 after 20k frames.
- **Saved states / reset**: per role, in world space (`{node_name, pos, quat, heading}`), saved when the target is set
  or when a role gets a new node. `heading_angle(quat)` = `atan2(-right.z, right.x)` (falls back to forward if right is
  vertical). `reset_yaw` rotates around world up by the wrapped heading difference; `reset_pitch` sets
  yaw(current − saved heading) × saved quat; `reset_position` translates by saved − current; `reset` stops the drive,
  then rotation, then position. `control`/`target` clear saved states; `targettype`/`resync` keep them.
- **drawto**: `dosetdrawto` tracks `applied_drawto`. Don't compare with `drawto` — implicit.context's getter already
  returns the new value, so that check always bounced and left the drive without a drawto (nothing moved).
- **Bounds**: a jit.gl.mesh line cube copying the leaf node's world transform each frame (`show_bounds`).

## Message interface

- `control <name>` / `control_camera <name>` / `target <name>` — set the target (and all three roles to it).
  `targettype` attribute: 0 Object, 1 Camera.
- `position_node`, `yaw_node`, `pitch_node` `[name]` — no argument releases the role. `rotation_node [name]` sets
  yaw+pitch. Before the first frame, box-set role attributes win over the target's defaults.
- `camera_move x y z`, `camera_turn x y z` — same as move / turn for the `camera` object, see `camera_mode`
  (0 Free, 1 Orbit). `reset_camera` — `reset` leaves the camera alone.
- `reset`, `reset_position`, `reset_yaw`, `reset_pitch`, `reset_rotation`, `save_state` (current pose becomes the
  reset point).
- `move x y z`, `turn x y z`, `elev v`, `anim_move`, `anim_turn`, `controllable` (lists controllable objects), `resync`,
  `bang` (outputs target world transform).
- Attributes: `ease`, `camera`, `camera_mode`, `flymode`, `controlmode`, `show_bounds`, `debug`.
- `dbg_eval <id> <code>` — eval inside the v8 object, only when `@debug 1`; replies `dbg_result <id> <json>`.

## Testing

Ask the user to open `test/debug.maxpat` (jit.world `fpdbg`, gamepad, scene, bridge). It contains
`[node.script tc.debug.bridge.js @autostart 1 @watch 1]` → `[route ctl tp]` → `[v8 tc.controller @camera cam @debug 1]`
(varname `ctl`) and `[thispatcher]`. The bridge serves HTTP on `127.0.0.1:7474`:

```sh
curl -s localhost:7474/eval --data-binary 'ctlr.target && ctlr.target.world()'   # JS inside the v8 (needs @debug 1)
curl -s localhost:7474/ctl  --data-binary 'control torus'                       # message to the controller
curl -s localhost:7474/tp   --data-binary 'script send torus position 3 0 0'   # message to thispatcher
curl -s localhost:7474/log                                                      # other controller output (?clear=1)
```

Scene varnames: `cam` (0 2 12), `torus` (3 0 0), `grp` anim node (−3 0 0, yaw 45) with `cube`, `node` (0 −1 −3)
with `sph`, `plane`, and `parent` anim node (0 0 −6, yaw 30) → children `child_a` (−1.5 0 0, gridshape `cone_a`) and
`child_b` (1.5 0 0, gridshape `cyl_b`). Gamepad: `[gamepad]` → `[tc.gamepad.drive @deadzone 0.15]` (varname `drive`) → `ctl`.

To test deterministically, bypass the drive: write the accumulator and call `update()` yourself, e.g.
`ctlr.input.node.rotate = [angle_deg, ax, ay, az]; ctlr.input.node.position = [x, y, z]; ctlr.update()`
(`ctlr.cam_input` for the camera).

After editing tc.controller.js, autowatch reloads the script, but **box attributes are not re-applied** (e.g. `@camera`,
`@debug`). Restore the needed state by sending messages, e.g.:

```sh
curl -s localhost:7474/ctl --data-binary 'debug 1'
curl -s localhost:7474/ctl --data-binary 'camera cam'
curl -s localhost:7474/ctl --data-binary 'control_camera cam'   # or: control torus
```

Globals defined via `/eval` (helpers) are lost on reload. If the bridge times out, the patch is probably closed —
ask the user to open it.

## Open questions / known quirks

- A box attribute with no value (e.g. `@pitch_node`) isn't applied by Max, so a box can't start with a role
  released. Proposed: accept a `none` keyword. Not decided.
- `locklook` updates the camera's anim node quat (tested), but re-aims by the shortest rotation, which tilts the horizon:
  `move_camera` levels a locklooked camera when it orbits or receives input (not when it's only used as the view).
- Saved states are world space: if something else moves a parent, `reset` returns to the saved world pose.
