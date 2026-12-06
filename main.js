"use strict";

let gl;
let surface;
let lightSphere;
let pivotSphere;
let shProgram;
let spaceball;
let lightAngle = 0;
let textureMode = 0;

// Texture rotation angle in radians.
let textureRotationAngle = 0;
let isAutoRotating = false;

// Texture-space pivot point. It remains fixed during rotation.
let texturePivotU = 0.3;
let texturePivotV = 0.2;

const texturePivotStep = 0.01;
const textureRotationStep = Math.PI / 180;

// The pivot marker is hidden while the texture is being rotated.
let lastTextureRotationChangeTime = 0;
const pivotSphereHideDelay = 700; // milliseconds

function ShaderProgram(name, program) {
  this.name = name;
  this.prog = program;

  this.iAttribVertex = -1;
  this.iAttribNormal = -1;
  this.iTexCoord = -1;
  this.iTangent = -1;
  this.iBitangent = -1;
  this.iColor = -1;
  this.iModelViewMatrix = -1;
  this.iProjectionMatrix = -1;
  this.iLightPos = -1;
  this.iIsLight = -1;
  this.iTMU0 = -1;
  this.iTMU1 = -1;
  this.iTMU2 = -1;
  this.iTexturePivot = -1;
  this.iTextureRotationAngle = -1;

  this.Use = function () {
    gl.useProgram(this.prog);
  };
}

function updateSurface() {
  const u = +document.getElementById("uSlider").value;
  const v = +document.getElementById("vSlider").value;
  surface.BufferData(CreateSurfaceData(u, v));
}

function setTextureMode(value) {
  textureMode = +value;
}

function setTextureRotation(value) {
  textureRotationAngle = (+value * Math.PI) / 180;

  // Hide the pivot marker while the rotation slider is being moved.
  lastTextureRotationChangeTime = performance.now();

  document.getElementById("textureRotationValue").textContent = value + "°";
}

function toggleAutoRotate(checked) {
  isAutoRotating = checked;
}

function getPivotSurfacePoint() {
  const uMax = 2 * Math.PI;
  const vMin = -0.5;
  const vMax = 1;

  // Convert normalized texture coordinates back
  // to the surface parameters u and v.
  const u = texturePivotU * uMax;
  const v = vMin + texturePivotV * (vMax - vMin);

  return getSurfacePoint(u, v);
}

function initKeyboardControls() {
  window.addEventListener("keydown", (event) => {
    const key = event.key.toLowerCase();

    // Move the texture rotation center along u.
    if (key === "a") {
      texturePivotU -= texturePivotStep;
    } else if (key === "d") {
      texturePivotU += texturePivotStep;
    }

    // Move the texture rotation center along v.
    else if (key === "w") {
      texturePivotV += texturePivotStep;
    } else if (key === "s") {
      texturePivotV -= texturePivotStep;
    }

    // Rotate texture coordinates with the keyboard as well.
    else if (key === "q") {
      textureRotationAngle -= textureRotationStep;

      // Hide the pivot marker while rotating with the keyboard.
      lastTextureRotationChangeTime = performance.now();
    } else if (key === "e") {
      textureRotationAngle += textureRotationStep;

      // Hide the pivot marker while rotating with the keyboard.
      lastTextureRotationChangeTime = performance.now();
    }

    // u is periodic: 0 <= u < 1.
    texturePivotU = (texturePivotU + 1) % 1;

    // Texture coordinate v is normalized to [0, 1].
    texturePivotV = Math.min(1, Math.max(0, texturePivotV));
  });
}

