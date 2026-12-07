function addCompetitor() {
    let toDuplicate = document.getElementsByClassName("competitor-selector-container")[0];
    let clone = toDuplicate.cloneNode(true);
    toDuplicate.parentNode.appendChild(clone);
    clone.getElementsByClassName("competitor-remover")[0].addEventListener("click", () => removeCompetitor(clone));
}

function removeCompetitor(elem) {
    elem.remove();
}

const form = document.querySelector('form');
form.addEventListener('submit', (e) => {
    e.preventDefault();

    startBattle();
});

function startBattle() {
    //get the competitors
    let competitors = [];
    for (const elem of document.getElementsByClassName("competitor-selector-container")) {
        let id = Number(elem.getElementsByClassName("competitor-selector")[0].selectedOptions[0].getAttribute("data-terasid"));
        let count = elem.getElementsByTagName("input")[0].valueAsNumber;
        const pair = {id, count};
        competitors.push(pair);
    }
    //get the config
    let width = document.getElementById("board-width-input").valueAsNumber;
    let height = document.getElementById("board-height-input").valueAsNumber;
    let seed = document.getElementById("random-seed-input").valueAsNumber;
    let attackCrit = document.getElementById("attack-crit-input").valueAsNumber;
    let defenseCrit = document.getElementById("defense-crit-input").valueAsNumber;
    let regen = document.getElementById("base-regen-input").valueAsNumber;
    let meleeDamage = document.getElementById("base-melee-input").valueAsNumber;
    let meleeRange = document.getElementById("base-range-input").valueAsNumber;
    let health = document.getElementById("starting-health-input").valueAsNumber;
    let viewDist = document.getElementById("base-view-input").valueAsNumber;
    let viewBoostDuration = document.getElementById("expanded-duration-view-input").valueAsNumber;
    let viewBoostValue = document.getElementById("expanded-boost-view-input").valueAsNumber;
    let startingPortents = document.getElementById("starting-portents-input").valueAsNumber;
    let globalPortentsPerTick = document.getElementById("global-portents-input").valueAsNumber;
    let generatorPortentsPerTick = document.getElementById("generator-tick-portents-input").valueAsNumber;
    let generatorRadius = document.getElementById("generator-radius-input").valueAsNumber;
    let generatorLifetime = document.getElementById("generator-lifetime-input").valueAsNumber;
    let gameLifetime = document.getElementById("game-max-ticks-input").valueAsNumber;
    let reproductionPortents = document.getElementById("reproduction-cost-input").valueAsNumber;
    let reproductionRecovery = document.getElementById("reproduction-recovery-input").valueAsNumber;
    let shortRange = document.getElementById("short-range-input").valueAsNumber;
    let shortDamage = document.getElementById("short-damage-input").valueAsNumber;
    let shortTime = document.getElementById("short-time-input").valueAsNumber;
    let mediumDamage = document.getElementById("medium-damage-input").valueAsNumber;
    let mediumTime = document.getElementById("medium-time-input").valueAsNumber;
    let powerDamage = document.getElementById("power-damage-input").valueAsNumber;
    let powerTime = document.getElementById("power-time-input").valueAsNumber;
    let portentsPerTick = document.getElementById("portents-per-tick-input").valueAsNumber;
    //send request
    const csrfToken = document.querySelector('meta[name="_csrf"]').content;
    const csrfHeader = document.querySelector('meta[name="_csrf_header"]').content;
    let jsonRequest =
    fetch("/startbattle", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            [csrfHeader]: csrfToken
        },
        body: JSON.stringify({
            terata: competitors,
            width: width,
            height: height,
            seed: seed,
            attackCrit: attackCrit,
            defenseCrit: defenseCrit,
            regen: regen,
            meleeDamage: meleeDamage,
            meleeRange: meleeRange,
            health: health,
            viewDist: viewDist,
            viewBoostDuration: viewBoostDuration,
            viewBoostValue: viewBoostValue,
            startingPortents: startingPortents,
            globalPortentsPerTick: globalPortentsPerTick,
            generatorPortentsPerTick: generatorPortentsPerTick,
            generatorRadius: generatorRadius,
            generatorLifetime: generatorLifetime,
            gameMaxTicks: gameLifetime,
            portentsToReproduce: reproductionPortents,
            reproductionRecoveryTime: reproductionRecovery,
            shortRangedAttackRange: shortRange,
            shortRangedAttackArrivalTime: shortTime,
            shortRangedAttackDefaultDamage: shortDamage,
            mediumRangedAttackDefaultDamage: mediumDamage,
            mediumRangedAttackArrivalTime: mediumTime,
            powerShotAttackDefaultDamage: powerDamage,
            powerShotAttackArrivalTime: powerTime,
            maxPortentsGatheredPerTick: portentsPerTick
        })
    }).then(response => {
        if (response.ok) {
            response.json().then(data => {
                window.location.href = data.redirect;
            })
        }
    })

}