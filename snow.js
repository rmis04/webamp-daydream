/* =========================================================
   Snowflake Effect
   Text-only snowflakes
   - No emoji-style snowflakes
   - No snowplow
   - Snow appears in front of Webamp
   - Does NOT interfere with buttons
   ========================================================= */

const snowSettings = {
  speed: 40,          // Lower number = faster
  flakes: 33,         // Number of snowflakes
  maxSize: 36,        // Maximum snowflake size
  color: "#f7f7f7",   // Snowflake color
  zIndex: 99999       // Keeps snow in front of Webamp
};


/* =========================================================
   SNOWFLAKE CHARACTERS

   The FE0E variation selector tells browsers to display
   these as text symbols instead of colorful emoji.
   ========================================================= */

const snowflakeChars = [
  "\u2744\uFE0E", // ❄︎
  "\u2745\uFE0E", // ❅︎
  "\u2746\uFE0E"  // ❆︎
];


/* =========================================================
   VARIABLES
   ========================================================= */

let snowLayer;
let snowflakes = [];

let viewportWidth = window.innerWidth;
let viewportHeight = window.innerHeight;

let mouseDrift = 0;
let animationTimer = null;


/* =========================================================
   CREATE SNOW LAYER
   ========================================================= */

function createSnowLayer() {

  snowLayer = document.createElement("div");

  Object.assign(snowLayer.style, {

    position: "fixed",

    top: "0",
    left: "0",

    width: "100%",
    height: "100%",

    overflow: "hidden",

    background: "transparent",

    /*
       IMPORTANT:
       This allows you to click THROUGH the snow.
       Webamp buttons remain completely usable.
    */

    pointerEvents: "none",

    /*
       Keeps snow visually above Webamp.
    */

    zIndex: String(snowSettings.zIndex)

  });

  document.body.appendChild(snowLayer);

}


/* =========================================================
   CREATE SNOWFLAKE
   ========================================================= */

function createSnowflake(randomHeight = true) {

  const element = document.createElement("span");


  /* Random snowflake size */

  const size = Math.floor(

    snowSettings.maxSize *

    (0.25 + Math.random() * 0.75)

  );


  /* Pick random snowflake */

  element.textContent =

    snowflakeChars[

      Math.floor(

        Math.random() * snowflakeChars.length

      )

    ];


  /* Snowflake appearance */

  Object.assign(element.style, {

    position: "absolute",

    left: "0px",

    top: "0px",

    color: snowSettings.color,

    fontSize: `${size}px`,

    lineHeight: "1",

    /*
       Symbol fonts help prevent emoji rendering.
    */

    fontFamily:
      '"Arial Unicode MS", "Segoe UI Symbol", Arial, sans-serif',

    fontVariantEmoji: "text",

    userSelect: "none",

    pointerEvents: "none",

    whiteSpace: "nowrap"

  });


  /* Snowflake information */

  const flake = {

    element: element,

    x:
      Math.random() *
      Math.max(
        1,
        viewportWidth - size
      ),

    y:
      randomHeight
        ? Math.random() * viewportHeight
        : -size,

    size: size,

    speedY:
      1 +
      Math.random() * 2,

    phase:
      Math.random() *
      Math.PI *
      2,

    sway:
      8 +
      Math.random() *
      snowSettings.maxSize *
      0.75

  };


  snowLayer.appendChild(element);

  snowflakes.push(flake);

}


/* =========================================================
   RESET SNOWFLAKE
   ========================================================= */

function resetSnowflake(flake) {

  /*
     Generate a new size
  */

  flake.size = Math.floor(

    snowSettings.maxSize *

    (0.25 + Math.random() * 0.75)

  );


  /*
     Start somewhere along the top
  */

  flake.x =

    Math.random() *

    Math.max(
      1,
      viewportWidth - flake.size
    );


  flake.y = -flake.size;


  /*
     Random falling speed
  */

  flake.speedY =

    1 +

    Math.random() * 2;


  /*
     Random sway
  */

  flake.phase =

    Math.random() *

    Math.PI *

    2;


  flake.sway =

    8 +

    Math.random() *

    snowSettings.maxSize *

    0.75;


  /*
     Pick another snowflake symbol
  */

  flake.element.textContent =

    snowflakeChars[

      Math.floor(

        Math.random() *
        snowflakeChars.length

      )

    ];


  /*
     Apply new size
  */

  flake.element.style.fontSize =

    `${flake.size}px`;

}


/* =========================================================
   ANIMATE SNOW
   ========================================================= */

function animateSnow() {

  for (const flake of snowflakes) {


    /* Move downward */

    flake.y += flake.speedY;


    /* Side-to-side movement */

    flake.phase +=

      0.02 +

      Math.random() / 20;


    /*
       Very subtle mouse influence
    */

    flake.x +=

      mouseDrift * 0.15;


    /*
       Calculate sway
    */

    const swayX =

      flake.sway *

      Math.sin(flake.phase);


    const displayX =

      flake.x +

      swayX;


    /*
       Position snowflake
    */

    flake.element.style.transform =

      `translate(${displayX}px, ${flake.y}px)`;


    /*
       Once the snowflake leaves the screen,
       recycle it at the top.
    */

    if (

      flake.y >

        viewportHeight +

        flake.size ||

      displayX >

        viewportWidth +

        flake.size ||

      displayX <

        -flake.size * 2

    ) {

      resetSnowflake(flake);

    }

  }

}


/* =========================================================
   WINDOW RESIZE
   ========================================================= */

function updateViewport() {

  viewportWidth =

    window.innerWidth;


  viewportHeight =

    window.innerHeight;


  if (snowLayer) {

    snowLayer.style.width =

      `${viewportWidth}px`;


    snowLayer.style.height =

      `${viewportHeight}px`;

  }

}


/* =========================================================
   MOUSE DRIFT
   ========================================================= */

function updateMouseDrift(event) {

  if (!viewportWidth) {

    return;

  }


  const ratio =

    event.clientX /

    viewportWidth;


  mouseDrift =

    -1 +

    ratio * 2;

}


/* =========================================================
   START SNOW
   ========================================================= */

function startSnow() {

  if (!document.body) {

    return;

  }


  /*
     Create transparent overlay
  */

  createSnowLayer();


  /*
     Create snowflakes
  */

  for (

    let i = 0;

    i < snowSettings.flakes;

    i++

  ) {

    createSnowflake(true);

  }


  /*
     Start animation
  */

  animationTimer =

    window.setInterval(

      animateSnow,

      snowSettings.speed

    );


  /*
     Listen for browser resize
  */

  window.addEventListener(

    "resize",

    updateViewport

  );


  /*
     Optional subtle mouse movement
  */

  document.addEventListener(

    "mousemove",

    updateMouseDrift

  );

}


/* =========================================================
   STOP SNOW
   ========================================================= */

function stopSnow() {

  if (

    animationTimer !== null

  ) {

    clearInterval(

      animationTimer

    );


    animationTimer = null;

  }


  window.removeEventListener(

    "resize",

    updateViewport

  );


  document.removeEventListener(

    "mousemove",

    updateMouseDrift

  );


  if (snowLayer) {

    snowLayer.remove();

    snowLayer = null;

  }


  snowflakes = [];

}


/* =========================================================
   INITIALIZE
   ========================================================= */

if (

  document.readyState ===

  "loading"

) {

  document.addEventListener(

    "DOMContentLoaded",

    startSnow,

    {
      once: true
    }

  );

} else {

  startSnow();

}