function draw() {
  gl.clearColor(0, 0, 0, 1);
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

  let projection = m4.perspective(Math.PI / 8, 1280 / 720, 4, 20);
  let modelView = spaceball.getViewMatrix();

  let rotateToPointZero = m4.axisRotation([0.707, 0.707, 0], 0.7);
  let translateToPointZero = m4.translation(0, 0, -10);

  let matAccum0 = m4.multiply(rotateToPointZero, modelView);
  let matAccum1 = m4.multiply(translateToPointZero, matAccum0);

  let lx = 1.8 * Math.cos(lightAngle);
  let ly = 0.8;
  let lz = 1.8 * Math.sin(lightAngle);

  let m = matAccum1;
  let viewLight = [
    m.at(0) * lx + m.at(4) * ly + m.at(8) * lz + m.at(12),
    m.at(1) * lx + m.at(5) * ly + m.at(9) * lz + m.at(13),
    m.at(2) * lx + m.at(6) * ly + m.at(10) * lz + m.at(14),
  ];

  gl.uniformMatrix4fv(shProgram.iProjectionMatrix, false, projection);
  gl.uniform3fv(shProgram.iLightPos, viewLight);

  // Bind the three surface textures to texture units.
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, surface.idTextureDiffuse);
  gl.uniform1i(shProgram.iTMU0, 0);

  gl.activeTexture(gl.TEXTURE1);
  gl.bindTexture(gl.TEXTURE_2D, surface.idTextureSpecular);
  gl.uniform1i(shProgram.iTMU1, 1);

  gl.activeTexture(gl.TEXTURE2);
  gl.bindTexture(gl.TEXTURE_2D, surface.idTextureNormal);
  gl.uniform1i(shProgram.iTMU2, 2);

  // Draw the main surface with lighting and texturing.
  gl.uniform1i(shProgram.iIsLight, 0);
  gl.uniformMatrix4fv(shProgram.iModelViewMatrix, false, matAccum1);
  gl.uniform4fv(shProgram.iColor, [1, 0.85, 0.1, 1]);
  gl.uniform1i(shProgram.iTextureMode, textureMode);

  // Texture rotation is performed in the fragment shader:
  // translate(-pivot), rotate, translate(+pivot).
  gl.uniform2f(shProgram.iTexturePivot, texturePivotU, texturePivotV);
  gl.uniform1f(shProgram.iTextureRotationAngle, textureRotationAngle);

  surface.Draw();

  // Show the pivot sphere only when the texture is not rotating.
  const timeSinceRotationChange =
    performance.now() - lastTextureRotationChangeTime;

  const isPivotSphereVisible = timeSinceRotationChange > pivotSphereHideDelay;

  if (isPivotSphereVisible) {
    const pivotPoint = getPivotSurfacePoint();

    let pivotModelView = m4.multiply(
      matAccum1,
      m4.translation(pivotPoint[0], pivotPoint[1], pivotPoint[2]),
    );

    gl.uniform1i(shProgram.iIsLight, 1);
    gl.uniformMatrix4fv(shProgram.iModelViewMatrix, false, pivotModelView);
    gl.uniform4fv(shProgram.iColor, [0, 1, 0, 1]);
    pivotSphere.Draw();
  }

  // Draw the light source as a small sphere.
  let lightModelView = m4.multiply(matAccum1, m4.translation(lx, ly, lz));

  gl.uniform1i(shProgram.iIsLight, 1);
  gl.uniformMatrix4fv(shProgram.iModelViewMatrix, false, lightModelView);
  gl.uniform4fv(shProgram.iColor, [1, 1, 0.9, 1]);
  lightSphere.Draw();
}

function animate() {
  lightAngle += 0.02;

  if (isAutoRotating) {
    textureRotationAngle = (textureRotationAngle + 0.015) % (2 * Math.PI);
    const deg = Math.round((textureRotationAngle * 180) / Math.PI);
    document.getElementById("textureRotationSlider").value = deg;
    document.getElementById("textureRotationValue").textContent = deg + "°";
  }

  draw();
  requestAnimationFrame(animate);
}

