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
//icons for rendering
let terasIcons;
let shieldIcon;
let deflectIcon;
let pierceIcon;
let slashIcon;
let bludgeonIcon;
let projectileIcon;
let projectileTargetIcon1;
let projectileTargetIcon2;
let projectileTargetIcon3;
let trapIcon;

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
    if (currentTick >= tickChanges.length) {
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

    //handle melee events
    currentFrame.meleeEvents = change.meleeEvents;

    //handle pending projectiles
    currentFrame.pendingProjectiles = forward ? change.pendingProjectiles : (currentTick === 0 ? [] : tickChanges[currentTick - 1].pendingProjectiles);

    //handle projectile hit events
    currentFrame.projectileHitEvents = forward ? change.projectileImpactEvent : (currentTick === 0 ? [] : tickChanges[currentTick - 1].projectileImpactEvent);

    //handle hellfire tiles
    currentFrame.hellfireTiles = forward ? change.pendingHellfireTiles : (currentTick === 0 ? [] : tickChanges[currentTick - 1].pendingHellfireTiles);

    //handle trap tiles
    currentFrame.trapTiles = forward ? change.traps : (currentTick === 0 ? [] : tickChanges[currentTick - 1].traps);

    //handle displacement events
    currentFrame.displacements = forward ? change.displacements : (currentTick === 0 ? [] : tickChanges[currentTick - 1].displacements);
}


/**
 * Build the map of team icons to use.
 */
async function buildIcons() {
    //build teras icons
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

    //get the attack and defense icons
    shieldIcon = new Image();
    shieldIcon.src = "/combaticons/defenseshield.svg";
    deflectIcon = new Image();
    deflectIcon.src = "/combaticons/defensedeflect.svg";
    pierceIcon = new Image();
    pierceIcon.src = "/combaticons/attackpierce.svg";
    slashIcon = new Image();
    slashIcon.src = "/combaticons/attackslice.svg";
    bludgeonIcon = new Image();
    bludgeonIcon.src = "/combaticons/attackbludgeon.svg";
    //load them
    await shieldIcon.decode();
    await deflectIcon.decode();
    await pierceIcon.decode();
    await slashIcon.decode();
    await bludgeonIcon.decode();

    //get the projectile icons
    projectileIcon = new Image();
    projectileIcon.src = "/combaticons/rangedattack.svg";
    await projectileIcon.decode();
    projectileTargetIcon1 = new Image();
    projectileTargetIcon2 = new Image();
    projectileTargetIcon3 = new Image();
    projectileTargetIcon1.src = "/combaticons/closerangeattackindicator.svg";
    projectileTargetIcon2.src = "/combaticons/longrangeattackindicator.svg";
    projectileTargetIcon3.src = "/combaticons/powershotattackindicator.svg";
    await projectileTargetIcon3.decode();
    await projectileTargetIcon1.decode();
    await projectileTargetIcon2.decode();

    //get the trap icon
    trapIcon = new Image();
    trapIcon.src = "/combaticons/trapindicator.svg";
    await trapIcon.decode();
}

/**
 * Create the first frame.
 */
