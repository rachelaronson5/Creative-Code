let shapes = []; // array to hold all active shapes (circles or jagged)
let backgroundColour = [255, 255, 255]; // initial background colour (white)
let lastMouseMoveTime = 0; // track last time the mouse moved
let mouseStill = false; // flag to detect if the mouse has stopped
let sound; // sound for circles
let triangleSound; // sound for triangles

function preload() {
  // preload the circle sound
  soundFormats('mp3');
  sound = loadSound('harp.mp3',
    () => console.log('Harp sound loaded'), // success callback
    () => { sound = null; } // fail callback
  );

  // preload the triangle sound
  triangleSound = loadSound('triangle.mp3',
    () => console.log('Triangle sound loaded'),
    () => { triangleSound = null; }
  );
}

function setup() {
  createCanvas(windowWidth, windowHeight); // make canvas full window size
  colorMode(HSB, 360, 100, 100, 255); // use HSB mode for easier pastel colours
  noStroke(); // remove shape outlines
  background(255); // white background
}

function draw() {
  // paint background with slight transparency to create trailing effect
  background(backgroundColour[0], backgroundColour[1], backgroundColour[2], 20);

  // loop over all shapes and update them
  for (let i = 0; i < shapes.length; i++) {
    let s = shapes[i];
    fill(s.colour); // set fill colour for shape

    if (s.isJagged) {
      // draw jagged shape using vertices
      beginShape();
      for (let j = 0; j < s.points.length; j++) {
        let p = s.points[j];
        vertex(p.x, p.y);
      }
      endShape(CLOSE);
    } else {
      // draw circle
      ellipse(s.x, s.y, s.size);
    }

    s.alpha -= 1; // gradually fade shape out
    s.size += 5;  // gradually grow shape bigger

    if (s.isJagged) {
      // make jagged shape points expand outward
      for (let j = 0; j < s.points.length; j++) {
        let p = s.points[j];
        let dir = p5.Vector.sub(p, createVector(s.x, s.y)).normalize();
        p.add(dir.mult(2));
      }
    }

    // remove shape if fully transparent, and set background to its colour
    if (s.alpha <= 0) {
      backgroundColour = [hue(s.colour), saturation(s.colour), brightness(s.colour)];
      shapes.splice(i, 1);
      i--;
    }
  }

  // check if mouse has been still for >150ms, stop sounds if yes
  if (millis() - lastMouseMoveTime > 150 && !mouseStill) {
    mouseStill = true;

    if (sound && sound.isPlaying()) {
      sound.stop();
    }
    if (triangleSound && triangleSound.isPlaying()) {
      triangleSound.stop();
    }
  }
}

function mouseMoved() {
  // add two circle shapes on mouse move
  addShape(false);
  addShape(false);

  lastMouseMoveTime = millis(); // update last movement time
  mouseStill = false; // mark mouse as moving

  // play or loop circle sound if loaded and not already playing
  if (sound && sound.isLoaded() && !sound.isPlaying()) {
    sound.loop();
  }
}

function mouseDragged() {
  // add two jagged (triangle-like) shapes on mouse drag
  addShape(true);
  addShape(true);

  lastMouseMoveTime = millis(); // update last movement time
  mouseStill = false; // mark mouse as moving

  // play or loop triangle sound if loaded and not already playing
  if (triangleSound && triangleSound.isLoaded() && !triangleSound.isPlaying()) {
    triangleSound.loop();
  }
}

function addShape(isJagged) {
  // generate a vibrant pastel colour using HSB
  let hueVal = random(0, 360);
  let saturationVal = random(40, 60);  // pastel saturation
  let brightnessVal = random(90, 100); // soft bright pastel
  let vibrantColour = color(hueVal, saturationVal, brightnessVal, 150);

  if (isJagged) {
    // create jagged shape points
    let points = [];
    let numPoints = floor(random(3, 6)); // number of points in jagged shape
    let angleStep = TWO_PI / numPoints;
    let radius = random(5, 10); // initial small radius

    // calculate each point's position
    for (let a = 0; a < TWO_PI; a += angleStep) {
      let offset = random(0.5, 1.5); // randomness for jaggedness
      let x = mouseX + cos(a) * radius * offset;
      let y = mouseY + sin(a) * radius * offset;
      points.push(createVector(x, y));
    }

    // add jagged shape to shapes array
    shapes.push({
      x: mouseX,
      y: mouseY,
      points: points,
      isJagged: true,
      alpha: 150,
      size: radius,
      colour: vibrantColour
    });

  } else {
    // add circle shape to shapes array
    shapes.push({
      x: mouseX + random(-50, 50),
      y: mouseY + random(-50, 50),
      size: random(5, 10),
      isJagged: false,
      alpha: 150,
      colour: vibrantColour
    });
  }
}
