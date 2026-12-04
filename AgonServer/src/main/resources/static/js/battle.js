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
let tickSpeed = 1;
let currentTickSpeed = 1;
let paused = true;
let lastTickTime;

//retrieve the battle
let battleData = null;
let tickChanges = null;
let lastDrawnTick = 0;
let currentTick = 0;
let numTicks = 0;
let currentFrame = null;
let prevFrame = null;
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
    lastTickTime = performance.now();

    //render the board.
    requestAnimationFrame(animationLoop)

    //start ticking
    setTimeout(tick, 1000/tickSpeed);
}

window.addEventListener('resize', () => {
    resizeCanvas();
    centerCamera();
});
document.getElementById("ticks-per-second").addEventListener("change", (e) => {
    let proposedSpeed = e.target.valueAsNumber;
    tickSpeed = (Number.isFinite(proposedSpeed) && proposedSpeed > 0) ? proposedSpeed : 1;
});
//consume zoom events
canvas.addEventListener("wheel", (e) => {
    e.preventDefault(); //prevent the page from scrolling

    //get mouse positioning
    const rect = canvas.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    //get old values.
    const oldZoom = camera.zoom;
    const oldX = camera.x;
    const oldY = camera.y;

    //calculate the zoom effect
    const zoomSensitivity = 0.001;
    const minZoom = 0.5;
    const maxZoom = 8;
    const zoomFactor = Math.exp(e.deltaY * zoomSensitivity * -1); //note scroll up is negative
    const newZoom = Math.max(minZoom, Math.min(maxZoom, oldZoom * zoomFactor));

    //reposition camera and apply zoom
    camera.x = mouseX - (mouseX - oldX) * (newZoom / oldZoom);
    camera.y = mouseY - (mouseY - oldY) * (newZoom / oldZoom);
    camera.zoom = newZoom;
}, {passive: false})

//handle pan
let dragging = false;
let lastMouseX = 0;
let lastMouseY = 0;

//mark as dragging when they click
canvas.addEventListener("pointerdown", (event) => {
    if (event.button !== 0) return; //only drag with left click

    dragging = true;

    lastMouseX = event.clientX;
    lastMouseY = event.clientY;

    canvas.setPointerCapture(event.pointerId);
});

//move the camera as the user drags
canvas.addEventListener("pointermove", (event) => {
    if (!dragging) return;

    //get the difference, add to camera
    const deltaX = event.clientX - lastMouseX;
    const deltaY = event.clientY - lastMouseY;

    camera.x += deltaX;
    camera.y += deltaY;

    //mark so that we are starting from here next time.
    lastMouseX = event.clientX;
    lastMouseY = event.clientY;
});

//on release, stop dragging
canvas.addEventListener("pointerup", () => {
    dragging = false;
});
canvas.addEventListener("pointercancel", () => {
    dragging = false;
});


function pause() {
    paused = true;
    document.getElementById("pause-button").style.display = "none";
    document.getElementById("play-button").style.display = "block";
}

function play() {
    paused = false;
    document.getElementById("pause-button").style.display = "block";
    document.getElementById("play-button").style.display = "none";
}

function fullscreen() {
    const battleViewer = document.getElementById("battle-viewer");
    if (battleViewer.classList.contains("fullscreen")) {
        battleViewer.classList.remove("fullscreen");
    } else {
        battleViewer.classList.add("fullscreen");
    }
    resizeCanvas();
    centerCamera();
}

/**
 * Progress the game in relation to our tick speed.
 */
function tick() {
    if (!paused) {
        tickForward();
    }

    currentTickSpeed = tickSpeed;
    setTimeout(tick, 1000/tickSpeed);
}

/**
 * Move forward one tick
 */
function tickForward() {
    //if at the end, do nothing
    if (currentTick >= numTicks - 1) {
        pause();
        return;
    }

    let prevTick = currentTick;
    prevFrame = structuredClone(currentFrame);
    currentTick++;
    let change = tickChanges[currentTick - 1]; //get the change from prev tick to current tick
    applyTickChange(true, change);

    drawScoreboard();

    lastTickTime = performance.now();
}

/**
 * Move back one tick
 */
