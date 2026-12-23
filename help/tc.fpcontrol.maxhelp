{
 "patcher": {
  "fileversion": 1,
  "appversion": {
   "major": 9,
   "minor": 2,
   "revision": 3,
   "architecture": "x64",
   "modernui": 1
  },
  "classnamespace": "box",
  "rect": [
   100.0,
   100.0,
   760.0,
   786.0
  ],
  "default_fontsize": 13.0,
  "gridsize": [
   5.0,
   5.0
  ],
  "integercoordinates": 1,
  "boxes": [
   {
    "box": {
     "id": "helpname",
     "maxclass": "jsui",
     "filename": "helpname.js",
     "jsarguments": [
      "tc.fpcontrol"
     ],
     "border": 0,
     "ignoreclick": 1,
     "numinlets": 1,
     "numoutlets": 1,
     "outlettype": [
      ""
     ],
     "parameter_enable": 0,
     "patching_rect": [
      10,
      10,
      305,
      55
     ]
    }
   },
   {
    "box": {
     "id": "starter",
     "maxclass": "newobj",
     "numinlets": 1,
     "numoutlets": 1,
     "patching_rect": [
      10,
      130,
      220,
      23.0
     ],
     "text": "js helpstarter.js tc.fpcontrol",
     "outlettype": [
      ""
     ],
     "saved_object_attributes": {
      "filename": "helpstarter.js",
      "parameter_enable": 0
     }
    }
   },
   {
    "box": {
     "id": "obj-1",
     "maxclass": "newobj",
     "numinlets": 0,
     "numoutlets": 0,
     "patching_rect": [
      10,
      85,
      100,
      23.0
     ],
     "text": "p basic",
     "patcher": {
      "fileversion": 1,
      "appversion": {
       "major": 9,
       "minor": 2,
       "revision": 3,
       "architecture": "x64",
       "modernui": 1
      },
      "classnamespace": "box",
      "rect": [
       0.0,
       26.0,
       760.0,
       760.0
      ],
      "default_fontsize": 13.0,
      "gridsize": [
       5.0,
       5.0
      ],
      "integercoordinates": 1,
      "showontab": 1,
      "boxes": [
       {
        "box": {
         "id": "obj-1",
         "maxclass": "jsui",
         "filename": "helpdetails.js",
         "jsarguments": [
          "tc.fpcontrol"
         ],
         "border": 0,
         "ignoreclick": 1,
         "numinlets": 1,
         "numoutlets": 1,
         "outlettype": [
          ""
         ],
         "parameter_enable": 0,
         "patching_rect": [
          10,
          10,
          740,
          120
         ]
        }
       },
       {
        "box": {
         "id": "obj-2",
         "maxclass": "toggle",
         "numinlets": 1,
         "numoutlets": 1,
         "outlettype": [
          "int"
         ],
         "parameter_enable": 0,
         "patching_rect": [
          10,
          145,
          24.0,
          24.0
         ]
        }
       },
       {
        "box": {
         "id": "obj-3",
         "maxclass": "newobj",
         "numinlets": 1,
         "numoutlets": 3,
         "patching_rect": [
          40,
          145,
          446,
          23.0
         ],
         "text": "jit.world gpw @enable 1 @erase_color 0 0 0 1 @sync 0 @fps 60",
         "outlettype": [
          "jit_matrix",
          "bang",
          ""
         ]
        }
       },
       {
        "box": {
         "id": "obj-4",
         "maxclass": "jit.fpsgui",
         "numinlets": 1,
         "numoutlets": 2,
         "outlettype": [
          "",
          ""
         ],
         "patching_rect": [
          490.0,
          145.0,
          80.0,
          35.0
         ]
        }
       },
       {
        "box": {
         "color": [
          1.0,
          0.0,
          0.0,
          1.0
         ],
         "id": "obj-5",
         "maxclass": "newobj",
         "numinlets": 0,
         "numoutlets": 0,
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
          "rect": [
           746.0,
           143.0,
           866.0,
           755.0
          ],
          "integercoordinates": 1,
          "boxes": [
           {
            "box": {
             "id": "obj-15",
             "maxclass": "newobj",
             "numinlets": 1,
             "numoutlets": 2,
             "outlettype": [
              "",
              ""
             ],
             "patching_rect": [
              448.0,
              296.0,
              275.0,
              22.0
             ],
             "text": "jit.anim.node @name plato_anim @position -4 0 0"
            }
           },
           {
            "box": {
             "id": "obj-14",
             "maxclass": "newobj",
             "numinlets": 1,
             "numoutlets": 2,
             "outlettype": [
              "",
              ""
             ],
             "patching_rect": [
              27.0,
              296.0,
              272.0,
              22.0
             ],
             "text": "jit.anim.node @name torus_anim @position 4 0 0"
            }
           },
           {
            "box": {
             "id": "obj-3",
             "maxclass": "newobj",
             "numinlets": 1,
             "numoutlets": 2,
             "outlettype": [
              "",
              ""
             ],
             "patching_rect": [
              27.0,
              231.0,
              199.0,
              22.0
             ],
             "text": "jit.anim.node @name torus_&_plato"
            }
           },
           {
            "box": {
             "id": "obj-6",
             "maxclass": "newobj",
             "numinlets": 0,
             "numoutlets": 1,
             "outlettype": [
              ""
             ],
             "patching_rect": [
              20.0,
              635.0,
              61.0,
              22.0
             ],
             "text": "r reset_all"
            }
           },
           {
            "box": {
             "id": "obj-11",
             "linecount": 2,
             "maxclass": "message",
             "numinlets": 2,
             "numoutlets": 1,
             "outlettype": [
              ""
             ],
             "patching_rect": [
              20.0,
              665.0,
              91.0,
              35.0
             ],
             "text": "anim_reset, position 0 0 0"
            }
           },
           {
            "box": {
             "id": "obj-2",
             "maxclass": "newobj",
             "numinlets": 1,
             "numoutlets": 1,
             "outlettype": [
              ""
             ],
             "patching_rect": [
              124.0,
              554.0,
              54.0,
              22.0
             ],
             "text": "deferlow"
            }
           },
           {
            "box": {
             "fontname": "Arial",
             "fontsize": 13.0,
             "id": "obj-39",
             "maxclass": "message",
             "numinlets": 2,
             "numoutlets": 1,
             "outlettype": [
              ""
             ],
             "patching_rect": [
              492.0,
              678.0,
              137.0,
              23.0
             ],
             "text": "read baluster-vase.gltf"
            }
           },
           {
            "box": {
             "fontname": "Arial",
             "fontsize": 13.0,
             "id": "obj-42",
             "maxclass": "message",
             "numinlets": 2,
             "numoutlets": 1,
             "outlettype": [
              ""
             ],
             "patching_rect": [
              291.0,
              678.0,
              189.0,
              23.0
             ],
             "text": "read pocillopora-damicornis.gltf"
            }
           },
           {
            "box": {
             "id": "obj-37",
             "maxclass": "newobj",
             "numinlets": 1,
             "numoutlets": 1,
             "outlettype": [
              ""
             ],
             "patching_rect": [
              444.0,
              587.0,
              70.0,
              22.0
             ],
             "text": "loadmess 2"
            }
           },
           {
            "box": {
             "format": 6,
             "id": "obj-33",
             "maxclass": "flonum",
             "numinlets": 1,
             "numoutlets": 2,
             "outlettype": [
              "",
              "bang"
             ],
             "parameter_enable": 0,
             "patching_rect": [
              537.0,
              616.0,
              50.0,
              22.0
             ]
            }
           },
           {
            "box": {
             "id": "obj-34",
             "maxclass": "message",
             "numinlets": 2,
             "numoutlets": 1,
             "outlettype": [
              ""
             ],
             "patching_rect": [
              537.0,
              643.0,
              86.0,
              22.0
             ],
             "text": "metalness $1"
            }
           },
           {
            "box": {
             "format": 6,
             "id": "obj-35",
             "maxclass": "flonum",
             "numinlets": 1,
             "numoutlets": 2,
             "outlettype": [
              "",
              "bang"
             ],
             "parameter_enable": 0,
             "patching_rect": [
              444.0,
              616.0,
              50.0,
              22.0
             ]
            }
           },
           {
            "box": {
             "id": "obj-36",
             "maxclass": "message",
             "numinlets": 2,
             "numoutlets": 1,
             "outlettype": [
              ""
             ],
             "patching_rect": [
              444.0,
              643.0,
              87.0,
              22.0
             ],
             "text": "roughness $1"
            }
           },
           {
            "box": {
             "id": "obj-32",
             "maxclass": "newobj",
             "numinlets": 1,
             "numoutlets": 1,
             "outlettype": [
              "bang"
             ],
             "patching_rect": [
              124.0,
              522.0,
              58.0,
              22.0
             ],
             "text": "loadbang"
            }
           },
           {
            "box": {
             "id": "obj-26",
             "maxclass": "newobj",
             "numinlets": 2,
             "numoutlets": 2,
             "outlettype": [
              "",
              ""
             ],
             "patching_rect": [
              124.0,
              643.0,
              264.0,
              22.0
             ],
             "text": "substitute jit_gl_texture environment_texture"
            }
           },
           {
            "box": {
             "id": "obj-27",
             "maxclass": "newobj",
             "numinlets": 1,
             "numoutlets": 1,
             "outlettype": [
              ""
             ],
             "patching_rect": [
              124.0,
              678.0,
              145.0,
              22.0
             ],
             "text": "prepend sendmaterial 1"
            }
           },
           {
            "box": {
             "id": "obj-20",
             "maxclass": "newobj",
             "numinlets": 1,
             "numoutlets": 2,
             "outlettype": [
              "",
              ""
             ],
             "patching_rect": [
              124.0,
              711.0,
              378.0,
              22.0
             ],
             "text": "jit.gl.model @file baluster-vase.gltf @material_mode 3 @name model"
            }
           },
           {
            "box": {
             "id": "obj-16",
             "maxclass": "newobj",
             "numinlets": 1,
             "numoutlets": 2,
             "outlettype": [
              "",
              ""
             ],
             "patching_rect": [
              210.0,
              554.0,
              100.0,
              22.0
             ],
             "text": "jit.gl.skybox"
            }
           },
           {
            "box": {
             "id": "obj-29",
             "maxclass": "newobj",
             "numinlets": 1,
             "numoutlets": 2,
             "outlettype": [
              "jit_gl_texture",
              ""
             ],
             "patching_rect": [
              124.0,
              587.0,
              293.0,
              22.0
             ],
             "text": "jit.gl.environment @file umhlanga_sunrise_2k.exr"
            }
           },
           {
            "box": {
             "id": "obj-79",
             "maxclass": "message",
             "numinlets": 2,
             "numoutlets": 1,
             "outlettype": [
              ""
             ],
             "patching_rect": [
              780.0,
              351.0,
              265.0,
              22.0
             ],
             "text": "position 0 -2 0, rotatexyz -90 0 0, scale 10 10 10"
            }
           },
           {
            "box": {
             "id": "obj-86",
             "maxclass": "newobj",
             "numinlets": 1,
             "numoutlets": 2,
             "outlettype": [
              "bang",
              "bang"
             ],
             "patching_rect": [
              780.0,
              187.0,
              32.0,
              22.0
             ],
             "text": "t b b"
            }
           },
           {
            "box": {
             "id": "obj-85",
             "maxclass": "newobj",
             "numinlets": 0,
             "numoutlets": 1,
             "outlettype": [
              ""
             ],
             "patching_rect": [
              780.0,
              160.0,
              61.0,
              22.0
             ],
             "text": "r reset_all"
            }
           },
           {
            "box": {
             "id": "obj-172",
             "maxclass": "message",
             "numinlets": 2,
             "numoutlets": 1,
             "outlettype": [
              ""
             ],
             "patching_rect": [
              448.0,
              267.0,
              84.0,
              22.0
             ],
             "text": "position -4 0 0"
            }
           },
           {
            "box": {
             "id": "obj-170",
             "maxclass": "message",
             "numinlets": 2,
             "numoutlets": 1,
             "outlettype": [
              ""
             ],
             "patching_rect": [
              220.0,
              267.0,
              80.0,
              22.0
             ],
             "text": "position 4 0 0"
            }
           },
           {
            "box": {
             "id": "obj-142",
             "maxclass": "newobj",
             "numinlets": 0,
             "numoutlets": 1,
             "outlettype": [
              ""
             ],
             "patching_rect": [
              27.0,
              39.0,
              61.0,
              22.0
             ],
             "text": "r reset_all"
            }
           },
           {
            "box": {
             "id": "obj-83",
             "maxclass": "message",
             "numinlets": 2,
             "numoutlets": 1,
             "outlettype": [
              ""
             ],
             "patching_rect": [
              793.0,
              216.0,
              68.0,
              22.0
             ],
             "text": "anim_reset"
            }
           },
           {
            "box": {
             "id": "obj-143",
             "maxclass": "newobj",
             "numinlets": 1,
             "numoutlets": 1,
             "outlettype": [
              ""
             ],
             "patching_rect": [
              364.0,
              110.0,
              650.0,
              22.0
             ],
             "text": "jit.gl.light @name dir_light @shadows 1 @shadowquality hi @direction 0.4 -0.8 -1. @shadowblur 0.1 @shadowrange 50."
            }
           },
           {
            "box": {
             "id": "obj-30",
             "maxclass": "message",
             "numinlets": 2,
             "numoutlets": 1,
             "outlettype": [
              ""
             ],
             "patching_rect": [
              27.0,
              71.0,
              153.0,
              22.0
             ],
             "text": "anim_reset, position 0 0 13"
            }
           },
           {
            "box": {
             "id": "obj-10",
             "maxclass": "newobj",
             "numinlets": 8,
             "numoutlets": 2,
             "outlettype": [
              "",
              ""
             ],
             "patching_rect": [
              27.0,
              453.0,
              117.0,
              22.0
             ],
             "text": "jit.gl.pbr @name pbr"
            }
           },
           {
            "box": {
             "id": "obj-8",
             "maxclass": "newobj",
             "numinlets": 1,
             "numoutlets": 2,
             "outlettype": [
              "",
              ""
             ],
             "patching_rect": [
              27.0,
              402.0,
              613.0,
              22.0
             ],
             "text": "jit.gl.gridshape @name plane @shape plane @material pbr @position 0 -2 0 @rotatexyz -90 0 0 @scale 10 10 10"
            }
           },
           {
            "box": {
             "id": "obj-7",
             "maxclass": "newobj",
             "numinlets": 1,
             "numoutlets": 2,
             "outlettype": [
              "",
              ""
             ],
             "patching_rect": [
              448.0,
              351.0,
              293.0,
              22.0
             ],
             "text": "jit.gl.plato @name plato @shape icosa @material pbr",
             "varname": "icosa"
            }
           },
           {
            "box": {
             "id": "obj-5",
             "maxclass": "newobj",
             "numinlets": 1,
             "numoutlets": 2,
             "outlettype": [
              "",
              ""
             ],
             "patching_rect": [
              27.0,
              351.0,
              319.0,
              22.0
             ],
             "text": "jit.gl.gridshape @name torus @shape torus @material pbr",
             "varname": "torus"
            }
           },
           {
            "box": {
             "id": "obj-4",
             "maxclass": "newobj",
             "numinlets": 1,
             "numoutlets": 2,
             "outlettype": [
              "jit_gl_texture",
              ""
             ],
             "patching_rect": [
              27.0,
              140.0,
              238.0,
              22.0
             ],
             "text": "jit.gl.camera @name cam @position 0 0 13",
             "varname": "cam"
            }
           },
           {
            "box": {
             "attr": "direction",
             "id": "obj-144",
             "maxclass": "attrui",
             "numinlets": 1,
             "numoutlets": 1,
             "outlettype": [
              ""
             ],
             "parameter_enable": 0,
             "patching_rect": [
              364.0,
              79.0,
              206.0,
              22.0
             ]
            }
           },
           {
            "box": {
             "attr": "position",
             "id": "obj-80",
             "maxclass": "attrui",
             "numinlets": 1,
             "numoutlets": 1,
             "outlettype": [
              ""
             ],
             "parameter_enable": 0,
             "patching_rect": [
              27.0,
              110.0,
              275.0,
              22.0
             ]
            }
           },
           {
            "box": {
             "attr": "shadowrange",
             "id": "obj-12",
             "maxclass": "attrui",
             "numinlets": 1,
             "numoutlets": 1,
             "outlettype": [
              ""
             ],
             "parameter_enable": 0,
             "patching_rect": [
              585.0,
              79.0,
              150.0,
              22.0
             ]
            }
           },
           {
            "box": {
             "attr": "position",
             "id": "obj-1",
             "maxclass": "attrui",
             "numinlets": 1,
             "numoutlets": 1,
             "outlettype": [
              ""
             ],
             "parameter_enable": 0,
             "patching_rect": [
              736.0,
              79.0,
              210.0,
              22.0
             ]
            }
           }
          ],
          "lines": [
           {
            "patchline": {
             "destination": [
              "obj-143",
              0
             ],
             "source": [
              "obj-1",
              0
             ]
            }
           },
           {
            "patchline": {
             "destination": [
              "obj-20",
              0
             ],
             "source": [
              "obj-11",
              0
             ]
            }
           },
           {
            "patchline": {
             "destination": [
              "obj-143",
              0
             ],
             "source": [
              "obj-12",
              0
             ]
            }
           },
           {
            "patchline": {
             "destination": [
              "obj-5",
              0
             ],
             "source": [
              "obj-14",
              0
             ]
            }
           },
           {
            "patchline": {
             "destination": [
              "obj-30",
              0
             ],
             "source": [
              "obj-142",
              0
             ]
            }
           },
           {
            "patchline": {
             "destination": [
              "obj-143",
              0
             ],
             "source": [
              "obj-144",
              0
             ]
            }
           },
           {
            "patchline": {
             "destination": [
              "obj-7",
              0
             ],
             "source": [
              "obj-15",
              0
             ]
            }
           },
           {
            "patchline": {
             "destination": [
              "obj-14",
              0
             ],
             "source": [
              "obj-170",
              0
             ]
            }
           },
           {
            "patchline": {
             "destination": [
              "obj-15",
              0
             ],
             "source": [
              "obj-172",
              0
             ]
            }
           },
           {
            "patchline": {
             "destination": [
              "obj-29",
              0
             ],
             "source": [
              "obj-2",
              0
             ]
            }
           },
           {
            "patchline": {
             "destination": [
              "obj-27",
              0
             ],
             "source": [
              "obj-26",
              0
             ]
            }
           },
           {
            "patchline": {
             "destination": [
              "obj-20",
              0
             ],
             "source": [
              "obj-27",
              0
             ]
            }
           },
           {
            "patchline": {
             "destination": [
              "obj-26",
              0
             ],
             "source": [
              "obj-29",
              0
             ]
            }
           },
           {
            "patchline": {
             "destination": [
              "obj-14",
              0
             ],
             "order": 1,
             "source": [
              "obj-3",
              0
             ]
            }
           },
           {
            "patchline": {
             "destination": [
              "obj-15",
              0
             ],
             "order": 0,
             "source": [
              "obj-3",
              0
             ]
            }
           },
           {
            "patchline": {
             "destination": [
              "obj-4",
              0
             ],
             "source": [
              "obj-30",
              0
             ]
            }
           },
           {
            "patchline": {
             "destination": [
              "obj-2",
              0
             ],
             "source": [
              "obj-32",
              0
             ]
            }
           },
           {
            "patchline": {
             "destination": [
              "obj-34",
              0
             ],
             "source": [
              "obj-33",
              0
             ]
            }
           },
           {
            "patchline": {
             "destination": [
              "obj-27",
              0
             ],
             "source": [
              "obj-34",
              0
             ]
            }
           },
           {
            "patchline": {
             "destination": [
              "obj-36",
              0
             ],
             "source": [
              "obj-35",
              0
             ]
            }
           },
           {
            "patchline": {
             "destination": [
              "obj-27",
              0
             ],
             "source": [
              "obj-36",
              0
             ]
            }
           },
           {
            "patchline": {
             "destination": [
              "obj-35",
              0
             ],
             "source": [
              "obj-37",
              0
             ]
            }
           },
           {
            "patchline": {
             "destination": [
              "obj-20",
              0
             ],
             "source": [
              "obj-39",
              0
             ]
            }
           },
           {
            "patchline": {
             "destination": [
              "obj-20",
              0
             ],
             "source": [
              "obj-42",
              0
             ]
            }
           },
           {
            "patchline": {
             "destination": [
              "obj-11",
              0
             ],
             "source": [
              "obj-6",
              0
             ]
            }
           },
           {
            "patchline": {
             "destination": [
              "obj-8",
              0
             ],
             "source": [
              "obj-79",
              0
             ]
            }
           },
           {
            "patchline": {
             "destination": [
              "obj-4",
              0
             ],
             "source": [
              "obj-80",
              0
             ]
            }
           },
           {
            "patchline": {
             "destination": [
              "obj-14",
              0
             ],
             "order": 2,
             "source": [
              "obj-83",
              0
             ]
            }
           },
           {
            "patchline": {
             "destination": [
              "obj-15",
              0
             ],
             "order": 0,
             "source": [
              "obj-83",
              0
             ]
            }
           },
           {
            "patchline": {
             "destination": [
              "obj-3",
              0
             ],
             "order": 3,
             "source": [
              "obj-83",
              0
             ]
            }
           },
           {
            "patchline": {
             "destination": [
              "obj-8",
              0
             ],
             "order": 1,
             "source": [
              "obj-83",
              0
             ]
            }
           },
           {
            "patchline": {
             "destination": [
              "obj-86",
              0
             ],
             "source": [
              "obj-85",
              0
             ]
            }
           },
           {
            "patchline": {
             "destination": [
              "obj-170",
              0
             ],
             "order": 2,
             "source": [
              "obj-86",
              0
             ]
            }
           },
           {
            "patchline": {
             "destination": [
              "obj-172",
              0
             ],
             "order": 1,
             "source": [
              "obj-86",
              0
             ]
            }
           },
           {
            "patchline": {
             "destination": [
              "obj-79",
              0
             ],
             "order": 0,
             "source": [
              "obj-86",
              0
             ]
            }
           },
           {
            "patchline": {
             "destination": [
              "obj-83",
              0
             ],
             "source": [
              "obj-86",
              1
             ]
            }
           }
          ]
         },
         "patching_rect": [
          580.0,
          145.0,
          60.0,
          23.0
         ],
         "text": "p world"
        }
       },
       {
        "box": {
         "id": "obj-6",
         "maxclass": "message",
         "numinlets": 2,
         "numoutlets": 1,
         "outlettype": [
          ""
         ],
         "patching_rect": [
          650,
          145,
          105,
          23.0
         ],
         "text": "; reset_all bang"
        }
       },
       {
        "box": {
         "id": "obj-7",
         "maxclass": "comment",
         "numinlets": 1,
         "numoutlets": 0,
         "patching_rect": [
          650,
          170,
          105,
          21
         ],
         "text": "reset scene"
        }
       },
       {
        "box": {
         "id": "obj-8",
         "maxclass": "comment",
         "numinlets": 1,
         "numoutlets": 0,
         "patching_rect": [
          10,
          195,
          200,
          21
         ],
         "text": "Inputs",
         "fontface": 1
        }
       },
       {
        "box": {
         "id": "obj-9",
         "maxclass": "newobj",
         "numinlets": 1,
         "numoutlets": 3,
         "patching_rect": [
          10,
          220,
          64,
          23.0
         ],
         "text": "gamepad",
         "outlettype": [
          "",
          "",
          ""
         ]
        }
       },
       {
        "box": {
         "id": "obj-10",
         "maxclass": "newobj",
         "numinlets": 1,
         "numoutlets": 3,
         "patching_rect": [
          10,
          255,
          237,
          23.0
         ],
         "text": "tc.gamepad.drive @deadzone 0.15",
         "outlettype": [
          "",
          "",
          ""
         ],
         "filename": "tc.gamepad.drive.js",
         "saved_object_attributes": {
          "embed": 0,
          "parameter_enable": 0
         },
         "textfile": {
          "filename": "tc.gamepad.drive.js",
          "flags": 0,
          "embed": 0,
          "autowatch": 1
         }
        }
       },
       {
        "box": {
         "id": "obj-11",
         "maxclass": "comment",
         "numinlets": 1,
         "numoutlets": 0,
         "patching_rect": [
          10,
          281,
          230,
          38
         ],
         "text": "left stick: move, right stick: turn, triggers: up / down",
         "linecount": 2
        }
       },
       {
        "box": {
         "id": "obj-12",
         "maxclass": "message",
         "numinlets": 2,
         "numoutlets": 1,
         "outlettype": [
          ""
         ],
         "patching_rect": [
          280,
          220,
          93,
          23.0
         ],
         "text": "move 0 0 -1"
        }
       },
       {
        "box": {
         "id": "obj-13",
         "maxclass": "message",
         "numinlets": 2,
         "numoutlets": 1,
         "outlettype": [
          ""
         ],
         "patching_rect": [
          380,
          220,
          86,
          23.0
         ],
         "text": "move 0 0 0"
        }
       },
       {
        "box": {
         "id": "obj-14",
         "maxclass": "message",
         "numinlets": 2,
         "numoutlets": 1,
         "outlettype": [
          ""
         ],
         "patching_rect": [
          280,
          250,
          86,
          23.0
         ],
         "text": "turn 0 1 0"
        }
       },
       {
        "box": {
         "id": "obj-15",
         "maxclass": "message",
         "numinlets": 2,
         "numoutlets": 1,
         "outlettype": [
          ""
         ],
         "patching_rect": [
          380,
          250,
          86,
          23.0
         ],
         "text": "turn 0 0 0"
        }
       },
       {
        "box": {
         "id": "obj-16",
         "maxclass": "message",
         "numinlets": 2,
         "numoutlets": 1,
         "outlettype": [
          ""
         ],
         "patching_rect": [
          280,
          280,
          57,
          23.0
         ],
         "text": "elev 1"
        }
       },
       {
        "box": {
         "id": "obj-17",
         "maxclass": "message",
         "numinlets": 2,
         "numoutlets": 1,
         "outlettype": [
          ""
         ],
         "patching_rect": [
          380,
          280,
          57,
          23.0
         ],
         "text": "elev 0"
        }
       },
       {
        "box": {
         "id": "obj-18",
         "maxclass": "comment",
         "numinlets": 1,
         "numoutlets": 0,
         "patching_rect": [
          280,
          307,
          200,
          38
         ],
         "text": "or move / turn / elev speeds, as for jit.anim.drive",
         "linecount": 2
        }
       },
       {
        "box": {
         "id": "obj-19",
         "maxclass": "comment",
         "numinlets": 1,
         "numoutlets": 0,
         "patching_rect": [
          490,
          195,
          200,
          21
         ],
         "text": "Target",
         "fontface": 1
        }
       },
       {
        "box": {
         "id": "obj-20",
         "maxclass": "message",
         "numinlets": 2,
         "numoutlets": 1,
         "outlettype": [
          ""
         ],
         "patching_rect": [
          490,
          220,
          144,
          23.0
         ],
         "text": "control_camera cam"
        }
       },
       {
        "box": {
         "id": "obj-21",
         "maxclass": "message",
         "numinlets": 2,
         "numoutlets": 1,
         "outlettype": [
          ""
         ],
         "patching_rect": [
          490,
          250,
          108,
          23.0
         ],
         "text": "control torus"
        }
       },
       {
        "box": {
         "id": "obj-22",
         "maxclass": "message",
         "numinlets": 2,
         "numoutlets": 1,
         "outlettype": [
          ""
         ],
         "patching_rect": [
          610,
          250,
          108,
          23.0
         ],
         "text": "control plato"
        }
       },
       {
        "box": {
         "id": "obj-23",
         "maxclass": "message",
         "numinlets": 2,
         "numoutlets": 1,
         "outlettype": [
          ""
         ],
         "patching_rect": [
          490,
          280,
          136,
          23.0
         ],
         "text": "control dir_light"
        }
       },
       {
        "box": {
         "id": "obj-24",
         "maxclass": "message",
         "numinlets": 2,
         "numoutlets": 1,
         "outlettype": [
          ""
         ],
         "patching_rect": [
          640,
          280,
          64,
          23.0
         ],
         "text": "control"
        }
       },
       {
        "box": {
         "id": "obj-25",
         "maxclass": "attrui",
         "attr": "flymode",
         "numinlets": 1,
         "numoutlets": 1,
         "outlettype": [
          ""
         ],
         "parameter_enable": 0,
         "patching_rect": [
          490,
          320,
          240,
          23.0
         ]
        }
       },
       {
        "box": {
         "id": "obj-26",
         "maxclass": "attrui",
         "attr": "controlmode",
         "numinlets": 1,
         "numoutlets": 1,
         "outlettype": [
          ""
         ],
         "parameter_enable": 0,
         "patching_rect": [
          490,
          346,
          240,
          23.0
         ]
        }
       },
       {
        "box": {
         "id": "obj-27",
         "maxclass": "attrui",
         "attr": "ease",
         "numinlets": 1,
         "numoutlets": 1,
         "outlettype": [
          ""
         ],
         "parameter_enable": 0,
         "patching_rect": [
          490,
          372,
          240,
          23.0
         ]
        }
       },
       {
        "box": {
         "id": "obj-28",
         "maxclass": "message",
         "numinlets": 2,
         "numoutlets": 1,
         "outlettype": [
          ""
         ],
         "patching_rect": [
          490,
          405,
          50,
          23.0
         ],
         "text": "reset"
        }
       },
       {
        "box": {
         "id": "obj-29",
         "maxclass": "comment",
         "numinlets": 1,
         "numoutlets": 0,
         "patching_rect": [
          540,
          406,
          220,
          38
         ],
         "text": "back to the pose it had when taken control of",
         "linecount": 2
        }
       },
       {
        "box": {
         "id": "obj-30",
         "maxclass": "newobj",
         "numinlets": 1,
         "numoutlets": 2,
         "patching_rect": [
          10,
          455,
          374,
          23.0
         ],
         "text": "tc.fpcontrol @camera cam @target cam @targettype 1",
         "outlettype": [
          "",
          ""
         ],
         "filename": "tc.controller.js",
         "saved_object_attributes": {
          "embed": 0,
          "parameter_enable": 0
         },
         "textfile": {
          "filename": "tc.controller.js",
          "flags": 0,
          "embed": 0,
          "autowatch": 1
         },
         "color": [
          0.0,
          0.694117647058824,
          0.482352941176471,
          1.0
         ]
        }
       },
       {
        "box": {
         "id": "obj-31",
         "maxclass": "comment",
         "numinlets": 1,
         "numoutlets": 0,
         "patching_rect": [
          10,
          483,
          460,
          38
         ],
         "text": "@camera: the view objects are moved in.\n@target cam @targettype 1: start by steering the camera.",
         "linecount": 2,
         "bubble": 1,
         "bubbleside": 0
        }
       },
       {
        "box": {
         "id": "obj-32",
         "maxclass": "message",
         "numinlets": 2,
         "numoutlets": 1,
         "outlettype": [
          ""
         ],
         "patching_rect": [
          10,
          545,
          220,
          23.0
         ],
         "text": ""
        }
       },
       {
        "box": {
         "id": "obj-33",
         "maxclass": "comment",
         "numinlets": 1,
         "numoutlets": 0,
         "patching_rect": [
          235,
          546,
          150,
          21
         ],
         "text": "current target"
        }
       },
       {
        "box": {
         "id": "obj-34",
         "maxclass": "comment",
         "numinlets": 1,
         "numoutlets": 0,
         "patching_rect": [
          10,
          590,
          740,
          21
         ],
         "text": "Why not just jit.anim.drive?",
         "fontface": 1
        }
       },
       {
        "box": {
         "id": "obj-35",
         "maxclass": "comment",
         "numinlets": 1,
         "numoutlets": 0,
         "patching_rect": [
          10,
          614,
          740,
          72
         ],
         "text": "tc.fpcontrol uses one inside (same messages, same easing), but moves things like in a game: objects move relative to the view (right on the stick is right on screen, whatever their orientation or their parents'), the camera turns without ever tilting the horizon and walks on the ground (or flies with flymode), any jit.gl object or jit.anim.node is taken control of by name without re-parenting, position / yaw / pitch can go to different nodes (rigs tab), and reset brings the target back.",
         "linecount": 4
        }
       }
      ],
      "lines": [
       {
        "patchline": {
         "source": [
          "obj-2",
          0
         ],
         "destination": [
          "obj-3",
          0
         ]
        }
       },
       {
        "patchline": {
         "source": [
          "obj-3",
          1
         ],
         "destination": [
          "obj-4",
          0
         ]
        }
       },
       {
        "patchline": {
         "source": [
          "obj-9",
          0
         ],
         "destination": [
          "obj-10",
          0
         ]
        }
       },
       {
        "patchline": {
         "source": [
          "obj-10",
          0
         ],
         "destination": [
          "obj-30",
          0
         ]
        }
       },
       {
        "patchline": {
         "source": [
          "obj-12",
          0
         ],
         "destination": [
          "obj-30",
          0
         ]
        }
       },
       {
        "patchline": {
         "source": [
          "obj-13",
          0
         ],
         "destination": [
          "obj-30",
          0
         ]
        }
       },
       {
        "patchline": {
         "source": [
          "obj-14",
          0
         ],
         "destination": [
          "obj-30",
          0
         ]
        }
       },
       {
        "patchline": {
         "source": [
          "obj-15",
          0
         ],
         "destination": [
          "obj-30",
          0
         ]
        }
       },
       {
        "patchline": {
         "source": [
          "obj-16",
          0
         ],
         "destination": [
          "obj-30",
          0
         ]
        }
       },
       {
        "patchline": {
         "source": [
          "obj-17",
          0
         ],
         "destination": [
          "obj-30",
          0
         ]
        }
       },
       {
        "patchline": {
         "source": [
          "obj-20",
          0
         ],
         "destination": [
          "obj-30",
          0
         ]
        }
       },
       {
        "patchline": {
         "source": [
          "obj-21",
          0
         ],
         "destination": [
          "obj-30",
          0
         ]
        }
       },
       {
        "patchline": {
         "source": [
          "obj-22",
          0
         ],
         "destination": [
          "obj-30",
          0
         ]
        }
       },
       {
        "patchline": {
         "source": [
          "obj-23",
          0
         ],
         "destination": [
          "obj-30",
          0
         ]
        }
       },
       {
        "patchline": {
         "source": [
          "obj-24",
          0
         ],
         "destination": [
          "obj-30",
          0
         ]
        }
       },
       {
        "patchline": {
         "source": [
          "obj-25",
          0
         ],
         "destination": [
          "obj-30",
          0
         ]
        }
       },
       {
        "patchline": {
         "source": [
          "obj-26",
          0
         ],
         "destination": [
          "obj-30",
          0
         ]
        }
       },
       {
        "patchline": {
         "source": [
          "obj-27",
          0
         ],
         "destination": [
          "obj-30",
          0
         ]
        }
       },
       {
        "patchline": {
         "source": [
          "obj-28",
          0
         ],
         "destination": [
          "obj-30",
          0
         ]
        }
       },
       {
        "patchline": {
         "source": [
          "obj-30",
          0
         ],
         "destination": [
          "obj-32",
          1
         ]
        }
       }
      ]
     },
     "saved_object_attributes": {
      "fontsize": 13.0
     },
     "varname": "basic_tab"
    }
   },
   {
    "box": {
     "id": "obj-2",
     "maxclass": "newobj",
     "numinlets": 0,
     "numoutlets": 0,
     "patching_rect": [
      120,
      85,
      100,
      23.0
     ],
     "text": "p objects",
     "patcher": {
      "fileversion": 1,
      "appversion": {
       "major": 9,
       "minor": 2,
       "revision": 3,
       "architecture": "x64",
       "modernui": 1
      },
      "classnamespace": "box",
      "rect": [
       0.0,
       26.0,
       760.0,
       760.0
      ],
      "default_fontsize": 13.0,
      "gridsize": [
       5.0,
       5.0
      ],
      "integercoordinates": 1,
      "showontab": 1,
      "boxes": [
       {
        "box": {
         "id": "obj-1",
         "maxclass": "jsui",
         "filename": "helpname.js",
         "jsarguments": [
          "tc.fpcontrol"
         ],
         "border": 0,
         "ignoreclick": 1,
         "numinlets": 1,
         "numoutlets": 1,
         "outlettype": [
          ""
         ],
         "parameter_enable": 0,
         "patching_rect": [
          10,
          10,
          364,
          58
         ]
        }
       },
       {
        "box": {
         "id": "obj-2",
         "maxclass": "comment",
         "numinlets": 1,
         "numoutlets": 0,
         "patching_rect": [
          10,
          80,
          740,
          21
         ],
         "text": "Controlling objects",
         "fontface": 1
        }
       },
       {
        "box": {
         "id": "obj-3",
         "maxclass": "comment",
         "numinlets": 1,
         "numoutlets": 0,
         "patching_rect": [
          10,
          104,
          740,
          38
         ],
         "text": "control <name>: any jit.gl object or jit.anim.node. A jit.gl object moves through its jit.anim.node: its built-in one, or the one it is attached to (then every object attached to it moves too: torus is attached to torus_anim).",
         "linecount": 2
        }
       },
       {
        "box": {
         "id": "obj-4",
         "maxclass": "message",
         "numinlets": 2,
         "numoutlets": 1,
         "outlettype": [
          ""
         ],
         "patching_rect": [
          10,
          160,
          100,
          23.0
         ],
         "text": "controllable"
        }
       },
       {
        "box": {
         "id": "obj-5",
         "maxclass": "comment",
         "numinlets": 1,
         "numoutlets": 0,
         "patching_rect": [
          120,
          161,
          300,
          21
         ],
         "text": "list every object that can be controlled"
        }
       },
       {
        "box": {
         "id": "obj-6",
         "maxclass": "umenu",
         "numinlets": 1,
         "numoutlets": 3,
         "outlettype": [
          "int",
          "",
          ""
         ],
         "parameter_enable": 0,
         "patching_rect": [
          10,
          270,
          260,
          23.0
         ]
        }
       },
       {
        "box": {
         "id": "obj-7",
         "maxclass": "message",
         "numinlets": 2,
         "numoutlets": 1,
         "outlettype": [
          ""
         ],
         "patching_rect": [
          10,
          305,
          86,
          23.0
         ],
         "text": "control $2"
        }
       },
       {
        "box": {
         "id": "obj-8",
         "maxclass": "message",
         "numinlets": 2,
         "numoutlets": 1,
         "outlettype": [
          ""
         ],
         "patching_rect": [
          280,
          270,
          165,
          23.0
         ],
         "text": "control torus_&_plato"
        }
       },
       {
        "box": {
         "id": "obj-9",
         "maxclass": "comment",
         "numinlets": 1,
         "numoutlets": 0,
         "patching_rect": [
          280,
          296,
          200,
          21
         ],
         "text": "parent node: both objects"
        }
       },
       {
        "box": {
         "id": "obj-10",
         "maxclass": "message",
         "numinlets": 2,
         "numoutlets": 1,
         "outlettype": [
          ""
         ],
         "patching_rect": [
          460,
          270,
          64,
          23.0
         ],
         "text": "control"
        }
       },
       {
        "box": {
         "id": "obj-11",
         "maxclass": "comment",
         "numinlets": 1,
         "numoutlets": 0,
         "patching_rect": [
          532,
          271,
          100,
          21
         ],
         "text": "release"
        }
       },
       {
        "box": {
         "id": "obj-12",
         "maxclass": "message",
         "numinlets": 2,
         "numoutlets": 1,
         "outlettype": [
          ""
         ],
         "patching_rect": [
          10,
          345,
          93,
          23.0
         ],
         "text": "move 0 0 -1"
        }
       },
       {
        "box": {
         "id": "obj-13",
         "maxclass": "message",
         "numinlets": 2,
         "numoutlets": 1,
         "outlettype": [
          ""
         ],
         "patching_rect": [
          105,
          345,
          86,
          23.0
         ],
         "text": "move 1 0 0"
        }
       },
       {
        "box": {
         "id": "obj-14",
         "maxclass": "message",
         "numinlets": 2,
         "numoutlets": 1,
         "outlettype": [
          ""
         ],
         "patching_rect": [
          195,
          345,
          86,
          23.0
         ],
         "text": "move 0 0 0"
        }
       },
       {
        "box": {
         "id": "obj-15",
         "maxclass": "message",
         "numinlets": 2,
         "numoutlets": 1,
         "outlettype": [
          ""
         ],
         "patching_rect": [
          10,
          375,
          86,
          23.0
         ],
         "text": "turn 0 1 0"
        }
       },
       {
        "box": {
         "id": "obj-16",
         "maxclass": "message",
         "numinlets": 2,
         "numoutlets": 1,
         "outlettype": [
          ""
         ],
         "patching_rect": [
          105,
          375,
          86,
          23.0
         ],
         "text": "turn 1 0 0"
        }
       },
       {
        "box": {
         "id": "obj-17",
         "maxclass": "message",
         "numinlets": 2,
         "numoutlets": 1,
         "outlettype": [
          ""
         ],
         "patching_rect": [
          195,
          375,
          86,
          23.0
         ],
         "text": "turn 0 0 0"
        }
       },
       {
        "box": {
         "id": "obj-18",
         "maxclass": "attrui",
         "attr": "controlmode",
         "numinlets": 1,
         "numoutlets": 1,
         "outlettype": [
          ""
         ],
         "parameter_enable": 0,
         "patching_rect": [
          490,
          320,
          250,
          23.0
         ]
        }
       },
       {
        "box": {
         "id": "obj-19",
         "maxclass": "attrui",
         "attr": "show_bounds",
         "numinlets": 1,
         "numoutlets": 1,
         "outlettype": [
          ""
         ],
         "parameter_enable": 0,
         "patching_rect": [
          490,
          346,
          250,
          23.0
         ]
        }
       },
       {
        "box": {
         "id": "obj-20",
         "maxclass": "comment",
         "numinlets": 1,
         "numoutlets": 0,
         "patching_rect": [
          490,
          375,
          260,
          38
         ],
         "text": "controlmode Object space: along the object's own axes (like jit.anim.drive in local mode)",
         "linecount": 2
        }
       },
       {
        "box": {
         "id": "obj-21",
         "maxclass": "newobj",
         "numinlets": 1,
         "numoutlets": 2,
         "patching_rect": [
          10,
          420,
          187,
          23.0
         ],
         "text": "tc.fpcontrol @camera cam",
         "outlettype": [
          "",
          ""
         ],
         "filename": "tc.controller.js",
         "saved_object_attributes": {
          "embed": 0,
          "parameter_enable": 0
         },
         "textfile": {
          "filename": "tc.controller.js",
          "flags": 0,
          "embed": 0,
          "autowatch": 1
         },
         "color": [
          0.0,
          0.694117647058824,
          0.482352941176471,
          1.0
         ]
        }
       },
       {
        "box": {
         "id": "obj-22",
         "maxclass": "newobj",
         "numinlets": 1,
         "numoutlets": 4,
         "patching_rect": [
          120,
          200,
          280,
          23.0
         ],
         "text": "route controllable done jit.gl.camera",
         "outlettype": [
          "",
          "",
          "",
          ""
         ]
        }
       },
       {
        "box": {
         "id": "obj-23",
         "maxclass": "newobj",
         "numinlets": 1,
         "numoutlets": 1,
         "patching_rect": [
          120,
          235,
          115,
          23.0
         ],
         "text": "prepend append",
         "outlettype": [
          ""
         ]
        }
       },
       {
        "box": {
         "id": "obj-24",
         "maxclass": "message",
         "numinlets": 2,
         "numoutlets": 1,
         "outlettype": [
          ""
         ],
         "patching_rect": [
          380,
          235,
          50,
          23.0
         ],
         "text": "clear"
        }
       },
       {
        "box": {
         "id": "obj-25",
         "maxclass": "comment",
         "numinlets": 1,
         "numoutlets": 0,
         "patching_rect": [
          410,
          201,
          130,
          21
         ],
         "text": "cameras left out"
        }
       },
       {
        "box": {
         "id": "obj-26",
         "maxclass": "message",
         "numinlets": 2,
         "numoutlets": 1,
         "outlettype": [
          ""
         ],
         "patching_rect": [
          10,
          460,
          220,
          23.0
         ],
         "text": ""
        }
       },
       {
        "box": {
         "id": "obj-27",
         "maxclass": "comment",
         "numinlets": 1,
         "numoutlets": 0,
         "patching_rect": [
          10,
          510,
          740,
          38
         ],
         "text": "Turning is \"by the body\": the side facing you follows the input. jit.gl.light targets (dir_light) are aimed like a camera instead. Without @camera, world axes are used.",
         "linecount": 2
        }
       }
      ],
      "lines": [
       {
        "patchline": {
         "source": [
          "obj-6",
          1
         ],
         "destination": [
          "obj-7",
          0
         ]
        }
       },
       {
        "patchline": {
         "source": [
          "obj-4",
          0
         ],
         "destination": [
          "obj-21",
          0
         ]
        }
       },
       {
        "patchline": {
         "source": [
          "obj-21",
          1
         ],
         "destination": [
          "obj-22",
          0
         ]
        }
       },
       {
        "patchline": {
         "source": [
          "obj-22",
          0
         ],
         "destination": [
          "obj-24",
          0
         ]
        }
       },
       {
        "patchline": {
         "source": [
          "obj-22",
          3
         ],
         "destination": [
          "obj-23",
          0
         ]
        }
       },
       {
        "patchline": {
         "source": [
          "obj-23",
          0
         ],
         "destination": [
          "obj-6",
          0
         ]
        }
       },
       {
        "patchline": {
         "source": [
          "obj-24",
          0
         ],
         "destination": [
          "obj-6",
          0
         ]
        }
       },
       {
        "patchline": {
         "source": [
          "obj-7",
          0
         ],
         "destination": [
          "obj-21",
          0
         ]
        }
       },
       {
        "patchline": {
         "source": [
          "obj-8",
          0
         ],
         "destination": [
          "obj-21",
          0
         ]
        }
       },
       {
        "patchline": {
         "source": [
          "obj-10",
          0
         ],
         "destination": [
          "obj-21",
          0
         ]
        }
       },
       {
        "patchline": {
         "source": [
          "obj-12",
          0
         ],
         "destination": [
          "obj-21",
          0
         ]
        }
       },
       {
        "patchline": {
         "source": [
          "obj-13",
          0
         ],
         "destination": [
          "obj-21",
          0
         ]
        }
       },
       {
        "patchline": {
         "source": [
          "obj-14",
          0
         ],
         "destination": [
          "obj-21",
          0
         ]
        }
       },
       {
        "patchline": {
         "source": [
          "obj-15",
          0
         ],
         "destination": [
          "obj-21",
          0
         ]
        }
       },
       {
        "patchline": {
         "source": [
          "obj-16",
          0
         ],
         "destination": [
          "obj-21",
          0
         ]
        }
       },
       {
        "patchline": {
         "source": [
          "obj-17",
          0
         ],
         "destination": [
          "obj-21",
          0
         ]
        }
       },
       {
        "patchline": {
         "source": [
          "obj-18",
          0
         ],
         "destination": [
          "obj-21",
          0
         ]
        }
       },
       {
        "patchline": {
         "source": [
          "obj-19",
          0
         ],
         "destination": [
          "obj-21",
          0
         ]
        }
       },
       {
        "patchline": {
         "source": [
          "obj-21",
          0
         ],
         "destination": [
          "obj-26",
          1
         ]
        }
       }
      ]
     },
     "saved_object_attributes": {
      "fontsize": 13.0
     },
     "varname": "objects_tab"
    }
   },
   {
    "box": {
     "id": "obj-3",
     "maxclass": "newobj",
     "numinlets": 0,
     "numoutlets": 0,
     "patching_rect": [
      230,
      85,
      100,
      23.0
     ],
     "text": "p rigs",
     "patcher": {
      "fileversion": 1,
      "appversion": {
       "major": 9,
       "minor": 2,
       "revision": 3,
       "architecture": "x64",
       "modernui": 1
      },
      "classnamespace": "box",
      "rect": [
       0.0,
       26.0,
       760.0,
       760.0
      ],
      "default_fontsize": 13.0,
      "gridsize": [
       5.0,
       5.0
      ],
      "integercoordinates": 1,
      "showontab": 1,
      "boxes": [
       {
        "box": {
         "id": "obj-1",
         "maxclass": "jsui",
         "filename": "helpname.js",
         "jsarguments": [
          "tc.fpcontrol"
         ],
         "border": 0,
         "ignoreclick": 1,
         "numinlets": 1,
         "numoutlets": 1,
         "outlettype": [
          ""
         ],
         "parameter_enable": 0,
         "patching_rect": [
          10,
          10,
          364,
          58
         ]
        }
       },
       {
        "box": {
         "id": "obj-2",
         "maxclass": "comment",
         "numinlets": 1,
         "numoutlets": 0,
         "patching_rect": [
          10,
          80,
          740,
          21
         ],
         "text": "Rigs: position, yaw and pitch on different nodes",
         "fontface": 1
        }
       },
       {
        "box": {
         "id": "obj-3",
         "maxclass": "comment",
         "numinlets": 1,
         "numoutlets": 0,
         "patching_rect": [
          10,
          104,
          740,
          55
         ],
         "text": "position_node, yaw_node and pitch_node name the node receiving each part of the motion: the target, one of its ancestors or descendants, all on one parent-child chain. A role without node is not controlled. Here the pair torus_&_plato moves, but only the torus turns (its node torus_anim is a child of torus_&_plato).",
         "linecount": 3
        }
       },
       {
        "box": {
         "id": "obj-4",
         "maxclass": "message",
         "numinlets": 2,
         "numoutlets": 1,
         "outlettype": [
          ""
         ],
         "patching_rect": [
          10,
          175,
          93,
          23.0
         ],
         "text": "move 0 0 -1"
        }
       },
       {
        "box": {
         "id": "obj-5",
         "maxclass": "message",
         "numinlets": 2,
         "numoutlets": 1,
         "outlettype": [
          ""
         ],
         "patching_rect": [
          105,
          175,
          86,
          23.0
         ],
         "text": "move 1 0 0"
        }
       },
       {
        "box": {
         "id": "obj-6",
         "maxclass": "message",
         "numinlets": 2,
         "numoutlets": 1,
         "outlettype": [
          ""
         ],
         "patching_rect": [
          200,
          175,
          86,
          23.0
         ],
         "text": "turn 0 1 0"
        }
       },
       {
        "box": {
         "id": "obj-7",
         "maxclass": "message",
         "numinlets": 2,
         "numoutlets": 1,
         "outlettype": [
          ""
         ],
         "patching_rect": [
          295,
          175,
          86,
          23.0
         ],
         "text": "turn 1 0 0"
        }
       },
       {
        "box": {
         "id": "obj-8",
         "maxclass": "message",
         "numinlets": 2,
         "numoutlets": 1,
         "outlettype": [
          ""
         ],
         "patching_rect": [
          390,
          175,
          172,
          23.0
         ],
         "text": "move 0 0 0, turn 0 0 0"
        }
       },
       {
        "box": {
         "id": "obj-9",
         "maxclass": "message",
         "numinlets": 2,
         "numoutlets": 1,
         "outlettype": [
          ""
         ],
         "patching_rect": [
          10,
          220,
          187,
          23.0
         ],
         "text": "rotation_node torus_anim"
        }
       },
       {
        "box": {
         "id": "obj-10",
         "maxclass": "comment",
         "numinlets": 1,
         "numoutlets": 0,
         "patching_rect": [
          240,
          221,
          400,
          21
         ],
         "text": "yaw and pitch on the torus only"
        }
       },
       {
        "box": {
         "id": "obj-11",
         "maxclass": "message",
         "numinlets": 2,
         "numoutlets": 1,
         "outlettype": [
          ""
         ],
         "patching_rect": [
          10,
          248,
          187,
          23.0
         ],
         "text": "rotation_node plato_anim"
        }
       },
       {
        "box": {
         "id": "obj-12",
         "maxclass": "comment",
         "numinlets": 1,
         "numoutlets": 0,
         "patching_rect": [
          240,
          249,
          400,
          21
         ],
         "text": "on the icosahedron only"
        }
       },
       {
        "box": {
         "id": "obj-13",
         "maxclass": "message",
         "numinlets": 2,
         "numoutlets": 1,
         "outlettype": [
          ""
         ],
         "patching_rect": [
          10,
          276,
          208,
          23.0
         ],
         "text": "rotation_node torus_&_plato"
        }
       },
       {
        "box": {
         "id": "obj-14",
         "maxclass": "comment",
         "numinlets": 1,
         "numoutlets": 0,
         "patching_rect": [
          240,
          277,
          400,
          21
         ],
         "text": "the whole pair turns"
        }
       },
       {
        "box": {
         "id": "obj-15",
         "maxclass": "message",
         "numinlets": 2,
         "numoutlets": 1,
         "outlettype": [
          ""
         ],
         "patching_rect": [
          10,
          304,
          108,
          23.0
         ],
         "text": "rotation_node"
        }
       },
       {
        "box": {
         "id": "obj-16",
         "maxclass": "comment",
         "numinlets": 1,
         "numoutlets": 0,
         "patching_rect": [
          240,
          305,
          400,
          21
         ],
         "text": "no argument: rotation not controlled"
        }
       },
       {
        "box": {
         "id": "obj-17",
         "maxclass": "message",
         "numinlets": 2,
         "numoutlets": 1,
         "outlettype": [
          ""
         ],
         "patching_rect": [
          10,
          332,
          108,
          23.0
         ],
         "text": "position_node"
        }
       },
       {
        "box": {
         "id": "obj-18",
         "maxclass": "comment",
         "numinlets": 1,
         "numoutlets": 0,
         "patching_rect": [
          240,
          333,
          400,
          21
         ],
         "text": "position not controlled: stays in place"
        }
       },
       {
        "box": {
         "id": "obj-19",
         "maxclass": "message",
         "numinlets": 2,
         "numoutlets": 1,
         "outlettype": [
          ""
         ],
         "patching_rect": [
          10,
          360,
          208,
          23.0
         ],
         "text": "position_node torus_&_plato"
        }
       },
       {
        "box": {
         "id": "obj-20",
         "maxclass": "message",
         "numinlets": 2,
         "numoutlets": 1,
         "outlettype": [
          ""
         ],
         "patching_rect": [
          10,
          422,
          50,
          23.0
         ],
         "text": "reset"
        }
       },
       {
        "box": {
         "id": "obj-21",
         "maxclass": "newobj",
         "numinlets": 1,
         "numoutlets": 2,
         "patching_rect": [
          10,
          462,
          662,
          23.0
         ],
         "text": "tc.fpcontrol @camera cam @target torus_&_plato @yaw_node torus_anim @pitch_node torus_anim",
         "outlettype": [
          "",
          ""
         ],
         "filename": "tc.controller.js",
         "saved_object_attributes": {
          "embed": 0,
          "parameter_enable": 0
         },
         "textfile": {
          "filename": "tc.controller.js",
          "flags": 0,
          "embed": 0,
          "autowatch": 1
         },
         "color": [
          0.0,
          0.694117647058824,
          0.482352941176471,
          1.0
         ]
        }
       },
       {
        "box": {
         "id": "obj-22",
         "maxclass": "comment",
         "numinlets": 1,
         "numoutlets": 0,
         "patching_rect": [
          10,
          490,
          520,
          21
         ],
         "text": "Role attributes given in the box are kept when @target sets the others.",
         "bubble": 1,
         "bubbleside": 0
        }
       },
       {
        "box": {
         "id": "obj-23",
         "maxclass": "comment",
         "numinlets": 1,
         "numoutlets": 0,
         "patching_rect": [
          10,
          545,
          740,
          38
         ],
         "text": "First-person camera rig: a jit.gl.camera attached to a head node, child of a body node: control_camera body, pitch_node head. The body walks and turns, the head looks up and down.",
         "linecount": 2
        }
       }
      ],
      "lines": [
       {
        "patchline": {
         "source": [
          "obj-4",
          0
         ],
         "destination": [
          "obj-21",
          0
         ]
        }
       },
       {
        "patchline": {
         "source": [
          "obj-5",
          0
         ],
         "destination": [
          "obj-21",
          0
         ]
        }
       },
       {
        "patchline": {
         "source": [
          "obj-6",
          0
         ],
         "destination": [
          "obj-21",
          0
         ]
        }
       },
       {
        "patchline": {
         "source": [
          "obj-7",
          0
         ],
         "destination": [
          "obj-21",
          0
         ]
        }
       },
       {
        "patchline": {
         "source": [
          "obj-8",
          0
         ],
         "destination": [
          "obj-21",
          0
         ]
        }
       },
       {
        "patchline": {
         "source": [
          "obj-9",
          0
         ],
         "destination": [
          "obj-21",
          0
         ]
        }
       },
       {
        "patchline": {
         "source": [
          "obj-11",
          0
         ],
         "destination": [
          "obj-21",
          0
         ]
        }
       },
       {
        "patchline": {
         "source": [
          "obj-13",
          0
         ],
         "destination": [
          "obj-21",
          0
         ]
        }
       },
       {
        "patchline": {
         "source": [
          "obj-15",
          0
         ],
         "destination": [
          "obj-21",
          0
         ]
        }
       },
       {
        "patchline": {
         "source": [
          "obj-17",
          0
         ],
         "destination": [
          "obj-21",
          0
         ]
        }
       },
       {
        "patchline": {
         "source": [
          "obj-19",
          0
         ],
         "destination": [
          "obj-21",
          0
         ]
        }
       },
       {
        "patchline": {
         "source": [
          "obj-20",
          0
         ],
         "destination": [
          "obj-21",
          0
         ]
        }
       }
      ]
     },
     "saved_object_attributes": {
      "fontsize": 13.0
     },
     "varname": "rigs_tab"
    }
   },
   {
    "box": {
     "id": "obj-4",
     "maxclass": "newobj",
     "numinlets": 0,
     "numoutlets": 0,
     "patching_rect": [
      340,
      85,
      100,
      23.0
     ],
     "text": "p reset",
     "patcher": {
      "fileversion": 1,
      "appversion": {
       "major": 9,
       "minor": 2,
       "revision": 3,
       "architecture": "x64",
       "modernui": 1
      },
      "classnamespace": "box",
      "rect": [
       0.0,
       26.0,
       760.0,
       760.0
      ],
      "default_fontsize": 13.0,
      "gridsize": [
       5.0,
       5.0
      ],
      "integercoordinates": 1,
      "showontab": 1,
      "boxes": [
       {
        "box": {
         "id": "obj-1",
         "maxclass": "jsui",
         "filename": "helpname.js",
         "jsarguments": [
          "tc.fpcontrol"
         ],
         "border": 0,
         "ignoreclick": 1,
         "numinlets": 1,
         "numoutlets": 1,
         "outlettype": [
          ""
         ],
         "parameter_enable": 0,
         "patching_rect": [
          10,
          10,
          364,
          58
         ]
        }
       },
       {
        "box": {
         "id": "obj-2",
         "maxclass": "comment",
         "numinlets": 1,
         "numoutlets": 0,
         "patching_rect": [
          10,
          80,
          740,
          21
         ],
         "text": "Reset and output",
         "fontface": 1
        }
       },
       {
        "box": {
         "id": "obj-3",
         "maxclass": "comment",
         "numinlets": 1,
         "numoutlets": 0,
         "patching_rect": [
          10,
          104,
          740,
          38
         ],
         "text": "The pose of each controlled role is saved, in world space, when the target is set (or when a role gets a new node). reset stops the motion and goes back to it.",
         "linecount": 2
        }
       },
       {
        "box": {
         "id": "obj-4",
         "maxclass": "message",
         "numinlets": 2,
         "numoutlets": 1,
         "outlettype": [
          ""
         ],
         "patching_rect": [
          10,
          160,
          93,
          23.0
         ],
         "text": "move 1 0 -1"
        }
       },
       {
        "box": {
         "id": "obj-5",
         "maxclass": "message",
         "numinlets": 2,
         "numoutlets": 1,
         "outlettype": [
          ""
         ],
         "patching_rect": [
          105,
          160,
          86,
          23.0
         ],
         "text": "turn 1 1 0"
        }
       },
       {
        "box": {
         "id": "obj-6",
         "maxclass": "message",
         "numinlets": 2,
         "numoutlets": 1,
         "outlettype": [
          ""
         ],
         "patching_rect": [
          200,
          160,
          172,
          23.0
         ],
         "text": "move 0 0 0, turn 0 0 0"
        }
       },
       {
        "box": {
         "id": "obj-7",
         "maxclass": "message",
         "numinlets": 2,
         "numoutlets": 1,
         "outlettype": [
          ""
         ],
         "patching_rect": [
          10,
          200,
          50,
          23.0
         ],
         "text": "reset"
        }
       },
       {
        "box": {
         "id": "obj-8",
         "maxclass": "comment",
         "numinlets": 1,
         "numoutlets": 0,
         "patching_rect": [
          125,
          201,
          300,
          21
         ],
         "text": "position and rotation"
        }
       },
       {
        "box": {
         "id": "obj-9",
         "maxclass": "message",
         "numinlets": 2,
         "numoutlets": 1,
         "outlettype": [
          ""
         ],
         "patching_rect": [
          10,
          228,
          115,
          23.0
         ],
         "text": "reset_position"
        }
       },
       {
        "box": {
         "id": "obj-10",
         "maxclass": "message",
         "numinlets": 2,
         "numoutlets": 1,
         "outlettype": [
          ""
         ],
         "patching_rect": [
          10,
          256,
          115,
          23.0
         ],
         "text": "reset_rotation"
        }
       },
       {
        "box": {
         "id": "obj-11",
         "maxclass": "comment",
         "numinlets": 1,
         "numoutlets": 0,
         "patching_rect": [
          125,
          257,
          300,
          21
         ],
         "text": "yaw and pitch"
        }
       },
       {
        "box": {
         "id": "obj-12",
         "maxclass": "message",
         "numinlets": 2,
         "numoutlets": 1,
         "outlettype": [
          ""
         ],
         "patching_rect": [
          10,
          284,
          79,
          23.0
         ],
         "text": "reset_yaw"
        }
       },
       {
        "box": {
         "id": "obj-13",
         "maxclass": "message",
         "numinlets": 2,
         "numoutlets": 1,
         "outlettype": [
          ""
         ],
         "patching_rect": [
          10,
          312,
          93,
          23.0
         ],
         "text": "reset_pitch"
        }
       },
       {
        "box": {
         "id": "obj-14",
         "maxclass": "comment",
         "numinlets": 1,
         "numoutlets": 0,
         "patching_rect": [
          125,
          313,
          300,
          21
         ],
         "text": "pitch and roll"
        }
       },
       {
        "box": {
         "id": "obj-15",
         "maxclass": "message",
         "numinlets": 2,
         "numoutlets": 1,
         "outlettype": [
          ""
         ],
         "patching_rect": [
          10,
          340,
          86,
          23.0
         ],
         "text": "save_state"
        }
       },
       {
        "box": {
         "id": "obj-16",
         "maxclass": "comment",
         "numinlets": 1,
         "numoutlets": 0,
         "patching_rect": [
          125,
          341,
          300,
          21
         ],
         "text": "the current pose becomes the reset pose"
        }
       },
       {
        "box": {
         "id": "obj-17",
         "maxclass": "message",
         "numinlets": 2,
         "numoutlets": 1,
         "outlettype": [
          ""
         ],
         "patching_rect": [
          450,
          200,
          43,
          23.0
         ],
         "text": "bang"
        }
       },
       {
        "box": {
         "id": "obj-18",
         "maxclass": "comment",
         "numinlets": 1,
         "numoutlets": 0,
         "patching_rect": [
          500,
          201,
          250,
          21
         ],
         "text": "world transform of the controlled node"
        }
       },
       {
        "box": {
         "id": "obj-19",
         "maxclass": "newobj",
         "numinlets": 1,
         "numoutlets": 2,
         "patching_rect": [
          10,
          380,
          396,
          23.0
         ],
         "text": "tc.fpcontrol @camera cam @target plato @show_bounds 0",
         "outlettype": [
          "",
          ""
         ],
         "filename": "tc.controller.js",
         "saved_object_attributes": {
          "embed": 0,
          "parameter_enable": 0
         },
         "textfile": {
          "filename": "tc.controller.js",
          "flags": 0,
          "embed": 0,
          "autowatch": 1
         },
         "color": [
          0.0,
          0.694117647058824,
          0.482352941176471,
          1.0
         ]
        }
       },
       {
        "box": {
         "id": "obj-20",
         "maxclass": "message",
         "numinlets": 2,
         "numoutlets": 1,
         "outlettype": [
          ""
         ],
         "patching_rect": [
          10,
          420,
          740,
          23.0
         ],
         "text": ""
        }
       },
       {
        "box": {
         "id": "obj-21",
         "maxclass": "comment",
         "numinlets": 1,
         "numoutlets": 0,
         "patching_rect": [
          10,
          446,
          600,
          21
         ],
         "text": "bang: the 16 values of the world transform matrix (control messages come out here too)"
        }
       }
      ],
      "lines": [
       {
        "patchline": {
         "source": [
          "obj-4",
          0
         ],
         "destination": [
          "obj-19",
          0
         ]
        }
       },
       {
        "patchline": {
         "source": [
          "obj-5",
          0
         ],
         "destination": [
          "obj-19",
          0
         ]
        }
       },
       {
        "patchline": {
         "source": [
          "obj-6",
          0
         ],
         "destination": [
          "obj-19",
          0
         ]
        }
       },
       {
        "patchline": {
         "source": [
          "obj-7",
          0
         ],
         "destination": [
          "obj-19",
          0
         ]
        }
       },
       {
        "patchline": {
         "source": [
          "obj-9",
          0
         ],
         "destination": [
          "obj-19",
          0
         ]
        }
       },
       {
        "patchline": {
         "source": [
          "obj-10",
          0
         ],
         "destination": [
          "obj-19",
          0
         ]
        }
       },
       {
        "patchline": {
         "source": [
          "obj-12",
          0
         ],
         "destination": [
          "obj-19",
          0
         ]
        }
       },
       {
        "patchline": {
         "source": [
          "obj-13",
          0
         ],
         "destination": [
          "obj-19",
          0
         ]
        }
       },
       {
        "patchline": {
         "source": [
          "obj-15",
          0
         ],
         "destination": [
          "obj-19",
          0
         ]
        }
       },
       {
        "patchline": {
         "source": [
          "obj-17",
          0
         ],
         "destination": [
          "obj-19",
          0
         ]
        }
       },
       {
        "patchline": {
         "source": [
          "obj-19",
          0
         ],
         "destination": [
          "obj-20",
          1
         ]
        }
       }
      ]
     },
     "saved_object_attributes": {
      "fontsize": 13.0
     },
     "varname": "reset_tab"
    }
   },
   {
    "box": {
     "id": "obj-5",
     "maxclass": "newobj",
     "numinlets": 0,
     "numoutlets": 0,
     "patching_rect": [
      450,
      85,
      100,
      23.0
     ],
     "text": "p ?",
     "patcher": {
      "fileversion": 1,
      "appversion": {
       "major": 9,
       "minor": 2,
       "revision": 3,
       "architecture": "x64",
       "modernui": 1
      },
      "classnamespace": "box",
      "rect": [
       0.0,
       26.0,
       760.0,
       760.0
      ],
      "default_fontsize": 13.0,
      "gridsize": [
       5.0,
       5.0
      ],
      "integercoordinates": 1,
      "showontab": 1,
      "boxes": [],
      "lines": []
     },
     "saved_object_attributes": {
      "fontsize": 13.0
     },
     "varname": "q_tab"
    }
   }
  ],
  "lines": [],
  "showrootpatcherontab": 0,
  "showontab": 0,
  "autosave": 0
 }
}