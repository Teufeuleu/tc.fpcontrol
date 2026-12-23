# tc.fpcontrol

Easy and intuitive control of cameras and objects in "view space" with gamepad, keyboard or anything else in Max.

This is a small Max package consisting of two objects:

- [tc.fpcontrol]: a v8 object that takes in `move` and `turn` messages and applies them to any existing camera, (almost any) jit.gl or [jit.anim.node] object of your patch. It allows to
  - control objects in camera space: if you move the left stick to the right, your object will go to the right of the screen, regardless of its orientation or the position of the camera. Like what you're generally used to in video games. You can always switch to a more classic object space mode where movements are applied relatively to the object's orientation.
  - control cameras in typical video game fashion (1st person, 3rd person...)
  - control objects and a camera at the same time: one stick for the object, the other one for the camera, which can move freely or orbit around the object and follow it.
  - control [jit.anim.node], either single ones, or within a hierarchy, allowing to control multiple objects at once. Position, yaw and pitch can even go to different nodes: typically a body that walks and turns, and a head that looks up and down.
  - go back to where you started with a simple reset message, when you got lost in the void.
  - featuring a bounds box indicating the target object/jit.anim.node (you can turn it off).
  - gives you a list of all controllable objects in your patch. You can populate a menu from that and easily cycle through every object/anim.node to control them one by one.

- [tc.gamepad.drive]: takes the output of a [gamepad] and converts sticks and trigger gestures into `move`, `turn` or other messages to drive [tc.fpcontronl], [jit.anim.node] or other objects. It also has
  - scaled radial deadzones for your quirky always-shifting Xbox sticks, plus sensitivity, response curve, boost when clicking a stick, inverted look and southpaw layout.
  - custom mappings, if you want your sticks, triggers and shoulder buttons to send something else. It doesn't have to be for [tc.fpcontrol], or even for Jitter.
  - configs that you can save and load as JSON files or dictionaries. Two of them are included, for first-person and third-person controls.
  - generic inputs, if your sticks come from somewhere else than [gamepad] (OSC, MIDI...).

## How to use

With a [jit.world] and a [jit.gl.camera @name cam] in your patch:

```
[gamepad]
|
[tc.gamepad.drive]
|
[tc.fpcontrol @camera cam @target cam @targettype 1]
```

You can now move your camera around. Send `control my_object` to [tc.fpcontrol] to take control of an object instead, `control_camera cam` to go back to the camera, and `reset` to bring your target back to where it was when you took control of it.

No gamepad? Plug a [jit.anim.drive @ui_listen 1] straight into [tc.fpcontrol] to use your keyboard and mouse (set its drawto attribute to the name of your [jit.world]). Any other custom source works too, as long as it sends move and turn messages.

Have a look at the help patches for working examples of all this, including first-person and third-person setups.

## How to install

You need Max 9.1.4 or later.

[Download](https://github.com/Teufeuleu/tc.fpcontrol/releases/latest/download/tc.fpcontrol.zip) the latest release, unzip the archive in your Max packages folder (Documents/Max 9/Packages), and restart Max.

## License

[GPL-3.0-or-later](LICENSE)