function tickReverse() {
    //if at the beginning, do nothing
    if (currentTick === 0) {
        return;
    }

    prevFrame = structuredClone(currentFrame);
    let prevTick = currentTick;
    currentTick--;
    let change = tickChanges[prevTick - 1]; //get the change from prev tick to current tick
    applyTickChange(false, change);

    drawScoreboard();

    lastTickTime = performance.now();
}

/**
 * Move tickspeed ticks backward
 */
function fastTickReverse() {
    for (let i = 0; i < tickSpeed; i++) {
        tickReverse();
    }
}

/**
 * Apply a single tick of change to the current frame.
 * @param forward Whether we are going forward or backward in time.
 * @param change The change to apply
 */
function applyTickChange(forward, change) {
    //handle portents
    for (const portentChange of change.portentChanges) {
        let found = false;
        for (const existingPortentTile of currentFrame.portents) {
            if (existingPortentTile.x === portentChange.x && existingPortentTile.y === portentChange.y) {
                if (forward) { //if going forward in time
                    existingPortentTile.portents = portentChange.after;
                } else { //if going backward in time
                    existingPortentTile.portents = portentChange.before;
                }
                found = true;
                break;
            }
        }

        if (!found) { //if not found, then we must be going forward so just use the after
            currentFrame.portents.push({
                x: portentChange.x,
                y: portentChange.y,
                portents: portentChange.after
            })
        }
    }

    //handle generator change
    if (change.generatorsMoved) {
        if (forward) { //if going forward in time
            currentFrame.generators = change.generators;
        } else { //if going backward in time
            currentFrame.generators = change.prevGenerators;
        }
    }

    //handle team changes
    for (const teamChange of change.teamChanges) {
        const team = currentFrame.teamMap[teamChange.teamId];
        if (forward) { //if going forward in time
            team.portents = teamChange.afterPortents;
            team.alive = teamChange.afterAlive;
        } else { //if going backward in time
            team.portents = teamChange.prevPortents;
            team.alive = teamChange.prevAlive;
        }
    }

    //handle teras updates
    for (const terasChange of change.terasChanges) {
        for (const teras of currentFrame.terata) {
            if (terasChange.uuid === teras.uuid) {
                if (forward) { //if going forward, apply after changes
                    teras.x = terasChange.newX;
                    teras.y = terasChange.newY;
                    teras.health = terasChange.newHealth;
                    teras.viewBoosted = terasChange.newViewBoost;
                    teras.upgradeSpend = terasChange.newUpgradeSpending;
                } else { //else going backward so apply prev changes
                    teras.x = terasChange.oldX;
                    teras.y = terasChange.oldY;
                    teras.health = terasChange.oldHealth;
                    teras.viewBoosted = terasChange.oldViewBoost;
                    teras.upgradeSpend = terasChange.oldUpgradeSpending;
                }
            }
        }
    }

    //handle deaths
    for (const killedUUID of change.killed) {
        for (const teras of currentFrame.terata) {
            if (killedUUID === teras.uuid) {
                if (forward) { //if we should mark this one as dead
                    teras.alive = false;
                } else { //if we should clear the dead status
                    teras.alive = true;
                }
                break;
            }
        }
    }

    //handle spawns
    for (const spawn of change.spawned) {
        const uuid = spawn.uuid;
        let found = false;
        for (const teras of currentFrame.terata) {
            if (uuid === teras.uuid) {
                found = true;
                if (forward) { //if we should mark this one as dead
                    teras.alive = true;
                } else { //if we should clear the dead status
                    teras.alive = false;
                }
                break;
            }
        }
        if (!found) {
            currentFrame.terata.push(spawn);
        }
    }
}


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
    numTicks = battleData.numTicks;
    tickChanges = battleData.changes;
    handleErrors();
    initScoreboard();
}

/**
 * Handle errors that occured while running the battle if necessary
 */
