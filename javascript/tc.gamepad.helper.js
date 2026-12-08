class GamepadStick {
    constructor(dead_zone) {
        this.x = 0.;
        this.y = 0.;
        this.click = 0;
        this.dead_zone = dead_zone;
        this.sensitivity
    }
}

class GamepadState {
    constructor() {
        this.l_stick = new GamepadStick();
        this.r_stick = new GamepadStick();
        this.a = 0;
        this.b = 0;
        this.x = 0;
        this.y = 0;
        this.dpad = {
            up: 0,
            right: 0,
            left: 0,
            down: 0
        }
        this.l_trigger = 0.;
        this.r_trigger = 0.;
        this.l_shoulder = 0;
        this.r_shoulder = 0;
        this.start = 0;
        this.back = 0;
        this.guide = 0;
        // I don't have a controller to test the controls below
        this.misc = 0;
        this.touchpad = { 
            press: 0,
            finger: 0,
            x: 0.,
            y: 0.,
            pressure: 0.,
        }
        this.gyro = {
            x: 0.,
            y: 0.,
            z: 0.,
        }
        this.accel = {
            x: 0.,
            y: 0.,
            z: 0.,
        }
    }
}

class Gamepad {
    constructor() {
        this.state = new GamepadState();
    }
}

const GP = new Gamepad();

function button_a(v) {
    GP.a = v;
}

function button_b(v) {
    GP.b = v;
}

function button_x(v) {
    GP.x = v;
}

function button_y(v) {
    GP.y = v;
}

function button_start(v) {
    GP.start = v;
}

function button_back(v) {
    GP.back = v;
}

function button_guide(v) {
    GP.guide = v;
}

function button_misc1(v) {
    GP.misc = v;
}

function button_touchpad(v) {
    GP.touchpad.press = v;
}
