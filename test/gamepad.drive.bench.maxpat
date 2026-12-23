{
    "patcher": {
        "fileversion": 1,
        "appversion": {
            "major": 9,
            "minor": 2,
            "revision": 0,
            "architecture": "x64",
            "modernui": 1
        },
        "classnamespace": "box",
        "rect": [ 100, 100, 960, 320 ],
        "integercoordinates": 1,
        "boxes": [
            {
                "box": {
                    "id": "in",
                    "maxclass": "inlet",
                    "numinlets": 0,
                    "numoutlets": 1,
                    "patching_rect": [ 20, 20, 30, 30 ],
                    "outlettype": [ "" ],
                    "comment": "verify / run / check_presets / t <message>"
                }
            },
            {
                "box": {
                    "id": "m1",
                    "maxclass": "message",
                    "numinlets": 2,
                    "numoutlets": 1,
                    "patching_rect": [ 80, 20, 75, 22 ],
                    "text": "verify 5000",
                    "outlettype": [ "" ]
                }
            },
            {
                "box": {
                    "id": "m2",
                    "maxclass": "message",
                    "numinlets": 2,
                    "numoutlets": 1,
                    "patching_rect": [ 165, 20, 90, 22 ],
                    "text": "run 100000 10",
                    "outlettype": [ "" ]
                }
            },
            {
                "box": {
                    "id": "m3",
                    "maxclass": "message",
                    "numinlets": 2,
                    "numoutlets": 1,
                    "patching_rect": [ 265, 20, 90, 22 ],
                    "text": "check_configs",
                    "outlettype": [ "" ]
                }
            },
            {
                "box": {
                    "id": "c",
                    "maxclass": "comment",
                    "numinlets": 1,
                    "numoutlets": 0,
                    "patching_rect": [ 380, 20, 500, 20 ],
                    "text": "gen abstraction vs v8 tc.gamepad.drive; see test/tc.gamepad.bench.js"
                }
            },
            {
                "box": {
                    "id": "bench",
                    "maxclass": "newobj",
                    "numinlets": 2,
                    "numoutlets": 7,
                    "patching_rect": [ 20, 80, 520, 22 ],
                    "text": "v8 tc.gamepad.bench.js",
                    "outlettype": [ "", "", "", "", "", "", "" ],
                    "varname": "bench"
                }
            },
            {
                "box": {
                    "id": "gen",
                    "maxclass": "newobj",
                    "numinlets": 1,
                    "numoutlets": 2,
                    "patching_rect": [ 20, 140, 520, 22 ],
                    "text": "gamepad.drive @l_deadzone 0.15 @r_deadzone 0.15 @l_sensitivity 0.4 @r_sensitivity 3 @trigger_sensitivity 0.4",
                    "outlettype": [ "", "" ],
                    "varname": "gen_drive"
                }
            },
            {
                "box": {
                    "id": "v8d",
                    "maxclass": "newobj",
                    "numinlets": 1,
                    "numoutlets": 3,
                    "patching_rect": [ 20, 175, 520, 22 ],
                    "text": "v8 tc.gamepad.drive.js @deadzone 0.15 @stick_sensitivity 0.4 3 @trigger_sensitivity 0.4",
                    "outlettype": [ "", "", "" ],
                    "varname": "v8_drive"
                }
            },
            {
                "box": {
                    "id": "gate",
                    "maxclass": "newobj",
                    "numinlets": 2,
                    "numoutlets": 1,
                    "patching_rect": [ 20, 260, 50, 22 ],
                    "text": "gate 1",
                    "outlettype": [ "" ]
                }
            },
            {
                "box": {
                    "id": "def",
                    "maxclass": "newobj",
                    "numinlets": 1,
                    "numoutlets": 3,
                    "patching_rect": [ 560, 140, 160, 22 ],
                    "text": "v8 tc.gamepad.drive.js",
                    "outlettype": [ "", "", "" ],
                    "varname": "defaults_drive"
                }
            },
            {
                "box": {
                    "id": "tst",
                    "maxclass": "newobj",
                    "numinlets": 1,
                    "numoutlets": 3,
                    "patching_rect": [ 560, 210, 160, 22 ],
                    "text": "v8 tc.gamepad.drive.js",
                    "outlettype": [ "", "", "" ],
                    "varname": "test_drive"
                }
            },
            {
                "box": {
                    "id": "p0",
                    "maxclass": "newobj",
                    "numinlets": 1,
                    "numoutlets": 1,
                    "patching_rect": [ 560, 250, 70, 22 ],
                    "text": "prepend o0",
                    "outlettype": [ "" ]
                }
            },
            {
                "box": {
                    "id": "p1",
                    "maxclass": "newobj",
                    "numinlets": 1,
                    "numoutlets": 1,
                    "patching_rect": [ 640, 250, 70, 22 ],
                    "text": "prepend o1",
                    "outlettype": [ "" ]
                }
            },
            {
                "box": {
                    "id": "p2",
                    "maxclass": "newobj",
                    "numinlets": 1,
                    "numoutlets": 1,
                    "patching_rect": [ 720, 250, 70, 22 ],
                    "text": "prepend o2",
                    "outlettype": [ "" ]
                }
            },
            {
                "box": {
                    "id": "out",
                    "maxclass": "outlet",
                    "numinlets": 1,
                    "numoutlets": 0,
                    "patching_rect": [ 760, 80, 30, 30 ],
                    "comment": "bench results"
                }
            },
            {
                "box": {
                    "id": "print",
                    "maxclass": "newobj",
                    "numinlets": 1,
                    "numoutlets": 0,
                    "patching_rect": [ 800, 120, 120, 22 ],
                    "text": "print gamepad.bench"
                }
            }
        ],
        "lines": [
            {
                "patchline": {
                    "source": [ "in", 0 ],
                    "destination": [ "bench", 0 ]
                }
            },
            {
                "patchline": {
                    "source": [ "m1", 0 ],
                    "destination": [ "bench", 0 ]
                }
            },
            {
                "patchline": {
                    "source": [ "m2", 0 ],
                    "destination": [ "bench", 0 ]
                }
            },
            {
                "patchline": {
                    "source": [ "m3", 0 ],
                    "destination": [ "bench", 0 ]
                }
            },
            {
                "patchline": {
                    "source": [ "bench", 0 ],
                    "destination": [ "gen", 0 ]
                }
            },
            {
                "patchline": {
                    "source": [ "bench", 1 ],
                    "destination": [ "v8d", 0 ]
                }
            },
            {
                "patchline": {
                    "source": [ "bench", 2 ],
                    "destination": [ "gate", 0 ]
                }
            },
            {
                "patchline": {
                    "source": [ "bench", 3 ],
                    "destination": [ "out", 0 ]
                }
            },
            {
                "patchline": {
                    "source": [ "bench", 3 ],
                    "destination": [ "print", 0 ]
                }
            },
            {
                "patchline": {
                    "source": [ "bench", 5 ],
                    "destination": [ "def", 0 ]
                }
            },
            {
                "patchline": {
                    "source": [ "bench", 6 ],
                    "destination": [ "tst", 0 ]
                }
            },
            {
                "patchline": {
                    "source": [ "gen", 0 ],
                    "destination": [ "gate", 1 ]
                }
            },
            {
                "patchline": {
                    "source": [ "v8d", 0 ],
                    "destination": [ "gate", 1 ]
                }
            },
            {
                "patchline": {
                    "source": [ "gate", 0 ],
                    "destination": [ "bench", 1 ]
                }
            },
            {
                "patchline": {
                    "source": [ "def", 2 ],
                    "destination": [ "bench", 1 ]
                }
            },
            {
                "patchline": {
                    "source": [ "tst", 0 ],
                    "destination": [ "p0", 0 ]
                }
            },
            {
                "patchline": {
                    "source": [ "tst", 1 ],
                    "destination": [ "p1", 0 ]
                }
            },
            {
                "patchline": {
                    "source": [ "tst", 2 ],
                    "destination": [ "p2", 0 ]
                }
            },
            {
                "patchline": {
                    "source": [ "p0", 0 ],
                    "destination": [ "bench", 1 ]
                }
            },
            {
                "patchline": {
                    "source": [ "p1", 0 ],
                    "destination": [ "bench", 1 ]
                }
            },
            {
                "patchline": {
                    "source": [ "p2", 0 ],
                    "destination": [ "bench", 1 ]
                }
            }
        ]
    }
}