function handleErrors() {
    let errors = battleData.error;
    //if an error occured
    if (errors !== undefined && errors !== null) {
        console.log("The battle encountered an error. I'll log it here as well as on the screen for posterity's sake >:3");
        console.log(battleData.error);
        document.getElementById("causing-teras").textContent = errors.causingTerasName;
        document.getElementById("error-info").textContent = errors.errorInfo;
        document.getElementById("errored-message").textContent = errors.causingMessage;
        //display the error panel
        document.getElementById("error-panel").style.display = "block";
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
 * Move between prior and after in relation to present.
 */
function lerp(prior, after, progress) {
    return prior + (after - prior) * progress;
}

/**
 * Handle calculating progress in our animation frame.
 */
function animationLoop(time) {
    const duration = 1000 / currentTickSpeed;
    const progress = paused ? 1 : Math.min((time - lastTickTime) / duration, 1);

    render(progress);

    requestAnimationFrame(animationLoop);
}

/**
 * Render the battle with respect to progress within the tick
 * @param progress
 */
function render(progress) {
    context.clearRect(0, 0, canvasWidth, canvasHeight);
    context.save();

    //zoom and pan the camera
    context.translate(camera.x, camera.y);
    context.scale(camera.zoom, camera.zoom);

    //draw all the things
    drawGrid();
    drawGenerator(progress);
    drawPortents(progress);
    drawTerata(progress);

    context.restore();
}

/**
 * Draw tile overlays interpolated between two frames.
 */
function drawInterpolatedTiles(previous, current, progress, getOpacity, color) {
    //build maps so we can condense by key
    const key = pos => `${pos.x},${pos.y}`;
    const prevMap = new Map(previous.map(pos => [key(pos), pos]));
    const currMap = new Map(current.map(pos => [key(pos), pos]));

    //get all the positions in either frame.
    const positions = new Set([
        ...prevMap.keys(),
        ...currMap.keys()
    ]);

    //for every position
    for (const key of positions) {
        const prevPos = prevMap.get(key);
        const currPos = currMap.get(key);

        const prevOpacity = prevPos ? getOpacity(prevPos) : 0;
        const currOpacity = currPos ? getOpacity(currPos) : 0;

        const opacity = lerp(prevOpacity, currOpacity, progress);

        //if we shouldn't render, skip
        if (opacity <= 0) continue;

        const pos = currPos ?? prevPos;

        context.fillStyle = `rgba(${color}, ${opacity})`;
        context.fillRect(
            pos.x * tileSide,
            pos.y * tileSide,
            tileSide,
            tileSide
        );
    }
}

/**
 * Render the generator in relation to progress
 */
function drawGenerator(progress) {
    drawInterpolatedTiles(prevFrame?.generators ?? currentFrame.generators,
        currentFrame.generators, progress, () => 0.2, "53, 0, 90");
}

/**
 * Render portents in relation to progress
 */
function drawPortents(progress) {
    drawInterpolatedTiles(prevFrame?.portents ?? currentFrame.portents, currentFrame.portents, progress,
        pos => Math.min(0.7, 0.13 * pos.portents), "0, 0, 150");
}

/**
 * Draw teras moving to a new position.
 */
function drawInterpolatedMovement(previous, current, progress) {
    const basePadding = 2;
    const baseTerasSize = tileSide - 2 * basePadding;
    const minSize = baseTerasSize / 4;
    //build maps so we can condense by key
    const key = teras => `${teras.uuid}`;
    const prevMap = new Map(previous.map(teras => [key(teras), teras]));
    const currMap = new Map(current.map(teras => [key(teras), teras]));

    //get all the teras in either frame.
    const terata = new Set([
        ...prevMap.keys(),
        ...currMap.keys()
    ]);

    //for every position
    for (const key of terata) {
        let prevTeras = prevMap.get(key);
        let currTeras = currMap.get(key);
        let prevX = prevTeras?.x ?? currTeras.x;
        let prevY = prevTeras?.y ?? currTeras.y;
        let currX = currTeras?.x ?? prevTeras.x;
        let currY = currTeras?.y ?? prevTeras.y;
        let prevAlive = prevTeras?.alive ?? false;
        let currAlive = currTeras?.alive ?? false;
        let id = currTeras?.teamId ?? prevTeras?.teamId;
        let image = terasIcons.get(id);
        let opacity;
        if (currAlive && prevAlive) {
            opacity = 1;
        } else if (!currAlive && !prevAlive) {
            opacity = 0;
        } else if (currAlive && !prevAlive) {
            opacity = lerp(0, 1, progress);
        } else { //!currAlive && prevAlive
            opacity = lerp(1, 0, progress);
        }

        //if we shouldn't render, skip
        if (opacity <= 0) continue;

        //set opacity for our draw.
        context.globalAlpha = opacity;

        //calculate size
        let prevHealth = prevTeras?.health ?? currTeras?.health ?? 0;
        let currHealth = currTeras?.health ?? prevTeras?.health ?? 0;
        let prevMaxHealth = prevTeras?.maxHealth ?? currTeras?.maxHealth ?? 0;
        let currMaxHealth = currTeras?.maxHealth ?? prevTeras?.maxHealth ?? 0;
        let prevHealthRatio = Math.max(0, prevMaxHealth !== 0 ? prevHealth / prevMaxHealth : 0);
        let currHealthRatio = Math.max(0, currMaxHealth !== 0 ? currHealth / currMaxHealth : 0);
        let prevSize = minSize + (baseTerasSize - minSize) * prevHealthRatio;
        let currSize = minSize + (baseTerasSize - minSize) * currHealthRatio;
        let sizeToRender = lerp(prevSize, currSize, progress);
        let paddingToRender = (tileSide - sizeToRender) / 2;

        //calculate the position
        let distX = Math.abs(currX - prevX);
        let distY = Math.abs(currY - prevY);
        let x;
        let y;
        if (distX > boardWidth / 2 || distY > boardHeight / 2) { //don't bother animate the move, just teleport the idiot.
            x = currX * tileSide + paddingToRender;
            y = currY * tileSide + paddingToRender;
        } else {
            x = lerp(prevX, currX, progress) * tileSide + paddingToRender;
            y = lerp(prevY, currY, progress) * tileSide + paddingToRender;

        }

        //figure out glint colors
        let viewBoosted = currTeras?.viewBoosted ?? false;
        let prevUpgradeSpend = prevTeras?.upgradeSpend ?? 0;
        let currUpgradeSpend = currTeras?.upgradeSpend ?? 0;
        let upgradeSpend = lerp(prevUpgradeSpend, currUpgradeSpend, progress);
        let glintOpacity = 0;
        const viewBoostedColor = "#660077";
        const upgradeBoostedColor = "#774400";
        const viewBoostOpacity = 0.7;
        let color;
        if (upgradeSpend === 0 && viewBoosted) {
            glintOpacity = viewBoostOpacity; //DEFAULT VIEW BOOST OPACITY
            color = viewBoostedColor;
        } else if (upgradeSpend !== 0) {
            let upgradeOpacity = Math.min(0.1 * upgradeSpend, 0.9);
            if (viewBoosted) {
                color = mixColors(viewBoostedColor, upgradeBoostedColor);
                glintOpacity = Math.max(viewBoostOpacity, upgradeOpacity);
            } else {
                color = upgradeBoostedColor;
                glintOpacity = upgradeOpacity;
            }
        }

        //draw the image
        context.drawImage(image, x, y, sizeToRender, sizeToRender);
        if (glintOpacity > 0) {
            drawTerasWithGlint(image, x, y, sizeToRender, color, performance.now(), glintOpacity);
        }
    }

    //reset global opacity
    context.globalAlpha = 1;
}

/**
 * Helper to mix two hex colors.
 */
function mixColors(color1, color2, ratio = 0.5) {
    //extract the colors
    let r1 = parseInt(color1.slice(1, 3), 16);
    let g1 = parseInt(color1.slice(3, 5), 16);
    let b1 = parseInt(color1.slice(5, 7), 16);
    let r2 = parseInt(color2.slice(1, 3), 16);
    let g2 = parseInt(color2.slice(3, 5), 16);
    let b2 = parseInt(color2.slice(5, 7), 16);
    //mix them
    let r = Math.round(lerp(r1, r2, ratio)).toString(16).padStart(2, "0");
    let g = Math.round(lerp(g1, g2, ratio)).toString(16).padStart(2, "0");
    let b = Math.round(lerp(b1, b2, ratio)).toString(16).padStart(2, "0");
    //combine them
    return `#${r}${g}${b}`;
}

//get a canvas for drawing glints on.
const glintCanvas = document.createElement("canvas");
const glintContext = glintCanvas.getContext("2d");
/**
 * Helper to draw a teras on the board with respect to time to generate their effect glint.
 */
function drawTerasWithGlint(image, x, y, offeredSize, color, time, opacity) {

    const size = Math.max(1, Math.ceil(offeredSize));

    //attempt to only resize the canvas if we have to.
    if (glintCanvas.width !== size || glintCanvas.height !== size) {
        glintCanvas.width = size;
        glintCanvas.height = size;
    }

    //clear anything on the temp canvas that we had before.
    glintContext.clearRect(0, 0, size, size);

    //use the original image as a filter to ensure the glint is only on the image
    glintContext.globalCompositeOperation = "source-over";
    glintContext.drawImage(image, 0, 0, size, size);
    glintContext.globalCompositeOperation = "source-in";

    //calculate how far into the stripe we are currently in (moves every 1.5 seconds
    const progress = (time % 750) / 750;
    //make it look like it goes in and out naturally by having bounds outside of size.
    const sweep = lerp(-size, 2 * size, progress);

    //build the glint gradient
    const gradient = glintContext.createLinearGradient(
        sweep - size, sweep - size,
        sweep + size, sweep + size
    );
    gradient.addColorStop(0.2, "transparent");
    gradient.addColorStop(0.5, color); //add the glint's color
    gradient.addColorStop(0.8, "transparent");
    glintContext.fillStyle = gradient;
    glintContext.fillRect(0, 0, size, size);

    //reset the offscreen compositing mode.
    glintContext.globalCompositeOperation = "source-over";

    //draw the resulting glint on top of the Teras.
    context.save();
    context.globalAlpha *= opacity;
    context.drawImage(glintCanvas, x, y, offeredSize, offeredSize);
    context.restore();
}

/**
 * Draw terata onto the map.
 */
function drawTerata(progress) {
    drawInterpolatedMovement(prevFrame?.terata ?? currentFrame.terata, currentFrame.terata, progress);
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
    context.lineTo(0, boardHeight * tileSide);
    context.lineTo(boardWidth * tileSide, boardHeight * tileSide);
    context.lineTo(boardWidth * tileSide, 0);
    context.lineTo(0, 0);
    context.stroke();
}

/**
 * Initialize the scoreboard
 */
function initScoreboard() {
    const scoreboardContainer = document.getElementById("scoreboard-panel");
    for (const [id, team] of Object.entries(currentFrame.teamMap)) {
        //get data
        let portents = team.portents;
        let color = team.teamColor;
        let teamName = team.terasName;
        let alive = team.alive;
        //create the root elem
        const teamElem = document.createElement("div");
        teamElem.setAttribute("team-id", id);
        teamElem.classList.add("scoreboard-team");
        //create the child name elem
        const nameElem = document.createElement("h6");
        nameElem.textContent = teamName;
        nameElem.style.color = color;
        nameElem.classList.add("scoreboard-team-name");
        teamElem.append(nameElem);
        //create the child portents elem
        const portentsElem = document.createElement("p");
        portentsElem.textContent = "Portents: " + portents;
        portentsElem.style.color = color;
        portentsElem.classList.add("scoreboard-team-portents");
        teamElem.append(portentsElem);
        //create the child alive elem
        const aliveElem = document.createElement("p");
        aliveElem.textContent = "Alive: " + alive;
        aliveElem.style.color = color;
        aliveElem.classList.add("scoreboard-team-alive");
        teamElem.append(aliveElem);
        //add to the scoreboard
        scoreboardContainer.append(teamElem);
        //check winners
        if (battleData.winnerIds !== undefined && battleData.winnerIds !== null) {
            if (battleData.winnerIds.includes(Number(id))) {
                nameElem.style.fontWeight = "bold";
                nameElem.style.fontStyle = "italic";
                portentsElem.style.fontWeight = "bold";
                portentsElem.style.fontStyle = "italic";
                aliveElem.style.fontWeight = "bold";
                aliveElem.style.fontStyle = "italic";
            }
        }
    }
}

/**
 * Draw the current scoreboard
 */
function drawScoreboard() {
    const scoreboardContainer = document.getElementById("scoreboard-panel");
    let count = 0;
    for (const [id, team] of Object.entries(currentFrame.teamMap)) {
        //get data
        let portents = team.portents;
        let alive = team.alive;
        //get the root elem
        const teamElem = scoreboardContainer.getElementsByClassName("scoreboard-team")[count];
        //create the child name elem
        const portentsElem = teamElem.getElementsByClassName("scoreboard-team-portents")[0];
        const aliveElem = teamElem.getElementsByClassName("scoreboard-team-alive")[0];
        aliveElem.textContent = "Alive: " + alive;
        portentsElem.textContent = "Portents: " + portents;
        count++;
    }
}