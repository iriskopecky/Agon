//set up the canvas
const canvas = document.querySelector('#battle-canvas');
const context = canvas.getContext('2d');
let canvasWidth = canvas.clientWidth;
let canvasHeight = canvas.clientHeight;
let tileSide = 8;
const accent = "#df0000";
let camera = {
    x: 0,
    y: 0,
    zoom: 1
}
let boardWidth;
let boardHeight;

//retrieve the battle
let battleData = null;
let lastDrawnTick = 0;
let currentTick = 0;
let currentFrame = null;
let terasIcons;

start();
async function start() {
    //get the data and set up.
    await retrieveBattle();

    if (battleData == null) {
        console.log("Failed to retrieve battle from the server. Rendering errors will follow.");
    }
    await buildIcons();

    resizeCanvas();
    centerCamera();

    //build the first (current) frame
    buildFirstFrame();

    //render the board.
    drawCurrentFrame();
}

window.addEventListener('resize', () => {
    resizeCanvas();
    centerCamera();
    drawCurrentFrame();
});


/**
 * Build the map of team icons to use.
 */
async function buildIcons() {
    terasIcons = new Map();
    for (const [teamId, team] of Object.entries(battleData.teams)) {
        let iconUrl = team.imageUrl;
        let color = team.teamColor;
        //get the image
        const image = new Image();
        image.src = iconUrl;
        await image.decode();
        //get a recolored version of the image.
        const tempCanvas = document.createElement("canvas");
        tempCanvas.width = image.naturalWidth;
        tempCanvas.height = image.naturalHeight;
        let tempContext = tempCanvas.getContext('2d');
        tempContext.drawImage(image, 0, 0);
        tempContext.globalCompositeOperation = "source-in"; //ensure we only recolor pixels that already are there.
        tempContext.fillStyle = color;
        tempContext.fillRect(0, 0, tempCanvas.width, tempCanvas.height);
        //save it.
        terasIcons.set(Number(teamId), tempCanvas);
    }
}

/**
 * Create the first frame.
 */
function buildFirstFrame() {
    currentFrame = {
        portents: battleData.initial.initialPortents,
        generators: battleData.initial.generators,
        teamMap: battleData.teams,
        terata: battleData.initial.initialTerata
    }
}

/**
 * Handle resizing the canvas.
 */
function resizeCanvas() {
    boardWidth = battleData.boardWidth;
    boardHeight = battleData.boardHeight;
    canvasWidth = canvas.clientWidth;
    canvasHeight = canvas.clientHeight;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.round(canvasWidth * dpr);
    canvas.height = Math.round(canvasHeight * dpr);
    context.setTransform(dpr, 0, 0, dpr, 0, 0);
    tileSide = Math.min(canvasWidth/boardWidth, canvasHeight/boardHeight);
}

/**
 * Center the camera on the board.
 */
function centerCamera() {
    const pixelWidth = boardWidth * tileSide * camera.zoom;
    const pixelHeight = boardHeight * tileSide * camera.zoom;

    camera.x = (canvasWidth - pixelWidth) / 2;
    camera.y = (canvasHeight - pixelHeight) / 2;
}

/**
 * Retrieves the replay of the battle from the server.
 */
async function retrieveBattle() {
    const csrfToken = document.querySelector('meta[name="_csrf"]').content;
    const csrfHeader = document.querySelector('meta[name="_csrf_header"]').content;

    const response = await fetch(window.location.href + "/run", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            [csrfHeader]: csrfToken
        }
    });
    battleData = await response.json();
}

/**
 * Draws the current frame onto the canvas
 */
function drawCurrentFrame() {
    context.save();

    //zoom and pan the camera
    context.translate(camera.x, camera.y);
    context.scale(camera.zoom, camera.zoom);
    
    //draw the portent generator bg
    drawPortentGeneratorOverlay();

    //draw portents onto the map.
    drawPortents();

    //draw the game grid
    drawGrid();

    //draw terata onto the map
    drawTerata();

    context.restore();
}

/**
 * Draws the game grid
 */
function drawGrid() {
    let opacity = Math.min(0.6, 0.15 * camera.zoom);
    context.strokeStyle = `rgba(223, 0, 0, ${opacity})`;
    context.lineWidth = 1;

    for (let x = 1; x < boardWidth; x++) {
        context.beginPath();
        context.moveTo(x * tileSide, 0);
        context.lineTo(x * tileSide, boardHeight * tileSide);
        context.stroke();
    }

    for (let y = 1; y < boardHeight; y++) {
        context.beginPath();
        context.moveTo(0, y * tileSide);
        context.lineTo(boardWidth * tileSide, y * tileSide);
        context.stroke();
    }

    //draw board border.
    context.lineWidth = 4;
    context.beginPath()
    context.moveTo(0, 0);
    context.lineTo(0, boardWidth * tileSide);
    context.lineTo(boardWidth * tileSide, boardHeight * tileSide);
    context.lineTo(boardWidth * tileSide, 0);
    context.lineTo(0, 0);
    context.stroke();
}

/**
 * Draws the background overlay for the portent generators
 */
function drawPortentGeneratorOverlay() {
    let opacity = 0.2;
    context.fillStyle = `rgba(0, 200, 0, ${opacity})`;
    for (const pos of currentFrame.generators) {
        let screenX = pos.x * tileSide;
        let screenY = pos.y * tileSide;
        context.fillRect(screenX, screenY, tileSide, tileSide);
    }
}

/**
 * Draw portents onto the map.
 */
function drawPortents() {
    for (const pos of currentFrame.portents) {
        let screenX = pos.x * tileSide;
        let screenY = pos.y * tileSide;
        let portents = pos.portents;
        let opacity = Math.min(0.7, 0.13 * portents);
        context.fillStyle = `rgba(0, 0, 200, ${opacity})`;
        context.fillRect(screenX, screenY, tileSide, tileSide);
    }
}

/**
 * Draw terata onto the map.
 */
function drawTerata() {
    const padding = 2;
    const terasSize = tileSide - 2 * padding;
    for (const teras of currentFrame.terata) {
        let x = teras.x * tileSide + padding;
        let y = teras.y * tileSide + padding;
        let id = teras.teamId;
        let health = teras.health;
        let image = terasIcons.get(id);
        context.drawImage(image, x, y, terasSize, terasSize);
    }
}