function initGL() {
  let prog = createProgram(gl, vertexShaderSource, fragmentShaderSource);

  shProgram = new ShaderProgram("Textured", prog);
  shProgram.Use();

  shProgram.iAttribVertex = gl.getAttribLocation(prog, "vertex");
  shProgram.iAttribNormal = gl.getAttribLocation(prog, "normal");
  shProgram.iTexCoord = gl.getAttribLocation(prog, "texCoord");
  shProgram.iTangent = gl.getAttribLocation(prog, "tangent");
  shProgram.iBitangent = gl.getAttribLocation(prog, "bitangent");

  shProgram.iModelViewMatrix = gl.getUniformLocation(prog, "ModelViewMatrix");
  shProgram.iProjectionMatrix = gl.getUniformLocation(prog, "ProjectionMatrix");
  shProgram.iLightPos = gl.getUniformLocation(prog, "lightPos");
  shProgram.iColor = gl.getUniformLocation(prog, "color");
  shProgram.iIsLight = gl.getUniformLocation(prog, "isLight");

  shProgram.iTMU0 = gl.getUniformLocation(prog, "iTMU0");
  shProgram.iTMU1 = gl.getUniformLocation(prog, "iTMU1");
  shProgram.iTMU2 = gl.getUniformLocation(prog, "iTMU2");
  shProgram.iTextureMode = gl.getUniformLocation(prog, "textureMode");
  shProgram.iTexturePivot = gl.getUniformLocation(prog, "uTexturePivot");
  shProgram.iTextureRotationAngle = gl.getUniformLocation(
    prog,
    "uTextureRotationAngle",
  );

  gl.uniform1i(shProgram.iTextureMode, textureMode);

  gl.uniform1i(shProgram.iTMU0, 0);
  gl.uniform1i(shProgram.iTMU1, 1);
  gl.uniform1i(shProgram.iTMU2, 2);

  surface = new Model("Surface");
  surface.BufferData(CreateSurfaceData());

  surface.idTextureDiffuse = LoadTexture("./assets/diffuse.jpg", 0);
  surface.idTextureSpecular = LoadTexture("./assets/specular.jpg", 1);
  surface.idTextureNormal = LoadTexture("./assets/normal.png", 2);

  lightSphere = new Model("LightSphere");
  lightSphere.BufferData(CreateSphereData(0.08, 16));

  pivotSphere = new Model("PivotSphere");
  pivotSphere.BufferData(CreateSphereData(0.05, 16));

  gl.enable(gl.DEPTH_TEST);
}

function createProgram(gl, vShader, fShader) {
  let vsh = gl.createShader(gl.VERTEX_SHADER);
  gl.shaderSource(vsh, vShader);
  gl.compileShader(vsh);

  if (!gl.getShaderParameter(vsh, gl.COMPILE_STATUS)) {
    throw new Error("Error in vertex shader: " + gl.getShaderInfoLog(vsh));
  }

  let fsh = gl.createShader(gl.FRAGMENT_SHADER);
  gl.shaderSource(fsh, fShader);
  gl.compileShader(fsh);

  if (!gl.getShaderParameter(fsh, gl.COMPILE_STATUS)) {
    throw new Error("Error in fragment shader: " + gl.getShaderInfoLog(fsh));
  }

  let prog = gl.createProgram();
  gl.attachShader(prog, vsh);
  gl.attachShader(prog, fsh);
  gl.linkProgram(prog);

  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    throw new Error("Link error in program: " + gl.getProgramInfoLog(prog));
  }

  return prog;
}

function init() {
  let canvas;

  try {
    canvas = document.getElementById("webglcanvas");
    gl = canvas.getContext("webgl");

    if (!gl) {
      throw "Browser does not support WebGL";
    }
  } catch (e) {
    document.getElementById("canvas-holder").innerHTML =
      "<p>Sorry, could not get a WebGL graphics context.</p>";
    return;
  }

  try {
    initGL();
  } catch (e) {
    document.getElementById("canvas-holder").innerHTML =
      "<p>Sorry, could not initialize the WebGL graphics context: " +
      e +
      "</p>";
    return;
  }

  spaceball = new TrackballRotator(canvas, draw, 0);
  initKeyboardControls();
  animate();
}