function buildFirstFrame() {
    currentFrame = {
        portents: battleData.initial.initialPortents,
        generators: battleData.initial.generators,
        teamMap: battleData.teams,
        terata: battleData.initial.initialTerata,
        meleeEvents: [],
        pendingProjectiles: [],
        projectileHitEvents: [],
        hellfireTiles: [],
        trapTiles: [],
        displacements: []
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
    drawHellfire(progress);
    drawTraps(progress);
    drawTerata(progress);
    drawMeleeEvents(progress);
    drawProjectiles(progress);
    drawDisplacements(progress);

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
 * Draw displacements happening this tick.
 */
function drawDisplacements(progress) {
    //calculate opacity
    const maxOpacity = 0.8;
    let opacity = maxOpacity;
    if (progress < 0.1) {
        opacity = lerp(0, maxOpacity, progress / 0.1);
    } else if (progress > 0.5) {
        opacity = lerp(maxOpacity, 0, (progress - 0.5) / 0.5);
    }
    //draw the displacements
    for (const displacement of currentFrame.displacements) {
        //get position data
        let casterX = displacement.casterX * tileSide + tileSide / 2;
        let casterY = displacement.casterY * tileSide + tileSide / 2;
        let targetX = displacement.targetX * tileSide + tileSide / 2;
        let targetY = displacement.targetY * tileSide + tileSide / 2;
        let destX = displacement.movedX * tileSide + tileSide / 2;
        let destY = displacement.movedY * tileSide + tileSide / 2;
        let casterId = displacement.casterId;
        //get color data
        let colorFrom = mixColors(currentFrame.teamMap[casterId].teamColor, "#FFFFFF", 0.2);
        let colorTo = mixColors(currentFrame.teamMap[casterId].teamColor, "#000000", 0.2);
        //perform the draw
        context.save();
        context.globalAlpha = opacity;
        context.lineWidth = 2;
        context.strokeStyle = colorFrom;
        context.lineCap = "round";
        context.lineJoin = "round";
        context.beginPath();
        context.moveTo(casterX, casterY);
        context.lineTo(targetX, targetY);
        context.stroke();
        context.strokeStyle = colorTo
        context.moveTo(targetX, targetY);
        context.lineTo(destX, destY);
        context.stroke();
        context.restore();
    }
}

/**
 * Draw hellfire tiles onto the board.
 */
function drawHellfire(progress) {
    for (const hellfire of currentFrame.hellfireTiles) {
        let x = hellfire.x;
        let y = hellfire.y;
        let maxTicks = hellfire.maxTicks;
        let ticks = hellfire.ticks;
        //get fade in and out timing
        let remaining = ticks + 1 - progress;
        let elapsed = maxTicks - ticks + progress;
        const fadeDuration = 0.8;
        const maxOpacity = 0.5;
        let fadeIn = clamp(elapsed / fadeDuration, 1);
        let fadeOut = clamp(remaining / fadeDuration, 1);
        let opacity = maxOpacity * Math.min(fadeIn, fadeOut);
        //get color
        let startColor = "#BB9900";
        let endColor = "#FF4400";
        let betweenColors = remaining / maxTicks;
        let color = mixColors(endColor, startColor, betweenColors);
        //draw the hellfire
        context.save();
        context.fillStyle = color;
        context.globalAlpha = opacity;
        context.fillRect(
            x * tileSide,
            y * tileSide,
            tileSide,
            tileSide
        );
        context.restore();
    }
}

/**
 * Draw traps onto the board.
 */
function drawTraps(progress) {
    for (const trap of currentFrame.trapTiles) {
        //get the trap data
        let ownerId = trap.ownerId;
        let x = trap.x;
        let y = trap.y;
        let maxTicks = trap.maxTicks;
        let ticks = trap.ticks;
        let color = mixColors(currentFrame.teamMap[ownerId].teamColor, "#000000", 0.2);
        //get the icon
        let icon = buildTrapIcon(trapIcon, color);
        const size = tileSide - 2;
        //get fade in and out timing
        let remaining = ticks + 1 - progress;
        let elapsed = maxTicks - ticks + progress;
        const fadeDuration = 0.3;
        const maxOpacity = 0.9;
        let fadeIn = clamp(elapsed / fadeDuration, 1);
        let fadeOut = clamp(remaining / fadeDuration, 1);
        let opacity = maxOpacity * Math.min(fadeIn, fadeOut);
        let padding = (tileSide - size) / 2;
        let screenX = x * tileSide + padding;
        let screenY = y * tileSide + padding;
        let angle = (performance.now() / 10000) * Math.PI;
        context.save();

        context.translate(screenX + size / 2, screenY + size / 2);
        context.rotate(angle);
        context.globalAlpha = opacity;

        context.drawImage(icon, -size / 2, -size / 2, size, size);

        context.restore();
    }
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
        //draw the damage indicator
        let healthDiff = currHealth - prevHealth;
        if (healthDiff === 0) continue;
        let healthString;
        if (healthDiff < 0) {
            healthString = "-" + Math.abs(healthDiff);
        } else {
            healthString = "+" + healthDiff;
        }
        let textX = x + sizeToRender;
        let textY = y - tileSide / 3 * progress;
        let maxTextOpacity = 1;
        let textOpacity = maxTextOpacity;
        if (progress < 0.6) {
            textOpacity = clamp(lerp(0, maxTextOpacity, progress/0.6), maxTextOpacity);
        } else if (progress > 0.8) {
            textOpacity = clamp(lerp(maxTextOpacity, 0, (progress - 0.8) / 0.2), maxTextOpacity);
        }
        context.save();
        context.globalAlpha = textOpacity;
        context.font = `bold ${tileSide * 0.4}px Arial`;
        context.textAlign = "left";
        context.textBaseline = "bottom";
        context.fillStyle = mixColors(currentFrame.teamMap[id].teamColor, "#000000", 0.2);
        context.strokeStyle = healthDiff < 0 ? "#FF2222" : "#22FF22";
        context.lineWidth = 0.25;
        context.strokeText(healthString, textX, textY);
        context.fillText(healthString, textX, textY);
        context.restore();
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

let meleeIconMap = null;
let dodgeCanvas = document.createElement("canvas");
let dodgeContext = dodgeCanvas.getContext("2d");
/**
 * Draw all melee event animations
 */
function drawMeleeEvents(progress) {
    for (const meleeEvent of currentFrame.meleeEvents) {
        //get all information associated with the event.
        let defense = meleeEvent.defenderChoice;
        let attack = meleeEvent.attackerChoice;
        let attackerX = meleeEvent.attackerPosX;
        let attackerY = meleeEvent.attackerPosY;
        let defenderX = meleeEvent.defenderPosX;
        let defenderY = meleeEvent.defenderPosY;
        let defenderId = meleeEvent.defenderId;
        let attackerId = meleeEvent.attackerId;
        let critDefense = meleeEvent.criticalDefense;
        let critHit = meleeEvent.criticalHit;
        let defenderColor = mixColors(currentFrame.teamMap[defenderId].teamColor, "#000000", 0.1);
        let attackerColor = mixColors(currentFrame.teamMap[attackerId].teamColor, "#000000", 0.1);

        //render defense if applicable
        if (defense !== -1) {
            //deflect = 0, shield = 1, dodge = 2

            //render deflect
            if (defense === 0) {
                //build the deflect image
                let icon = buildCombatIcon(deflectIcon, defenderColor);
                //calculate size and render location
                const defaultSize = tileSide - 4;
                let size = defaultSize;
                if (critDefense) {
                    size = defaultSize * 1.5;
                }
                //get the positions we are animating between
                let attackerCenterX = (attackerX + 0.5) * tileSide;
                let attackerCenterY = (attackerY + 0.5) * tileSide;
                let defenderCenterX = (defenderX + 0.5) * tileSide;
                let defenderCenterY = (defenderY + 0.5) * tileSide;

                //get direction from defender to attacker.
                let dirX = attackerCenterX - defenderCenterX;
                let dirY = attackerCenterY - defenderCenterY;
                let angle = Math.atan2(dirY, dirX) + Math.PI / 2; //rotate such that the top of the image points toward defender.
                let sweep = lerp(Math.PI / 2, -Math.PI / 2, progress);

                //get pivot pos
                let maxDist = Math.hypot(defenderCenterX - attackerCenterX, defenderCenterY - attackerCenterY);
                let uX = dirX / maxDist;
                let uY = dirY / maxDist;
                const offset = (tileSide - 2) / 2;
                let pivotX = defenderCenterX + uX * offset;
                let pivotY = defenderCenterY + uY * offset;

                //calculate opacity
                const maxOpacity = 0.7;
                let opacity;
                if (progress < 0.05) {
                    opacity = clamp(lerp(0, maxOpacity, progress / 0.05), maxOpacity);
                } else if (progress < 0.95) {
                    opacity = maxOpacity;
                } else {
                    opacity = clamp(lerp(maxOpacity, 0, (progress - 0.95) / 0.05), maxOpacity);
                }

                //draw
                context.save();

                context.translate(pivotX, pivotY);
                context.rotate(angle + sweep);
                context.globalAlpha = opacity;

                context.drawImage(icon, -size/2, -size, size, size);

                context.restore();
            }

            //render shield
            if (defense === 1) {
                //build the shield image
                let icon = buildCombatIcon(shieldIcon, defenderColor);
                //calculate size and render location
                const defaultSize = tileSide + 4;
                let size = defaultSize;
                if (critDefense) {
                    size = defaultSize * 1.5;
                }
                let padding = (tileSide - size) / 2;
                let screenX = defenderX * tileSide + padding;
                let screenY = defenderY * tileSide + padding;
                //calculate opacity
                const maxOpacity = 0.7;
                let opacity;
                if (progress < 0.2) {
                    opacity = clamp(lerp(0, maxOpacity, progress / 0.2), maxOpacity);
                } else if (progress < 0.7) {
                    opacity = maxOpacity;
                } else {
                    opacity = clamp(lerp(maxOpacity, 0, (progress - 0.7) / 0.3), maxOpacity);
                }
                //draw the shield
                context.globalAlpha = opacity;
                context.drawImage(icon, screenX, screenY, size, size);
                context.globalAlpha = 1;
            }

            //render dodge
            if (defense === 2) {
                //build the dodge icon
                let icon = terasIcons.get(defenderId);
                //calculate size and render location
                const defaultSize = tileSide - 2;
                let size = defaultSize;
                if (critDefense) {
                    size = defaultSize * 1.5;
                }
                //attempt to only resize the canvas if we have to.
                if (dodgeCanvas.width !== size || dodgeCanvas.height !== size) {
                    dodgeCanvas.width = size;
                    dodgeCanvas.height = size;
                }
                //clear anything on the temp canvas that we had before.
                dodgeContext.clearRect(0, 0, size, size);
                //use the original image as a filter to ensure the dodge matches the icon
                dodgeContext.globalCompositeOperation = "source-over";
                dodgeContext.drawImage(icon, 0, 0, size, size);
                dodgeContext.globalCompositeOperation = "source-in";
                dodgeContext.fillStyle = mixColors(defenderColor, "#777788", 0.5);
                dodgeContext.fillRect(0, 0, size, size);
                //reset the offscreen compositing mode.
                dodgeContext.globalCompositeOperation = "source-over";

                //get the positions we are animating between
                let attackerCenterX = (attackerX + 0.5) * tileSide;
                let attackerCenterY = (attackerY + 0.5) * tileSide;
                let defenderCenterX = (defenderX + 0.5) * tileSide;
                let defenderCenterY = (defenderY + 0.5) * tileSide;

                //get direction from attacker to defender.
                let dirX = attackerCenterX - defenderCenterX;
                let dirY = attackerCenterY - defenderCenterY;
                let angle = Math.atan2(dirY, dirX) + Math.PI; //get the angle in the opposite direction

                //get distance traveled
                let maxDist = size * 3;
                let currDist;
                if (progress < 0.5) {
                    currDist = clamp(lerp(0, maxDist, progress / 0.5), maxDist);
                } else {
                    currDist = clamp(lerp(maxDist, 0, (progress - 0.5) / 0.5), maxDist);
                }
                let currX = Math.cos(angle) * currDist;
                let currY = Math.sin(angle) * currDist;
                //calculate opacity
                const maxOpacity = 0.5;
                let opacity;
                if (progress < 0.05) {
                    opacity = clamp(lerp(0, maxOpacity, progress / 0.05), maxOpacity);
                } else if (progress < 0.8) {
                    opacity = maxOpacity;
                } else {
                    opacity = clamp(lerp(maxOpacity, 0, (progress - 0.8) / 0.2), maxOpacity);
                }

                //draw
                context.save();

                context.translate(defenderCenterX, defenderCenterY);
                context.globalAlpha = opacity;

                context.drawImage(dodgeCanvas, currX - size / 2, currY - size / 2, size, size);

                context.restore();
            }
        }

        //render attack if applicable
        if (attack !== -1) {
            //pierce = 0, slash = 1, bludgeon = 2

            //render pierce
            if (attack === 0) {
                //build the spear image
                let icon = buildCombatIcon(pierceIcon, attackerColor);
                //calculate size and render location
                const defaultSize = tileSide + 4;
                let size = defaultSize;
                if (critHit) {
                    size = defaultSize * 1.5;
                }
                //get the positions we are animating between
                let attackerCenterX = (attackerX + 0.5) * tileSide;
                let attackerCenterY = (attackerY + 0.5) * tileSide;
                let defenderCenterX = (defenderX + 0.5) * tileSide;
                let defenderCenterY = (defenderY + 0.5) * tileSide;

                //get direction from attacker to defender.
                let dirX = defenderCenterX - attackerCenterX;
                let dirY = defenderCenterY - attackerCenterY;
                let angle = Math.atan2(dirY, dirX) + Math.PI / 2; //rotate such that the top of the image points toward defender.

                //get distance traveled
                let maxDist = Math.hypot(defenderCenterX - attackerCenterX, defenderCenterY - attackerCenterY);
                let currDist = clamp(lerp(0, maxDist, progress), maxDist);
                //calculate opacity
                const maxOpacity = 0.7;
                let opacity;
                if (progress < 0.2) {
                    opacity = clamp(lerp(0, maxOpacity, progress / 0.2), maxOpacity);
                } else if (progress < 0.7) {
                    opacity = maxOpacity;
                } else {
                    opacity = clamp(lerp(maxOpacity, 0, (progress - 0.7) / 0.3), maxOpacity, progress / 0.2);
                }

                //draw
                context.save();

                context.translate(attackerCenterX, attackerCenterY);
                context.rotate(angle);
                context.globalAlpha = opacity;

                context.drawImage(icon, -size/2, -size/2 - currDist, size, size);

                context.restore();
            }

            //render slash
            if (attack === 1) {
                //build the spear image
                let icon = buildCombatIcon(slashIcon, attackerColor);
                //calculate size and render location
                const defaultSize = tileSide - 2;
                let size = defaultSize;
                if (critHit) {
                    size = defaultSize * 1.5;
                }
                //get the positions we are animating between
                let attackerCenterX = (attackerX + 0.5) * tileSide;
                let attackerCenterY = (attackerY + 0.5) * tileSide;
                let defenderCenterX = (defenderX + 0.5) * tileSide;
                let defenderCenterY = (defenderY + 0.5) * tileSide;

                //get direction from attacker to defender.
                let dirX = defenderCenterX - attackerCenterX;
                let dirY = defenderCenterY - attackerCenterY;
                let angle = Math.atan2(dirY, dirX) + Math.PI / 2; //rotate such that the top of the image points toward defender.

                //get distance traveled
                let maxDist = Math.hypot(defenderCenterX - attackerCenterX, defenderCenterY - attackerCenterY);
                let currDist = clamp(lerp(0, maxDist, progress), maxDist);
                //calculate opacity
                const maxOpacity = 0.7;
                let opacity;
                if (progress < 0.2) {
                    opacity = clamp(lerp(0, maxOpacity, progress / 0.2), maxOpacity);
                } else if (progress < 0.7) {
                    opacity = maxOpacity;
                } else {
                    opacity = clamp(lerp(maxOpacity, 0, (progress - 0.7) / 0.3), maxOpacity, progress / 0.2);
                }

                //draw
                context.save();

                context.translate(attackerCenterX, attackerCenterY);
                context.rotate(angle);
                context.globalAlpha = opacity;

                context.drawImage(icon, -size/2, -size/2 - currDist, size, size);

                context.restore();
            }

            //render bludgeon
            if (attack === 2) {
                //build the shield image
                let icon = buildCombatIcon(bludgeonIcon, attackerColor);
                //calculate size and render location
                const startingSize = tileSide - 4;
                const baseEndSize = tileSide + 4;
                let endSize = baseEndSize;
                if (critHit) {
                    endSize *= 1.5;
                }
                let currSize = lerp(startingSize, endSize, progress);
                let padding = (tileSide - currSize) / 2;
                let screenX = attackerX * tileSide + padding;
                let screenY = attackerY * tileSide + padding;
                //calculate opacity
                const maxOpacity = 0.7;
                let opacity;
                if (progress < 0.7) {
                    opacity = maxOpacity;
                } else {
                    opacity = clamp(lerp(maxOpacity, 0, (progress - 0.7) / 0.3), maxOpacity);
                }
                //draw the wave
                context.globalAlpha = opacity;
                context.drawImage(icon, screenX, screenY, currSize, currSize);
                context.globalAlpha = 1;
            }
        }
    }
}
let projectileIconMap = null;
let projectileCanvas = document.createElement("canvas");
let projectileContext = projectileCanvas.getContext("2d");
/**
 * Draw all projectiles currently on the board.
 */
function drawProjectiles(progress) {
    //draw the targeting reticle and the projectile on its path
    for (const projectile of currentFrame.pendingProjectiles) {
        let ownerId = projectile.ownerId;
        let targetX = projectile.x;
        let targetY = projectile.y;
        let originX = projectile.originX;
        let originY = projectile.originY;
        let maxTicks = projectile.maxTicks;
        let ticks = projectile.ticks;
        let type = projectile.type;
        let color = mixColors(currentFrame.teamMap[ownerId].teamColor, "#FFFFFF", 0.1);

        //render the reticle
        if (type === "CLOSE_RANGE" || type === "FULL_RANGE" || type === "POWER_SHOT") { //for all three valid projectile types
            let icon = buildProjectileIcon(projectileTargetIcon1, color);
            const baseSize = tileSide + 6;
            const endSize = tileSide - 4;
            let remaining = ticks + 1 - progress;
            let size = lerp(endSize, baseSize, remaining / maxTicks);
            let elapsed = maxTicks - remaining;
            const fadeDuration = 0.2;
            const maxOpacity = 0.9;
            let fadeIn = clamp(elapsed / fadeDuration, 1);
            let fadeOut = clamp(remaining / fadeDuration, 1);
            let opacity = maxOpacity * Math.min(fadeIn, fadeOut);
            let padding = (tileSide - size) / 2;
            let screenX = targetX * tileSide + padding;
            let screenY = targetY * tileSide + padding;
            let angle = lerp(0, 2 * Math.PI, progress);
            context.save();

            context.translate(screenX + size / 2, screenY + size / 2);
            context.rotate(angle);
            context.globalAlpha = opacity;

            context.drawImage(icon, -size / 2, -size / 2, size, size);

            context.restore();
        }
        if (type === "FULL_RANGE" || type === "POWER_SHOT") { //for long range and power shot
            let icon = buildProjectileIcon(projectileTargetIcon2, color);
            const baseSize = tileSide + 4;
            const endSize = tileSide - 6;
            let remaining = ticks + 1 - progress;
            let size = lerp(endSize, baseSize, remaining / maxTicks);
            let elapsed = maxTicks - remaining;
            const fadeDuration = 0.2;
            const maxOpacity = 0.9;
            let fadeIn = clamp(elapsed / fadeDuration, 1);
            let fadeOut = clamp(remaining / fadeDuration, 1);
            let opacity = maxOpacity * Math.min(fadeIn, fadeOut);
            let padding = (tileSide - size) / 2;
            let screenX = targetX * tileSide + padding;
            let screenY = targetY * tileSide + padding;
            let angle = lerp(2 * Math.PI, 0, progress);
            context.save();

            context.translate(screenX + size / 2, screenY + size / 2);
            context.rotate(angle);
            context.globalAlpha = opacity;

            context.drawImage(icon, -size / 2, -size / 2, size, size);

            context.restore();
        }
        if (type === "POWER_SHOT") { //for power shot only
            let icon = buildProjectileIcon(projectileTargetIcon3, color);
            const baseSize = tileSide + 6;
            const endSize = tileSide - 4;
            let remaining = ticks + 1 - progress;
            let size = lerp(endSize, baseSize, remaining / maxTicks);
            let elapsed = maxTicks - remaining;
            const fadeDuration = 0.2;
            const maxOpacity = 0.9;
            let fadeIn = clamp(elapsed / fadeDuration, 1);
            let fadeOut = clamp(remaining / fadeDuration, 1);
            let opacity = maxOpacity * Math.min(fadeIn, fadeOut);
            let padding = (tileSide - size) / 2;
            let screenX = targetX * tileSide + padding;
            let screenY = targetY * tileSide + padding;
            let angle = lerp(0, 4 * Math.PI, progress);
            context.save();

            context.translate(screenX + size / 2, screenY + size / 2);
            context.rotate(angle);
            context.globalAlpha = opacity;

            context.drawImage(icon, -size / 2, -size / 2, size, size);

            context.restore();
        }

        //render the projectile
        let icon = buildProjectileIcon(projectileIcon, color);
        const iconSize = tileSide / 3;
        let remaining = ticks + 1 - progress;
        let elapsed = maxTicks - remaining;
        const fadeDuration = 0.1;
        const maxOpacity = 0.6;
        let fadeIn = clamp(elapsed / fadeDuration, 1);
        let fadeOut = clamp(remaining / fadeDuration, 1);
        let opacity = maxOpacity * Math.min(fadeIn, fadeOut);
        //get the positions we are animating between
        let startX = (originX + 0.5) * tileSide;
        let startY = (originY + 0.5) * tileSide;
        let destX = (targetX + 0.5) * tileSide;
        let destY = (targetY + 0.5) * tileSide;
        //get distance traveled
        let travelProgress = elapsed / maxTicks;
        let currX = lerp(startX, destX, travelProgress);
        let currY = lerp(startY, destY, travelProgress);
        context.save()

        context.globalAlpha = opacity;
        context.drawImage(icon, currX - iconSize / 2, currY - iconSize / 2, iconSize, iconSize);

        context.restore();
    }

    //this is where we could draw hit events if we wanted to.
}

/**
 * Helper to clamp between max and 0
 */
function clamp(val, max) {
    return Math.max(0, Math.min(max, val));
}

/**
 * Get a colored version of the icon we need
 */
function buildCombatIcon(image, color) {
    //init the map if necessary
    if (meleeIconMap === null) {
        meleeIconMap = new Map();
    }

    const key = `${image.src}-${color}`;
    if (meleeIconMap.has(key)) { //if we already have something for this
        return meleeIconMap.get(key);
    }

    const tempCanvas = document.createElement("canvas");
    tempCanvas.width = image.naturalWidth;
    tempCanvas.height = image.naturalHeight;
    let tempContext = tempCanvas.getContext('2d');
    tempContext.drawImage(image, 0, 0);
    tempContext.globalCompositeOperation = "source-in"; //ensure we only recolor pixels that already are there.
    tempContext.fillStyle = color;
    tempContext.fillRect(0, 0, tempCanvas.width, tempCanvas.height);

    //add to cache
    meleeIconMap.set(key, tempCanvas);
    return tempCanvas;
}

/**
 * Get a colored version of the icon we need
 */
function buildProjectileIcon(image, color) {
    //init the map if necessary
    if (projectileIconMap === null) {
        projectileIconMap = new Map();
    }

    const key = `${image.src}-${color}`;
    if (projectileIconMap.has(key)) { //if we already have something for this
        return projectileIconMap.get(key);
    }

    const tempCanvas = document.createElement("canvas");
    tempCanvas.width = image.naturalWidth;
    tempCanvas.height = image.naturalHeight;
    let tempContext = tempCanvas.getContext('2d');
    tempContext.drawImage(image, 0, 0);
    tempContext.globalCompositeOperation = "source-in"; //ensure we only recolor pixels that already are there.
    tempContext.fillStyle = color;
    tempContext.fillRect(0, 0, tempCanvas.width, tempCanvas.height);

    //add to cache
    projectileIconMap.set(key, tempCanvas);
    return tempCanvas;
}

let trapIconMap = null;
let trapCanvas = document.createElement("canvas");
let trapContext = trapCanvas.getContext("2d");
/**
 * Get a colored version of the icon we need
 */
function buildTrapIcon(image, color) {
    //init the map if necessary
    if (trapIconMap === null) {
        trapIconMap = new Map();
    }

    const key = `${image.src}-${color}`;
    if (trapIconMap.has(key)) { //if we already have something for this
        return trapIconMap.get(key);
    }

    const tempCanvas = document.createElement("canvas");
    tempCanvas.width = image.naturalWidth;
    tempCanvas.height = image.naturalHeight;
    let tempContext = tempCanvas.getContext('2d');
    tempContext.drawImage(image, 0, 0);
    tempContext.globalCompositeOperation = "source-in"; //ensure we only recolor pixels that already are there.
    tempContext.fillStyle = color;
    tempContext.fillRect(0, 0, tempCanvas.width, tempCanvas.height);

    //add to cache
    trapIconMap.set(key, tempCanvas);
    return tempCanvas;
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