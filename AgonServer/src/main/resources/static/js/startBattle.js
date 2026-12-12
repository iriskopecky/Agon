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
    let hellfireArrival = document.getElementById("hellfire-arrival-input").valueAsNumber;
    let hellfireDamage = document.getElementById("hellfire-damage-input").valueAsNumber;
    let hellfireRadius = document.getElementById("hellfire-radius-input").valueAsNumber;
    let hellfireFalloff = document.getElementById("hellfire-damage-falloff-input").valueAsNumber;
    let hellfireRange = document.getElementById("hellfire-range-input").valueAsNumber;
    let trapCount = document.getElementById("trap-count-input").valueAsNumber;
    let trapImmobilizeTime = document.getElementById("trap-immobilize-time-input").valueAsNumber;
    let trapLifetime = document.getElementById("trap-lifetime-input").valueAsNumber;
    let trapPlaceRange = document.getElementById("trap-place-range-input").valueAsNumber;
    let displacementRange = document.getElementById("displacement-range-input").valueAsNumber;
    let displacementDist = document.getElementById("displacement-dist-input").valueAsNumber;
    let immobilizeImmunity = document.getElementById("immobilize-immunity-input").valueAsNumber;
    let maxSpellCharges = document.getElementById("max-spell-charges-input").valueAsNumber;
    let startingSpellCharges = document.getElementById("starting-spell-charges-input").valueAsNumber;
    let ticksPerSpellCharge = document.getElementById("ticks-per-spell-charge-input").valueAsNumber;
    // General upgrade costs
    let immobilizationResistance1Cost = document.getElementById("immobilization-resistance-1-cost-input").valueAsNumber;
    let immobilizationResistance2Cost = document.getElementById("immobilization-resistance-2-cost-input").valueAsNumber;
    let immobilizationResistance3Cost = document.getElementById("immobilization-resistance-3-cost-input").valueAsNumber;
    let minorHealthBoost1Cost = document.getElementById("minor-health-boost-1-cost-input").valueAsNumber;
    let minorHealthBoost2Cost = document.getElementById("minor-health-boost-2-cost-input").valueAsNumber;
    let minorHealthBoost3Cost = document.getElementById("minor-health-boost-3-cost-input").valueAsNumber;
    let minorViewExpansion1Cost = document.getElementById("minor-view-expansion-1-cost-input").valueAsNumber;
    let minorViewExpansion2Cost = document.getElementById("minor-view-expansion-2-cost-input").valueAsNumber;
    let minorViewExpansion3Cost = document.getElementById("minor-view-expansion-3-cost-input").valueAsNumber;
    let minorViewEnhancedBoost1Cost = document.getElementById("minor-view-enhanced-boost-1-cost-input").valueAsNumber;
    let minorViewEnhancedBoost2Cost = document.getElementById("minor-view-enhanced-boost-2-cost-input").valueAsNumber;
    let minorViewEnhancedBoost3Cost = document.getElementById("minor-view-enhanced-boost-3-cost-input").valueAsNumber;
    let minorRegenSpeed1Cost = document.getElementById("minor-regen-speed-1-cost-input").valueAsNumber;
    let minorRegenSpeed2Cost = document.getElementById("minor-regen-speed-2-cost-input").valueAsNumber;
    let minorRegenSpeed3Cost = document.getElementById("minor-regen-speed-3-cost-input").valueAsNumber;

    // Stalker upgrade costs and requirements
    let feignDeathCost = document.getElementById("feign-death-cost-input").valueAsNumber;
    let feignDeathRequiredSpecializationInvestment = document.getElementById("feign-death-required-specialization-investment-input").valueAsNumber;
    let feignDeathDuration1Cost = document.getElementById("feign-death-duration-1-cost-input").valueAsNumber;
    let feignDeathDuration1RequiredSpecializationInvestment = document.getElementById("feign-death-duration-1-required-specialization-investment-input").valueAsNumber;
    let feignDeathDuration2Cost = document.getElementById("feign-death-duration-2-cost-input").valueAsNumber;
    let feignDeathDuration2RequiredSpecializationInvestment = document.getElementById("feign-death-duration-2-required-specialization-investment-input").valueAsNumber;
    let feignDeathMove1Cost = document.getElementById("feign-death-move-1-cost-input").valueAsNumber;
    let feignDeathMove1RequiredSpecializationInvestment = document.getElementById("feign-death-move-1-required-specialization-investment-input").valueAsNumber;
    let feignDeathMove2Cost = document.getElementById("feign-death-move-2-cost-input").valueAsNumber;
    let feignDeathMove2RequiredSpecializationInvestment = document.getElementById("feign-death-move-2-required-specialization-investment-input").valueAsNumber;
    let cloakedInShadowCost = document.getElementById("cloaked-in-shadow-cost-input").valueAsNumber;
    let cloakedInShadowRequiredSpecializationInvestment = document.getElementById("cloaked-in-shadow-required-specialization-investment-input").valueAsNumber;
    let cloakedInShadowFaster1Cost = document.getElementById("cloaked-in-shadow-faster-1-cost-input").valueAsNumber;
    let cloakedInShadowFaster1RequiredSpecializationInvestment = document.getElementById("cloaked-in-shadow-faster-1-required-specialization-investment-input").valueAsNumber;
    let cloakedInShadowFaster2Cost = document.getElementById("cloaked-in-shadow-faster-2-cost-input").valueAsNumber;
    let cloakedInShadowFaster2RequiredSpecializationInvestment = document.getElementById("cloaked-in-shadow-faster-2-required-specialization-investment-input").valueAsNumber;
    let scryingEyeCost = document.getElementById("scrying-eye-cost-input").valueAsNumber;
    let scryingEyeRequiredSpecializationInvestment = document.getElementById("scrying-eye-required-specialization-investment-input").valueAsNumber;
    let scryingEyeRadius1Cost = document.getElementById("scrying-eye-radius-1-cost-input").valueAsNumber;
    let scryingEyeRadius1RequiredSpecializationInvestment = document.getElementById("scrying-eye-radius-1-required-specialization-investment-input").valueAsNumber;
    let scryingEyeRadius2Cost = document.getElementById("scrying-eye-radius-2-cost-input").valueAsNumber;
    let scryingEyeRadius2RequiredSpecializationInvestment = document.getElementById("scrying-eye-radius-2-required-specialization-investment-input").valueAsNumber;
    let scryingEyeSelections1Cost = document.getElementById("scrying-eye-selections-1-cost-input").valueAsNumber;
    let scryingEyeSelections1RequiredSpecializationInvestment = document.getElementById("scrying-eye-selections-1-required-specialization-investment-input").valueAsNumber;
    let scryingEyeSelections2Cost = document.getElementById("scrying-eye-selections-2-cost-input").valueAsNumber;
    let scryingEyeSelections2RequiredSpecializationInvestment = document.getElementById("scrying-eye-selections-2-required-specialization-investment-input").valueAsNumber;
    let burstFireCost = document.getElementById("burst-fire-cost-input").valueAsNumber;
    let burstFireRequiredSpecializationInvestment = document.getElementById("burst-fire-required-specialization-investment-input").valueAsNumber;
    let burstFireExtraShots1Cost = document.getElementById("burst-fire-extra-shots-1-cost-input").valueAsNumber;
    let burstFireExtraShots1RequiredSpecializationInvestment = document.getElementById("burst-fire-extra-shots-1-required-specialization-investment-input").valueAsNumber;
    let burstFireExtraShots2Cost = document.getElementById("burst-fire-extra-shots-2-cost-input").valueAsNumber;
    let burstFireExtraShots2RequiredSpecializationInvestment = document.getElementById("burst-fire-extra-shots-2-required-specialization-investment-input").valueAsNumber;
    let cripplingShotCost = document.getElementById("crippling-shot-cost-input").valueAsNumber;
    let cripplingShotRequiredSpecializationInvestment = document.getElementById("crippling-shot-required-specialization-investment-input").valueAsNumber;
    let cripplingShotDamageBoost1Cost = document.getElementById("crippling-shot-damage-boost-1-cost-input").valueAsNumber;
    let cripplingShotDamageBoost1RequiredSpecializationInvestment = document.getElementById("crippling-shot-damage-boost-1-required-specialization-investment-input").valueAsNumber;
    let cripplingShotDamageBoost2Cost = document.getElementById("crippling-shot-damage-boost-2-cost-input").valueAsNumber;
    let cripplingShotDamageBoost2RequiredSpecializationInvestment = document.getElementById("crippling-shot-damage-boost-2-required-specialization-investment-input").valueAsNumber;
    let cripplingShotDamageDuration1Cost = document.getElementById("crippling-shot-damage-duration-1-cost-input").valueAsNumber;
    let cripplingShotDamageDuration1RequiredSpecializationInvestment = document.getElementById("crippling-shot-damage-duration-1-required-specialization-investment-input").valueAsNumber;
    let cripplingShotDamageDuration2Cost = document.getElementById("crippling-shot-damage-duration-2-cost-input").valueAsNumber;
    let cripplingShotDamageDuration2RequiredSpecializationInvestment = document.getElementById("crippling-shot-damage-duration-2-required-specialization-investment-input").valueAsNumber;
    let cripplingShotWeaknessCost = document.getElementById("crippling-shot-weakness-cost-input").valueAsNumber;
    let cripplingShotWeaknessRequiredSpecializationInvestment = document.getElementById("crippling-shot-weakness-required-specialization-investment-input").valueAsNumber;
    let cripplingShotWeaknessDuration1Cost = document.getElementById("crippling-shot-weakness-duration-1-cost-input").valueAsNumber;
    let cripplingShotWeaknessDuration1RequiredSpecializationInvestment = document.getElementById("crippling-shot-weakness-duration-1-required-specialization-investment-input").valueAsNumber;
    let cripplingShotWeaknessDuration2Cost = document.getElementById("crippling-shot-weakness-duration-2-cost-input").valueAsNumber;
    let cripplingShotWeaknessDuration2RequiredSpecializationInvestment = document.getElementById("crippling-shot-weakness-duration-2-required-specialization-investment-input").valueAsNumber;
    let cripplingShotWeaknessIntensity1Cost = document.getElementById("crippling-shot-weakness-intensity-1-cost-input").valueAsNumber;
    let cripplingShotWeaknessIntensity1RequiredSpecializationInvestment = document.getElementById("crippling-shot-weakness-intensity-1-required-specialization-investment-input").valueAsNumber;
    let cripplingShotWeaknessIntensity2Cost = document.getElementById("crippling-shot-weakness-intensity-2-cost-input").valueAsNumber;
    let cripplingShotWeaknessIntensity2RequiredSpecializationInvestment = document.getElementById("crippling-shot-weakness-intensity-2-required-specialization-investment-input").valueAsNumber;
    let cripplingShotBlindnessCost = document.getElementById("crippling-shot-blindness-cost-input").valueAsNumber;
    let cripplingShotBlindnessRequiredSpecializationInvestment = document.getElementById("crippling-shot-blindness-required-specialization-investment-input").valueAsNumber;
    let cripplingShotBlindnessDuration1Cost = document.getElementById("crippling-shot-blindness-duration-1-cost-input").valueAsNumber;
    let cripplingShotBlindnessDuration1RequiredSpecializationInvestment = document.getElementById("crippling-shot-blindness-duration-1-required-specialization-investment-input").valueAsNumber;
    let cripplingShotBlindnessDuration2Cost = document.getElementById("crippling-shot-blindness-duration-2-cost-input").valueAsNumber;
    let cripplingShotBlindnessDuration2RequiredSpecializationInvestment = document.getElementById("crippling-shot-blindness-duration-2-required-specialization-investment-input").valueAsNumber;
    let cripplingShotBlindnessIntensity1Cost = document.getElementById("crippling-shot-blindness-intensity-1-cost-input").valueAsNumber;
    let cripplingShotBlindnessIntensity1RequiredSpecializationInvestment = document.getElementById("crippling-shot-blindness-intensity-1-required-specialization-investment-input").valueAsNumber;
    let cripplingShotBlindnessIntensity2Cost = document.getElementById("crippling-shot-blindness-intensity-2-cost-input").valueAsNumber;
    let cripplingShotBlindnessIntensity2RequiredSpecializationInvestment = document.getElementById("crippling-shot-blindness-intensity-2-required-specialization-investment-input").valueAsNumber;
    let teleportingProjectileCost = document.getElementById("teleporting-projectile-cost-input").valueAsNumber;
    let teleportingProjectileRequiredSpecializationInvestment = document.getElementById("teleporting-projectile-required-specialization-investment-input").valueAsNumber;
    let teleportingProjectileFasterTeleportCost = document.getElementById("teleporting-projectile-faster-teleport-cost-input").valueAsNumber;
    let teleportingProjectileFasterTeleportRequiredSpecializationInvestment = document.getElementById("teleporting-projectile-faster-teleport-required-specialization-investment-input").valueAsNumber;
    let teleportingProjectileSpellEfficiency1Cost = document.getElementById("teleporting-projectile-spell-efficiency-1-cost-input").valueAsNumber;
    let teleportingProjectileSpellEfficiency1RequiredSpecializationInvestment = document.getElementById("teleporting-projectile-spell-efficiency-1-required-specialization-investment-input").valueAsNumber;
    let teleportingProjectileSpellEfficiency2Cost = document.getElementById("teleporting-projectile-spell-efficiency-2-cost-input").valueAsNumber;
    let teleportingProjectileSpellEfficiency2RequiredSpecializationInvestment = document.getElementById("teleporting-projectile-spell-efficiency-2-required-specialization-investment-input").valueAsNumber;
    let teleportingProjectileTeleportEfficiency1Cost = document.getElementById("teleporting-projectile-teleport-efficiency-1-cost-input").valueAsNumber;
    let teleportingProjectileTeleportEfficiency1RequiredSpecializationInvestment = document.getElementById("teleporting-projectile-teleport-efficiency-1-required-specialization-investment-input").valueAsNumber;
    let teleportingProjectileTeleportEfficiency2Cost = document.getElementById("teleporting-projectile-teleport-efficiency-2-cost-input").valueAsNumber;
    let teleportingProjectileTeleportEfficiency2RequiredSpecializationInvestment = document.getElementById("teleporting-projectile-teleport-efficiency-2-required-specialization-investment-input").valueAsNumber;
    let artilleryCannonCost = document.getElementById("artillery-cannon-cost-input").valueAsNumber;
    let artilleryCannonRequiredSpecializationInvestment = document.getElementById("artillery-cannon-required-specialization-investment-input").valueAsNumber;
    let artilleryCannonDamage1Cost = document.getElementById("artillery-cannon-damage-1-cost-input").valueAsNumber;
    let artilleryCannonDamage1RequiredSpecializationInvestment = document.getElementById("artillery-cannon-damage-1-required-specialization-investment-input").valueAsNumber;
    let artilleryCannonDamage2Cost = document.getElementById("artillery-cannon-damage-2-cost-input").valueAsNumber;
    let artilleryCannonDamage2RequiredSpecializationInvestment = document.getElementById("artillery-cannon-damage-2-required-specialization-investment-input").valueAsNumber;
    let artilleryCannonRange1Cost = document.getElementById("artillery-cannon-range-1-cost-input").valueAsNumber;
    let artilleryCannonRange1RequiredSpecializationInvestment = document.getElementById("artillery-cannon-range-1-required-specialization-investment-input").valueAsNumber;
    let artilleryCannonRange2Cost = document.getElementById("artillery-cannon-range-2-cost-input").valueAsNumber;
    let artilleryCannonRange2RequiredSpecializationInvestment = document.getElementById("artillery-cannon-range-2-required-specialization-investment-input").valueAsNumber;
    let divinatoryShotCost = document.getElementById("divinatory-shot-cost-input").valueAsNumber;
    let divinatoryShotRequiredSpecializationInvestment = document.getElementById("divinatory-shot-required-specialization-investment-input").valueAsNumber;
    let divinatoryShotDuration1Cost = document.getElementById("divinatory-shot-duration-1-cost-input").valueAsNumber;
    let divinatoryShotDuration1RequiredSpecializationInvestment = document.getElementById("divinatory-shot-duration-1-required-specialization-investment-input").valueAsNumber;
    let divinatoryShotDuration2Cost = document.getElementById("divinatory-shot-duration-2-cost-input").valueAsNumber;
    let divinatoryShotDuration2RequiredSpecializationInvestment = document.getElementById("divinatory-shot-duration-2-required-specialization-investment-input").valueAsNumber;
    let divinatoryShotRange1Cost = document.getElementById("divinatory-shot-range-1-cost-input").valueAsNumber;
    let divinatoryShotRange1RequiredSpecializationInvestment = document.getElementById("divinatory-shot-range-1-required-specialization-investment-input").valueAsNumber;
    let divinatoryShotRange2Cost = document.getElementById("divinatory-shot-range-2-cost-input").valueAsNumber;
    let divinatoryShotRange2RequiredSpecializationInvestment = document.getElementById("divinatory-shot-range-2-required-specialization-investment-input").valueAsNumber;
    let shortShotDamage1Cost = document.getElementById("short-shot-damage-1-cost-input").valueAsNumber;
    let shortShotDamage1RequiredSpecializationInvestment = document.getElementById("short-shot-damage-1-required-specialization-investment-input").valueAsNumber;
    let shortShotDamage2Cost = document.getElementById("short-shot-damage-2-cost-input").valueAsNumber;
    let shortShotDamage2RequiredSpecializationInvestment = document.getElementById("short-shot-damage-2-required-specialization-investment-input").valueAsNumber;
    let shortShotDamage3Cost = document.getElementById("short-shot-damage-3-cost-input").valueAsNumber;
    let shortShotDamage3RequiredSpecializationInvestment = document.getElementById("short-shot-damage-3-required-specialization-investment-input").valueAsNumber;
    let shortShotRange1Cost = document.getElementById("short-shot-range-1-cost-input").valueAsNumber;
    let shortShotRange1RequiredSpecializationInvestment = document.getElementById("short-shot-range-1-required-specialization-investment-input").valueAsNumber;
    let shortShotRange2Cost = document.getElementById("short-shot-range-2-cost-input").valueAsNumber;
    let shortShotRange2RequiredSpecializationInvestment = document.getElementById("short-shot-range-2-required-specialization-investment-input").valueAsNumber;
    let shortShotRange3Cost = document.getElementById("short-shot-range-3-cost-input").valueAsNumber;
    let shortShotRange3RequiredSpecializationInvestment = document.getElementById("short-shot-range-3-required-specialization-investment-input").valueAsNumber;
    let longShotDamage1Cost = document.getElementById("long-shot-damage-1-cost-input").valueAsNumber;
    let longShotDamage1RequiredSpecializationInvestment = document.getElementById("long-shot-damage-1-required-specialization-investment-input").valueAsNumber;
    let longShotDamage2Cost = document.getElementById("long-shot-damage-2-cost-input").valueAsNumber;
    let longShotDamage2RequiredSpecializationInvestment = document.getElementById("long-shot-damage-2-required-specialization-investment-input").valueAsNumber;
    let longShotDamage3Cost = document.getElementById("long-shot-damage-3-cost-input").valueAsNumber;
    let longShotDamage3RequiredSpecializationInvestment = document.getElementById("long-shot-damage-3-required-specialization-investment-input").valueAsNumber;
    let powerShotDamage1Cost = document.getElementById("power-shot-damage-1-cost-input").valueAsNumber;
    let powerShotDamage1RequiredSpecializationInvestment = document.getElementById("power-shot-damage-1-required-specialization-investment-input").valueAsNumber;
    let powerShotDamage2Cost = document.getElementById("power-shot-damage-2-cost-input").valueAsNumber;
    let powerShotDamage2RequiredSpecializationInvestment = document.getElementById("power-shot-damage-2-required-specialization-investment-input").valueAsNumber;
    let powerShotDamage3Cost = document.getElementById("power-shot-damage-3-cost-input").valueAsNumber;
    let powerShotDamage3RequiredSpecializationInvestment = document.getElementById("power-shot-damage-3-required-specialization-investment-input").valueAsNumber;
    let snipersEye1Cost = document.getElementById("snipers-eye-1-cost-input").valueAsNumber;
    let snipersEye1RequiredSpecializationInvestment = document.getElementById("snipers-eye-1-required-specialization-investment-input").valueAsNumber;
    let snipersEye2Cost = document.getElementById("snipers-eye-2-cost-input").valueAsNumber;
    let snipersEye2RequiredSpecializationInvestment = document.getElementById("snipers-eye-2-required-specialization-investment-input").valueAsNumber;
    let snipersEye3Cost = document.getElementById("snipers-eye-3-cost-input").valueAsNumber;
    let snipersEye3RequiredSpecializationInvestment = document.getElementById("snipers-eye-3-required-specialization-investment-input").valueAsNumber;
    let zoomedScope1Cost = document.getElementById("zoomed-scope-1-cost-input").valueAsNumber;
    let zoomedScope1RequiredSpecializationInvestment = document.getElementById("zoomed-scope-1-required-specialization-investment-input").valueAsNumber;
    let zoomedScope2Cost = document.getElementById("zoomed-scope-2-cost-input").valueAsNumber;
    let zoomedScope2RequiredSpecializationInvestment = document.getElementById("zoomed-scope-2-required-specialization-investment-input").valueAsNumber;
    let zoomedScope3Cost = document.getElementById("zoomed-scope-3-cost-input").valueAsNumber;
    let zoomedScope3RequiredSpecializationInvestment = document.getElementById("zoomed-scope-3-required-specialization-investment-input").valueAsNumber;
    // Mauler upgrade costs and requirements
    let blooddanceCost = document.getElementById("blooddance-cost-input").valueAsNumber;
    let blooddanceRequiredSpecializationInvestment = document.getElementById("blooddance-required-specialization-investment-input").valueAsNumber;
    let blooddanceBoost1Cost = document.getElementById("blooddance-boost-1-cost-input").valueAsNumber;
    let blooddanceBoost1RequiredSpecializationInvestment = document.getElementById("blooddance-boost-1-required-specialization-investment-input").valueAsNumber;
    let blooddanceBoost2Cost = document.getElementById("blooddance-boost-2-cost-input").valueAsNumber;
    let blooddanceBoost2RequiredSpecializationInvestment = document.getElementById("blooddance-boost-2-required-specialization-investment-input").valueAsNumber;
    let blooddanceAntidecay1Cost = document.getElementById("blooddance-antidecay-1-cost-input").valueAsNumber;
    let blooddanceAntidecay1RequiredSpecializationInvestment = document.getElementById("blooddance-antidecay-1-required-specialization-investment-input").valueAsNumber;
    let blooddanceAntidecay2Cost = document.getElementById("blooddance-antidecay-2-cost-input").valueAsNumber;
    let blooddanceAntidecay2RequiredSpecializationInvestment = document.getElementById("blooddance-antidecay-2-required-specialization-investment-input").valueAsNumber;
    let sacrificialOfferingCost = document.getElementById("sacrificial-offering-cost-input").valueAsNumber;
    let sacrificialOfferingRequiredSpecializationInvestment = document.getElementById("sacrificial-offering-required-specialization-investment-input").valueAsNumber;
    let sacrificialOfferingKillBonus1Cost = document.getElementById("sacrificial-offering-kill-bonus-1-cost-input").valueAsNumber;
    let sacrificialOfferingKillBonus1RequiredSpecializationInvestment = document.getElementById("sacrificial-offering-kill-bonus-1-required-specialization-investment-input").valueAsNumber;
    let sacrificialOfferingKillBonus2Cost = document.getElementById("sacrificial-offering-kill-bonus-2-cost-input").valueAsNumber;
    let sacrificialOfferingKillBonus2RequiredSpecializationInvestment = document.getElementById("sacrificial-offering-kill-bonus-2-required-specialization-investment-input").valueAsNumber;
    let sacrificialOfferingKillDelay1Cost = document.getElementById("sacrificial-offering-kill-delay-1-cost-input").valueAsNumber;
    let sacrificialOfferingKillDelay1RequiredSpecializationInvestment = document.getElementById("sacrificial-offering-kill-delay-1-required-specialization-investment-input").valueAsNumber;
    let sacrificialOfferingKillDelay2Cost = document.getElementById("sacrificial-offering-kill-delay-2-cost-input").valueAsNumber;
    let sacrificialOfferingKillDelay2RequiredSpecializationInvestment = document.getElementById("sacrificial-offering-kill-delay-2-required-specialization-investment-input").valueAsNumber;
    let empoweredStrikesCost = document.getElementById("empowered-strikes-cost-input").valueAsNumber;
    let empoweredStrikesRequiredSpecializationInvestment = document.getElementById("empowered-strikes-required-specialization-investment-input").valueAsNumber;
    let empoweredStrikesPotency1Cost = document.getElementById("empowered-strikes-potency-1-cost-input").valueAsNumber;
    let empoweredStrikesPotency1RequiredSpecializationInvestment = document.getElementById("empowered-strikes-potency-1-required-specialization-investment-input").valueAsNumber;
    let empoweredStrikesPotency2Cost = document.getElementById("empowered-strikes-potency-2-cost-input").valueAsNumber;
    let empoweredStrikesPotency2RequiredSpecializationInvestment = document.getElementById("empowered-strikes-potency-2-required-specialization-investment-input").valueAsNumber;
    let blessedPrecisionCost = document.getElementById("blessed-precision-cost-input").valueAsNumber;
    let blessedPrecisionRequiredSpecializationInvestment = document.getElementById("blessed-precision-required-specialization-investment-input").valueAsNumber;
    let blessedPrecisionCritDamage1Cost = document.getElementById("blessed-precision-crit-damage-1-cost-input").valueAsNumber;
    let blessedPrecisionCritDamage1RequiredSpecializationInvestment = document.getElementById("blessed-precision-crit-damage-1-required-specialization-investment-input").valueAsNumber;
    let blessedPrecisionCritDamage2Cost = document.getElementById("blessed-precision-crit-damage-2-cost-input").valueAsNumber;
    let blessedPrecisionCritDamage2RequiredSpecializationInvestment = document.getElementById("blessed-precision-crit-damage-2-required-specialization-investment-input").valueAsNumber;
    let blessedPrecisionCritDefense1Cost = document.getElementById("blessed-precision-crit-defense-1-cost-input").valueAsNumber;
    let blessedPrecisionCritDefense1RequiredSpecializationInvestment = document.getElementById("blessed-precision-crit-defense-1-required-specialization-investment-input").valueAsNumber;
    let blessedPrecisionCritDefense2Cost = document.getElementById("blessed-precision-crit-defense-2-cost-input").valueAsNumber;
    let blessedPrecisionCritDefense2RequiredSpecializationInvestment = document.getElementById("blessed-precision-crit-defense-2-required-specialization-investment-input").valueAsNumber;
    let blessedPrecisionCritChance1Cost = document.getElementById("blessed-precision-crit-chance-1-cost-input").valueAsNumber;
    let blessedPrecisionCritChance1RequiredSpecializationInvestment = document.getElementById("blessed-precision-crit-chance-1-required-specialization-investment-input").valueAsNumber;
    let blessedPrecisionCritChance2Cost = document.getElementById("blessed-precision-crit-chance-2-cost-input").valueAsNumber;
    let blessedPrecisionCritChance2RequiredSpecializationInvestment = document.getElementById("blessed-precision-crit-chance-2-required-specialization-investment-input").valueAsNumber;
    let blessedPrecisionDefenseChance1Cost = document.getElementById("blessed-precision-defense-chance-1-cost-input").valueAsNumber;
    let blessedPrecisionDefenseChance1RequiredSpecializationInvestment = document.getElementById("blessed-precision-defense-chance-1-required-specialization-investment-input").valueAsNumber;
    let blessedPrecisionDefenseChance2Cost = document.getElementById("blessed-precision-defense-chance-2-cost-input").valueAsNumber;
    let blessedPrecisionDefenseChance2RequiredSpecializationInvestment = document.getElementById("blessed-precision-defense-chance-2-required-specialization-investment-input").valueAsNumber;
    let flurryOfBlowsCost = document.getElementById("flurry-of-blows-cost-input").valueAsNumber;
    let flurryOfBlowsRequiredSpecializationInvestment = document.getElementById("flurry-of-blows-required-specialization-investment-input").valueAsNumber;
    let flurryOfBlowsAttacks1Cost = document.getElementById("flurry-of-blows-attacks-1-cost-input").valueAsNumber;
    let flurryOfBlowsAttacks1RequiredSpecializationInvestment = document.getElementById("flurry-of-blows-attacks-1-required-specialization-investment-input").valueAsNumber;
    let flurryOfBlowsAttacks2Cost = document.getElementById("flurry-of-blows-attacks-2-cost-input").valueAsNumber;
    let flurryOfBlowsAttacks2RequiredSpecializationInvestment = document.getElementById("flurry-of-blows-attacks-2-required-specialization-investment-input").valueAsNumber;
    let flurryOfBlowsCost1Cost = document.getElementById("flurry-of-blows-cost-1-cost-input").valueAsNumber;
    let flurryOfBlowsCost1RequiredSpecializationInvestment = document.getElementById("flurry-of-blows-cost-1-required-specialization-investment-input").valueAsNumber;
    let flurryOfBlowsCost2Cost = document.getElementById("flurry-of-blows-cost-2-cost-input").valueAsNumber;
    let flurryOfBlowsCost2RequiredSpecializationInvestment = document.getElementById("flurry-of-blows-cost-2-required-specialization-investment-input").valueAsNumber;
    let cripplingBlowCost = document.getElementById("crippling-blow-cost-input").valueAsNumber;
    let cripplingBlowRequiredSpecializationInvestment = document.getElementById("crippling-blow-required-specialization-investment-input").valueAsNumber;
    let cripplingBlowDuration1Cost = document.getElementById("crippling-blow-duration-1-cost-input").valueAsNumber;
    let cripplingBlowDuration1RequiredSpecializationInvestment = document.getElementById("crippling-blow-duration-1-required-specialization-investment-input").valueAsNumber;
    let cripplingBlowDuration2Cost = document.getElementById("crippling-blow-duration-2-cost-input").valueAsNumber;
    let cripplingBlowDuration2RequiredSpecializationInvestment = document.getElementById("crippling-blow-duration-2-required-specialization-investment-input").valueAsNumber;
    let cripplingBlowDamage1Cost = document.getElementById("crippling-blow-damage-1-cost-input").valueAsNumber;
    let cripplingBlowDamage1RequiredSpecializationInvestment = document.getElementById("crippling-blow-damage-1-required-specialization-investment-input").valueAsNumber;
    let cripplingBlowDamage2Cost = document.getElementById("crippling-blow-damage-2-cost-input").valueAsNumber;
    let cripplingBlowDamage2RequiredSpecializationInvestment = document.getElementById("crippling-blow-damage-2-required-specialization-investment-input").valueAsNumber;
    let cripplingBlowCost1Cost = document.getElementById("crippling-blow-cost-1-cost-input").valueAsNumber;
    let cripplingBlowCost1RequiredSpecializationInvestment = document.getElementById("crippling-blow-cost-1-required-specialization-investment-input").valueAsNumber;
    let cripplingBlowCost2Cost = document.getElementById("crippling-blow-cost-2-cost-input").valueAsNumber;
    let cripplingBlowCost2RequiredSpecializationInvestment = document.getElementById("crippling-blow-cost-2-required-specialization-investment-input").valueAsNumber;
    let vampiricBlowCost = document.getElementById("vampiric-blow-cost-input").valueAsNumber;
    let vampiricBlowRequiredSpecializationInvestment = document.getElementById("vampiric-blow-required-specialization-investment-input").valueAsNumber;
    let vampiricBlowDuration1Cost = document.getElementById("vampiric-blow-duration-1-cost-input").valueAsNumber;
    let vampiricBlowDuration1RequiredSpecializationInvestment = document.getElementById("vampiric-blow-duration-1-required-specialization-investment-input").valueAsNumber;
    let vampiricBlowDuration2Cost = document.getElementById("vampiric-blow-duration-2-cost-input").valueAsNumber;
    let vampiricBlowDuration2RequiredSpecializationInvestment = document.getElementById("vampiric-blow-duration-2-required-specialization-investment-input").valueAsNumber;
    let vampiricBlowHealing1Cost = document.getElementById("vampiric-blow-healing-1-cost-input").valueAsNumber;
    let vampiricBlowHealing1RequiredSpecializationInvestment = document.getElementById("vampiric-blow-healing-1-required-specialization-investment-input").valueAsNumber;
    let vampiricBlowHealing2Cost = document.getElementById("vampiric-blow-healing-2-cost-input").valueAsNumber;
    let vampiricBlowHealing2RequiredSpecializationInvestment = document.getElementById("vampiric-blow-healing-2-required-specialization-investment-input").valueAsNumber;
    let vampiricBlowCost1Cost = document.getElementById("vampiric-blow-cost-1-cost-input").valueAsNumber;
    let vampiricBlowCost1RequiredSpecializationInvestment = document.getElementById("vampiric-blow-cost-1-required-specialization-investment-input").valueAsNumber;
    let vampiricBlowCost2Cost = document.getElementById("vampiric-blow-cost-2-cost-input").valueAsNumber;
    let vampiricBlowCost2RequiredSpecializationInvestment = document.getElementById("vampiric-blow-cost-2-required-specialization-investment-input").valueAsNumber;
    let chainsOfKronosCost = document.getElementById("chains-of-kronos-cost-input").valueAsNumber;
    let chainsOfKronosRequiredSpecializationInvestment = document.getElementById("chains-of-kronos-required-specialization-investment-input").valueAsNumber;
    let chainsOfKronosDuration1Cost = document.getElementById("chains-of-kronos-duration-1-cost-input").valueAsNumber;
    let chainsOfKronosDuration1RequiredSpecializationInvestment = document.getElementById("chains-of-kronos-duration-1-required-specialization-investment-input").valueAsNumber;
    let chainsOfKronosDuration2Cost = document.getElementById("chains-of-kronos-duration-2-cost-input").valueAsNumber;
    let chainsOfKronosDuration2RequiredSpecializationInvestment = document.getElementById("chains-of-kronos-duration-2-required-specialization-investment-input").valueAsNumber;
    let chainsOfKronosDamageDeferred1Cost = document.getElementById("chains-of-kronos-damage-deferred-1-cost-input").valueAsNumber;
    let chainsOfKronosDamageDeferred1RequiredSpecializationInvestment = document.getElementById("chains-of-kronos-damage-deferred-1-required-specialization-investment-input").valueAsNumber;
    let chainsOfKronosDamageDeferred2Cost = document.getElementById("chains-of-kronos-damage-deferred-2-cost-input").valueAsNumber;
    let chainsOfKronosDamageDeferred2RequiredSpecializationInvestment = document.getElementById("chains-of-kronos-damage-deferred-2-required-specialization-investment-input").valueAsNumber;
    let chainsOfKronosDamageNegated1Cost = document.getElementById("chains-of-kronos-damage-negated-1-cost-input").valueAsNumber;
    let chainsOfKronosDamageNegated1RequiredSpecializationInvestment = document.getElementById("chains-of-kronos-damage-negated-1-required-specialization-investment-input").valueAsNumber;
    let chainsOfKronosDamageNegated2Cost = document.getElementById("chains-of-kronos-damage-negated-2-cost-input").valueAsNumber;
    let chainsOfKronosDamageNegated2RequiredSpecializationInvestment = document.getElementById("chains-of-kronos-damage-negated-2-required-specialization-investment-input").valueAsNumber;
    let chainsOfKronosCost1Cost = document.getElementById("chains-of-kronos-cost-1-cost-input").valueAsNumber;
    let chainsOfKronosCost1RequiredSpecializationInvestment = document.getElementById("chains-of-kronos-cost-1-required-specialization-investment-input").valueAsNumber;
    let chainsOfKronosCost2Cost = document.getElementById("chains-of-kronos-cost-2-cost-input").valueAsNumber;
    let chainsOfKronosCost2RequiredSpecializationInvestment = document.getElementById("chains-of-kronos-cost-2-required-specialization-investment-input").valueAsNumber;
    let closePursuitCost = document.getElementById("close-pursuit-cost-input").valueAsNumber;
    let closePursuitRequiredSpecializationInvestment = document.getElementById("close-pursuit-required-specialization-investment-input").valueAsNumber;
    let closePursuitDuration1Cost = document.getElementById("close-pursuit-duration-1-cost-input").valueAsNumber;
    let closePursuitDuration1RequiredSpecializationInvestment = document.getElementById("close-pursuit-duration-1-required-specialization-investment-input").valueAsNumber;
    let closePursuitDuration2Cost = document.getElementById("close-pursuit-duration-2-cost-input").valueAsNumber;
    let closePursuitDuration2RequiredSpecializationInvestment = document.getElementById("close-pursuit-duration-2-required-specialization-investment-input").valueAsNumber;
    let closePursuitMoves1Cost = document.getElementById("close-pursuit-moves-1-cost-input").valueAsNumber;
    let closePursuitMoves1RequiredSpecializationInvestment = document.getElementById("close-pursuit-moves-1-required-specialization-investment-input").valueAsNumber;
    let closePursuitMoves2Cost = document.getElementById("close-pursuit-moves-2-cost-input").valueAsNumber;
    let closePursuitMoves2RequiredSpecializationInvestment = document.getElementById("close-pursuit-moves-2-required-specialization-investment-input").valueAsNumber;
    let closePursuitCost1Cost = document.getElementById("close-pursuit-cost-1-cost-input").valueAsNumber;
    let closePursuitCost1RequiredSpecializationInvestment = document.getElementById("close-pursuit-cost-1-required-specialization-investment-input").valueAsNumber;
    let closePursuitCost2Cost = document.getElementById("close-pursuit-cost-2-cost-input").valueAsNumber;
    let closePursuitCost2RequiredSpecializationInvestment = document.getElementById("close-pursuit-cost-2-required-specialization-investment-input").valueAsNumber;
    let continueTheChainCost = document.getElementById("continue-the-chain-cost-input").valueAsNumber;
    let continueTheChainRequiredSpecializationInvestment = document.getElementById("continue-the-chain-required-specialization-investment-input").valueAsNumber;
    let continueTheChainMoves1Cost = document.getElementById("continue-the-chain-moves-1-cost-input").valueAsNumber;
    let continueTheChainMoves1RequiredSpecializationInvestment = document.getElementById("continue-the-chain-moves-1-required-specialization-investment-input").valueAsNumber;
    let continueTheChainMoves2Cost = document.getElementById("continue-the-chain-moves-2-cost-input").valueAsNumber;
    let continueTheChainMoves2RequiredSpecializationInvestment = document.getElementById("continue-the-chain-moves-2-required-specialization-investment-input").valueAsNumber;
    let continueTheChainCost1Cost = document.getElementById("continue-the-chain-cost-1-cost-input").valueAsNumber;
    let continueTheChainCost1RequiredSpecializationInvestment = document.getElementById("continue-the-chain-cost-1-required-specialization-investment-input").valueAsNumber;
    let continueTheChainCost2Cost = document.getElementById("continue-the-chain-cost-2-cost-input").valueAsNumber;
    let continueTheChainCost2RequiredSpecializationInvestment = document.getElementById("continue-the-chain-cost-2-required-specialization-investment-input").valueAsNumber;
    let psycheSenseCost = document.getElementById("psyche-sense-cost-input").valueAsNumber;
    let psycheSenseRequiredSpecializationInvestment = document.getElementById("psyche-sense-required-specialization-investment-input").valueAsNumber;
    let psycheSenseDuration1Cost = document.getElementById("psyche-sense-duration-1-cost-input").valueAsNumber;
    let psycheSenseDuration1RequiredSpecializationInvestment = document.getElementById("psyche-sense-duration-1-required-specialization-investment-input").valueAsNumber;
    let psycheSenseDuration2Cost = document.getElementById("psyche-sense-duration-2-cost-input").valueAsNumber;
    let psycheSenseDuration2RequiredSpecializationInvestment = document.getElementById("psyche-sense-duration-2-required-specialization-investment-input").valueAsNumber;
    let psycheSenseRange1Cost = document.getElementById("psyche-sense-range-1-cost-input").valueAsNumber;
    let psycheSenseRange1RequiredSpecializationInvestment = document.getElementById("psyche-sense-range-1-required-specialization-investment-input").valueAsNumber;
    let psycheSenseRange2Cost = document.getElementById("psyche-sense-range-2-cost-input").valueAsNumber;
    let psycheSenseRange2RequiredSpecializationInvestment = document.getElementById("psyche-sense-range-2-required-specialization-investment-input").valueAsNumber;
    let psycheSenseCost1Cost = document.getElementById("psyche-sense-cost-1-cost-input").valueAsNumber;
    let psycheSenseCost1RequiredSpecializationInvestment = document.getElementById("psyche-sense-cost-1-required-specialization-investment-input").valueAsNumber;
    let psycheSenseCost2Cost = document.getElementById("psyche-sense-cost-2-cost-input").valueAsNumber;
    let psycheSenseCost2RequiredSpecializationInvestment = document.getElementById("psyche-sense-cost-2-required-specialization-investment-input").valueAsNumber;
    let meleeDamage1Cost = document.getElementById("melee-damage-1-cost-input").valueAsNumber;
    let meleeDamage1RequiredSpecializationInvestment = document.getElementById("melee-damage-1-required-specialization-investment-input").valueAsNumber;
    let meleeDamage2Cost = document.getElementById("melee-damage-2-cost-input").valueAsNumber;
    let meleeDamage2RequiredSpecializationInvestment = document.getElementById("melee-damage-2-required-specialization-investment-input").valueAsNumber;
    let meleeDamage3Cost = document.getElementById("melee-damage-3-cost-input").valueAsNumber;
    let meleeDamage3RequiredSpecializationInvestment = document.getElementById("melee-damage-3-required-specialization-investment-input").valueAsNumber;
    let critDamage1Cost = document.getElementById("crit-damage-1-cost-input").valueAsNumber;
    let critDamage1RequiredSpecializationInvestment = document.getElementById("crit-damage-1-required-specialization-investment-input").valueAsNumber;
    let critDamage2Cost = document.getElementById("crit-damage-2-cost-input").valueAsNumber;
    let critDamage2RequiredSpecializationInvestment = document.getElementById("crit-damage-2-required-specialization-investment-input").valueAsNumber;
    let critDamage3Cost = document.getElementById("crit-damage-3-cost-input").valueAsNumber;
    let critDamage3RequiredSpecializationInvestment = document.getElementById("crit-damage-3-required-specialization-investment-input").valueAsNumber;
    let critDefenseDamageNegation1Cost = document.getElementById("crit-defense-damage-negation-1-cost-input").valueAsNumber;
    let critDefenseDamageNegation1RequiredSpecializationInvestment = document.getElementById("crit-defense-damage-negation-1-required-specialization-investment-input").valueAsNumber;
    let critDefenseDamageNegation2Cost = document.getElementById("crit-defense-damage-negation-2-cost-input").valueAsNumber;
    let critDefenseDamageNegation2RequiredSpecializationInvestment = document.getElementById("crit-defense-damage-negation-2-required-specialization-investment-input").valueAsNumber;
    let critDefenseDamageNegation3Cost = document.getElementById("crit-defense-damage-negation-3-cost-input").valueAsNumber;
    let critDefenseDamageNegation3RequiredSpecializationInvestment = document.getElementById("crit-defense-damage-negation-3-required-specialization-investment-input").valueAsNumber;
    let endlessResolve1Cost = document.getElementById("endless-resolve-1-cost-input").valueAsNumber;
    let endlessResolve1RequiredSpecializationInvestment = document.getElementById("endless-resolve-1-required-specialization-investment-input").valueAsNumber;
    let endlessResolve2Cost = document.getElementById("endless-resolve-2-cost-input").valueAsNumber;
    let endlessResolve2RequiredSpecializationInvestment = document.getElementById("endless-resolve-2-required-specialization-investment-input").valueAsNumber;
    let endlessResolve3Cost = document.getElementById("endless-resolve-3-cost-input").valueAsNumber;
    let endlessResolve3RequiredSpecializationInvestment = document.getElementById("endless-resolve-3-required-specialization-investment-input").valueAsNumber;
    let everflowingStrength1Cost = document.getElementById("everflowing-strength-1-cost-input").valueAsNumber;
    let everflowingStrength1RequiredSpecializationInvestment = document.getElementById("everflowing-strength-1-required-specialization-investment-input").valueAsNumber;
    let everflowingStrength2Cost = document.getElementById("everflowing-strength-2-cost-input").valueAsNumber;
    let everflowingStrength2RequiredSpecializationInvestment = document.getElementById("everflowing-strength-2-required-specialization-investment-input").valueAsNumber;
    let everflowingStrength3Cost = document.getElementById("everflowing-strength-3-cost-input").valueAsNumber;
    let everflowingStrength3RequiredSpecializationInvestment = document.getElementById("everflowing-strength-3-required-specialization-investment-input").valueAsNumber;
    // Caster upgrade costs and requirements
    let castersMomentumCost = document.getElementById("casters-momentum-cost-input").valueAsNumber;
    let castersMomentumRequiredSpecializationInvestment = document.getElementById("casters-momentum-required-specialization-investment-input").valueAsNumber;
    let quickCastingCost = document.getElementById("quick-casting-cost-input").valueAsNumber;
    let quickCastingRequiredSpecializationInvestment = document.getElementById("quick-casting-required-specialization-investment-input").valueAsNumber;
    let quickCastingMoreSpellsCost = document.getElementById("quick-casting-more-spells-cost-input").valueAsNumber;
    let quickCastingMoreSpellsRequiredSpecializationInvestment = document.getElementById("quick-casting-more-spells-required-specialization-investment-input").valueAsNumber;
    let quickCastingSpellCharge1Cost = document.getElementById("quick-casting-spell-charge-1-cost-input").valueAsNumber;
    let quickCastingSpellCharge1RequiredSpecializationInvestment = document.getElementById("quick-casting-spell-charge-1-required-specialization-investment-input").valueAsNumber;
    let quickCastingSpellCharge2Cost = document.getElementById("quick-casting-spell-charge-2-cost-input").valueAsNumber;
    let quickCastingSpellCharge2RequiredSpecializationInvestment = document.getElementById("quick-casting-spell-charge-2-required-specialization-investment-input").valueAsNumber;
    let extractMagicCost = document.getElementById("extract-magic-cost-input").valueAsNumber;
    let extractMagicRequiredSpecializationInvestment = document.getElementById("extract-magic-required-specialization-investment-input").valueAsNumber;
    let extractMagicCapacity1Cost = document.getElementById("extract-magic-capacity-1-cost-input").valueAsNumber;
    let extractMagicCapacity1RequiredSpecializationInvestment = document.getElementById("extract-magic-capacity-1-required-specialization-investment-input").valueAsNumber;
    let extractMagicCapacity2Cost = document.getElementById("extract-magic-capacity-2-cost-input").valueAsNumber;
    let extractMagicCapacity2RequiredSpecializationInvestment = document.getElementById("extract-magic-capacity-2-required-specialization-investment-input").valueAsNumber;
    let extractMagicCapacity3Cost = document.getElementById("extract-magic-capacity-3-cost-input").valueAsNumber;
    let extractMagicCapacity3RequiredSpecializationInvestment = document.getElementById("extract-magic-capacity-3-required-specialization-investment-input").valueAsNumber;
    let extractMagicTrap1Cost = document.getElementById("extract-magic-trap-1-cost-input").valueAsNumber;
    let extractMagicTrap1RequiredSpecializationInvestment = document.getElementById("extract-magic-trap-1-required-specialization-investment-input").valueAsNumber;
    let extractMagicTrapPotency1Cost = document.getElementById("extract-magic-trap-potency-1-cost-input").valueAsNumber;
    let extractMagicTrapPotency1RequiredSpecializationInvestment = document.getElementById("extract-magic-trap-potency-1-required-specialization-investment-input").valueAsNumber;
    let extractMagicTrapPotency2Cost = document.getElementById("extract-magic-trap-potency-2-cost-input").valueAsNumber;
    let extractMagicTrapPotency2RequiredSpecializationInvestment = document.getElementById("extract-magic-trap-potency-2-required-specialization-investment-input").valueAsNumber;
    let extractMagicDisplacementCost = document.getElementById("extract-magic-displacement-cost-input").valueAsNumber;
    let extractMagicDisplacementRequiredSpecializationInvestment = document.getElementById("extract-magic-displacement-required-specialization-investment-input").valueAsNumber;
    let extractMagicDisplacementPotency1Cost = document.getElementById("extract-magic-displacement-potency-1-cost-input").valueAsNumber;
    let extractMagicDisplacementPotency1RequiredSpecializationInvestment = document.getElementById("extract-magic-displacement-potency-1-required-specialization-investment-input").valueAsNumber;
    let extractMagicDisplacementPotency2Cost = document.getElementById("extract-magic-displacement-potency-2-cost-input").valueAsNumber;
    let extractMagicDisplacementPotency2RequiredSpecializationInvestment = document.getElementById("extract-magic-displacement-potency-2-required-specialization-investment-input").valueAsNumber;
    let extractMagicDamageCharge1Cost = document.getElementById("extract-magic-damage-charge-1-cost-input").valueAsNumber;
    let extractMagicDamageCharge1RequiredSpecializationInvestment = document.getElementById("extract-magic-damage-charge-1-required-specialization-investment-input").valueAsNumber;
    let extractMagicDamageCharge2Cost = document.getElementById("extract-magic-damage-charge-2-cost-input").valueAsNumber;
    let extractMagicDamageCharge2RequiredSpecializationInvestment = document.getElementById("extract-magic-damage-charge-2-required-specialization-investment-input").valueAsNumber;
    let extractMagicDamageCharge3Cost = document.getElementById("extract-magic-damage-charge-3-cost-input").valueAsNumber;
    let extractMagicDamageCharge3RequiredSpecializationInvestment = document.getElementById("extract-magic-damage-charge-3-required-specialization-investment-input").valueAsNumber;
    let empoweringFlamesCost = document.getElementById("empowering-flames-cost-input").valueAsNumber;
    let empoweringFlamesRequiredSpecializationInvestment = document.getElementById("empowering-flames-required-specialization-investment-input").valueAsNumber;
    let empoweringFlamesDamage1Cost = document.getElementById("empowering-flames-damage-1-cost-input").valueAsNumber;
    let empoweringFlamesDamage1RequiredSpecializationInvestment = document.getElementById("empowering-flames-damage-1-required-specialization-investment-input").valueAsNumber;
    let empoweringFlamesDamage2Cost = document.getElementById("empowering-flames-damage-2-cost-input").valueAsNumber;
    let empoweringFlamesDamage2RequiredSpecializationInvestment = document.getElementById("empowering-flames-damage-2-required-specialization-investment-input").valueAsNumber;
    let empoweringFlamesRange1Cost = document.getElementById("empowering-flames-range-1-cost-input").valueAsNumber;
    let empoweringFlamesRange1RequiredSpecializationInvestment = document.getElementById("empowering-flames-range-1-required-specialization-investment-input").valueAsNumber;
    let empoweringFlamesRange2Cost = document.getElementById("empowering-flames-range-2-cost-input").valueAsNumber;
    let empoweringFlamesRange2RequiredSpecializationInvestment = document.getElementById("empowering-flames-range-2-required-specialization-investment-input").valueAsNumber;
    let empoweringFlamesDuration1Cost = document.getElementById("empowering-flames-duration-1-cost-input").valueAsNumber;
    let empoweringFlamesDuration1RequiredSpecializationInvestment = document.getElementById("empowering-flames-duration-1-required-specialization-investment-input").valueAsNumber;
    let empoweringFlamesDuration2Cost = document.getElementById("empowering-flames-duration-2-cost-input").valueAsNumber;
    let empoweringFlamesDuration2RequiredSpecializationInvestment = document.getElementById("empowering-flames-duration-2-required-specialization-investment-input").valueAsNumber;
    let healingRunesCost = document.getElementById("healing-runes-cost-input").valueAsNumber;
    let healingRunesRequiredSpecializationInvestment = document.getElementById("healing-runes-required-specialization-investment-input").valueAsNumber;
    let healingRunesRegen1Cost = document.getElementById("healing-runes-regen-1-cost-input").valueAsNumber;
    let healingRunesRegen1RequiredSpecializationInvestment = document.getElementById("healing-runes-regen-1-required-specialization-investment-input").valueAsNumber;
    let healingRunesRegen2Cost = document.getElementById("healing-runes-regen-2-cost-input").valueAsNumber;
    let healingRunesRegen2RequiredSpecializationInvestment = document.getElementById("healing-runes-regen-2-required-specialization-investment-input").valueAsNumber;
    let healingRunesRange1Cost = document.getElementById("healing-runes-range-1-cost-input").valueAsNumber;
    let healingRunesRange1RequiredSpecializationInvestment = document.getElementById("healing-runes-range-1-required-specialization-investment-input").valueAsNumber;
    let healingRunesRange2Cost = document.getElementById("healing-runes-range-2-cost-input").valueAsNumber;
    let healingRunesRange2RequiredSpecializationInvestment = document.getElementById("healing-runes-range-2-required-specialization-investment-input").valueAsNumber;
    let healingRunesDuration1Cost = document.getElementById("healing-runes-duration-1-cost-input").valueAsNumber;
    let healingRunesDuration1RequiredSpecializationInvestment = document.getElementById("healing-runes-duration-1-required-specialization-investment-input").valueAsNumber;
    let healingRunesDuration2Cost = document.getElementById("healing-runes-duration-2-cost-input").valueAsNumber;
    let healingRunesDuration2RequiredSpecializationInvestment = document.getElementById("healing-runes-duration-2-required-specialization-investment-input").valueAsNumber;
    let swiftStepCost = document.getElementById("swift-step-cost-input").valueAsNumber;
    let swiftStepRequiredSpecializationInvestment = document.getElementById("swift-step-required-specialization-investment-input").valueAsNumber;
    let swiftStepRange1Cost = document.getElementById("swift-step-range-1-cost-input").valueAsNumber;
    let swiftStepRange1RequiredSpecializationInvestment = document.getElementById("swift-step-range-1-required-specialization-investment-input").valueAsNumber;
    let swiftStepRange2Cost = document.getElementById("swift-step-range-2-cost-input").valueAsNumber;
    let swiftStepRange2RequiredSpecializationInvestment = document.getElementById("swift-step-range-2-required-specialization-investment-input").valueAsNumber;
    let swiftStepDuration1Cost = document.getElementById("swift-step-duration-1-cost-input").valueAsNumber;
    let swiftStepDuration1RequiredSpecializationInvestment = document.getElementById("swift-step-duration-1-required-specialization-investment-input").valueAsNumber;
    let swiftStepDuration2Cost = document.getElementById("swift-step-duration-2-cost-input").valueAsNumber;
    let swiftStepDuration2RequiredSpecializationInvestment = document.getElementById("swift-step-duration-2-required-specialization-investment-input").valueAsNumber;
    let runeOfVulnerabilityTrapsCost = document.getElementById("rune-of-vulnerability-traps-cost-input").valueAsNumber;
    let runeOfVulnerabilityTrapsRequiredSpecializationInvestment = document.getElementById("rune-of-vulnerability-traps-required-specialization-investment-input").valueAsNumber;
    let runeOfVulnerabilityTrapsPotency1Cost = document.getElementById("rune-of-vulnerability-traps-potency-1-cost-input").valueAsNumber;
    let runeOfVulnerabilityTrapsPotency1RequiredSpecializationInvestment = document.getElementById("rune-of-vulnerability-traps-potency-1-required-specialization-investment-input").valueAsNumber;
    let runeOfVulnerabilityTrapsPotency2Cost = document.getElementById("rune-of-vulnerability-traps-potency-2-cost-input").valueAsNumber;
    let runeOfVulnerabilityTrapsPotency2RequiredSpecializationInvestment = document.getElementById("rune-of-vulnerability-traps-potency-2-required-specialization-investment-input").valueAsNumber;
    let runeOfVulnerabilityTrapsDuration1Cost = document.getElementById("rune-of-vulnerability-traps-duration-1-cost-input").valueAsNumber;
    let runeOfVulnerabilityTrapsDuration1RequiredSpecializationInvestment = document.getElementById("rune-of-vulnerability-traps-duration-1-required-specialization-investment-input").valueAsNumber;
    let runeOfVulnerabilityTrapsDuration2Cost = document.getElementById("rune-of-vulnerability-traps-duration-2-cost-input").valueAsNumber;
    let runeOfVulnerabilityTrapsDuration2RequiredSpecializationInvestment = document.getElementById("rune-of-vulnerability-traps-duration-2-required-specialization-investment-input").valueAsNumber;
    let runeOfVulnerabilityHellfireCost = document.getElementById("rune-of-vulnerability-hellfire-cost-input").valueAsNumber;
    let runeOfVulnerabilityHellfireRequiredSpecializationInvestment = document.getElementById("rune-of-vulnerability-hellfire-required-specialization-investment-input").valueAsNumber;
    let runeOfVulnerabilityHellfirePotency1Cost = document.getElementById("rune-of-vulnerability-hellfire-potency-1-cost-input").valueAsNumber;
    let runeOfVulnerabilityHellfirePotency1RequiredSpecializationInvestment = document.getElementById("rune-of-vulnerability-hellfire-potency-1-required-specialization-investment-input").valueAsNumber;
    let runeOfVulnerabilityHellfirePotency2Cost = document.getElementById("rune-of-vulnerability-hellfire-potency-2-cost-input").valueAsNumber;
    let runeOfVulnerabilityHellfirePotency2RequiredSpecializationInvestment = document.getElementById("rune-of-vulnerability-hellfire-potency-2-required-specialization-investment-input").valueAsNumber;
    let runeOfVulnerabilityHellfireDuration1Cost = document.getElementById("rune-of-vulnerability-hellfire-duration-1-cost-input").valueAsNumber;
    let runeOfVulnerabilityHellfireDuration1RequiredSpecializationInvestment = document.getElementById("rune-of-vulnerability-hellfire-duration-1-required-specialization-investment-input").valueAsNumber;
    let runeOfVulnerabilityHellfireDuration2Cost = document.getElementById("rune-of-vulnerability-hellfire-duration-2-cost-input").valueAsNumber;
    let runeOfVulnerabilityHellfireDuration2RequiredSpecializationInvestment = document.getElementById("rune-of-vulnerability-hellfire-duration-2-required-specialization-investment-input").valueAsNumber;
    let runeOfVulnerabilityDisplacementCost = document.getElementById("rune-of-vulnerability-displacement-cost-input").valueAsNumber;
    let runeOfVulnerabilityDisplacementRequiredSpecializationInvestment = document.getElementById("rune-of-vulnerability-displacement-required-specialization-investment-input").valueAsNumber;
    let runeOfVulnerabilityDisplacementPotency1Cost = document.getElementById("rune-of-vulnerability-displacement-potency-1-cost-input").valueAsNumber;
    let runeOfVulnerabilityDisplacementPotency1RequiredSpecializationInvestment = document.getElementById("rune-of-vulnerability-displacement-potency-1-required-specialization-investment-input").valueAsNumber;
    let runeOfVulnerabilityDisplacementPotency2Cost = document.getElementById("rune-of-vulnerability-displacement-potency-2-cost-input").valueAsNumber;
    let runeOfVulnerabilityDisplacementPotency2RequiredSpecializationInvestment = document.getElementById("rune-of-vulnerability-displacement-potency-2-required-specialization-investment-input").valueAsNumber;
    let runeOfVulnerabilityDisplacementDuration1Cost = document.getElementById("rune-of-vulnerability-displacement-duration-1-cost-input").valueAsNumber;
    let runeOfVulnerabilityDisplacementDuration1RequiredSpecializationInvestment = document.getElementById("rune-of-vulnerability-displacement-duration-1-required-specialization-investment-input").valueAsNumber;
    let runeOfVulnerabilityDisplacementDuration2Cost = document.getElementById("rune-of-vulnerability-displacement-duration-2-cost-input").valueAsNumber;
    let runeOfVulnerabilityDisplacementDuration2RequiredSpecializationInvestment = document.getElementById("rune-of-vulnerability-displacement-duration-2-required-specialization-investment-input").valueAsNumber;
    let runeOfBlindnessTrapsCost = document.getElementById("rune-of-blindness-traps-cost-input").valueAsNumber;
    let runeOfBlindnessTrapsRequiredSpecializationInvestment = document.getElementById("rune-of-blindness-traps-required-specialization-investment-input").valueAsNumber;
    let runeOfBlindnessTrapsPotency1Cost = document.getElementById("rune-of-blindness-traps-potency-1-cost-input").valueAsNumber;
    let runeOfBlindnessTrapsPotency1RequiredSpecializationInvestment = document.getElementById("rune-of-blindness-traps-potency-1-required-specialization-investment-input").valueAsNumber;
    let runeOfBlindnessTrapsPotency2Cost = document.getElementById("rune-of-blindness-traps-potency-2-cost-input").valueAsNumber;
    let runeOfBlindnessTrapsPotency2RequiredSpecializationInvestment = document.getElementById("rune-of-blindness-traps-potency-2-required-specialization-investment-input").valueAsNumber;
    let runeOfBlindnessTrapsDuration1Cost = document.getElementById("rune-of-blindness-traps-duration-1-cost-input").valueAsNumber;
    let runeOfBlindnessTrapsDuration1RequiredSpecializationInvestment = document.getElementById("rune-of-blindness-traps-duration-1-required-specialization-investment-input").valueAsNumber;
    let runeOfBlindnessTrapsDuration2Cost = document.getElementById("rune-of-blindness-traps-duration-2-cost-input").valueAsNumber;
    let runeOfBlindnessTrapsDuration2RequiredSpecializationInvestment = document.getElementById("rune-of-blindness-traps-duration-2-required-specialization-investment-input").valueAsNumber;
    let runeOfBlindnessHellfireCost = document.getElementById("rune-of-blindness-hellfire-cost-input").valueAsNumber;
    let runeOfBlindnessHellfireRequiredSpecializationInvestment = document.getElementById("rune-of-blindness-hellfire-required-specialization-investment-input").valueAsNumber;
    let runeOfBlindnessHellfirePotency1Cost = document.getElementById("rune-of-blindness-hellfire-potency-1-cost-input").valueAsNumber;
    let runeOfBlindnessHellfirePotency1RequiredSpecializationInvestment = document.getElementById("rune-of-blindness-hellfire-potency-1-required-specialization-investment-input").valueAsNumber;
    let runeOfBlindnessHellfirePotency2Cost = document.getElementById("rune-of-blindness-hellfire-potency-2-cost-input").valueAsNumber;
    let runeOfBlindnessHellfirePotency2RequiredSpecializationInvestment = document.getElementById("rune-of-blindness-hellfire-potency-2-required-specialization-investment-input").valueAsNumber;
    let runeOfBlindnessHellfireDuration1Cost = document.getElementById("rune-of-blindness-hellfire-duration-1-cost-input").valueAsNumber;
    let runeOfBlindnessHellfireDuration1RequiredSpecializationInvestment = document.getElementById("rune-of-blindness-hellfire-duration-1-required-specialization-investment-input").valueAsNumber;
    let runeOfBlindnessHellfireDuration2Cost = document.getElementById("rune-of-blindness-hellfire-duration-2-cost-input").valueAsNumber;
    let runeOfBlindnessHellfireDuration2RequiredSpecializationInvestment = document.getElementById("rune-of-blindness-hellfire-duration-2-required-specialization-investment-input").valueAsNumber;
    let runeOfBlindnessDisplacementCost = document.getElementById("rune-of-blindness-displacement-cost-input").valueAsNumber;
    let runeOfBlindnessDisplacementRequiredSpecializationInvestment = document.getElementById("rune-of-blindness-displacement-required-specialization-investment-input").valueAsNumber;
    let runeOfBlindnessDisplacementPotency1Cost = document.getElementById("rune-of-blindness-displacement-potency-1-cost-input").valueAsNumber;
    let runeOfBlindnessDisplacementPotency1RequiredSpecializationInvestment = document.getElementById("rune-of-blindness-displacement-potency-1-required-specialization-investment-input").valueAsNumber;
    let runeOfBlindnessDisplacementPotency2Cost = document.getElementById("rune-of-blindness-displacement-potency-2-cost-input").valueAsNumber;
    let runeOfBlindnessDisplacementPotency2RequiredSpecializationInvestment = document.getElementById("rune-of-blindness-displacement-potency-2-required-specialization-investment-input").valueAsNumber;
    let runeOfBlindnessDisplacementDuration1Cost = document.getElementById("rune-of-blindness-displacement-duration-1-cost-input").valueAsNumber;
    let runeOfBlindnessDisplacementDuration1RequiredSpecializationInvestment = document.getElementById("rune-of-blindness-displacement-duration-1-required-specialization-investment-input").valueAsNumber;
    let runeOfBlindnessDisplacementDuration2Cost = document.getElementById("rune-of-blindness-displacement-duration-2-cost-input").valueAsNumber;
    let runeOfBlindnessDisplacementDuration2RequiredSpecializationInvestment = document.getElementById("rune-of-blindness-displacement-duration-2-required-specialization-investment-input").valueAsNumber;
    let runeOfWeaknessTrapsCost = document.getElementById("rune-of-weakness-traps-cost-input").valueAsNumber;
    let runeOfWeaknessTrapsRequiredSpecializationInvestment = document.getElementById("rune-of-weakness-traps-required-specialization-investment-input").valueAsNumber;
    let runeOfWeaknessTrapsPotency1Cost = document.getElementById("rune-of-weakness-traps-potency-1-cost-input").valueAsNumber;
    let runeOfWeaknessTrapsPotency1RequiredSpecializationInvestment = document.getElementById("rune-of-weakness-traps-potency-1-required-specialization-investment-input").valueAsNumber;
    let runeOfWeaknessTrapsPotency2Cost = document.getElementById("rune-of-weakness-traps-potency-2-cost-input").valueAsNumber;
    let runeOfWeaknessTrapsPotency2RequiredSpecializationInvestment = document.getElementById("rune-of-weakness-traps-potency-2-required-specialization-investment-input").valueAsNumber;
    let runeOfWeaknessTrapsDuration1Cost = document.getElementById("rune-of-weakness-traps-duration-1-cost-input").valueAsNumber;
    let runeOfWeaknessTrapsDuration1RequiredSpecializationInvestment = document.getElementById("rune-of-weakness-traps-duration-1-required-specialization-investment-input").valueAsNumber;
    let runeOfWeaknessTrapsDuration2Cost = document.getElementById("rune-of-weakness-traps-duration-2-cost-input").valueAsNumber;
    let runeOfWeaknessTrapsDuration2RequiredSpecializationInvestment = document.getElementById("rune-of-weakness-traps-duration-2-required-specialization-investment-input").valueAsNumber;
    let runeOfWeaknessHellfireCost = document.getElementById("rune-of-weakness-hellfire-cost-input").valueAsNumber;
    let runeOfWeaknessHellfireRequiredSpecializationInvestment = document.getElementById("rune-of-weakness-hellfire-required-specialization-investment-input").valueAsNumber;
    let runeOfWeaknessHellfirePotency1Cost = document.getElementById("rune-of-weakness-hellfire-potency-1-cost-input").valueAsNumber;
    let runeOfWeaknessHellfirePotency1RequiredSpecializationInvestment = document.getElementById("rune-of-weakness-hellfire-potency-1-required-specialization-investment-input").valueAsNumber;
    let runeOfWeaknessHellfirePotency2Cost = document.getElementById("rune-of-weakness-hellfire-potency-2-cost-input").valueAsNumber;
    let runeOfWeaknessHellfirePotency2RequiredSpecializationInvestment = document.getElementById("rune-of-weakness-hellfire-potency-2-required-specialization-investment-input").valueAsNumber;
    let runeOfWeaknessHellfireDuration1Cost = document.getElementById("rune-of-weakness-hellfire-duration-1-cost-input").valueAsNumber;
    let runeOfWeaknessHellfireDuration1RequiredSpecializationInvestment = document.getElementById("rune-of-weakness-hellfire-duration-1-required-specialization-investment-input").valueAsNumber;
    let runeOfWeaknessHellfireDuration2Cost = document.getElementById("rune-of-weakness-hellfire-duration-2-cost-input").valueAsNumber;
    let runeOfWeaknessHellfireDuration2RequiredSpecializationInvestment = document.getElementById("rune-of-weakness-hellfire-duration-2-required-specialization-investment-input").valueAsNumber;
    let runeOfWeaknessDisplacementCost = document.getElementById("rune-of-weakness-displacement-cost-input").valueAsNumber;
    let runeOfWeaknessDisplacementRequiredSpecializationInvestment = document.getElementById("rune-of-weakness-displacement-required-specialization-investment-input").valueAsNumber;
    let runeOfWeaknessDisplacementPotency1Cost = document.getElementById("rune-of-weakness-displacement-potency-1-cost-input").valueAsNumber;
    let runeOfWeaknessDisplacementPotency1RequiredSpecializationInvestment = document.getElementById("rune-of-weakness-displacement-potency-1-required-specialization-investment-input").valueAsNumber;
    let runeOfWeaknessDisplacementPotency2Cost = document.getElementById("rune-of-weakness-displacement-potency-2-cost-input").valueAsNumber;
    let runeOfWeaknessDisplacementPotency2RequiredSpecializationInvestment = document.getElementById("rune-of-weakness-displacement-potency-2-required-specialization-investment-input").valueAsNumber;
    let runeOfWeaknessDisplacementDuration1Cost = document.getElementById("rune-of-weakness-displacement-duration-1-cost-input").valueAsNumber;
    let runeOfWeaknessDisplacementDuration1RequiredSpecializationInvestment = document.getElementById("rune-of-weakness-displacement-duration-1-required-specialization-investment-input").valueAsNumber;
    let runeOfWeaknessDisplacementDuration2Cost = document.getElementById("rune-of-weakness-displacement-duration-2-cost-input").valueAsNumber;
    let runeOfWeaknessDisplacementDuration2RequiredSpecializationInvestment = document.getElementById("rune-of-weakness-displacement-duration-2-required-specialization-investment-input").valueAsNumber;
    let disorientingFlamesCost = document.getElementById("disorienting-flames-cost-input").valueAsNumber;
    let disorientingFlamesRequiredSpecializationInvestment = document.getElementById("disorienting-flames-required-specialization-investment-input").valueAsNumber;
    let disorientingFlamesDuration1Cost = document.getElementById("disorienting-flames-duration-1-cost-input").valueAsNumber;
    let disorientingFlamesDuration1RequiredSpecializationInvestment = document.getElementById("disorienting-flames-duration-1-required-specialization-investment-input").valueAsNumber;
    let disorientingFlamesDuration2Cost = document.getElementById("disorienting-flames-duration-2-cost-input").valueAsNumber;
    let disorientingFlamesDuration2RequiredSpecializationInvestment = document.getElementById("disorienting-flames-duration-2-required-specialization-investment-input").valueAsNumber;
    let drainingChainsCost = document.getElementById("draining-chains-cost-input").valueAsNumber;
    let drainingChainsRequiredSpecializationInvestment = document.getElementById("draining-chains-required-specialization-investment-input").valueAsNumber;
    let drainingChainsPotency1Cost = document.getElementById("draining-chains-potency-1-cost-input").valueAsNumber;
    let drainingChainsPotency1RequiredSpecializationInvestment = document.getElementById("draining-chains-potency-1-required-specialization-investment-input").valueAsNumber;
    let drainingChainsPotency2Cost = document.getElementById("draining-chains-potency-2-cost-input").valueAsNumber;
    let drainingChainsPotency2RequiredSpecializationInvestment = document.getElementById("draining-chains-potency-2-required-specialization-investment-input").valueAsNumber;
    let drainingChainsSteal1Cost = document.getElementById("draining-chains-steal-1-cost-input").valueAsNumber;
    let drainingChainsSteal1RequiredSpecializationInvestment = document.getElementById("draining-chains-steal-1-required-specialization-investment-input").valueAsNumber;
    let drainingChainsSteal2Cost = document.getElementById("draining-chains-steal-2-cost-input").valueAsNumber;
    let drainingChainsSteal2RequiredSpecializationInvestment = document.getElementById("draining-chains-steal-2-required-specialization-investment-input").valueAsNumber;
    let displacementDebtCost = document.getElementById("displacement-debt-cost-input").valueAsNumber;
    let displacementDebtRequiredSpecializationInvestment = document.getElementById("displacement-debt-required-specialization-investment-input").valueAsNumber;
    let displacementDebtPrimaryAbilityCost = document.getElementById("displacement-debt-primary-ability-cost-input").valueAsNumber;
    let displacementDebtPrimaryAbilityRequiredSpecializationInvestment = document.getElementById("displacement-debt-primary-ability-required-specialization-investment-input").valueAsNumber;
    let displacementDebtDuration1Cost = document.getElementById("displacement-debt-duration-1-cost-input").valueAsNumber;
    let displacementDebtDuration1RequiredSpecializationInvestment = document.getElementById("displacement-debt-duration-1-required-specialization-investment-input").valueAsNumber;
    let displacementDebtDuration2Cost = document.getElementById("displacement-debt-duration-2-cost-input").valueAsNumber;
    let displacementDebtDuration2RequiredSpecializationInvestment = document.getElementById("displacement-debt-duration-2-required-specialization-investment-input").valueAsNumber;
    let lingeringFlamesCost = document.getElementById("lingering-flames-cost-input").valueAsNumber;
    let lingeringFlamesRequiredSpecializationInvestment = document.getElementById("lingering-flames-required-specialization-investment-input").valueAsNumber;
    let lingeringFlamesPotency1Cost = document.getElementById("lingering-flames-potency-1-cost-input").valueAsNumber;
    let lingeringFlamesPotency1RequiredSpecializationInvestment = document.getElementById("lingering-flames-potency-1-required-specialization-investment-input").valueAsNumber;
    let lingeringFlamesPotency2Cost = document.getElementById("lingering-flames-potency-2-cost-input").valueAsNumber;
    let lingeringFlamesPotency2RequiredSpecializationInvestment = document.getElementById("lingering-flames-potency-2-required-specialization-investment-input").valueAsNumber;
    let lingeringFlamesDuration1Cost = document.getElementById("lingering-flames-duration-1-cost-input").valueAsNumber;
    let lingeringFlamesDuration1RequiredSpecializationInvestment = document.getElementById("lingering-flames-duration-1-required-specialization-investment-input").valueAsNumber;
    let lingeringFlamesDuration2Cost = document.getElementById("lingering-flames-duration-2-cost-input").valueAsNumber;
    let lingeringFlamesDuration2RequiredSpecializationInvestment = document.getElementById("lingering-flames-duration-2-required-specialization-investment-input").valueAsNumber;
    let warpFrictionCost = document.getElementById("warp-friction-cost-input").valueAsNumber;
    let warpFrictionRequiredSpecializationInvestment = document.getElementById("warp-friction-required-specialization-investment-input").valueAsNumber;
    let warpFrictionPotency1Cost = document.getElementById("warp-friction-potency-1-cost-input").valueAsNumber;
    let warpFrictionPotency1RequiredSpecializationInvestment = document.getElementById("warp-friction-potency-1-required-specialization-investment-input").valueAsNumber;
    let warpFrictionPotency2Cost = document.getElementById("warp-friction-potency-2-cost-input").valueAsNumber;
    let warpFrictionPotency2RequiredSpecializationInvestment = document.getElementById("warp-friction-potency-2-required-specialization-investment-input").valueAsNumber;
    let poisonedTrapsCost = document.getElementById("poisoned-traps-cost-input").valueAsNumber;
    let poisonedTrapsRequiredSpecializationInvestment = document.getElementById("poisoned-traps-required-specialization-investment-input").valueAsNumber;
    let poisonedTrapsPotency1Cost = document.getElementById("poisoned-traps-potency-1-cost-input").valueAsNumber;
    let poisonedTrapsPotency1RequiredSpecializationInvestment = document.getElementById("poisoned-traps-potency-1-required-specialization-investment-input").valueAsNumber;
    let poisonedTrapsPotency2Cost = document.getElementById("poisoned-traps-potency-2-cost-input").valueAsNumber;
    let poisonedTrapsPotency2RequiredSpecializationInvestment = document.getElementById("poisoned-traps-potency-2-required-specialization-investment-input").valueAsNumber;
    let hellfireDamage1Cost = document.getElementById("hellfire-damage-1-cost-input").valueAsNumber;
    let hellfireDamage1RequiredSpecializationInvestment = document.getElementById("hellfire-damage-1-required-specialization-investment-input").valueAsNumber;
    let hellfireDamage2Cost = document.getElementById("hellfire-damage-2-cost-input").valueAsNumber;
    let hellfireDamage2RequiredSpecializationInvestment = document.getElementById("hellfire-damage-2-required-specialization-investment-input").valueAsNumber;
    let hellfireDamage3Cost = document.getElementById("hellfire-damage-3-cost-input").valueAsNumber;
    let hellfireDamage3RequiredSpecializationInvestment = document.getElementById("hellfire-damage-3-required-specialization-investment-input").valueAsNumber;
    let hellfireRange1Cost = document.getElementById("hellfire-range-1-cost-input").valueAsNumber;
    let hellfireRange1RequiredSpecializationInvestment = document.getElementById("hellfire-range-1-required-specialization-investment-input").valueAsNumber;
    let hellfireRange2Cost = document.getElementById("hellfire-range-2-cost-input").valueAsNumber;
    let hellfireRange2RequiredSpecializationInvestment = document.getElementById("hellfire-range-2-required-specialization-investment-input").valueAsNumber;
    let hellfireRange3Cost = document.getElementById("hellfire-range-3-cost-input").valueAsNumber;
    let hellfireRange3RequiredSpecializationInvestment = document.getElementById("hellfire-range-3-required-specialization-investment-input").valueAsNumber;
    let hellfireAoe1Cost = document.getElementById("hellfire-aoe-1-cost-input").valueAsNumber;
    let hellfireAoe1RequiredSpecializationInvestment = document.getElementById("hellfire-aoe-1-required-specialization-investment-input").valueAsNumber;
    let hellfireAoe2Cost = document.getElementById("hellfire-aoe-2-cost-input").valueAsNumber;
    let hellfireAoe2RequiredSpecializationInvestment = document.getElementById("hellfire-aoe-2-required-specialization-investment-input").valueAsNumber;
    let hellfireAoe3Cost = document.getElementById("hellfire-aoe-3-cost-input").valueAsNumber;
    let hellfireAoe3RequiredSpecializationInvestment = document.getElementById("hellfire-aoe-3-required-specialization-investment-input").valueAsNumber;
    let hellfireDamageFalloff1Cost = document.getElementById("hellfire-damage-falloff-1-cost-input").valueAsNumber;
    let hellfireDamageFalloff1RequiredSpecializationInvestment = document.getElementById("hellfire-damage-falloff-1-required-specialization-investment-input").valueAsNumber;
    let hellfireDamageFalloff2Cost = document.getElementById("hellfire-damage-falloff-2-cost-input").valueAsNumber;
    let hellfireDamageFalloff2RequiredSpecializationInvestment = document.getElementById("hellfire-damage-falloff-2-required-specialization-investment-input").valueAsNumber;
    let hellfireDamageFalloff3Cost = document.getElementById("hellfire-damage-falloff-3-cost-input").valueAsNumber;
    let hellfireDamageFalloff3RequiredSpecializationInvestment = document.getElementById("hellfire-damage-falloff-3-required-specialization-investment-input").valueAsNumber;
    let trapCount1Cost = document.getElementById("trap-count-1-cost-input").valueAsNumber;
    let trapCount1RequiredSpecializationInvestment = document.getElementById("trap-count-1-required-specialization-investment-input").valueAsNumber;
    let trapCount2Cost = document.getElementById("trap-count-2-cost-input").valueAsNumber;
    let trapCount2RequiredSpecializationInvestment = document.getElementById("trap-count-2-required-specialization-investment-input").valueAsNumber;
    let trapCount3Cost = document.getElementById("trap-count-3-cost-input").valueAsNumber;
    let trapCount3RequiredSpecializationInvestment = document.getElementById("trap-count-3-required-specialization-investment-input").valueAsNumber;
    let trapImmobilizePotency1Cost = document.getElementById("trap-immobilize-potency-1-cost-input").valueAsNumber;
    let trapImmobilizePotency1RequiredSpecializationInvestment = document.getElementById("trap-immobilize-potency-1-required-specialization-investment-input").valueAsNumber;
    let trapImmobilizePotency2Cost = document.getElementById("trap-immobilize-potency-2-cost-input").valueAsNumber;
    let trapImmobilizePotency2RequiredSpecializationInvestment = document.getElementById("trap-immobilize-potency-2-required-specialization-investment-input").valueAsNumber;
    let trapImmobilizePotency3Cost = document.getElementById("trap-immobilize-potency-3-cost-input").valueAsNumber;
    let trapImmobilizePotency3RequiredSpecializationInvestment = document.getElementById("trap-immobilize-potency-3-required-specialization-investment-input").valueAsNumber;
    let trapLifetime1Cost = document.getElementById("trap-lifetime-1-cost-input").valueAsNumber;
    let trapLifetime1RequiredSpecializationInvestment = document.getElementById("trap-lifetime-1-required-specialization-investment-input").valueAsNumber;
    let trapLifetime2Cost = document.getElementById("trap-lifetime-2-cost-input").valueAsNumber;
    let trapLifetime2RequiredSpecializationInvestment = document.getElementById("trap-lifetime-2-required-specialization-investment-input").valueAsNumber;
    let trapLifetime3Cost = document.getElementById("trap-lifetime-3-cost-input").valueAsNumber;
    let trapLifetime3RequiredSpecializationInvestment = document.getElementById("trap-lifetime-3-required-specialization-investment-input").valueAsNumber;
    let trapPlaceRange1Cost = document.getElementById("trap-place-range-1-cost-input").valueAsNumber;
    let trapPlaceRange1RequiredSpecializationInvestment = document.getElementById("trap-place-range-1-required-specialization-investment-input").valueAsNumber;
    let trapPlaceRange2Cost = document.getElementById("trap-place-range-2-cost-input").valueAsNumber;
    let trapPlaceRange2RequiredSpecializationInvestment = document.getElementById("trap-place-range-2-required-specialization-investment-input").valueAsNumber;
    let trapPlaceRange3Cost = document.getElementById("trap-place-range-3-cost-input").valueAsNumber;
    let trapPlaceRange3RequiredSpecializationInvestment = document.getElementById("trap-place-range-3-required-specialization-investment-input").valueAsNumber;
    let displacementRange1Cost = document.getElementById("displacement-range-1-cost-input").valueAsNumber;
    let displacementRange1RequiredSpecializationInvestment = document.getElementById("displacement-range-1-required-specialization-investment-input").valueAsNumber;
    let displacementRange2Cost = document.getElementById("displacement-range-2-cost-input").valueAsNumber;
    let displacementRange2RequiredSpecializationInvestment = document.getElementById("displacement-range-2-required-specialization-investment-input").valueAsNumber;
    let displacementRange3Cost = document.getElementById("displacement-range-3-cost-input").valueAsNumber;
    let displacementRange3RequiredSpecializationInvestment = document.getElementById("displacement-range-3-required-specialization-investment-input").valueAsNumber;
    let displacementMoveDist1Cost = document.getElementById("displacement-move-dist-1-cost-input").valueAsNumber;
    let displacementMoveDist1RequiredSpecializationInvestment = document.getElementById("displacement-move-dist-1-required-specialization-investment-input").valueAsNumber;
    let displacementMoveDist2Cost = document.getElementById("displacement-move-dist-2-cost-input").valueAsNumber;
    let displacementMoveDist2RequiredSpecializationInvestment = document.getElementById("displacement-move-dist-2-required-specialization-investment-input").valueAsNumber;
    let displacementMoveDist3Cost = document.getElementById("displacement-move-dist-3-cost-input").valueAsNumber;
    let displacementMoveDist3RequiredSpecializationInvestment = document.getElementById("displacement-move-dist-3-required-specialization-investment-input").valueAsNumber;
    let maxSpellCharges1Cost = document.getElementById("max-spell-charges-1-cost-input").valueAsNumber;
    let maxSpellCharges1RequiredSpecializationInvestment = document.getElementById("max-spell-charges-1-required-specialization-investment-input").valueAsNumber;
    let maxSpellCharges2Cost = document.getElementById("max-spell-charges-2-cost-input").valueAsNumber;
    let maxSpellCharges2RequiredSpecializationInvestment = document.getElementById("max-spell-charges-2-required-specialization-investment-input").valueAsNumber;
    let maxSpellCharges3Cost = document.getElementById("max-spell-charges-3-cost-input").valueAsNumber;
    let maxSpellCharges3RequiredSpecializationInvestment = document.getElementById("max-spell-charges-3-required-specialization-investment-input").valueAsNumber;
    let ticksPerSpellCharge1Cost = document.getElementById("ticks-per-spell-charge-1-cost-input").valueAsNumber;
    let ticksPerSpellCharge1RequiredSpecializationInvestment = document.getElementById("ticks-per-spell-charge-1-required-specialization-investment-input").valueAsNumber;
    let ticksPerSpellCharge2Cost = document.getElementById("ticks-per-spell-charge-2-cost-input").valueAsNumber;
    let ticksPerSpellCharge2RequiredSpecializationInvestment = document.getElementById("ticks-per-spell-charge-2-required-specialization-investment-input").valueAsNumber;
    let ticksPerSpellCharge3Cost = document.getElementById("ticks-per-spell-charge-3-cost-input").valueAsNumber;
    let ticksPerSpellCharge3RequiredSpecializationInvestment = document.getElementById("ticks-per-spell-charge-3-required-specialization-investment-input").valueAsNumber;
    // General upgrade potency inputs
    let immobilizationResistance1TicksReduced = document.getElementById("immobilization-resistance-1-ticks-reduced-input").valueAsNumber;
    let immobilizationResistance2TicksReduced = document.getElementById("immobilization-resistance-2-ticks-reduced-input").valueAsNumber;
    let immobilizationResistance3TicksReduced = document.getElementById("immobilization-resistance-3-ticks-reduced-input").valueAsNumber;
    let minorHealthBoost1BonusHealth = document.getElementById("minor-health-boost-1-bonus-health-input").valueAsNumber;
    let minorHealthBoost2BonusHealth = document.getElementById("minor-health-boost-2-bonus-health-input").valueAsNumber;
    let minorHealthBoost3BonusHealth = document.getElementById("minor-health-boost-3-bonus-health-input").valueAsNumber;
    let minorViewExpansion1ViewRadiusBonus = document.getElementById("minor-view-expansion-1-view-radius-bonus-input").valueAsNumber;
    let minorViewExpansion2ViewRadiusBonus = document.getElementById("minor-view-expansion-2-view-radius-bonus-input").valueAsNumber;
    let minorViewExpansion3ViewRadiusBonus = document.getElementById("minor-view-expansion-3-view-radius-bonus-input").valueAsNumber;
    let minorViewEnhancedBoost1BoostedViewRadiusBonus = document.getElementById("minor-view-enhanced-boost-1-boosted-view-radius-bonus-input").valueAsNumber;
    let minorViewEnhancedBoost2BoostedViewRadiusBonus = document.getElementById("minor-view-enhanced-boost-2-boosted-view-radius-bonus-input").valueAsNumber;
    let minorViewEnhancedBoost3BoostedViewRadiusBonus = document.getElementById("minor-view-enhanced-boost-3-boosted-view-radius-bonus-input").valueAsNumber;
    let minorRegenSpeed1BonusRegen = document.getElementById("minor-regen-speed-1-bonus-regen-input").valueAsNumber;
    let minorRegenSpeed2BonusRegen = document.getElementById("minor-regen-speed-2-bonus-regen-input").valueAsNumber;
    let minorRegenSpeed3BonusRegen = document.getElementById("minor-regen-speed-3-bonus-regen-input").valueAsNumber;
    // Stalker upgrade potency inputs
    let feignDeathInvisibilityTicks = document.getElementById("feign-death-invisibility-ticks-input").valueAsNumber;
    let feignDeathDuration1InvisibilityTicks = document.getElementById("feign-death-duration-1-invisibility-ticks-input").valueAsNumber;
    let feignDeathDuration2InvisibilityTicks = document.getElementById("feign-death-duration-2-invisibility-ticks-input").valueAsNumber;
    let feignDeathMove1ExtraMovesPerTick = document.getElementById("feign-death-move-1-extra-moves-per-tick-input").valueAsNumber;
    let feignDeathMove2ExtraMovesPerTick = document.getElementById("feign-death-move-2-extra-moves-per-tick-input").valueAsNumber;
    let cloakedInShadowIdleTicks = document.getElementById("cloaked-in-shadow-idle-ticks-input").valueAsNumber;
    let cloakedInShadowFaster1IdleTicks = document.getElementById("cloaked-in-shadow-faster-1-idle-ticks-input").valueAsNumber;
    let cloakedInShadowFaster2IdleTicks = document.getElementById("cloaked-in-shadow-faster-2-idle-ticks-input").valueAsNumber;
    let scryingEyeRadius = document.getElementById("scrying-eye-radius-input").valueAsNumber;
    let scryingEyeSelections = document.getElementById("scrying-eye-selections-input").valueAsNumber;
    let scryingEyeRadius1Radius = document.getElementById("scrying-eye-radius-1-radius-input").valueAsNumber;
    let scryingEyeRadius2Radius = document.getElementById("scrying-eye-radius-2-radius-input").valueAsNumber;
    let scryingEyeSelections1Selections = document.getElementById("scrying-eye-selections-1-selections-input").valueAsNumber;
    let scryingEyeSelections2Selections = document.getElementById("scrying-eye-selections-2-selections-input").valueAsNumber;
    let burstFireShotsPerAttack = document.getElementById("burst-fire-shots-per-attack-input").valueAsNumber;
    let burstFireExtraShots1ShotsPerAttack = document.getElementById("burst-fire-extra-shots-1-shots-per-attack-input").valueAsNumber;
    let burstFireExtraShots2ShotsPerAttack = document.getElementById("burst-fire-extra-shots-2-shots-per-attack-input").valueAsNumber;
    let cripplingShotDamageBonusPercent = document.getElementById("crippling-shot-damage-bonus-percent-input").valueAsNumber;
    let cripplingShotDurationTicks = document.getElementById("crippling-shot-duration-ticks-input").valueAsNumber;
    let cripplingShotDamageBoost1DamageBonusPercent = document.getElementById("crippling-shot-damage-boost-1-damage-bonus-percent-input").valueAsNumber;
    let cripplingShotDamageBoost2DamageBonusPercent = document.getElementById("crippling-shot-damage-boost-2-damage-bonus-percent-input").valueAsNumber;
    let cripplingShotDamageDuration1DurationTicks = document.getElementById("crippling-shot-damage-duration-1-duration-ticks-input").valueAsNumber;
    let cripplingShotDamageDuration2DurationTicks = document.getElementById("crippling-shot-damage-duration-2-duration-ticks-input").valueAsNumber;
    let cripplingShotWeaknessDamagePenaltyPercent = document.getElementById("crippling-shot-weakness-damage-penalty-percent-input").valueAsNumber;
    let cripplingShotWeaknessDurationTicks = document.getElementById("crippling-shot-weakness-duration-ticks-input").valueAsNumber;
    let cripplingShotWeaknessDuration1DurationTicks = document.getElementById("crippling-shot-weakness-duration-1-duration-ticks-input").valueAsNumber;
    let cripplingShotWeaknessDuration2DurationTicks = document.getElementById("crippling-shot-weakness-duration-2-duration-ticks-input").valueAsNumber;
    let cripplingShotWeaknessIntensity1DamagePenaltyPercent = document.getElementById("crippling-shot-weakness-intensity-1-damage-penalty-percent-input").valueAsNumber;
    let cripplingShotWeaknessIntensity2DamagePenaltyPercent = document.getElementById("crippling-shot-weakness-intensity-2-damage-penalty-percent-input").valueAsNumber;
    let cripplingShotBlindnessViewDistanceReduction = document.getElementById("crippling-shot-blindness-view-distance-reduction-input").valueAsNumber;
    let cripplingShotBlindnessDurationTicks = document.getElementById("crippling-shot-blindness-duration-ticks-input").valueAsNumber;
    let cripplingShotBlindnessDuration1DurationTicks = document.getElementById("crippling-shot-blindness-duration-1-duration-ticks-input").valueAsNumber;
    let cripplingShotBlindnessDuration2DurationTicks = document.getElementById("crippling-shot-blindness-duration-2-duration-ticks-input").valueAsNumber;
    let cripplingShotBlindnessIntensity1ViewDistanceReduction = document.getElementById("crippling-shot-blindness-intensity-1-view-distance-reduction-input").valueAsNumber;
    let cripplingShotBlindnessIntensity2ViewDistanceReduction = document.getElementById("crippling-shot-blindness-intensity-2-view-distance-reduction-input").valueAsNumber;
    let teleportingProjectileChargeCost = document.getElementById("teleporting-projectile-charge-cost-input").valueAsNumber;
    let teleportingProjectileArrivalTicks = document.getElementById("teleporting-projectile-arrival-ticks-input").valueAsNumber;
    let teleportingProjectileDurationTicks = document.getElementById("teleporting-projectile-duration-ticks-input").valueAsNumber;
    let teleportingProjectileDamageMultiplier = document.getElementById("teleporting-projectile-damage-multiplier-input").valueAsNumber;
    let teleportingProjectileFasterTeleportArrivalTicks = document.getElementById("teleporting-projectile-faster-teleport-arrival-ticks-input").valueAsNumber;
    let teleportingProjectileFasterTeleportDamageMultiplier = document.getElementById("teleporting-projectile-faster-teleport-damage-multiplier-input").valueAsNumber;
    let teleportingProjectileSpellEfficiency1DurationTicks = document.getElementById("teleporting-projectile-spell-efficiency-1-duration-ticks-input").valueAsNumber;
    let teleportingProjectileSpellEfficiency2DurationTicks = document.getElementById("teleporting-projectile-spell-efficiency-2-duration-ticks-input").valueAsNumber;
    let teleportingProjectileTeleportEfficiency1DamageMultiplier = document.getElementById("teleporting-projectile-teleport-efficiency-1-damage-multiplier-input").valueAsNumber;
    let teleportingProjectileTeleportEfficiency1InstantDamageMultiplier = document.getElementById("teleporting-projectile-teleport-efficiency-1-instant-damage-multiplier-input").valueAsNumber;
    let teleportingProjectileTeleportEfficiency2DamageMultiplier = document.getElementById("teleporting-projectile-teleport-efficiency-2-damage-multiplier-input").valueAsNumber;
    let teleportingProjectileTeleportEfficiency2InstantDamageMultiplier = document.getElementById("teleporting-projectile-teleport-efficiency-2-instant-damage-multiplier-input").valueAsNumber;
    let artilleryCannonRadius = document.getElementById("artillery-cannon-radius-input").valueAsNumber;
    let artilleryCannonOuterDamagePercent = document.getElementById("artillery-cannon-outer-damage-percent-input").valueAsNumber;
    let artilleryCannonDamage1OuterDamagePercent = document.getElementById("artillery-cannon-damage-1-outer-damage-percent-input").valueAsNumber;
    let artilleryCannonDamage2OuterDamagePercent = document.getElementById("artillery-cannon-damage-2-outer-damage-percent-input").valueAsNumber;
    let artilleryCannonRange1Radius = document.getElementById("artillery-cannon-range-1-radius-input").valueAsNumber;
    let artilleryCannonRange1OuterDamagePercent = document.getElementById("artillery-cannon-range-1-outer-damage-percent-input").valueAsNumber;
    let artilleryCannonRange2Radius = document.getElementById("artillery-cannon-range-2-radius-input").valueAsNumber;
    let artilleryCannonRange2OuterDamagePercent = document.getElementById("artillery-cannon-range-2-outer-damage-percent-input").valueAsNumber;
    let divinatoryShotRevealTicks = document.getElementById("divinatory-shot-reveal-ticks-input").valueAsNumber;
    let divinatoryShotDuration1RevealTicks = document.getElementById("divinatory-shot-duration-1-reveal-ticks-input").valueAsNumber;
    let divinatoryShotDuration2RevealTicks = document.getElementById("divinatory-shot-duration-2-reveal-ticks-input").valueAsNumber;
    let divinatoryShotRange1ViewRadius = document.getElementById("divinatory-shot-range-1-view-radius-input").valueAsNumber;
    let divinatoryShotRange2ViewRadius = document.getElementById("divinatory-shot-range-2-view-radius-input").valueAsNumber;
    let shortShotDamage1DamageBonus = document.getElementById("short-shot-damage-1-damage-bonus-input").valueAsNumber;
    let shortShotDamage2DamageBonus = document.getElementById("short-shot-damage-2-damage-bonus-input").valueAsNumber;
    let shortShotDamage3DamageBonus = document.getElementById("short-shot-damage-3-damage-bonus-input").valueAsNumber;
    let shortShotRange1RangeBonus = document.getElementById("short-shot-range-1-range-bonus-input").valueAsNumber;
    let shortShotRange2RangeBonus = document.getElementById("short-shot-range-2-range-bonus-input").valueAsNumber;
    let shortShotRange3RangeBonus = document.getElementById("short-shot-range-3-range-bonus-input").valueAsNumber;
    let longShotDamage1DamageBonus = document.getElementById("long-shot-damage-1-damage-bonus-input").valueAsNumber;
    let longShotDamage2DamageBonus = document.getElementById("long-shot-damage-2-damage-bonus-input").valueAsNumber;
    let longShotDamage3DamageBonus = document.getElementById("long-shot-damage-3-damage-bonus-input").valueAsNumber;
    let powerShotDamage1DamageBonus = document.getElementById("power-shot-damage-1-damage-bonus-input").valueAsNumber;
    let powerShotDamage2DamageBonus = document.getElementById("power-shot-damage-2-damage-bonus-input").valueAsNumber;
    let powerShotDamage3DamageBonus = document.getElementById("power-shot-damage-3-damage-bonus-input").valueAsNumber;
    let snipersEye1PassiveViewBonus = document.getElementById("snipers-eye-1-passive-view-bonus-input").valueAsNumber;
    let snipersEye2PassiveViewBonus = document.getElementById("snipers-eye-2-passive-view-bonus-input").valueAsNumber;
    let snipersEye3PassiveViewBonus = document.getElementById("snipers-eye-3-passive-view-bonus-input").valueAsNumber;
    let zoomedScope1BoostViewBonus = document.getElementById("zoomed-scope-1-boost-view-bonus-input").valueAsNumber;
    let zoomedScope2BoostViewBonus = document.getElementById("zoomed-scope-2-boost-view-bonus-input").valueAsNumber;
    let zoomedScope3BoostViewBonus = document.getElementById("zoomed-scope-3-boost-view-bonus-input").valueAsNumber;
    // Mauler upgrade potency inputs
    let blooddanceMenosPerDamage = document.getElementById("blooddance-menos-per-damage-input").valueAsNumber;
    let blooddanceDecayPercent = document.getElementById("blooddance-decay-percent-input").valueAsNumber;
    let blooddanceBoost1MenosPerDamage = document.getElementById("blooddance-boost-1-menos-per-damage-input").valueAsNumber;
    let blooddanceBoost2MenosPerDamage = document.getElementById("blooddance-boost-2-menos-per-damage-input").valueAsNumber;
    let blooddanceAntidecay1DecayPercent = document.getElementById("blooddance-antidecay-1-decay-percent-input").valueAsNumber;
    let blooddanceAntidecay2DecayPercent = document.getElementById("blooddance-antidecay-2-decay-percent-input").valueAsNumber;
    let sacrificialOfferingKillBonusPercent = document.getElementById("sacrificial-offering-kill-bonus-percent-input").valueAsNumber;
    let sacrificialOfferingDecayDelayTicks = document.getElementById("sacrificial-offering-decay-delay-ticks-input").valueAsNumber;
    let sacrificialOfferingKillBonus1KillBonusPercent = document.getElementById("sacrificial-offering-kill-bonus-1-kill-bonus-percent-input").valueAsNumber;
    let sacrificialOfferingKillBonus2KillBonusPercent = document.getElementById("sacrificial-offering-kill-bonus-2-kill-bonus-percent-input").valueAsNumber;
    let sacrificialOfferingKillDelay1DecayDelayTicks = document.getElementById("sacrificial-offering-kill-delay-1-decay-delay-ticks-input").valueAsNumber;
    let sacrificialOfferingKillDelay2DecayDelayTicks = document.getElementById("sacrificial-offering-kill-delay-2-decay-delay-ticks-input").valueAsNumber;
    let empoweredStrikesDamagePercentPerMenos = document.getElementById("empowered-strikes-damage-percent-per-menos-input").valueAsNumber;
    let empoweredStrikesPotency1DamagePercentPerMenos = document.getElementById("empowered-strikes-potency-1-damage-percent-per-menos-input").valueAsNumber;
    let empoweredStrikesPotency2DamagePercentPerMenos = document.getElementById("empowered-strikes-potency-2-damage-percent-per-menos-input").valueAsNumber;
    let blessedPrecisionCritDamagePercentPerMenos = document.getElementById("blessed-precision-crit-damage-percent-per-menos-input").valueAsNumber;
    let blessedPrecisionCritDefensePercentPerMenos = document.getElementById("blessed-precision-crit-defense-percent-per-menos-input").valueAsNumber;
    let blessedPrecisionAttackTiltChancePercentPerMenos = document.getElementById("blessed-precision-attack-tilt-chance-percent-per-menos-input").valueAsNumber;
    let blessedPrecisionDefenseTiltChancePercentPerMenos = document.getElementById("blessed-precision-defense-tilt-chance-percent-per-menos-input").valueAsNumber;
    let blessedPrecisionCritDamage1CritDamagePercentPerMenos = document.getElementById("blessed-precision-crit-damage-1-crit-damage-percent-per-menos-input").valueAsNumber;
    let blessedPrecisionCritDamage2CritDamagePercentPerMenos = document.getElementById("blessed-precision-crit-damage-2-crit-damage-percent-per-menos-input").valueAsNumber;
    let blessedPrecisionCritDefense1CritDefensePercentPerMenos = document.getElementById("blessed-precision-crit-defense-1-crit-defense-percent-per-menos-input").valueAsNumber;
    let blessedPrecisionCritDefense2CritDefensePercentPerMenos = document.getElementById("blessed-precision-crit-defense-2-crit-defense-percent-per-menos-input").valueAsNumber;
    let blessedPrecisionCritChance1AttackTiltChancePercentPerMenos = document.getElementById("blessed-precision-crit-chance-1-attack-tilt-chance-percent-per-menos-input").valueAsNumber;
    let blessedPrecisionCritChance2AttackTiltChancePercentPerMenos = document.getElementById("blessed-precision-crit-chance-2-attack-tilt-chance-percent-per-menos-input").valueAsNumber;
    let blessedPrecisionDefenseChance1DefenseTiltChancePercentPerMenos = document.getElementById("blessed-precision-defense-chance-1-defense-tilt-chance-percent-per-menos-input").valueAsNumber;
    let blessedPrecisionDefenseChance2DefenseTiltChancePercentPerMenos = document.getElementById("blessed-precision-defense-chance-2-defense-tilt-chance-percent-per-menos-input").valueAsNumber;
    let flurryOfBlowsExtraAttacksPerTick = document.getElementById("flurry-of-blows-extra-attacks-per-tick-input").valueAsNumber;
    let flurryOfBlowsMenosCostPerAttack = document.getElementById("flurry-of-blows-menos-cost-per-attack-input").valueAsNumber;
    let flurryOfBlowsAttacks1ExtraAttacksPerTick = document.getElementById("flurry-of-blows-attacks-1-extra-attacks-per-tick-input").valueAsNumber;
    let flurryOfBlowsAttacks2ExtraAttacksPerTick = document.getElementById("flurry-of-blows-attacks-2-extra-attacks-per-tick-input").valueAsNumber;
    let flurryOfBlowsCost1MenosCostPerAttack = document.getElementById("flurry-of-blows-cost-1-menos-cost-per-attack-input").valueAsNumber;
    let flurryOfBlowsCost2MenosCostPerAttack = document.getElementById("flurry-of-blows-cost-2-menos-cost-per-attack-input").valueAsNumber;
    let cripplingBlowDamageBonusPercent = document.getElementById("crippling-blow-damage-bonus-percent-input").valueAsNumber;
    let cripplingBlowDurationTicks = document.getElementById("crippling-blow-duration-ticks-input").valueAsNumber;
    let cripplingBlowMenosCost = document.getElementById("crippling-blow-menos-cost-input").valueAsNumber;
    let cripplingBlowDuration1DurationTicks = document.getElementById("crippling-blow-duration-1-duration-ticks-input").valueAsNumber;
    let cripplingBlowDuration2DurationTicks = document.getElementById("crippling-blow-duration-2-duration-ticks-input").valueAsNumber;
    let cripplingBlowDamage1DamageBonusPercent = document.getElementById("crippling-blow-damage-1-damage-bonus-percent-input").valueAsNumber;
    let cripplingBlowDamage2DamageBonusPercent = document.getElementById("crippling-blow-damage-2-damage-bonus-percent-input").valueAsNumber;
    let cripplingBlowCost1MenosCost = document.getElementById("crippling-blow-cost-1-menos-cost-input").valueAsNumber;
    let cripplingBlowCost2MenosCost = document.getElementById("crippling-blow-cost-2-menos-cost-input").valueAsNumber;
    let vampiricBlowRegenFromDamagePercent = document.getElementById("vampiric-blow-regen-from-damage-percent-input").valueAsNumber;
    let vampiricBlowDurationTicks = document.getElementById("vampiric-blow-duration-ticks-input").valueAsNumber;
    let vampiricBlowMenosCost = document.getElementById("vampiric-blow-menos-cost-input").valueAsNumber;
    let vampiricBlowDuration1DurationTicks = document.getElementById("vampiric-blow-duration-1-duration-ticks-input").valueAsNumber;
    let vampiricBlowDuration2DurationTicks = document.getElementById("vampiric-blow-duration-2-duration-ticks-input").valueAsNumber;
    let vampiricBlowHealing1RegenFromDamagePercent = document.getElementById("vampiric-blow-healing-1-regen-from-damage-percent-input").valueAsNumber;
    let vampiricBlowHealing2RegenFromDamagePercent = document.getElementById("vampiric-blow-healing-2-regen-from-damage-percent-input").valueAsNumber;
    let vampiricBlowCost1MenosCost = document.getElementById("vampiric-blow-cost-1-menos-cost-input").valueAsNumber;
    let vampiricBlowCost2MenosCost = document.getElementById("vampiric-blow-cost-2-menos-cost-input").valueAsNumber;
    let chainsOfKronosDamageDeferredPercent = document.getElementById("chains-of-kronos-damage-deferred-percent-input").valueAsNumber;
    let chainsOfKronosDelayTicks = document.getElementById("chains-of-kronos-delay-ticks-input").valueAsNumber;
    let chainsOfKronosDeferredDamageNegatedPercent = document.getElementById("chains-of-kronos-deferred-damage-negated-percent-input").valueAsNumber;
    let chainsOfKronosMenosCost = document.getElementById("chains-of-kronos-menos-cost-input").valueAsNumber;
    let chainsOfKronosDuration1DelayTicks = document.getElementById("chains-of-kronos-duration-1-delay-ticks-input").valueAsNumber;
    let chainsOfKronosDuration2DelayTicks = document.getElementById("chains-of-kronos-duration-2-delay-ticks-input").valueAsNumber;
    let chainsOfKronosDamageDeferred1DamageDeferredPercent = document.getElementById("chains-of-kronos-damage-deferred-1-damage-deferred-percent-input").valueAsNumber;
    let chainsOfKronosDamageDeferred2DamageDeferredPercent = document.getElementById("chains-of-kronos-damage-deferred-2-damage-deferred-percent-input").valueAsNumber;
    let chainsOfKronosDamageNegated1DeferredDamageNegatedPercent = document.getElementById("chains-of-kronos-damage-negated-1-deferred-damage-negated-percent-input").valueAsNumber;
    let chainsOfKronosDamageNegated2DeferredDamageNegatedPercent = document.getElementById("chains-of-kronos-damage-negated-2-deferred-damage-negated-percent-input").valueAsNumber;
    let chainsOfKronosCost1MenosCost = document.getElementById("chains-of-kronos-cost-1-menos-cost-input").valueAsNumber;
    let chainsOfKronosCost2MenosCost = document.getElementById("chains-of-kronos-cost-2-menos-cost-input").valueAsNumber;
    let closePursuitExtraMovesPerTick = document.getElementById("close-pursuit-extra-moves-per-tick-input").valueAsNumber;
    let closePursuitDurationTicks = document.getElementById("close-pursuit-duration-ticks-input").valueAsNumber;
    let closePursuitMenosCost = document.getElementById("close-pursuit-menos-cost-input").valueAsNumber;
    let closePursuitDuration1DurationTicks = document.getElementById("close-pursuit-duration-1-duration-ticks-input").valueAsNumber;
    let closePursuitDuration2DurationTicks = document.getElementById("close-pursuit-duration-2-duration-ticks-input").valueAsNumber;
    let closePursuitMoves1ExtraMovesPerTick = document.getElementById("close-pursuit-moves-1-extra-moves-per-tick-input").valueAsNumber;
    let closePursuitMoves2ExtraMovesPerTick = document.getElementById("close-pursuit-moves-2-extra-moves-per-tick-input").valueAsNumber;
    let closePursuitCost1MenosCost = document.getElementById("close-pursuit-cost-1-menos-cost-input").valueAsNumber;
    let closePursuitCost2MenosCost = document.getElementById("close-pursuit-cost-2-menos-cost-input").valueAsNumber;
    let continueTheChainExtraMoves = document.getElementById("continue-the-chain-extra-moves-input").valueAsNumber;
    let continueTheChainMenosCost = document.getElementById("continue-the-chain-menos-cost-input").valueAsNumber;
    let continueTheChainMoves1ExtraMoves = document.getElementById("continue-the-chain-moves-1-extra-moves-input").valueAsNumber;
    let continueTheChainMoves2ExtraMoves = document.getElementById("continue-the-chain-moves-2-extra-moves-input").valueAsNumber;
    let continueTheChainCost1MenosCost = document.getElementById("continue-the-chain-cost-1-menos-cost-input").valueAsNumber;
    let continueTheChainCost2MenosCost = document.getElementById("continue-the-chain-cost-2-menos-cost-input").valueAsNumber;
    let psycheSenseRange = document.getElementById("psyche-sense-range-input").valueAsNumber;
    let psycheSenseTrackingTicks = document.getElementById("psyche-sense-tracking-ticks-input").valueAsNumber;
    let psycheSenseMenosCost = document.getElementById("psyche-sense-menos-cost-input").valueAsNumber;
    let psycheSenseDuration1TrackingTicks = document.getElementById("psyche-sense-duration-1-tracking-ticks-input").valueAsNumber;
    let psycheSenseDuration2TrackingTicks = document.getElementById("psyche-sense-duration-2-tracking-ticks-input").valueAsNumber;
    let psycheSenseRange1Range = document.getElementById("psyche-sense-range-1-range-input").valueAsNumber;
    let psycheSenseRange2Range = document.getElementById("psyche-sense-range-2-range-input").valueAsNumber;
    let psycheSenseCost1MenosCost = document.getElementById("psyche-sense-cost-1-menos-cost-input").valueAsNumber;
    let psycheSenseCost2MenosCost = document.getElementById("psyche-sense-cost-2-menos-cost-input").valueAsNumber;
    let meleeDamage1DamageBonus = document.getElementById("melee-damage-1-damage-bonus-input").valueAsNumber;
    let meleeDamage2DamageBonus = document.getElementById("melee-damage-2-damage-bonus-input").valueAsNumber;
    let meleeDamage3DamageBonus = document.getElementById("melee-damage-3-damage-bonus-input").valueAsNumber;
    let critDamage1CritDamageBonusPercent = document.getElementById("crit-damage-1-crit-damage-bonus-percent-input").valueAsNumber;
    let critDamage2CritDamageBonusPercent = document.getElementById("crit-damage-2-crit-damage-bonus-percent-input").valueAsNumber;
    let critDamage3CritDamageBonusPercent = document.getElementById("crit-damage-3-crit-damage-bonus-percent-input").valueAsNumber;
    let critDefenseDamageNegation1CritDefenseReductionPercent = document.getElementById("crit-defense-damage-negation-1-crit-defense-reduction-percent-input").valueAsNumber;
    let critDefenseDamageNegation2CritDefenseReductionPercent = document.getElementById("crit-defense-damage-negation-2-crit-defense-reduction-percent-input").valueAsNumber;
    let critDefenseDamageNegation3CritDefenseReductionPercent = document.getElementById("crit-defense-damage-negation-3-crit-defense-reduction-percent-input").valueAsNumber;
    let endlessResolve1BonusHealth = document.getElementById("endless-resolve-1-bonus-health-input").valueAsNumber;
    let endlessResolve2BonusHealth = document.getElementById("endless-resolve-2-bonus-health-input").valueAsNumber;
    let endlessResolve3BonusHealth = document.getElementById("endless-resolve-3-bonus-health-input").valueAsNumber;
    let everflowingStrength1BonusRegen = document.getElementById("everflowing-strength-1-bonus-regen-input").valueAsNumber;
    let everflowingStrength2BonusRegen = document.getElementById("everflowing-strength-2-bonus-regen-input").valueAsNumber;
    let everflowingStrength3BonusRegen = document.getElementById("everflowing-strength-3-bonus-regen-input").valueAsNumber;
    // Caster upgrade potency inputs
    let castersMomentumFreeSpellsNextTick = document.getElementById("casters-momentum-free-spells-next-tick-input").valueAsNumber;
    let quickCastingExtraSpellsPerTick = document.getElementById("quick-casting-extra-spells-per-tick-input").valueAsNumber;
    let quickCastingMoreSpellsExtraSpellsPerTick = document.getElementById("quick-casting-more-spells-extra-spells-per-tick-input").valueAsNumber;
    let quickCastingSpellCharge1ChargeTimerReductionTicks = document.getElementById("quick-casting-spell-charge-1-charge-timer-reduction-ticks-input").valueAsNumber;
    let quickCastingSpellCharge2ChargeTimerReductionTicks = document.getElementById("quick-casting-spell-charge-2-charge-timer-reduction-ticks-input").valueAsNumber;
    let extractMagicBatteryCapacityMaxHealthPercent = document.getElementById("extract-magic-battery-capacity-max-health-percent-input").valueAsNumber;
    let extractMagicEnergyToChargeMaxHealthPercent = document.getElementById("extract-magic-energy-to-charge-max-health-percent-input").valueAsNumber;
    let extractMagicSpellDamageEnergyMultiplier = document.getElementById("extract-magic-spell-damage-energy-multiplier-input").valueAsNumber;
    let extractMagicChargesRedeemedPerTick = document.getElementById("extract-magic-charges-redeemed-per-tick-input").valueAsNumber;
    let extractMagicCapacity1BatteryCapacityMaxHealthPercent = document.getElementById("extract-magic-capacity-1-battery-capacity-max-health-percent-input").valueAsNumber;
    let extractMagicCapacity2BatteryCapacityMaxHealthPercent = document.getElementById("extract-magic-capacity-2-battery-capacity-max-health-percent-input").valueAsNumber;
    let extractMagicCapacity3BatteryCapacityMaxHealthPercent = document.getElementById("extract-magic-capacity-3-battery-capacity-max-health-percent-input").valueAsNumber;
    let extractMagicTrap1ChargeFromTrapMaxHealthPercent = document.getElementById("extract-magic-trap-1-charge-from-trap-max-health-percent-input").valueAsNumber;
    let extractMagicTrapPotency1ChargeFromTrapMaxHealthPercent = document.getElementById("extract-magic-trap-potency-1-charge-from-trap-max-health-percent-input").valueAsNumber;
    let extractMagicTrapPotency2ChargeFromTrapMaxHealthPercent = document.getElementById("extract-magic-trap-potency-2-charge-from-trap-max-health-percent-input").valueAsNumber;
    let extractMagicDisplacementChargeFromDisplaceMaxHealthPercent = document.getElementById("extract-magic-displacement-charge-from-displace-max-health-percent-input").valueAsNumber;
    let extractMagicDisplacementPotency1ChargeFromDisplaceMaxHealthPercent = document.getElementById("extract-magic-displacement-potency-1-charge-from-displace-max-health-percent-input").valueAsNumber;
    let extractMagicDisplacementPotency2ChargeFromDisplaceMaxHealthPercent = document.getElementById("extract-magic-displacement-potency-2-charge-from-displace-max-health-percent-input").valueAsNumber;
    let extractMagicDamageCharge1SpellDamageEnergyMultiplier = document.getElementById("extract-magic-damage-charge-1-spell-damage-energy-multiplier-input").valueAsNumber;
    let extractMagicDamageCharge2SpellDamageEnergyMultiplier = document.getElementById("extract-magic-damage-charge-2-spell-damage-energy-multiplier-input").valueAsNumber;
    let extractMagicDamageCharge3SpellDamageEnergyMultiplier = document.getElementById("extract-magic-damage-charge-3-spell-damage-energy-multiplier-input").valueAsNumber;
    let empoweringFlamesDamageBonusPercent = document.getElementById("empowering-flames-damage-bonus-percent-input").valueAsNumber;
    let empoweringFlamesRange = document.getElementById("empowering-flames-range-input").valueAsNumber;
    let empoweringFlamesDurationTicks = document.getElementById("empowering-flames-duration-ticks-input").valueAsNumber;
    let empoweringFlamesDamage1DamageBonusPercent = document.getElementById("empowering-flames-damage-1-damage-bonus-percent-input").valueAsNumber;
    let empoweringFlamesDamage2DamageBonusPercent = document.getElementById("empowering-flames-damage-2-damage-bonus-percent-input").valueAsNumber;
    let empoweringFlamesRange1Range = document.getElementById("empowering-flames-range-1-range-input").valueAsNumber;
    let empoweringFlamesRange2Range = document.getElementById("empowering-flames-range-2-range-input").valueAsNumber;
    let empoweringFlamesDuration1DurationTicks = document.getElementById("empowering-flames-duration-1-duration-ticks-input").valueAsNumber;
    let empoweringFlamesDuration2DurationTicks = document.getElementById("empowering-flames-duration-2-duration-ticks-input").valueAsNumber;
    let healingRunesBonusRegenPerTick = document.getElementById("healing-runes-bonus-regen-per-tick-input").valueAsNumber;
    let healingRunesRange = document.getElementById("healing-runes-range-input").valueAsNumber;
    let healingRunesDurationTicks = document.getElementById("healing-runes-duration-ticks-input").valueAsNumber;
    let healingRunesRegen1BonusRegenPerTick = document.getElementById("healing-runes-regen-1-bonus-regen-per-tick-input").valueAsNumber;
    let healingRunesRegen2BonusRegenPerTick = document.getElementById("healing-runes-regen-2-bonus-regen-per-tick-input").valueAsNumber;
    let healingRunesRange1Range = document.getElementById("healing-runes-range-1-range-input").valueAsNumber;
    let healingRunesRange2Range = document.getElementById("healing-runes-range-2-range-input").valueAsNumber;
    let healingRunesDuration1DurationTicks = document.getElementById("healing-runes-duration-1-duration-ticks-input").valueAsNumber;
    let healingRunesDuration2DurationTicks = document.getElementById("healing-runes-duration-2-duration-ticks-input").valueAsNumber;
    let swiftStepExtraMovesPerTick = document.getElementById("swift-step-extra-moves-per-tick-input").valueAsNumber;
    let swiftStepRange = document.getElementById("swift-step-range-input").valueAsNumber;
    let swiftStepDurationTicks = document.getElementById("swift-step-duration-ticks-input").valueAsNumber;
    let swiftStepRange1Range = document.getElementById("swift-step-range-1-range-input").valueAsNumber;
    let swiftStepRange2Range = document.getElementById("swift-step-range-2-range-input").valueAsNumber;
    let swiftStepDuration1DurationTicks = document.getElementById("swift-step-duration-1-duration-ticks-input").valueAsNumber;
    let swiftStepDuration2DurationTicks = document.getElementById("swift-step-duration-2-duration-ticks-input").valueAsNumber;
    let runeOfVulnerabilityTrapsDamageBonusPercent = document.getElementById("rune-of-vulnerability-traps-damage-bonus-percent-input").valueAsNumber;
    let runeOfVulnerabilityTrapsDurationTicks = document.getElementById("rune-of-vulnerability-traps-duration-ticks-input").valueAsNumber;
    let runeOfVulnerabilityTrapsPotency1DamageBonusPercent = document.getElementById("rune-of-vulnerability-traps-potency-1-damage-bonus-percent-input").valueAsNumber;
    let runeOfVulnerabilityTrapsPotency2DamageBonusPercent = document.getElementById("rune-of-vulnerability-traps-potency-2-damage-bonus-percent-input").valueAsNumber;
    let runeOfVulnerabilityTrapsDuration1DurationTicks = document.getElementById("rune-of-vulnerability-traps-duration-1-duration-ticks-input").valueAsNumber;
    let runeOfVulnerabilityTrapsDuration2DurationTicks = document.getElementById("rune-of-vulnerability-traps-duration-2-duration-ticks-input").valueAsNumber;
    let runeOfVulnerabilityHellfireDamageBonusPercent = document.getElementById("rune-of-vulnerability-hellfire-damage-bonus-percent-input").valueAsNumber;
    let runeOfVulnerabilityHellfireDurationTicks = document.getElementById("rune-of-vulnerability-hellfire-duration-ticks-input").valueAsNumber;
    let runeOfVulnerabilityHellfirePotency1DamageBonusPercent = document.getElementById("rune-of-vulnerability-hellfire-potency-1-damage-bonus-percent-input").valueAsNumber;
    let runeOfVulnerabilityHellfirePotency2DamageBonusPercent = document.getElementById("rune-of-vulnerability-hellfire-potency-2-damage-bonus-percent-input").valueAsNumber;
    let runeOfVulnerabilityHellfireDuration1DurationTicks = document.getElementById("rune-of-vulnerability-hellfire-duration-1-duration-ticks-input").valueAsNumber;
    let runeOfVulnerabilityHellfireDuration2DurationTicks = document.getElementById("rune-of-vulnerability-hellfire-duration-2-duration-ticks-input").valueAsNumber;
    let runeOfVulnerabilityDisplacementDamageBonusPercent = document.getElementById("rune-of-vulnerability-displacement-damage-bonus-percent-input").valueAsNumber;
    let runeOfVulnerabilityDisplacementDurationTicks = document.getElementById("rune-of-vulnerability-displacement-duration-ticks-input").valueAsNumber;
    let runeOfVulnerabilityDisplacementPotency1DamageBonusPercent = document.getElementById("rune-of-vulnerability-displacement-potency-1-damage-bonus-percent-input").valueAsNumber;
    let runeOfVulnerabilityDisplacementPotency2DamageBonusPercent = document.getElementById("rune-of-vulnerability-displacement-potency-2-damage-bonus-percent-input").valueAsNumber;
    let runeOfVulnerabilityDisplacementDuration1DurationTicks = document.getElementById("rune-of-vulnerability-displacement-duration-1-duration-ticks-input").valueAsNumber;
    let runeOfVulnerabilityDisplacementDuration2DurationTicks = document.getElementById("rune-of-vulnerability-displacement-duration-2-duration-ticks-input").valueAsNumber;
    let runeOfBlindnessTrapsViewDistanceReduction = document.getElementById("rune-of-blindness-traps-view-distance-reduction-input").valueAsNumber;
    let runeOfBlindnessTrapsDurationTicks = document.getElementById("rune-of-blindness-traps-duration-ticks-input").valueAsNumber;
    let runeOfBlindnessTrapsPotency1ViewDistanceReduction = document.getElementById("rune-of-blindness-traps-potency-1-view-distance-reduction-input").valueAsNumber;
    let runeOfBlindnessTrapsPotency2ViewDistanceReduction = document.getElementById("rune-of-blindness-traps-potency-2-view-distance-reduction-input").valueAsNumber;
    let runeOfBlindnessTrapsDuration1DurationTicks = document.getElementById("rune-of-blindness-traps-duration-1-duration-ticks-input").valueAsNumber;
    let runeOfBlindnessTrapsDuration2DurationTicks = document.getElementById("rune-of-blindness-traps-duration-2-duration-ticks-input").valueAsNumber;
    let runeOfBlindnessHellfireViewDistanceReduction = document.getElementById("rune-of-blindness-hellfire-view-distance-reduction-input").valueAsNumber;
    let runeOfBlindnessHellfireDurationTicks = document.getElementById("rune-of-blindness-hellfire-duration-ticks-input").valueAsNumber;
    let runeOfBlindnessHellfirePotency1ViewDistanceReduction = document.getElementById("rune-of-blindness-hellfire-potency-1-view-distance-reduction-input").valueAsNumber;
    let runeOfBlindnessHellfirePotency2ViewDistanceReduction = document.getElementById("rune-of-blindness-hellfire-potency-2-view-distance-reduction-input").valueAsNumber;
    let runeOfBlindnessHellfireDuration1DurationTicks = document.getElementById("rune-of-blindness-hellfire-duration-1-duration-ticks-input").valueAsNumber;
    let runeOfBlindnessHellfireDuration2DurationTicks = document.getElementById("rune-of-blindness-hellfire-duration-2-duration-ticks-input").valueAsNumber;
    let runeOfBlindnessDisplacementViewDistanceReduction = document.getElementById("rune-of-blindness-displacement-view-distance-reduction-input").valueAsNumber;
    let runeOfBlindnessDisplacementDurationTicks = document.getElementById("rune-of-blindness-displacement-duration-ticks-input").valueAsNumber;
    let runeOfBlindnessDisplacementPotency1ViewDistanceReduction = document.getElementById("rune-of-blindness-displacement-potency-1-view-distance-reduction-input").valueAsNumber;
    let runeOfBlindnessDisplacementPotency2ViewDistanceReduction = document.getElementById("rune-of-blindness-displacement-potency-2-view-distance-reduction-input").valueAsNumber;
    let runeOfBlindnessDisplacementDuration1DurationTicks = document.getElementById("rune-of-blindness-displacement-duration-1-duration-ticks-input").valueAsNumber;
    let runeOfBlindnessDisplacementDuration2DurationTicks = document.getElementById("rune-of-blindness-displacement-duration-2-duration-ticks-input").valueAsNumber;
    let runeOfWeaknessTrapsDamagePenaltyPercent = document.getElementById("rune-of-weakness-traps-damage-penalty-percent-input").valueAsNumber;
    let runeOfWeaknessTrapsDurationTicks = document.getElementById("rune-of-weakness-traps-duration-ticks-input").valueAsNumber;
    let runeOfWeaknessTrapsPotency1DamagePenaltyPercent = document.getElementById("rune-of-weakness-traps-potency-1-damage-penalty-percent-input").valueAsNumber;
    let runeOfWeaknessTrapsPotency2DamagePenaltyPercent = document.getElementById("rune-of-weakness-traps-potency-2-damage-penalty-percent-input").valueAsNumber;
    let runeOfWeaknessTrapsDuration1DurationTicks = document.getElementById("rune-of-weakness-traps-duration-1-duration-ticks-input").valueAsNumber;
    let runeOfWeaknessTrapsDuration2DurationTicks = document.getElementById("rune-of-weakness-traps-duration-2-duration-ticks-input").valueAsNumber;
    let runeOfWeaknessHellfireDamagePenaltyPercent = document.getElementById("rune-of-weakness-hellfire-damage-penalty-percent-input").valueAsNumber;
    let runeOfWeaknessHellfireDurationTicks = document.getElementById("rune-of-weakness-hellfire-duration-ticks-input").valueAsNumber;
    let runeOfWeaknessHellfirePotency1DamagePenaltyPercent = document.getElementById("rune-of-weakness-hellfire-potency-1-damage-penalty-percent-input").valueAsNumber;
    let runeOfWeaknessHellfirePotency2DamagePenaltyPercent = document.getElementById("rune-of-weakness-hellfire-potency-2-damage-penalty-percent-input").valueAsNumber;
    let runeOfWeaknessHellfireDuration1DurationTicks = document.getElementById("rune-of-weakness-hellfire-duration-1-duration-ticks-input").valueAsNumber;
    let runeOfWeaknessHellfireDuration2DurationTicks = document.getElementById("rune-of-weakness-hellfire-duration-2-duration-ticks-input").valueAsNumber;
    let runeOfWeaknessDisplacementDamagePenaltyPercent = document.getElementById("rune-of-weakness-displacement-damage-penalty-percent-input").valueAsNumber;
    let runeOfWeaknessDisplacementDurationTicks = document.getElementById("rune-of-weakness-displacement-duration-ticks-input").valueAsNumber;
    let runeOfWeaknessDisplacementPotency1DamagePenaltyPercent = document.getElementById("rune-of-weakness-displacement-potency-1-damage-penalty-percent-input").valueAsNumber;
    let runeOfWeaknessDisplacementPotency2DamagePenaltyPercent = document.getElementById("rune-of-weakness-displacement-potency-2-damage-penalty-percent-input").valueAsNumber;
    let runeOfWeaknessDisplacementDuration1DurationTicks = document.getElementById("rune-of-weakness-displacement-duration-1-duration-ticks-input").valueAsNumber;
    let runeOfWeaknessDisplacementDuration2DurationTicks = document.getElementById("rune-of-weakness-displacement-duration-2-duration-ticks-input").valueAsNumber;
    let disorientingFlamesDurationTicks = document.getElementById("disorienting-flames-duration-ticks-input").valueAsNumber;
    let disorientingFlamesDuration1DurationTicks = document.getElementById("disorienting-flames-duration-1-duration-ticks-input").valueAsNumber;
    let disorientingFlamesDuration2DurationTicks = document.getElementById("disorienting-flames-duration-2-duration-ticks-input").valueAsNumber;
    let drainingChainsRegenReductionPercent = document.getElementById("draining-chains-regen-reduction-percent-input").valueAsNumber;
    let drainingChainsPotency1RegenReductionPercent = document.getElementById("draining-chains-potency-1-regen-reduction-percent-input").valueAsNumber;
    let drainingChainsPotency2RegenReductionPercent = document.getElementById("draining-chains-potency-2-regen-reduction-percent-input").valueAsNumber;
    let drainingChainsSteal1BlockedRegenStolenPercent = document.getElementById("draining-chains-steal-1-blocked-regen-stolen-percent-input").valueAsNumber;
    let drainingChainsSteal2BlockedRegenStolenPercent = document.getElementById("draining-chains-steal-2-blocked-regen-stolen-percent-input").valueAsNumber;
    let displacementDebtSecondaryActionsSuppressed = document.getElementById("displacement-debt-secondary-actions-suppressed-input").valueAsNumber;
    let displacementDebtDurationTicks = document.getElementById("displacement-debt-duration-ticks-input").valueAsNumber;
    let displacementDebtPrimaryAbilityPrimaryActionsSuppressed = document.getElementById("displacement-debt-primary-ability-primary-actions-suppressed-input").valueAsNumber;
    let displacementDebtDuration1DurationTicks = document.getElementById("displacement-debt-duration-1-duration-ticks-input").valueAsNumber;
    let displacementDebtDuration2DurationTicks = document.getElementById("displacement-debt-duration-2-duration-ticks-input").valueAsNumber;
    let lingeringFlamesDamagePerTickPercentOfInitialHit = document.getElementById("lingering-flames-damage-per-tick-percent-of-initial-hit-input").valueAsNumber;
    let lingeringFlamesDurationTicks = document.getElementById("lingering-flames-duration-ticks-input").valueAsNumber;
    let lingeringFlamesPotency1DamagePerTickPercentOfInitialHit = document.getElementById("lingering-flames-potency-1-damage-per-tick-percent-of-initial-hit-input").valueAsNumber;
    let lingeringFlamesPotency2DamagePerTickPercentOfInitialHit = document.getElementById("lingering-flames-potency-2-damage-per-tick-percent-of-initial-hit-input").valueAsNumber;
    let lingeringFlamesDuration1DurationTicks = document.getElementById("lingering-flames-duration-1-duration-ticks-input").valueAsNumber;
    let lingeringFlamesDuration2DurationTicks = document.getElementById("lingering-flames-duration-2-duration-ticks-input").valueAsNumber;
    let warpFrictionDamagePerTile = document.getElementById("warp-friction-damage-per-tile-input").valueAsNumber;
    let warpFrictionPotency1DamagePerTile = document.getElementById("warp-friction-potency-1-damage-per-tile-input").valueAsNumber;
    let warpFrictionPotency2DamagePerTile = document.getElementById("warp-friction-potency-2-damage-per-tile-input").valueAsNumber;
    let poisonedTrapsDamagePerTick = document.getElementById("poisoned-traps-damage-per-tick-input").valueAsNumber;
    let poisonedTrapsDurationTicks = document.getElementById("poisoned-traps-duration-ticks-input").valueAsNumber;
    let poisonedTrapsPotency1DamagePerTick = document.getElementById("poisoned-traps-potency-1-damage-per-tick-input").valueAsNumber;
    let poisonedTrapsPotency2DamagePerTick = document.getElementById("poisoned-traps-potency-2-damage-per-tick-input").valueAsNumber;
    let hellfireDamage1DamageBonus = document.getElementById("hellfire-damage-1-damage-bonus-input").valueAsNumber;
    let hellfireDamage2DamageBonus = document.getElementById("hellfire-damage-2-damage-bonus-input").valueAsNumber;
    let hellfireDamage3DamageBonus = document.getElementById("hellfire-damage-3-damage-bonus-input").valueAsNumber;
    let hellfireRange1RangeBonus = document.getElementById("hellfire-range-1-range-bonus-input").valueAsNumber;
    let hellfireRange2RangeBonus = document.getElementById("hellfire-range-2-range-bonus-input").valueAsNumber;
    let hellfireRange3RangeBonus = document.getElementById("hellfire-range-3-range-bonus-input").valueAsNumber;
    let hellfireAoe1RadiusBonus = document.getElementById("hellfire-aoe-1-radius-bonus-input").valueAsNumber;
    let hellfireAoe2RadiusBonus = document.getElementById("hellfire-aoe-2-radius-bonus-input").valueAsNumber;
    let hellfireAoe3RadiusBonus = document.getElementById("hellfire-aoe-3-radius-bonus-input").valueAsNumber;
    let hellfireDamageFalloff1DamageBonus = document.getElementById("hellfire-damage-falloff-1-damage-bonus-input").valueAsNumber;
    let hellfireDamageFalloff2DamageBonus = document.getElementById("hellfire-damage-falloff-2-damage-bonus-input").valueAsNumber;
    let hellfireDamageFalloff3DamageBonus = document.getElementById("hellfire-damage-falloff-3-damage-bonus-input").valueAsNumber;
    let trapCount1ExtraTraps = document.getElementById("trap-count-1-extra-traps-input").valueAsNumber;
    let trapCount2ExtraTraps = document.getElementById("trap-count-2-extra-traps-input").valueAsNumber;
    let trapCount3ExtraTraps = document.getElementById("trap-count-3-extra-traps-input").valueAsNumber;
    let trapImmobilizePotency1ExtraImmobilizeTicks = document.getElementById("trap-immobilize-potency-1-extra-immobilize-ticks-input").valueAsNumber;
    let trapImmobilizePotency2ExtraImmobilizeTicks = document.getElementById("trap-immobilize-potency-2-extra-immobilize-ticks-input").valueAsNumber;
    let trapImmobilizePotency3ExtraImmobilizeTicks = document.getElementById("trap-immobilize-potency-3-extra-immobilize-ticks-input").valueAsNumber;
    let trapLifetime1ExtraLifetimeTicks = document.getElementById("trap-lifetime-1-extra-lifetime-ticks-input").valueAsNumber;
    let trapLifetime2ExtraLifetimeTicks = document.getElementById("trap-lifetime-2-extra-lifetime-ticks-input").valueAsNumber;
    let trapLifetime3ExtraLifetimeTicks = document.getElementById("trap-lifetime-3-extra-lifetime-ticks-input").valueAsNumber;
    let trapPlaceRange1RangeBonus = document.getElementById("trap-place-range-1-range-bonus-input").valueAsNumber;
    let trapPlaceRange2RangeBonus = document.getElementById("trap-place-range-2-range-bonus-input").valueAsNumber;
    let trapPlaceRange3RangeBonus = document.getElementById("trap-place-range-3-range-bonus-input").valueAsNumber;
    let displacementRange1RangeBonus = document.getElementById("displacement-range-1-range-bonus-input").valueAsNumber;
    let displacementRange2RangeBonus = document.getElementById("displacement-range-2-range-bonus-input").valueAsNumber;
    let displacementRange3RangeBonus = document.getElementById("displacement-range-3-range-bonus-input").valueAsNumber;
    let displacementMoveDist1MoveDistanceBonus = document.getElementById("displacement-move-dist-1-move-distance-bonus-input").valueAsNumber;
    let displacementMoveDist2MoveDistanceBonus = document.getElementById("displacement-move-dist-2-move-distance-bonus-input").valueAsNumber;
    let displacementMoveDist3MoveDistanceBonus = document.getElementById("displacement-move-dist-3-move-distance-bonus-input").valueAsNumber;
    let maxSpellCharges1MaxChargesBonus = document.getElementById("max-spell-charges-1-max-charges-bonus-input").valueAsNumber;
    let maxSpellCharges2MaxChargesBonus = document.getElementById("max-spell-charges-2-max-charges-bonus-input").valueAsNumber;
    let maxSpellCharges3MaxChargesBonus = document.getElementById("max-spell-charges-3-max-charges-bonus-input").valueAsNumber;
    let ticksPerSpellCharge1RechargeTicksReduced = document.getElementById("ticks-per-spell-charge-1-recharge-ticks-reduced-input").valueAsNumber;
    let ticksPerSpellCharge2RechargeTicksReduced = document.getElementById("ticks-per-spell-charge-2-recharge-ticks-reduced-input").valueAsNumber;
    let ticksPerSpellCharge3RechargeTicksReduced = document.getElementById("ticks-per-spell-charge-3-recharge-ticks-reduced-input").valueAsNumber;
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
            maxPortentsGatheredPerTick: portentsPerTick,
            hellfireArrivalTime: hellfireArrival,
            hellfireDefaultDamage: hellfireDamage,
            hellfireDefaultRadius: hellfireRadius,
            hellfireDefaultDamageFalloff: hellfireFalloff,
            hellfireRange: hellfireRange,
            trapDefaultCount: trapCount,
            trapDefaultImmobilizeTime: trapImmobilizeTime,
            trapDefaultLifetime: trapLifetime,
            trapDefaultPlaceRange: trapPlaceRange,
            displacementDefaultRange: displacementRange,
            displacementDefaultMoveDist: displacementDist,
            immobilizeImmunityTime: immobilizeImmunity,
            startingMaxSpellCharges: maxSpellCharges,
            startingSpellCharges: startingSpellCharges,
            startingTicksPerSpellCharge: ticksPerSpellCharge,
            upgradeCosts: {
                general: {
                    immobilizationResistance1: { cost: immobilizationResistance1Cost, requiredSpecializationInvestment: 0 },
                    immobilizationResistance2: { cost: immobilizationResistance2Cost, requiredSpecializationInvestment: 0 },
                    immobilizationResistance3: { cost: immobilizationResistance3Cost, requiredSpecializationInvestment: 0 },
                    minorHealthBoost1: { cost: minorHealthBoost1Cost, requiredSpecializationInvestment: 0 },
                    minorHealthBoost2: { cost: minorHealthBoost2Cost, requiredSpecializationInvestment: 0 },
                    minorHealthBoost3: { cost: minorHealthBoost3Cost, requiredSpecializationInvestment: 0 },
                    minorViewExpansion1: { cost: minorViewExpansion1Cost, requiredSpecializationInvestment: 0 },
                    minorViewExpansion2: { cost: minorViewExpansion2Cost, requiredSpecializationInvestment: 0 },
                    minorViewExpansion3: { cost: minorViewExpansion3Cost, requiredSpecializationInvestment: 0 },
                    minorViewEnhancedBoost1: { cost: minorViewEnhancedBoost1Cost, requiredSpecializationInvestment: 0 },
                    minorViewEnhancedBoost2: { cost: minorViewEnhancedBoost2Cost, requiredSpecializationInvestment: 0 },
                    minorViewEnhancedBoost3: { cost: minorViewEnhancedBoost3Cost, requiredSpecializationInvestment: 0 },
                    minorRegenSpeed1: { cost: minorRegenSpeed1Cost, requiredSpecializationInvestment: 0 },
                    minorRegenSpeed2: { cost: minorRegenSpeed2Cost, requiredSpecializationInvestment: 0 },
                    minorRegenSpeed3: { cost: minorRegenSpeed3Cost, requiredSpecializationInvestment: 0 },
                },
                stalker: {
                    feignDeath: { cost: feignDeathCost, requiredSpecializationInvestment: feignDeathRequiredSpecializationInvestment },
                    feignDeathDuration1: { cost: feignDeathDuration1Cost, requiredSpecializationInvestment: feignDeathDuration1RequiredSpecializationInvestment },
                    feignDeathDuration2: { cost: feignDeathDuration2Cost, requiredSpecializationInvestment: feignDeathDuration2RequiredSpecializationInvestment },
                    feignDeathMove1: { cost: feignDeathMove1Cost, requiredSpecializationInvestment: feignDeathMove1RequiredSpecializationInvestment },
                    feignDeathMove2: { cost: feignDeathMove2Cost, requiredSpecializationInvestment: feignDeathMove2RequiredSpecializationInvestment },
                    cloakedInShadow: { cost: cloakedInShadowCost, requiredSpecializationInvestment: cloakedInShadowRequiredSpecializationInvestment },
                    cloakedInShadowFaster1: { cost: cloakedInShadowFaster1Cost, requiredSpecializationInvestment: cloakedInShadowFaster1RequiredSpecializationInvestment },
                    cloakedInShadowFaster2: { cost: cloakedInShadowFaster2Cost, requiredSpecializationInvestment: cloakedInShadowFaster2RequiredSpecializationInvestment },
                    scryingEye: { cost: scryingEyeCost, requiredSpecializationInvestment: scryingEyeRequiredSpecializationInvestment },
                    scryingEyeRadius1: { cost: scryingEyeRadius1Cost, requiredSpecializationInvestment: scryingEyeRadius1RequiredSpecializationInvestment },
                    scryingEyeRadius2: { cost: scryingEyeRadius2Cost, requiredSpecializationInvestment: scryingEyeRadius2RequiredSpecializationInvestment },
                    scryingEyeSelections1: { cost: scryingEyeSelections1Cost, requiredSpecializationInvestment: scryingEyeSelections1RequiredSpecializationInvestment },
                    scryingEyeSelections2: { cost: scryingEyeSelections2Cost, requiredSpecializationInvestment: scryingEyeSelections2RequiredSpecializationInvestment },
                    burstFire: { cost: burstFireCost, requiredSpecializationInvestment: burstFireRequiredSpecializationInvestment },
                    burstFireExtraShots1: { cost: burstFireExtraShots1Cost, requiredSpecializationInvestment: burstFireExtraShots1RequiredSpecializationInvestment },
                    burstFireExtraShots2: { cost: burstFireExtraShots2Cost, requiredSpecializationInvestment: burstFireExtraShots2RequiredSpecializationInvestment },
                    cripplingShot: { cost: cripplingShotCost, requiredSpecializationInvestment: cripplingShotRequiredSpecializationInvestment },
                    cripplingShotDamageBoost1: { cost: cripplingShotDamageBoost1Cost, requiredSpecializationInvestment: cripplingShotDamageBoost1RequiredSpecializationInvestment },
                    cripplingShotDamageBoost2: { cost: cripplingShotDamageBoost2Cost, requiredSpecializationInvestment: cripplingShotDamageBoost2RequiredSpecializationInvestment },
                    cripplingShotDamageDuration1: { cost: cripplingShotDamageDuration1Cost, requiredSpecializationInvestment: cripplingShotDamageDuration1RequiredSpecializationInvestment },
                    cripplingShotDamageDuration2: { cost: cripplingShotDamageDuration2Cost, requiredSpecializationInvestment: cripplingShotDamageDuration2RequiredSpecializationInvestment },
                    cripplingShotWeakness: { cost: cripplingShotWeaknessCost, requiredSpecializationInvestment: cripplingShotWeaknessRequiredSpecializationInvestment },
                    cripplingShotWeaknessDuration1: { cost: cripplingShotWeaknessDuration1Cost, requiredSpecializationInvestment: cripplingShotWeaknessDuration1RequiredSpecializationInvestment },
                    cripplingShotWeaknessDuration2: { cost: cripplingShotWeaknessDuration2Cost, requiredSpecializationInvestment: cripplingShotWeaknessDuration2RequiredSpecializationInvestment },
                    cripplingShotWeaknessIntensity1: { cost: cripplingShotWeaknessIntensity1Cost, requiredSpecializationInvestment: cripplingShotWeaknessIntensity1RequiredSpecializationInvestment },
                    cripplingShotWeaknessIntensity2: { cost: cripplingShotWeaknessIntensity2Cost, requiredSpecializationInvestment: cripplingShotWeaknessIntensity2RequiredSpecializationInvestment },
                    cripplingShotBlindness: { cost: cripplingShotBlindnessCost, requiredSpecializationInvestment: cripplingShotBlindnessRequiredSpecializationInvestment },
                    cripplingShotBlindnessDuration1: { cost: cripplingShotBlindnessDuration1Cost, requiredSpecializationInvestment: cripplingShotBlindnessDuration1RequiredSpecializationInvestment },
                    cripplingShotBlindnessDuration2: { cost: cripplingShotBlindnessDuration2Cost, requiredSpecializationInvestment: cripplingShotBlindnessDuration2RequiredSpecializationInvestment },
                    cripplingShotBlindnessIntensity1: { cost: cripplingShotBlindnessIntensity1Cost, requiredSpecializationInvestment: cripplingShotBlindnessIntensity1RequiredSpecializationInvestment },
                    cripplingShotBlindnessIntensity2: { cost: cripplingShotBlindnessIntensity2Cost, requiredSpecializationInvestment: cripplingShotBlindnessIntensity2RequiredSpecializationInvestment },
                    teleportingProjectile: { cost: teleportingProjectileCost, requiredSpecializationInvestment: teleportingProjectileRequiredSpecializationInvestment },
                    teleportingProjectileFasterTeleport: { cost: teleportingProjectileFasterTeleportCost, requiredSpecializationInvestment: teleportingProjectileFasterTeleportRequiredSpecializationInvestment },
                    teleportingProjectileSpellEfficiency1: { cost: teleportingProjectileSpellEfficiency1Cost, requiredSpecializationInvestment: teleportingProjectileSpellEfficiency1RequiredSpecializationInvestment },
                    teleportingProjectileSpellEfficiency2: { cost: teleportingProjectileSpellEfficiency2Cost, requiredSpecializationInvestment: teleportingProjectileSpellEfficiency2RequiredSpecializationInvestment },
                    teleportingProjectileTeleportEfficiency1: { cost: teleportingProjectileTeleportEfficiency1Cost, requiredSpecializationInvestment: teleportingProjectileTeleportEfficiency1RequiredSpecializationInvestment },
                    teleportingProjectileTeleportEfficiency2: { cost: teleportingProjectileTeleportEfficiency2Cost, requiredSpecializationInvestment: teleportingProjectileTeleportEfficiency2RequiredSpecializationInvestment },
                    artilleryCannon: { cost: artilleryCannonCost, requiredSpecializationInvestment: artilleryCannonRequiredSpecializationInvestment },
                    artilleryCannonDamage1: { cost: artilleryCannonDamage1Cost, requiredSpecializationInvestment: artilleryCannonDamage1RequiredSpecializationInvestment },
                    artilleryCannonDamage2: { cost: artilleryCannonDamage2Cost, requiredSpecializationInvestment: artilleryCannonDamage2RequiredSpecializationInvestment },
                    artilleryCannonRange1: { cost: artilleryCannonRange1Cost, requiredSpecializationInvestment: artilleryCannonRange1RequiredSpecializationInvestment },
                    artilleryCannonRange2: { cost: artilleryCannonRange2Cost, requiredSpecializationInvestment: artilleryCannonRange2RequiredSpecializationInvestment },
                    divinatoryShot: { cost: divinatoryShotCost, requiredSpecializationInvestment: divinatoryShotRequiredSpecializationInvestment },
                    divinatoryShotDuration1: { cost: divinatoryShotDuration1Cost, requiredSpecializationInvestment: divinatoryShotDuration1RequiredSpecializationInvestment },
                    divinatoryShotDuration2: { cost: divinatoryShotDuration2Cost, requiredSpecializationInvestment: divinatoryShotDuration2RequiredSpecializationInvestment },
                    divinatoryShotRange1: { cost: divinatoryShotRange1Cost, requiredSpecializationInvestment: divinatoryShotRange1RequiredSpecializationInvestment },
                    divinatoryShotRange2: { cost: divinatoryShotRange2Cost, requiredSpecializationInvestment: divinatoryShotRange2RequiredSpecializationInvestment },
                    shortShotDamage1: { cost: shortShotDamage1Cost, requiredSpecializationInvestment: shortShotDamage1RequiredSpecializationInvestment },
                    shortShotDamage2: { cost: shortShotDamage2Cost, requiredSpecializationInvestment: shortShotDamage2RequiredSpecializationInvestment },
                    shortShotDamage3: { cost: shortShotDamage3Cost, requiredSpecializationInvestment: shortShotDamage3RequiredSpecializationInvestment },
                    shortShotRange1: { cost: shortShotRange1Cost, requiredSpecializationInvestment: shortShotRange1RequiredSpecializationInvestment },
                    shortShotRange2: { cost: shortShotRange2Cost, requiredSpecializationInvestment: shortShotRange2RequiredSpecializationInvestment },
                    shortShotRange3: { cost: shortShotRange3Cost, requiredSpecializationInvestment: shortShotRange3RequiredSpecializationInvestment },
                    longShotDamage1: { cost: longShotDamage1Cost, requiredSpecializationInvestment: longShotDamage1RequiredSpecializationInvestment },
                    longShotDamage2: { cost: longShotDamage2Cost, requiredSpecializationInvestment: longShotDamage2RequiredSpecializationInvestment },
                    longShotDamage3: { cost: longShotDamage3Cost, requiredSpecializationInvestment: longShotDamage3RequiredSpecializationInvestment },
                    powerShotDamage1: { cost: powerShotDamage1Cost, requiredSpecializationInvestment: powerShotDamage1RequiredSpecializationInvestment },
                    powerShotDamage2: { cost: powerShotDamage2Cost, requiredSpecializationInvestment: powerShotDamage2RequiredSpecializationInvestment },
                    powerShotDamage3: { cost: powerShotDamage3Cost, requiredSpecializationInvestment: powerShotDamage3RequiredSpecializationInvestment },
                    snipersEye1: { cost: snipersEye1Cost, requiredSpecializationInvestment: snipersEye1RequiredSpecializationInvestment },
                    snipersEye2: { cost: snipersEye2Cost, requiredSpecializationInvestment: snipersEye2RequiredSpecializationInvestment },
                    snipersEye3: { cost: snipersEye3Cost, requiredSpecializationInvestment: snipersEye3RequiredSpecializationInvestment },
                    zoomedScope1: { cost: zoomedScope1Cost, requiredSpecializationInvestment: zoomedScope1RequiredSpecializationInvestment },
                    zoomedScope2: { cost: zoomedScope2Cost, requiredSpecializationInvestment: zoomedScope2RequiredSpecializationInvestment },
                    zoomedScope3: { cost: zoomedScope3Cost, requiredSpecializationInvestment: zoomedScope3RequiredSpecializationInvestment },
                },
                mauler: {
                    blooddance: { cost: blooddanceCost, requiredSpecializationInvestment: blooddanceRequiredSpecializationInvestment },
                    blooddanceBoost1: { cost: blooddanceBoost1Cost, requiredSpecializationInvestment: blooddanceBoost1RequiredSpecializationInvestment },
                    blooddanceBoost2: { cost: blooddanceBoost2Cost, requiredSpecializationInvestment: blooddanceBoost2RequiredSpecializationInvestment },
                    blooddanceAntidecay1: { cost: blooddanceAntidecay1Cost, requiredSpecializationInvestment: blooddanceAntidecay1RequiredSpecializationInvestment },
                    blooddanceAntidecay2: { cost: blooddanceAntidecay2Cost, requiredSpecializationInvestment: blooddanceAntidecay2RequiredSpecializationInvestment },
                    sacrificialOffering: { cost: sacrificialOfferingCost, requiredSpecializationInvestment: sacrificialOfferingRequiredSpecializationInvestment },
                    sacrificialOfferingKillBonus1: { cost: sacrificialOfferingKillBonus1Cost, requiredSpecializationInvestment: sacrificialOfferingKillBonus1RequiredSpecializationInvestment },
                    sacrificialOfferingKillBonus2: { cost: sacrificialOfferingKillBonus2Cost, requiredSpecializationInvestment: sacrificialOfferingKillBonus2RequiredSpecializationInvestment },
                    sacrificialOfferingKillDelay1: { cost: sacrificialOfferingKillDelay1Cost, requiredSpecializationInvestment: sacrificialOfferingKillDelay1RequiredSpecializationInvestment },
                    sacrificialOfferingKillDelay2: { cost: sacrificialOfferingKillDelay2Cost, requiredSpecializationInvestment: sacrificialOfferingKillDelay2RequiredSpecializationInvestment },
                    empoweredStrikes: { cost: empoweredStrikesCost, requiredSpecializationInvestment: empoweredStrikesRequiredSpecializationInvestment },
                    empoweredStrikesPotency1: { cost: empoweredStrikesPotency1Cost, requiredSpecializationInvestment: empoweredStrikesPotency1RequiredSpecializationInvestment },
                    empoweredStrikesPotency2: { cost: empoweredStrikesPotency2Cost, requiredSpecializationInvestment: empoweredStrikesPotency2RequiredSpecializationInvestment },
                    blessedPrecision: { cost: blessedPrecisionCost, requiredSpecializationInvestment: blessedPrecisionRequiredSpecializationInvestment },
                    blessedPrecisionCritDamage1: { cost: blessedPrecisionCritDamage1Cost, requiredSpecializationInvestment: blessedPrecisionCritDamage1RequiredSpecializationInvestment },
                    blessedPrecisionCritDamage2: { cost: blessedPrecisionCritDamage2Cost, requiredSpecializationInvestment: blessedPrecisionCritDamage2RequiredSpecializationInvestment },
                    blessedPrecisionCritDefense1: { cost: blessedPrecisionCritDefense1Cost, requiredSpecializationInvestment: blessedPrecisionCritDefense1RequiredSpecializationInvestment },
                    blessedPrecisionCritDefense2: { cost: blessedPrecisionCritDefense2Cost, requiredSpecializationInvestment: blessedPrecisionCritDefense2RequiredSpecializationInvestment },
                    blessedPrecisionCritChance1: { cost: blessedPrecisionCritChance1Cost, requiredSpecializationInvestment: blessedPrecisionCritChance1RequiredSpecializationInvestment },
                    blessedPrecisionCritChance2: { cost: blessedPrecisionCritChance2Cost, requiredSpecializationInvestment: blessedPrecisionCritChance2RequiredSpecializationInvestment },
                    blessedPrecisionDefenseChance1: { cost: blessedPrecisionDefenseChance1Cost, requiredSpecializationInvestment: blessedPrecisionDefenseChance1RequiredSpecializationInvestment },
                    blessedPrecisionDefenseChance2: { cost: blessedPrecisionDefenseChance2Cost, requiredSpecializationInvestment: blessedPrecisionDefenseChance2RequiredSpecializationInvestment },
                    flurryOfBlows: { cost: flurryOfBlowsCost, requiredSpecializationInvestment: flurryOfBlowsRequiredSpecializationInvestment },
                    flurryOfBlowsAttacks1: { cost: flurryOfBlowsAttacks1Cost, requiredSpecializationInvestment: flurryOfBlowsAttacks1RequiredSpecializationInvestment },
                    flurryOfBlowsAttacks2: { cost: flurryOfBlowsAttacks2Cost, requiredSpecializationInvestment: flurryOfBlowsAttacks2RequiredSpecializationInvestment },
                    flurryOfBlowsCost1: { cost: flurryOfBlowsCost1Cost, requiredSpecializationInvestment: flurryOfBlowsCost1RequiredSpecializationInvestment },
                    flurryOfBlowsCost2: { cost: flurryOfBlowsCost2Cost, requiredSpecializationInvestment: flurryOfBlowsCost2RequiredSpecializationInvestment },
                    cripplingBlow: { cost: cripplingBlowCost, requiredSpecializationInvestment: cripplingBlowRequiredSpecializationInvestment },
                    cripplingBlowDuration1: { cost: cripplingBlowDuration1Cost, requiredSpecializationInvestment: cripplingBlowDuration1RequiredSpecializationInvestment },
                    cripplingBlowDuration2: { cost: cripplingBlowDuration2Cost, requiredSpecializationInvestment: cripplingBlowDuration2RequiredSpecializationInvestment },
                    cripplingBlowDamage1: { cost: cripplingBlowDamage1Cost, requiredSpecializationInvestment: cripplingBlowDamage1RequiredSpecializationInvestment },
                    cripplingBlowDamage2: { cost: cripplingBlowDamage2Cost, requiredSpecializationInvestment: cripplingBlowDamage2RequiredSpecializationInvestment },
                    cripplingBlowCost1: { cost: cripplingBlowCost1Cost, requiredSpecializationInvestment: cripplingBlowCost1RequiredSpecializationInvestment },
                    cripplingBlowCost2: { cost: cripplingBlowCost2Cost, requiredSpecializationInvestment: cripplingBlowCost2RequiredSpecializationInvestment },
                    vampiricBlow: { cost: vampiricBlowCost, requiredSpecializationInvestment: vampiricBlowRequiredSpecializationInvestment },
                    vampiricBlowDuration1: { cost: vampiricBlowDuration1Cost, requiredSpecializationInvestment: vampiricBlowDuration1RequiredSpecializationInvestment },
                    vampiricBlowDuration2: { cost: vampiricBlowDuration2Cost, requiredSpecializationInvestment: vampiricBlowDuration2RequiredSpecializationInvestment },
                    vampiricBlowHealing1: { cost: vampiricBlowHealing1Cost, requiredSpecializationInvestment: vampiricBlowHealing1RequiredSpecializationInvestment },
                    vampiricBlowHealing2: { cost: vampiricBlowHealing2Cost, requiredSpecializationInvestment: vampiricBlowHealing2RequiredSpecializationInvestment },
                    vampiricBlowCost1: { cost: vampiricBlowCost1Cost, requiredSpecializationInvestment: vampiricBlowCost1RequiredSpecializationInvestment },
                    vampiricBlowCost2: { cost: vampiricBlowCost2Cost, requiredSpecializationInvestment: vampiricBlowCost2RequiredSpecializationInvestment },
                    chainsOfKronos: { cost: chainsOfKronosCost, requiredSpecializationInvestment: chainsOfKronosRequiredSpecializationInvestment },
                    chainsOfKronosDuration1: { cost: chainsOfKronosDuration1Cost, requiredSpecializationInvestment: chainsOfKronosDuration1RequiredSpecializationInvestment },
                    chainsOfKronosDuration2: { cost: chainsOfKronosDuration2Cost, requiredSpecializationInvestment: chainsOfKronosDuration2RequiredSpecializationInvestment },
                    chainsOfKronosDamageDeferred1: { cost: chainsOfKronosDamageDeferred1Cost, requiredSpecializationInvestment: chainsOfKronosDamageDeferred1RequiredSpecializationInvestment },
                    chainsOfKronosDamageDeferred2: { cost: chainsOfKronosDamageDeferred2Cost, requiredSpecializationInvestment: chainsOfKronosDamageDeferred2RequiredSpecializationInvestment },
                    chainsOfKronosDamageNegated1: { cost: chainsOfKronosDamageNegated1Cost, requiredSpecializationInvestment: chainsOfKronosDamageNegated1RequiredSpecializationInvestment },
                    chainsOfKronosDamageNegated2: { cost: chainsOfKronosDamageNegated2Cost, requiredSpecializationInvestment: chainsOfKronosDamageNegated2RequiredSpecializationInvestment },
                    chainsOfKronosCost1: { cost: chainsOfKronosCost1Cost, requiredSpecializationInvestment: chainsOfKronosCost1RequiredSpecializationInvestment },
                    chainsOfKronosCost2: { cost: chainsOfKronosCost2Cost, requiredSpecializationInvestment: chainsOfKronosCost2RequiredSpecializationInvestment },
                    closePursuit: { cost: closePursuitCost, requiredSpecializationInvestment: closePursuitRequiredSpecializationInvestment },
                    closePursuitDuration1: { cost: closePursuitDuration1Cost, requiredSpecializationInvestment: closePursuitDuration1RequiredSpecializationInvestment },
                    closePursuitDuration2: { cost: closePursuitDuration2Cost, requiredSpecializationInvestment: closePursuitDuration2RequiredSpecializationInvestment },
                    closePursuitMoves1: { cost: closePursuitMoves1Cost, requiredSpecializationInvestment: closePursuitMoves1RequiredSpecializationInvestment },
                    closePursuitMoves2: { cost: closePursuitMoves2Cost, requiredSpecializationInvestment: closePursuitMoves2RequiredSpecializationInvestment },
                    closePursuitCost1: { cost: closePursuitCost1Cost, requiredSpecializationInvestment: closePursuitCost1RequiredSpecializationInvestment },
                    closePursuitCost2: { cost: closePursuitCost2Cost, requiredSpecializationInvestment: closePursuitCost2RequiredSpecializationInvestment },
                    continueTheChain: { cost: continueTheChainCost, requiredSpecializationInvestment: continueTheChainRequiredSpecializationInvestment },
                    continueTheChainMoves1: { cost: continueTheChainMoves1Cost, requiredSpecializationInvestment: continueTheChainMoves1RequiredSpecializationInvestment },
                    continueTheChainMoves2: { cost: continueTheChainMoves2Cost, requiredSpecializationInvestment: continueTheChainMoves2RequiredSpecializationInvestment },
                    continueTheChainCost1: { cost: continueTheChainCost1Cost, requiredSpecializationInvestment: continueTheChainCost1RequiredSpecializationInvestment },
                    continueTheChainCost2: { cost: continueTheChainCost2Cost, requiredSpecializationInvestment: continueTheChainCost2RequiredSpecializationInvestment },
                    psycheSense: { cost: psycheSenseCost, requiredSpecializationInvestment: psycheSenseRequiredSpecializationInvestment },
                    psycheSenseDuration1: { cost: psycheSenseDuration1Cost, requiredSpecializationInvestment: psycheSenseDuration1RequiredSpecializationInvestment },
                    psycheSenseDuration2: { cost: psycheSenseDuration2Cost, requiredSpecializationInvestment: psycheSenseDuration2RequiredSpecializationInvestment },
                    psycheSenseRange1: { cost: psycheSenseRange1Cost, requiredSpecializationInvestment: psycheSenseRange1RequiredSpecializationInvestment },
                    psycheSenseRange2: { cost: psycheSenseRange2Cost, requiredSpecializationInvestment: psycheSenseRange2RequiredSpecializationInvestment },
                    psycheSenseCost1: { cost: psycheSenseCost1Cost, requiredSpecializationInvestment: psycheSenseCost1RequiredSpecializationInvestment },
                    psycheSenseCost2: { cost: psycheSenseCost2Cost, requiredSpecializationInvestment: psycheSenseCost2RequiredSpecializationInvestment },
                    meleeDamage1: { cost: meleeDamage1Cost, requiredSpecializationInvestment: meleeDamage1RequiredSpecializationInvestment },
                    meleeDamage2: { cost: meleeDamage2Cost, requiredSpecializationInvestment: meleeDamage2RequiredSpecializationInvestment },
                    meleeDamage3: { cost: meleeDamage3Cost, requiredSpecializationInvestment: meleeDamage3RequiredSpecializationInvestment },
                    critDamage1: { cost: critDamage1Cost, requiredSpecializationInvestment: critDamage1RequiredSpecializationInvestment },
                    critDamage2: { cost: critDamage2Cost, requiredSpecializationInvestment: critDamage2RequiredSpecializationInvestment },
                    critDamage3: { cost: critDamage3Cost, requiredSpecializationInvestment: critDamage3RequiredSpecializationInvestment },
                    critDefenseDamageNegation1: { cost: critDefenseDamageNegation1Cost, requiredSpecializationInvestment: critDefenseDamageNegation1RequiredSpecializationInvestment },
                    critDefenseDamageNegation2: { cost: critDefenseDamageNegation2Cost, requiredSpecializationInvestment: critDefenseDamageNegation2RequiredSpecializationInvestment },
                    critDefenseDamageNegation3: { cost: critDefenseDamageNegation3Cost, requiredSpecializationInvestment: critDefenseDamageNegation3RequiredSpecializationInvestment },
                    endlessResolve1: { cost: endlessResolve1Cost, requiredSpecializationInvestment: endlessResolve1RequiredSpecializationInvestment },
                    endlessResolve2: { cost: endlessResolve2Cost, requiredSpecializationInvestment: endlessResolve2RequiredSpecializationInvestment },
                    endlessResolve3: { cost: endlessResolve3Cost, requiredSpecializationInvestment: endlessResolve3RequiredSpecializationInvestment },
                    everflowingStrength1: { cost: everflowingStrength1Cost, requiredSpecializationInvestment: everflowingStrength1RequiredSpecializationInvestment },
                    everflowingStrength2: { cost: everflowingStrength2Cost, requiredSpecializationInvestment: everflowingStrength2RequiredSpecializationInvestment },
                    everflowingStrength3: { cost: everflowingStrength3Cost, requiredSpecializationInvestment: everflowingStrength3RequiredSpecializationInvestment },
                },
                caster: {
                    castersMomentum: { cost: castersMomentumCost, requiredSpecializationInvestment: castersMomentumRequiredSpecializationInvestment },
                    quickCasting: { cost: quickCastingCost, requiredSpecializationInvestment: quickCastingRequiredSpecializationInvestment },
                    quickCastingMoreSpells: { cost: quickCastingMoreSpellsCost, requiredSpecializationInvestment: quickCastingMoreSpellsRequiredSpecializationInvestment },
                    quickCastingSpellCharge1: { cost: quickCastingSpellCharge1Cost, requiredSpecializationInvestment: quickCastingSpellCharge1RequiredSpecializationInvestment },
                    quickCastingSpellCharge2: { cost: quickCastingSpellCharge2Cost, requiredSpecializationInvestment: quickCastingSpellCharge2RequiredSpecializationInvestment },
                    extractMagic: { cost: extractMagicCost, requiredSpecializationInvestment: extractMagicRequiredSpecializationInvestment },
                    extractMagicCapacity1: { cost: extractMagicCapacity1Cost, requiredSpecializationInvestment: extractMagicCapacity1RequiredSpecializationInvestment },
                    extractMagicCapacity2: { cost: extractMagicCapacity2Cost, requiredSpecializationInvestment: extractMagicCapacity2RequiredSpecializationInvestment },
                    extractMagicCapacity3: { cost: extractMagicCapacity3Cost, requiredSpecializationInvestment: extractMagicCapacity3RequiredSpecializationInvestment },
                    extractMagicTrap1: { cost: extractMagicTrap1Cost, requiredSpecializationInvestment: extractMagicTrap1RequiredSpecializationInvestment },
                    extractMagicTrapPotency1: { cost: extractMagicTrapPotency1Cost, requiredSpecializationInvestment: extractMagicTrapPotency1RequiredSpecializationInvestment },
                    extractMagicTrapPotency2: { cost: extractMagicTrapPotency2Cost, requiredSpecializationInvestment: extractMagicTrapPotency2RequiredSpecializationInvestment },
                    extractMagicDisplacement: { cost: extractMagicDisplacementCost, requiredSpecializationInvestment: extractMagicDisplacementRequiredSpecializationInvestment },
                    extractMagicDisplacementPotency1: { cost: extractMagicDisplacementPotency1Cost, requiredSpecializationInvestment: extractMagicDisplacementPotency1RequiredSpecializationInvestment },
                    extractMagicDisplacementPotency2: { cost: extractMagicDisplacementPotency2Cost, requiredSpecializationInvestment: extractMagicDisplacementPotency2RequiredSpecializationInvestment },
                    extractMagicDamageCharge1: { cost: extractMagicDamageCharge1Cost, requiredSpecializationInvestment: extractMagicDamageCharge1RequiredSpecializationInvestment },
                    extractMagicDamageCharge2: { cost: extractMagicDamageCharge2Cost, requiredSpecializationInvestment: extractMagicDamageCharge2RequiredSpecializationInvestment },
                    extractMagicDamageCharge3: { cost: extractMagicDamageCharge3Cost, requiredSpecializationInvestment: extractMagicDamageCharge3RequiredSpecializationInvestment },
                    empoweringFlames: { cost: empoweringFlamesCost, requiredSpecializationInvestment: empoweringFlamesRequiredSpecializationInvestment },
                    empoweringFlamesDamage1: { cost: empoweringFlamesDamage1Cost, requiredSpecializationInvestment: empoweringFlamesDamage1RequiredSpecializationInvestment },
                    empoweringFlamesDamage2: { cost: empoweringFlamesDamage2Cost, requiredSpecializationInvestment: empoweringFlamesDamage2RequiredSpecializationInvestment },
                    empoweringFlamesRange1: { cost: empoweringFlamesRange1Cost, requiredSpecializationInvestment: empoweringFlamesRange1RequiredSpecializationInvestment },
                    empoweringFlamesRange2: { cost: empoweringFlamesRange2Cost, requiredSpecializationInvestment: empoweringFlamesRange2RequiredSpecializationInvestment },
                    empoweringFlamesDuration1: { cost: empoweringFlamesDuration1Cost, requiredSpecializationInvestment: empoweringFlamesDuration1RequiredSpecializationInvestment },
                    empoweringFlamesDuration2: { cost: empoweringFlamesDuration2Cost, requiredSpecializationInvestment: empoweringFlamesDuration2RequiredSpecializationInvestment },
                    healingRunes: { cost: healingRunesCost, requiredSpecializationInvestment: healingRunesRequiredSpecializationInvestment },
                    healingRunesRegen1: { cost: healingRunesRegen1Cost, requiredSpecializationInvestment: healingRunesRegen1RequiredSpecializationInvestment },
                    healingRunesRegen2: { cost: healingRunesRegen2Cost, requiredSpecializationInvestment: healingRunesRegen2RequiredSpecializationInvestment },
                    healingRunesRange1: { cost: healingRunesRange1Cost, requiredSpecializationInvestment: healingRunesRange1RequiredSpecializationInvestment },
                    healingRunesRange2: { cost: healingRunesRange2Cost, requiredSpecializationInvestment: healingRunesRange2RequiredSpecializationInvestment },
                    healingRunesDuration1: { cost: healingRunesDuration1Cost, requiredSpecializationInvestment: healingRunesDuration1RequiredSpecializationInvestment },
                    healingRunesDuration2: { cost: healingRunesDuration2Cost, requiredSpecializationInvestment: healingRunesDuration2RequiredSpecializationInvestment },
                    swiftStep: { cost: swiftStepCost, requiredSpecializationInvestment: swiftStepRequiredSpecializationInvestment },
                    swiftStepRange1: { cost: swiftStepRange1Cost, requiredSpecializationInvestment: swiftStepRange1RequiredSpecializationInvestment },
                    swiftStepRange2: { cost: swiftStepRange2Cost, requiredSpecializationInvestment: swiftStepRange2RequiredSpecializationInvestment },
                    swiftStepDuration1: { cost: swiftStepDuration1Cost, requiredSpecializationInvestment: swiftStepDuration1RequiredSpecializationInvestment },
                    swiftStepDuration2: { cost: swiftStepDuration2Cost, requiredSpecializationInvestment: swiftStepDuration2RequiredSpecializationInvestment },
                    runeOfVulnerabilityTraps: { cost: runeOfVulnerabilityTrapsCost, requiredSpecializationInvestment: runeOfVulnerabilityTrapsRequiredSpecializationInvestment },
                    runeOfVulnerabilityTrapsPotency1: { cost: runeOfVulnerabilityTrapsPotency1Cost, requiredSpecializationInvestment: runeOfVulnerabilityTrapsPotency1RequiredSpecializationInvestment },
                    runeOfVulnerabilityTrapsPotency2: { cost: runeOfVulnerabilityTrapsPotency2Cost, requiredSpecializationInvestment: runeOfVulnerabilityTrapsPotency2RequiredSpecializationInvestment },
                    runeOfVulnerabilityTrapsDuration1: { cost: runeOfVulnerabilityTrapsDuration1Cost, requiredSpecializationInvestment: runeOfVulnerabilityTrapsDuration1RequiredSpecializationInvestment },
                    runeOfVulnerabilityTrapsDuration2: { cost: runeOfVulnerabilityTrapsDuration2Cost, requiredSpecializationInvestment: runeOfVulnerabilityTrapsDuration2RequiredSpecializationInvestment },
                    runeOfVulnerabilityHellfire: { cost: runeOfVulnerabilityHellfireCost, requiredSpecializationInvestment: runeOfVulnerabilityHellfireRequiredSpecializationInvestment },
                    runeOfVulnerabilityHellfirePotency1: { cost: runeOfVulnerabilityHellfirePotency1Cost, requiredSpecializationInvestment: runeOfVulnerabilityHellfirePotency1RequiredSpecializationInvestment },
                    runeOfVulnerabilityHellfirePotency2: { cost: runeOfVulnerabilityHellfirePotency2Cost, requiredSpecializationInvestment: runeOfVulnerabilityHellfirePotency2RequiredSpecializationInvestment },
                    runeOfVulnerabilityHellfireDuration1: { cost: runeOfVulnerabilityHellfireDuration1Cost, requiredSpecializationInvestment: runeOfVulnerabilityHellfireDuration1RequiredSpecializationInvestment },
                    runeOfVulnerabilityHellfireDuration2: { cost: runeOfVulnerabilityHellfireDuration2Cost, requiredSpecializationInvestment: runeOfVulnerabilityHellfireDuration2RequiredSpecializationInvestment },
                    runeOfVulnerabilityDisplacement: { cost: runeOfVulnerabilityDisplacementCost, requiredSpecializationInvestment: runeOfVulnerabilityDisplacementRequiredSpecializationInvestment },
                    runeOfVulnerabilityDisplacementPotency1: { cost: runeOfVulnerabilityDisplacementPotency1Cost, requiredSpecializationInvestment: runeOfVulnerabilityDisplacementPotency1RequiredSpecializationInvestment },
                    runeOfVulnerabilityDisplacementPotency2: { cost: runeOfVulnerabilityDisplacementPotency2Cost, requiredSpecializationInvestment: runeOfVulnerabilityDisplacementPotency2RequiredSpecializationInvestment },
                    runeOfVulnerabilityDisplacementDuration1: { cost: runeOfVulnerabilityDisplacementDuration1Cost, requiredSpecializationInvestment: runeOfVulnerabilityDisplacementDuration1RequiredSpecializationInvestment },
                    runeOfVulnerabilityDisplacementDuration2: { cost: runeOfVulnerabilityDisplacementDuration2Cost, requiredSpecializationInvestment: runeOfVulnerabilityDisplacementDuration2RequiredSpecializationInvestment },
                    runeOfBlindnessTraps: { cost: runeOfBlindnessTrapsCost, requiredSpecializationInvestment: runeOfBlindnessTrapsRequiredSpecializationInvestment },
                    runeOfBlindnessTrapsPotency1: { cost: runeOfBlindnessTrapsPotency1Cost, requiredSpecializationInvestment: runeOfBlindnessTrapsPotency1RequiredSpecializationInvestment },
                    runeOfBlindnessTrapsPotency2: { cost: runeOfBlindnessTrapsPotency2Cost, requiredSpecializationInvestment: runeOfBlindnessTrapsPotency2RequiredSpecializationInvestment },
                    runeOfBlindnessTrapsDuration1: { cost: runeOfBlindnessTrapsDuration1Cost, requiredSpecializationInvestment: runeOfBlindnessTrapsDuration1RequiredSpecializationInvestment },
                    runeOfBlindnessTrapsDuration2: { cost: runeOfBlindnessTrapsDuration2Cost, requiredSpecializationInvestment: runeOfBlindnessTrapsDuration2RequiredSpecializationInvestment },
                    runeOfBlindnessHellfire: { cost: runeOfBlindnessHellfireCost, requiredSpecializationInvestment: runeOfBlindnessHellfireRequiredSpecializationInvestment },
                    runeOfBlindnessHellfirePotency1: { cost: runeOfBlindnessHellfirePotency1Cost, requiredSpecializationInvestment: runeOfBlindnessHellfirePotency1RequiredSpecializationInvestment },
                    runeOfBlindnessHellfirePotency2: { cost: runeOfBlindnessHellfirePotency2Cost, requiredSpecializationInvestment: runeOfBlindnessHellfirePotency2RequiredSpecializationInvestment },
                    runeOfBlindnessHellfireDuration1: { cost: runeOfBlindnessHellfireDuration1Cost, requiredSpecializationInvestment: runeOfBlindnessHellfireDuration1RequiredSpecializationInvestment },
                    runeOfBlindnessHellfireDuration2: { cost: runeOfBlindnessHellfireDuration2Cost, requiredSpecializationInvestment: runeOfBlindnessHellfireDuration2RequiredSpecializationInvestment },
                    runeOfBlindnessDisplacement: { cost: runeOfBlindnessDisplacementCost, requiredSpecializationInvestment: runeOfBlindnessDisplacementRequiredSpecializationInvestment },
                    runeOfBlindnessDisplacementPotency1: { cost: runeOfBlindnessDisplacementPotency1Cost, requiredSpecializationInvestment: runeOfBlindnessDisplacementPotency1RequiredSpecializationInvestment },
                    runeOfBlindnessDisplacementPotency2: { cost: runeOfBlindnessDisplacementPotency2Cost, requiredSpecializationInvestment: runeOfBlindnessDisplacementPotency2RequiredSpecializationInvestment },
                    runeOfBlindnessDisplacementDuration1: { cost: runeOfBlindnessDisplacementDuration1Cost, requiredSpecializationInvestment: runeOfBlindnessDisplacementDuration1RequiredSpecializationInvestment },
                    runeOfBlindnessDisplacementDuration2: { cost: runeOfBlindnessDisplacementDuration2Cost, requiredSpecializationInvestment: runeOfBlindnessDisplacementDuration2RequiredSpecializationInvestment },
                    runeOfWeaknessTraps: { cost: runeOfWeaknessTrapsCost, requiredSpecializationInvestment: runeOfWeaknessTrapsRequiredSpecializationInvestment },
                    runeOfWeaknessTrapsPotency1: { cost: runeOfWeaknessTrapsPotency1Cost, requiredSpecializationInvestment: runeOfWeaknessTrapsPotency1RequiredSpecializationInvestment },
                    runeOfWeaknessTrapsPotency2: { cost: runeOfWeaknessTrapsPotency2Cost, requiredSpecializationInvestment: runeOfWeaknessTrapsPotency2RequiredSpecializationInvestment },
                    runeOfWeaknessTrapsDuration1: { cost: runeOfWeaknessTrapsDuration1Cost, requiredSpecializationInvestment: runeOfWeaknessTrapsDuration1RequiredSpecializationInvestment },
                    runeOfWeaknessTrapsDuration2: { cost: runeOfWeaknessTrapsDuration2Cost, requiredSpecializationInvestment: runeOfWeaknessTrapsDuration2RequiredSpecializationInvestment },
                    runeOfWeaknessHellfire: { cost: runeOfWeaknessHellfireCost, requiredSpecializationInvestment: runeOfWeaknessHellfireRequiredSpecializationInvestment },
                    runeOfWeaknessHellfirePotency1: { cost: runeOfWeaknessHellfirePotency1Cost, requiredSpecializationInvestment: runeOfWeaknessHellfirePotency1RequiredSpecializationInvestment },
                    runeOfWeaknessHellfirePotency2: { cost: runeOfWeaknessHellfirePotency2Cost, requiredSpecializationInvestment: runeOfWeaknessHellfirePotency2RequiredSpecializationInvestment },
                    runeOfWeaknessHellfireDuration1: { cost: runeOfWeaknessHellfireDuration1Cost, requiredSpecializationInvestment: runeOfWeaknessHellfireDuration1RequiredSpecializationInvestment },
                    runeOfWeaknessHellfireDuration2: { cost: runeOfWeaknessHellfireDuration2Cost, requiredSpecializationInvestment: runeOfWeaknessHellfireDuration2RequiredSpecializationInvestment },
                    runeOfWeaknessDisplacement: { cost: runeOfWeaknessDisplacementCost, requiredSpecializationInvestment: runeOfWeaknessDisplacementRequiredSpecializationInvestment },
                    runeOfWeaknessDisplacementPotency1: { cost: runeOfWeaknessDisplacementPotency1Cost, requiredSpecializationInvestment: runeOfWeaknessDisplacementPotency1RequiredSpecializationInvestment },
                    runeOfWeaknessDisplacementPotency2: { cost: runeOfWeaknessDisplacementPotency2Cost, requiredSpecializationInvestment: runeOfWeaknessDisplacementPotency2RequiredSpecializationInvestment },
                    runeOfWeaknessDisplacementDuration1: { cost: runeOfWeaknessDisplacementDuration1Cost, requiredSpecializationInvestment: runeOfWeaknessDisplacementDuration1RequiredSpecializationInvestment },
                    runeOfWeaknessDisplacementDuration2: { cost: runeOfWeaknessDisplacementDuration2Cost, requiredSpecializationInvestment: runeOfWeaknessDisplacementDuration2RequiredSpecializationInvestment },
                    disorientingFlames: { cost: disorientingFlamesCost, requiredSpecializationInvestment: disorientingFlamesRequiredSpecializationInvestment },
                    disorientingFlamesDuration1: { cost: disorientingFlamesDuration1Cost, requiredSpecializationInvestment: disorientingFlamesDuration1RequiredSpecializationInvestment },
                    disorientingFlamesDuration2: { cost: disorientingFlamesDuration2Cost, requiredSpecializationInvestment: disorientingFlamesDuration2RequiredSpecializationInvestment },
                    drainingChains: { cost: drainingChainsCost, requiredSpecializationInvestment: drainingChainsRequiredSpecializationInvestment },
                    drainingChainsPotency1: { cost: drainingChainsPotency1Cost, requiredSpecializationInvestment: drainingChainsPotency1RequiredSpecializationInvestment },
                    drainingChainsPotency2: { cost: drainingChainsPotency2Cost, requiredSpecializationInvestment: drainingChainsPotency2RequiredSpecializationInvestment },
                    drainingChainsSteal1: { cost: drainingChainsSteal1Cost, requiredSpecializationInvestment: drainingChainsSteal1RequiredSpecializationInvestment },
                    drainingChainsSteal2: { cost: drainingChainsSteal2Cost, requiredSpecializationInvestment: drainingChainsSteal2RequiredSpecializationInvestment },
                    displacementDebt: { cost: displacementDebtCost, requiredSpecializationInvestment: displacementDebtRequiredSpecializationInvestment },
                    displacementDebtPrimaryAbility: { cost: displacementDebtPrimaryAbilityCost, requiredSpecializationInvestment: displacementDebtPrimaryAbilityRequiredSpecializationInvestment },
                    displacementDebtDuration1: { cost: displacementDebtDuration1Cost, requiredSpecializationInvestment: displacementDebtDuration1RequiredSpecializationInvestment },
                    displacementDebtDuration2: { cost: displacementDebtDuration2Cost, requiredSpecializationInvestment: displacementDebtDuration2RequiredSpecializationInvestment },
                    lingeringFlames: { cost: lingeringFlamesCost, requiredSpecializationInvestment: lingeringFlamesRequiredSpecializationInvestment },
                    lingeringFlamesPotency1: { cost: lingeringFlamesPotency1Cost, requiredSpecializationInvestment: lingeringFlamesPotency1RequiredSpecializationInvestment },
                    lingeringFlamesPotency2: { cost: lingeringFlamesPotency2Cost, requiredSpecializationInvestment: lingeringFlamesPotency2RequiredSpecializationInvestment },
                    lingeringFlamesDuration1: { cost: lingeringFlamesDuration1Cost, requiredSpecializationInvestment: lingeringFlamesDuration1RequiredSpecializationInvestment },
                    lingeringFlamesDuration2: { cost: lingeringFlamesDuration2Cost, requiredSpecializationInvestment: lingeringFlamesDuration2RequiredSpecializationInvestment },
                    warpFriction: { cost: warpFrictionCost, requiredSpecializationInvestment: warpFrictionRequiredSpecializationInvestment },
                    warpFrictionPotency1: { cost: warpFrictionPotency1Cost, requiredSpecializationInvestment: warpFrictionPotency1RequiredSpecializationInvestment },
                    warpFrictionPotency2: { cost: warpFrictionPotency2Cost, requiredSpecializationInvestment: warpFrictionPotency2RequiredSpecializationInvestment },
                    poisonedTraps: { cost: poisonedTrapsCost, requiredSpecializationInvestment: poisonedTrapsRequiredSpecializationInvestment },
                    poisonedTrapsPotency1: { cost: poisonedTrapsPotency1Cost, requiredSpecializationInvestment: poisonedTrapsPotency1RequiredSpecializationInvestment },
                    poisonedTrapsPotency2: { cost: poisonedTrapsPotency2Cost, requiredSpecializationInvestment: poisonedTrapsPotency2RequiredSpecializationInvestment },
                    hellfireDamage1: { cost: hellfireDamage1Cost, requiredSpecializationInvestment: hellfireDamage1RequiredSpecializationInvestment },
                    hellfireDamage2: { cost: hellfireDamage2Cost, requiredSpecializationInvestment: hellfireDamage2RequiredSpecializationInvestment },
                    hellfireDamage3: { cost: hellfireDamage3Cost, requiredSpecializationInvestment: hellfireDamage3RequiredSpecializationInvestment },
                    hellfireRange1: { cost: hellfireRange1Cost, requiredSpecializationInvestment: hellfireRange1RequiredSpecializationInvestment },
                    hellfireRange2: { cost: hellfireRange2Cost, requiredSpecializationInvestment: hellfireRange2RequiredSpecializationInvestment },
                    hellfireRange3: { cost: hellfireRange3Cost, requiredSpecializationInvestment: hellfireRange3RequiredSpecializationInvestment },
                    hellfireAoe1: { cost: hellfireAoe1Cost, requiredSpecializationInvestment: hellfireAoe1RequiredSpecializationInvestment },
                    hellfireAoe2: { cost: hellfireAoe2Cost, requiredSpecializationInvestment: hellfireAoe2RequiredSpecializationInvestment },
                    hellfireAoe3: { cost: hellfireAoe3Cost, requiredSpecializationInvestment: hellfireAoe3RequiredSpecializationInvestment },
                    hellfireDamageFalloff1: { cost: hellfireDamageFalloff1Cost, requiredSpecializationInvestment: hellfireDamageFalloff1RequiredSpecializationInvestment },
                    hellfireDamageFalloff2: { cost: hellfireDamageFalloff2Cost, requiredSpecializationInvestment: hellfireDamageFalloff2RequiredSpecializationInvestment },
                    hellfireDamageFalloff3: { cost: hellfireDamageFalloff3Cost, requiredSpecializationInvestment: hellfireDamageFalloff3RequiredSpecializationInvestment },
                    trapCount1: { cost: trapCount1Cost, requiredSpecializationInvestment: trapCount1RequiredSpecializationInvestment },
                    trapCount2: { cost: trapCount2Cost, requiredSpecializationInvestment: trapCount2RequiredSpecializationInvestment },
                    trapCount3: { cost: trapCount3Cost, requiredSpecializationInvestment: trapCount3RequiredSpecializationInvestment },
                    trapImmobilizePotency1: { cost: trapImmobilizePotency1Cost, requiredSpecializationInvestment: trapImmobilizePotency1RequiredSpecializationInvestment },
                    trapImmobilizePotency2: { cost: trapImmobilizePotency2Cost, requiredSpecializationInvestment: trapImmobilizePotency2RequiredSpecializationInvestment },
                    trapImmobilizePotency3: { cost: trapImmobilizePotency3Cost, requiredSpecializationInvestment: trapImmobilizePotency3RequiredSpecializationInvestment },
                    trapLifetime1: { cost: trapLifetime1Cost, requiredSpecializationInvestment: trapLifetime1RequiredSpecializationInvestment },
                    trapLifetime2: { cost: trapLifetime2Cost, requiredSpecializationInvestment: trapLifetime2RequiredSpecializationInvestment },
                    trapLifetime3: { cost: trapLifetime3Cost, requiredSpecializationInvestment: trapLifetime3RequiredSpecializationInvestment },
                    trapPlaceRange1: { cost: trapPlaceRange1Cost, requiredSpecializationInvestment: trapPlaceRange1RequiredSpecializationInvestment },
                    trapPlaceRange2: { cost: trapPlaceRange2Cost, requiredSpecializationInvestment: trapPlaceRange2RequiredSpecializationInvestment },
                    trapPlaceRange3: { cost: trapPlaceRange3Cost, requiredSpecializationInvestment: trapPlaceRange3RequiredSpecializationInvestment },
                    displacementRange1: { cost: displacementRange1Cost, requiredSpecializationInvestment: displacementRange1RequiredSpecializationInvestment },
                    displacementRange2: { cost: displacementRange2Cost, requiredSpecializationInvestment: displacementRange2RequiredSpecializationInvestment },
                    displacementRange3: { cost: displacementRange3Cost, requiredSpecializationInvestment: displacementRange3RequiredSpecializationInvestment },
                    displacementMoveDist1: { cost: displacementMoveDist1Cost, requiredSpecializationInvestment: displacementMoveDist1RequiredSpecializationInvestment },
                    displacementMoveDist2: { cost: displacementMoveDist2Cost, requiredSpecializationInvestment: displacementMoveDist2RequiredSpecializationInvestment },
                    displacementMoveDist3: { cost: displacementMoveDist3Cost, requiredSpecializationInvestment: displacementMoveDist3RequiredSpecializationInvestment },
                    maxSpellCharges1: { cost: maxSpellCharges1Cost, requiredSpecializationInvestment: maxSpellCharges1RequiredSpecializationInvestment },
                    maxSpellCharges2: { cost: maxSpellCharges2Cost, requiredSpecializationInvestment: maxSpellCharges2RequiredSpecializationInvestment },
                    maxSpellCharges3: { cost: maxSpellCharges3Cost, requiredSpecializationInvestment: maxSpellCharges3RequiredSpecializationInvestment },
                    ticksPerSpellCharge1: { cost: ticksPerSpellCharge1Cost, requiredSpecializationInvestment: ticksPerSpellCharge1RequiredSpecializationInvestment },
                    ticksPerSpellCharge2: { cost: ticksPerSpellCharge2Cost, requiredSpecializationInvestment: ticksPerSpellCharge2RequiredSpecializationInvestment },
                    ticksPerSpellCharge3: { cost: ticksPerSpellCharge3Cost, requiredSpecializationInvestment: ticksPerSpellCharge3RequiredSpecializationInvestment },
                },
            },
            upgradeConfig: {
                general: {
                    immobilizationResistance1TicksReduced,
                    immobilizationResistance2TicksReduced,
                    immobilizationResistance3TicksReduced,
                    minorHealthBoost1BonusHealth,
                    minorHealthBoost2BonusHealth,
                    minorHealthBoost3BonusHealth,
                    minorViewExpansion1ViewRadiusBonus,
                    minorViewExpansion2ViewRadiusBonus,
                    minorViewExpansion3ViewRadiusBonus,
                    minorViewEnhancedBoost1BoostedViewRadiusBonus,
                    minorViewEnhancedBoost2BoostedViewRadiusBonus,
                    minorViewEnhancedBoost3BoostedViewRadiusBonus,
                    minorRegenSpeed1BonusRegen,
                    minorRegenSpeed2BonusRegen,
                    minorRegenSpeed3BonusRegen,
                },
                stalker: {
                    feignDeathInvisibilityTicks,
                    feignDeathDuration1InvisibilityTicks,
                    feignDeathDuration2InvisibilityTicks,
                    feignDeathMove1ExtraMovesPerTick,
                    feignDeathMove2ExtraMovesPerTick,
                    cloakedInShadowIdleTicks,
                    cloakedInShadowFaster1IdleTicks,
                    cloakedInShadowFaster2IdleTicks,
                    scryingEyeRadius,
                    scryingEyeSelections,
                    scryingEyeRadius1Radius,
                    scryingEyeRadius2Radius,
                    scryingEyeSelections1Selections,
                    scryingEyeSelections2Selections,
                    burstFireShotsPerAttack,
                    burstFireExtraShots1ShotsPerAttack,
                    burstFireExtraShots2ShotsPerAttack,
                    cripplingShotDamageBonusPercent,
                    cripplingShotDurationTicks,
                    cripplingShotDamageBoost1DamageBonusPercent,
                    cripplingShotDamageBoost2DamageBonusPercent,
                    cripplingShotDamageDuration1DurationTicks,
                    cripplingShotDamageDuration2DurationTicks,
                    cripplingShotWeaknessDamagePenaltyPercent,
                    cripplingShotWeaknessDurationTicks,
                    cripplingShotWeaknessDuration1DurationTicks,
                    cripplingShotWeaknessDuration2DurationTicks,
                    cripplingShotWeaknessIntensity1DamagePenaltyPercent,
                    cripplingShotWeaknessIntensity2DamagePenaltyPercent,
                    cripplingShotBlindnessViewDistanceReduction,
                    cripplingShotBlindnessDurationTicks,
                    cripplingShotBlindnessDuration1DurationTicks,
                    cripplingShotBlindnessDuration2DurationTicks,
                    cripplingShotBlindnessIntensity1ViewDistanceReduction,
                    cripplingShotBlindnessIntensity2ViewDistanceReduction,
                    teleportingProjectileChargeCost,
                    teleportingProjectileArrivalTicks,
                    teleportingProjectileDurationTicks,
                    teleportingProjectileDamageMultiplier,
                    teleportingProjectileFasterTeleportArrivalTicks,
                    teleportingProjectileFasterTeleportDamageMultiplier,
                    teleportingProjectileSpellEfficiency1DurationTicks,
                    teleportingProjectileSpellEfficiency2DurationTicks,
                    teleportingProjectileTeleportEfficiency1DamageMultiplier,
                    teleportingProjectileTeleportEfficiency1InstantDamageMultiplier,
                    teleportingProjectileTeleportEfficiency2DamageMultiplier,
                    teleportingProjectileTeleportEfficiency2InstantDamageMultiplier,
                    artilleryCannonRadius,
                    artilleryCannonOuterDamagePercent,
                    artilleryCannonDamage1OuterDamagePercent,
                    artilleryCannonDamage2OuterDamagePercent,
                    artilleryCannonRange1Radius,
                    artilleryCannonRange1OuterDamagePercent,
                    artilleryCannonRange2Radius,
                    artilleryCannonRange2OuterDamagePercent,
                    divinatoryShotRevealTicks,
                    divinatoryShotDuration1RevealTicks,
                    divinatoryShotDuration2RevealTicks,
                    divinatoryShotRange1ViewRadius,
                    divinatoryShotRange2ViewRadius,
                    shortShotDamage1DamageBonus,
                    shortShotDamage2DamageBonus,
                    shortShotDamage3DamageBonus,
                    shortShotRange1RangeBonus,
                    shortShotRange2RangeBonus,
                    shortShotRange3RangeBonus,
                    longShotDamage1DamageBonus,
                    longShotDamage2DamageBonus,
                    longShotDamage3DamageBonus,
                    powerShotDamage1DamageBonus,
                    powerShotDamage2DamageBonus,
                    powerShotDamage3DamageBonus,
                    snipersEye1PassiveViewBonus,
                    snipersEye2PassiveViewBonus,
                    snipersEye3PassiveViewBonus,
                    zoomedScope1BoostViewBonus,
                    zoomedScope2BoostViewBonus,
                    zoomedScope3BoostViewBonus,
                },
                mauler: {
                    blooddanceMenosPerDamage,
                    blooddanceDecayPercent,
                    blooddanceBoost1MenosPerDamage,
                    blooddanceBoost2MenosPerDamage,
                    blooddanceAntidecay1DecayPercent,
                    blooddanceAntidecay2DecayPercent,
                    sacrificialOfferingKillBonusPercent,
                    sacrificialOfferingDecayDelayTicks,
                    sacrificialOfferingKillBonus1KillBonusPercent,
                    sacrificialOfferingKillBonus2KillBonusPercent,
                    sacrificialOfferingKillDelay1DecayDelayTicks,
                    sacrificialOfferingKillDelay2DecayDelayTicks,
                    empoweredStrikesDamagePercentPerMenos,
                    empoweredStrikesPotency1DamagePercentPerMenos,
                    empoweredStrikesPotency2DamagePercentPerMenos,
                    blessedPrecisionCritDamagePercentPerMenos,
                    blessedPrecisionCritDefensePercentPerMenos,
                    blessedPrecisionAttackTiltChancePercentPerMenos,
                    blessedPrecisionDefenseTiltChancePercentPerMenos,
                    blessedPrecisionCritDamage1CritDamagePercentPerMenos,
                    blessedPrecisionCritDamage2CritDamagePercentPerMenos,
                    blessedPrecisionCritDefense1CritDefensePercentPerMenos,
                    blessedPrecisionCritDefense2CritDefensePercentPerMenos,
                    blessedPrecisionCritChance1AttackTiltChancePercentPerMenos,
                    blessedPrecisionCritChance2AttackTiltChancePercentPerMenos,
                    blessedPrecisionDefenseChance1DefenseTiltChancePercentPerMenos,
                    blessedPrecisionDefenseChance2DefenseTiltChancePercentPerMenos,
                    flurryOfBlowsExtraAttacksPerTick,
                    flurryOfBlowsMenosCostPerAttack,
                    flurryOfBlowsAttacks1ExtraAttacksPerTick,
                    flurryOfBlowsAttacks2ExtraAttacksPerTick,
                    flurryOfBlowsCost1MenosCostPerAttack,
                    flurryOfBlowsCost2MenosCostPerAttack,
                    cripplingBlowDamageBonusPercent,
                    cripplingBlowDurationTicks,
                    cripplingBlowMenosCost,
                    cripplingBlowDuration1DurationTicks,
                    cripplingBlowDuration2DurationTicks,
                    cripplingBlowDamage1DamageBonusPercent,
                    cripplingBlowDamage2DamageBonusPercent,
                    cripplingBlowCost1MenosCost,
                    cripplingBlowCost2MenosCost,
                    vampiricBlowRegenFromDamagePercent,
                    vampiricBlowDurationTicks,
                    vampiricBlowMenosCost,
                    vampiricBlowDuration1DurationTicks,
                    vampiricBlowDuration2DurationTicks,
                    vampiricBlowHealing1RegenFromDamagePercent,
                    vampiricBlowHealing2RegenFromDamagePercent,
                    vampiricBlowCost1MenosCost,
                    vampiricBlowCost2MenosCost,
                    chainsOfKronosDamageDeferredPercent,
                    chainsOfKronosDelayTicks,
                    chainsOfKronosDeferredDamageNegatedPercent,
                    chainsOfKronosMenosCost,
                    chainsOfKronosDuration1DelayTicks,
                    chainsOfKronosDuration2DelayTicks,
                    chainsOfKronosDamageDeferred1DamageDeferredPercent,
                    chainsOfKronosDamageDeferred2DamageDeferredPercent,
                    chainsOfKronosDamageNegated1DeferredDamageNegatedPercent,
                    chainsOfKronosDamageNegated2DeferredDamageNegatedPercent,
                    chainsOfKronosCost1MenosCost,
                    chainsOfKronosCost2MenosCost,
                    closePursuitExtraMovesPerTick,
                    closePursuitDurationTicks,
                    closePursuitMenosCost,
                    closePursuitDuration1DurationTicks,
                    closePursuitDuration2DurationTicks,
                    closePursuitMoves1ExtraMovesPerTick,
                    closePursuitMoves2ExtraMovesPerTick,
                    closePursuitCost1MenosCost,
                    closePursuitCost2MenosCost,
                    continueTheChainExtraMoves,
                    continueTheChainMenosCost,
                    continueTheChainMoves1ExtraMoves,
                    continueTheChainMoves2ExtraMoves,
                    continueTheChainCost1MenosCost,
                    continueTheChainCost2MenosCost,
                    psycheSenseRange,
                    psycheSenseTrackingTicks,
                    psycheSenseMenosCost,
                    psycheSenseDuration1TrackingTicks,
                    psycheSenseDuration2TrackingTicks,
                    psycheSenseRange1Range,
                    psycheSenseRange2Range,
                    psycheSenseCost1MenosCost,
                    psycheSenseCost2MenosCost,
                    meleeDamage1DamageBonus,
                    meleeDamage2DamageBonus,
                    meleeDamage3DamageBonus,
                    critDamage1CritDamageBonusPercent,
                    critDamage2CritDamageBonusPercent,
                    critDamage3CritDamageBonusPercent,
                    critDefenseDamageNegation1CritDefenseReductionPercent,
                    critDefenseDamageNegation2CritDefenseReductionPercent,
                    critDefenseDamageNegation3CritDefenseReductionPercent,
                    endlessResolve1BonusHealth,
                    endlessResolve2BonusHealth,
                    endlessResolve3BonusHealth,
                    everflowingStrength1BonusRegen,
                    everflowingStrength2BonusRegen,
                    everflowingStrength3BonusRegen,
                },
                caster: {
                    castersMomentumFreeSpellsNextTick,
                    quickCastingExtraSpellsPerTick,
                    quickCastingMoreSpellsExtraSpellsPerTick,
                    quickCastingSpellCharge1ChargeTimerReductionTicks,
                    quickCastingSpellCharge2ChargeTimerReductionTicks,
                    extractMagicBatteryCapacityMaxHealthPercent,
                    extractMagicEnergyToChargeMaxHealthPercent,
                    extractMagicSpellDamageEnergyMultiplier,
                    extractMagicChargesRedeemedPerTick,
                    extractMagicCapacity1BatteryCapacityMaxHealthPercent,
                    extractMagicCapacity2BatteryCapacityMaxHealthPercent,
                    extractMagicCapacity3BatteryCapacityMaxHealthPercent,
                    extractMagicTrap1ChargeFromTrapMaxHealthPercent,
                    extractMagicTrapPotency1ChargeFromTrapMaxHealthPercent,
                    extractMagicTrapPotency2ChargeFromTrapMaxHealthPercent,
                    extractMagicDisplacementChargeFromDisplaceMaxHealthPercent,
                    extractMagicDisplacementPotency1ChargeFromDisplaceMaxHealthPercent,
                    extractMagicDisplacementPotency2ChargeFromDisplaceMaxHealthPercent,
                    extractMagicDamageCharge1SpellDamageEnergyMultiplier,
                    extractMagicDamageCharge2SpellDamageEnergyMultiplier,
                    extractMagicDamageCharge3SpellDamageEnergyMultiplier,
                    empoweringFlamesDamageBonusPercent,
                    empoweringFlamesRange,
                    empoweringFlamesDurationTicks,
                    empoweringFlamesDamage1DamageBonusPercent,
                    empoweringFlamesDamage2DamageBonusPercent,
                    empoweringFlamesRange1Range,
                    empoweringFlamesRange2Range,
                    empoweringFlamesDuration1DurationTicks,
                    empoweringFlamesDuration2DurationTicks,
                    healingRunesBonusRegenPerTick,
                    healingRunesRange,
                    healingRunesDurationTicks,
                    healingRunesRegen1BonusRegenPerTick,
                    healingRunesRegen2BonusRegenPerTick,
                    healingRunesRange1Range,
                    healingRunesRange2Range,
                    healingRunesDuration1DurationTicks,
                    healingRunesDuration2DurationTicks,
                    swiftStepExtraMovesPerTick,
                    swiftStepRange,
                    swiftStepDurationTicks,
                    swiftStepRange1Range,
                    swiftStepRange2Range,
                    swiftStepDuration1DurationTicks,
                    swiftStepDuration2DurationTicks,
                    runeOfVulnerabilityTrapsDamageBonusPercent,
                    runeOfVulnerabilityTrapsDurationTicks,
                    runeOfVulnerabilityTrapsPotency1DamageBonusPercent,
                    runeOfVulnerabilityTrapsPotency2DamageBonusPercent,
                    runeOfVulnerabilityTrapsDuration1DurationTicks,
                    runeOfVulnerabilityTrapsDuration2DurationTicks,
                    runeOfVulnerabilityHellfireDamageBonusPercent,
                    runeOfVulnerabilityHellfireDurationTicks,
                    runeOfVulnerabilityHellfirePotency1DamageBonusPercent,
                    runeOfVulnerabilityHellfirePotency2DamageBonusPercent,
                    runeOfVulnerabilityHellfireDuration1DurationTicks,
                    runeOfVulnerabilityHellfireDuration2DurationTicks,
                    runeOfVulnerabilityDisplacementDamageBonusPercent,
                    runeOfVulnerabilityDisplacementDurationTicks,
                    runeOfVulnerabilityDisplacementPotency1DamageBonusPercent,
                    runeOfVulnerabilityDisplacementPotency2DamageBonusPercent,
                    runeOfVulnerabilityDisplacementDuration1DurationTicks,
                    runeOfVulnerabilityDisplacementDuration2DurationTicks,
                    runeOfBlindnessTrapsViewDistanceReduction,
                    runeOfBlindnessTrapsDurationTicks,
                    runeOfBlindnessTrapsPotency1ViewDistanceReduction,
                    runeOfBlindnessTrapsPotency2ViewDistanceReduction,
                    runeOfBlindnessTrapsDuration1DurationTicks,
                    runeOfBlindnessTrapsDuration2DurationTicks,
                    runeOfBlindnessHellfireViewDistanceReduction,
                    runeOfBlindnessHellfireDurationTicks,
                    runeOfBlindnessHellfirePotency1ViewDistanceReduction,
                    runeOfBlindnessHellfirePotency2ViewDistanceReduction,
                    runeOfBlindnessHellfireDuration1DurationTicks,
                    runeOfBlindnessHellfireDuration2DurationTicks,
                    runeOfBlindnessDisplacementViewDistanceReduction,
                    runeOfBlindnessDisplacementDurationTicks,
                    runeOfBlindnessDisplacementPotency1ViewDistanceReduction,
                    runeOfBlindnessDisplacementPotency2ViewDistanceReduction,
                    runeOfBlindnessDisplacementDuration1DurationTicks,
                    runeOfBlindnessDisplacementDuration2DurationTicks,
                    runeOfWeaknessTrapsDamagePenaltyPercent,
                    runeOfWeaknessTrapsDurationTicks,
                    runeOfWeaknessTrapsPotency1DamagePenaltyPercent,
                    runeOfWeaknessTrapsPotency2DamagePenaltyPercent,
                    runeOfWeaknessTrapsDuration1DurationTicks,
                    runeOfWeaknessTrapsDuration2DurationTicks,
                    runeOfWeaknessHellfireDamagePenaltyPercent,
                    runeOfWeaknessHellfireDurationTicks,
                    runeOfWeaknessHellfirePotency1DamagePenaltyPercent,
                    runeOfWeaknessHellfirePotency2DamagePenaltyPercent,
                    runeOfWeaknessHellfireDuration1DurationTicks,
                    runeOfWeaknessHellfireDuration2DurationTicks,
                    runeOfWeaknessDisplacementDamagePenaltyPercent,
                    runeOfWeaknessDisplacementDurationTicks,
                    runeOfWeaknessDisplacementPotency1DamagePenaltyPercent,
                    runeOfWeaknessDisplacementPotency2DamagePenaltyPercent,
                    runeOfWeaknessDisplacementDuration1DurationTicks,
                    runeOfWeaknessDisplacementDuration2DurationTicks,
                    disorientingFlamesDurationTicks,
                    disorientingFlamesDuration1DurationTicks,
                    disorientingFlamesDuration2DurationTicks,
                    drainingChainsRegenReductionPercent,
                    drainingChainsPotency1RegenReductionPercent,
                    drainingChainsPotency2RegenReductionPercent,
                    drainingChainsSteal1BlockedRegenStolenPercent,
                    drainingChainsSteal2BlockedRegenStolenPercent,
                    displacementDebtSecondaryActionsSuppressed,
                    displacementDebtDurationTicks,
                    displacementDebtPrimaryAbilityPrimaryActionsSuppressed,
                    displacementDebtDuration1DurationTicks,
                    displacementDebtDuration2DurationTicks,
                    lingeringFlamesDamagePerTickPercentOfInitialHit,
                    lingeringFlamesDurationTicks,
                    lingeringFlamesPotency1DamagePerTickPercentOfInitialHit,
                    lingeringFlamesPotency2DamagePerTickPercentOfInitialHit,
                    lingeringFlamesDuration1DurationTicks,
                    lingeringFlamesDuration2DurationTicks,
                    warpFrictionDamagePerTile,
                    warpFrictionPotency1DamagePerTile,
                    warpFrictionPotency2DamagePerTile,
                    poisonedTrapsDamagePerTick,
                    poisonedTrapsDurationTicks,
                    poisonedTrapsPotency1DamagePerTick,
                    poisonedTrapsPotency2DamagePerTick,
                    hellfireDamage1DamageBonus,
                    hellfireDamage2DamageBonus,
                    hellfireDamage3DamageBonus,
                    hellfireRange1RangeBonus,
                    hellfireRange2RangeBonus,
                    hellfireRange3RangeBonus,
                    hellfireAoe1RadiusBonus,
                    hellfireAoe2RadiusBonus,
                    hellfireAoe3RadiusBonus,
                    hellfireDamageFalloff1DamageBonus,
                    hellfireDamageFalloff2DamageBonus,
                    hellfireDamageFalloff3DamageBonus,
                    trapCount1ExtraTraps,
                    trapCount2ExtraTraps,
                    trapCount3ExtraTraps,
                    trapImmobilizePotency1ExtraImmobilizeTicks,
                    trapImmobilizePotency2ExtraImmobilizeTicks,
                    trapImmobilizePotency3ExtraImmobilizeTicks,
                    trapLifetime1ExtraLifetimeTicks,
                    trapLifetime2ExtraLifetimeTicks,
                    trapLifetime3ExtraLifetimeTicks,
                    trapPlaceRange1RangeBonus,
                    trapPlaceRange2RangeBonus,
                    trapPlaceRange3RangeBonus,
                    displacementRange1RangeBonus,
                    displacementRange2RangeBonus,
                    displacementRange3RangeBonus,
                    displacementMoveDist1MoveDistanceBonus,
                    displacementMoveDist2MoveDistanceBonus,
                    displacementMoveDist3MoveDistanceBonus,
                    maxSpellCharges1MaxChargesBonus,
                    maxSpellCharges2MaxChargesBonus,
                    maxSpellCharges3MaxChargesBonus,
                    ticksPerSpellCharge1RechargeTicksReduced,
                    ticksPerSpellCharge2RechargeTicksReduced,
                    ticksPerSpellCharge3RechargeTicksReduced,
                },
            },
        })
    }).then(response => {
        if (response.ok) {
            response.json().then(data => {
                window.location.href = data.redirect;
            })
        }
    })

}