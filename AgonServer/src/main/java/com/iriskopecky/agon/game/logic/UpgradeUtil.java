package com.iriskopecky.agon.game.logic;

import com.iriskopecky.util.PortentState;
import com.iriskopecky.util.UpgradeState;
import com.iriskopecky.util.UpgradeState.*;
import static com.iriskopecky.util.UpgradeState.Specialization.*;
import static com.iriskopecky.util.UpgradeState.UpgradeId.*;
import com.iriskopecky.agon.controllers.app.StartBattleController.BattleLaunchRequest.BattleLaunchUpgradeCosts;
import com.iriskopecky.agon.controllers.app.StartBattleController.BattleLaunchRequest.BattleLaunchUpgradeCosts.*;

import java.util.*;

public record UpgradeUtil(
        UpgradeConfig config,
        UpgradeState startingUpgradeState
) {

    /**
     * Helper to give a teras their upgrade and charge them for it if applicable
     */
    public static void tryApplyPurchase(UpgradeId target, ServerTeras buyer, TerasGlobalData teamData,
                                        ArrayList<Battle.GlobalDataChange> teamChanges) {
        //store prev portents for tracking
        int prevPortents = teamData.portents;
        //get the current upgrade state
        UpgradeState state = buyer.getUpgradeState();
        //ensure the player can make the purchase
        if (!state.canPurchase(target, new PortentState(prevPortents))) {
            return;
        }

        //execute the purchase
        UpgradeDefinition def = state.allUpgrades.get(target);
        int cost = def.cost();
        if (def.specialization() == CASTER) {
            state.casterSpecializationInvestment += cost;
        } else if (def.specialization() == STALKER) {
            state.stalkerSpecializationInvestment += cost;
        } else if (def.specialization() == MAULER) {
            state.maulerSpecializationInvestment += cost;
        }
        state.purchased.add(target);

        //update the team portents change
        int afterPortents = prevPortents - cost;
        teamData.portents = afterPortents;
        Battle.GlobalDataChange.updateGlobalChange(teamChanges, prevPortents, afterPortents, teamData.surviving,
                teamData.surviving, buyer.getTemplateId());
    }




    // HELPERS FOR CREATING UPGRADE STATE AT THE START OF THE GAME.

    /**
     * Generate all upgrade cost and config info from the user's config choices.
     * @param upgradeCosts The request sent by the user for their upgrade cost config.
     * @return An instance of upgradeUtil storing all relevant data.
     */
    public static UpgradeUtil generateUpgradeInfo(BattleLaunchUpgradeCosts upgradeCosts, UpgradeConfig config) {
        GeneralCosts generalCosts = upgradeCosts.general();
        StalkerCosts stalkerCosts = upgradeCosts.stalker();
        MaulerCosts maulerCosts = upgradeCosts.mauler();
        CasterCosts casterCosts = upgradeCosts.caster();
        Map<UpgradeId, UpgradeDefinition> allUpgrades = new HashMap<>();

        //build the upgrade definitions
        //general upgrades
        makeDef(IMMOBILIZATION_RESISTANCE_1, allUpgrades, NO_SPECIALIZATION, generalCosts.immobilizationResistance1().cost(),
                generalCosts.immobilizationResistance1().requiredSpecializationInvestment(), new HashSet<>());
        makeDef(IMMOBILIZATION_RESISTANCE_2, allUpgrades, NO_SPECIALIZATION, generalCosts.immobilizationResistance2().cost(),
                generalCosts.immobilizationResistance2().requiredSpecializationInvestment(), new HashSet<>(Set.of(IMMOBILIZATION_RESISTANCE_1)));
        makeDef(IMMOBILIZATION_RESISTANCE_3, allUpgrades, NO_SPECIALIZATION, generalCosts.immobilizationResistance3().cost(),
                generalCosts.immobilizationResistance3().requiredSpecializationInvestment(), new HashSet<>(Set.of(IMMOBILIZATION_RESISTANCE_2)));
        makeDef(MINOR_HEALTH_BOOST_1, allUpgrades, NO_SPECIALIZATION, generalCosts.minorHealthBoost1().cost(),
                generalCosts.minorHealthBoost1().requiredSpecializationInvestment(), new HashSet<>());
        makeDef(MINOR_HEALTH_BOOST_2, allUpgrades, NO_SPECIALIZATION, generalCosts.minorHealthBoost2().cost(),
                generalCosts.minorHealthBoost2().requiredSpecializationInvestment(), new HashSet<>(Set.of(MINOR_HEALTH_BOOST_1)));
        makeDef(MINOR_HEALTH_BOOST_3, allUpgrades, NO_SPECIALIZATION, generalCosts.minorHealthBoost3().cost(),
                generalCosts.minorHealthBoost3().requiredSpecializationInvestment(), new HashSet<>(Set.of(MINOR_HEALTH_BOOST_2)));
        makeDef(MINOR_VIEW_EXPANSION_1, allUpgrades, NO_SPECIALIZATION, generalCosts.minorViewExpansion1().cost(),
                generalCosts.minorViewExpansion1().requiredSpecializationInvestment(), new HashSet<>());
        makeDef(MINOR_VIEW_EXPANSION_2, allUpgrades, NO_SPECIALIZATION, generalCosts.minorViewExpansion2().cost(),
                generalCosts.minorViewExpansion2().requiredSpecializationInvestment(), new HashSet<>(Set.of(MINOR_VIEW_EXPANSION_1)));
        makeDef(MINOR_VIEW_EXPANSION_3, allUpgrades, NO_SPECIALIZATION, generalCosts.minorViewExpansion3().cost(),
                generalCosts.minorViewExpansion3().requiredSpecializationInvestment(), new HashSet<>(Set.of(MINOR_VIEW_EXPANSION_2)));
        makeDef(MINOR_VIEW_ENHANCED_BOOST_1, allUpgrades, NO_SPECIALIZATION, generalCosts.minorViewEnhancedBoost1().cost(),
                generalCosts.minorViewEnhancedBoost1().requiredSpecializationInvestment(), new HashSet<>());
        makeDef(MINOR_VIEW_ENHANCED_BOOST_2, allUpgrades, NO_SPECIALIZATION, generalCosts.minorViewEnhancedBoost2().cost(),
                generalCosts.minorViewEnhancedBoost2().requiredSpecializationInvestment(), new HashSet<>(Set.of(MINOR_VIEW_ENHANCED_BOOST_1)));
        makeDef(MINOR_VIEW_ENHANCED_BOOST_3, allUpgrades, NO_SPECIALIZATION, generalCosts.minorViewEnhancedBoost3().cost(),
                generalCosts.minorViewEnhancedBoost3().requiredSpecializationInvestment(), new HashSet<>(Set.of(MINOR_VIEW_ENHANCED_BOOST_2)));
        makeDef(MINOR_REGEN_SPEED_1, allUpgrades, NO_SPECIALIZATION, generalCosts.minorRegenSpeed1().cost(),
                generalCosts.minorRegenSpeed1().requiredSpecializationInvestment(), new HashSet<>());
        makeDef(MINOR_REGEN_SPEED_2, allUpgrades, NO_SPECIALIZATION, generalCosts.minorRegenSpeed2().cost(),
                generalCosts.minorRegenSpeed2().requiredSpecializationInvestment(), new HashSet<>(Set.of(MINOR_REGEN_SPEED_1)));
        makeDef(MINOR_REGEN_SPEED_3, allUpgrades, NO_SPECIALIZATION, generalCosts.minorRegenSpeed3().cost(),
                generalCosts.minorRegenSpeed3().requiredSpecializationInvestment(), new HashSet<>(Set.of(MINOR_REGEN_SPEED_2)));
        //stalker upgrades
        makeDef(FEIGN_DEATH, allUpgrades, STALKER, stalkerCosts.feignDeath().cost(),
                stalkerCosts.feignDeath().requiredSpecializationInvestment(), new HashSet<>());
        makeDef(FEIGN_DEATH_DURATION_1, allUpgrades, STALKER, stalkerCosts.feignDeathDuration1().cost(),
                stalkerCosts.feignDeathDuration1().requiredSpecializationInvestment(), new HashSet<>(Set.of(FEIGN_DEATH)));
        makeDef(FEIGN_DEATH_DURATION_2, allUpgrades, STALKER, stalkerCosts.feignDeathDuration2().cost(),
                stalkerCosts.feignDeathDuration2().requiredSpecializationInvestment(), new HashSet<>(Set.of(FEIGN_DEATH_DURATION_1)));
        makeDef(FEIGN_DEATH_MOVE_1, allUpgrades, STALKER, stalkerCosts.feignDeathMove1().cost(),
                stalkerCosts.feignDeathMove1().requiredSpecializationInvestment(), new HashSet<>(Set.of(FEIGN_DEATH)));
        makeDef(FEIGN_DEATH_MOVE_2, allUpgrades, STALKER, stalkerCosts.feignDeathMove2().cost(),
                stalkerCosts.feignDeathMove2().requiredSpecializationInvestment(), new HashSet<>(Set.of(FEIGN_DEATH_MOVE_1)));
        makeDef(CLOAKED_IN_SHADOW, allUpgrades, STALKER, stalkerCosts.cloakedInShadow().cost(),
                stalkerCosts.cloakedInShadow().requiredSpecializationInvestment(), new HashSet<>());
        makeDef(CLOAKED_IN_SHADOW_FASTER_1, allUpgrades, STALKER, stalkerCosts.cloakedInShadowFaster1().cost(),
                stalkerCosts.cloakedInShadowFaster1().requiredSpecializationInvestment(), new HashSet<>(Set.of(CLOAKED_IN_SHADOW)));
        makeDef(CLOAKED_IN_SHADOW_FASTER_2, allUpgrades, STALKER, stalkerCosts.cloakedInShadowFaster2().cost(),
                stalkerCosts.cloakedInShadowFaster2().requiredSpecializationInvestment(), new HashSet<>(Set.of(CLOAKED_IN_SHADOW_FASTER_1)));
        makeDef(SCRYING_EYE, allUpgrades, STALKER, stalkerCosts.scryingEye().cost(),
                stalkerCosts.scryingEye().requiredSpecializationInvestment(), new HashSet<>());
        makeDef(SCRYING_EYE_RADIUS_1, allUpgrades, STALKER, stalkerCosts.scryingEyeRadius1().cost(),
                stalkerCosts.scryingEyeRadius1().requiredSpecializationInvestment(), new HashSet<>(Set.of(SCRYING_EYE)));
        makeDef(SCRYING_EYE_RADIUS_2, allUpgrades, STALKER, stalkerCosts.scryingEyeRadius2().cost(),
                stalkerCosts.scryingEyeRadius2().requiredSpecializationInvestment(), new HashSet<>(Set.of(SCRYING_EYE_RADIUS_1)));
        makeDef(SCRYING_EYE_SELECTIONS_1, allUpgrades, STALKER, stalkerCosts.scryingEyeSelections1().cost(),
                stalkerCosts.scryingEyeSelections1().requiredSpecializationInvestment(), new HashSet<>(Set.of(SCRYING_EYE)));
        makeDef(SCRYING_EYE_SELECTIONS_2, allUpgrades, STALKER, stalkerCosts.scryingEyeSelections2().cost(),
                stalkerCosts.scryingEyeSelections2().requiredSpecializationInvestment(), new HashSet<>(Set.of(SCRYING_EYE_SELECTIONS_1)));
        makeDef(BURST_FIRE, allUpgrades, STALKER, stalkerCosts.burstFire().cost(),
                stalkerCosts.burstFire().requiredSpecializationInvestment(), new HashSet<>());
        makeDef(BURST_FIRE_EXTRA_SHOTS_1, allUpgrades, STALKER, stalkerCosts.burstFireExtraShots1().cost(),
                stalkerCosts.burstFireExtraShots1().requiredSpecializationInvestment(), new HashSet<>(Set.of(BURST_FIRE)));
        makeDef(BURST_FIRE_EXTRA_SHOTS_2, allUpgrades, STALKER, stalkerCosts.burstFireExtraShots2().cost(),
                stalkerCosts.burstFireExtraShots2().requiredSpecializationInvestment(), new HashSet<>(Set.of(BURST_FIRE_EXTRA_SHOTS_1)));
        makeDef(CRIPPLING_SHOT, allUpgrades, STALKER, stalkerCosts.cripplingShot().cost(),
                stalkerCosts.cripplingShot().requiredSpecializationInvestment(), new HashSet<>());
        makeDef(CRIPPLING_SHOT_DAMAGE_BOOST_1, allUpgrades, STALKER, stalkerCosts.cripplingShotDamageBoost1().cost(),
                stalkerCosts.cripplingShotDamageBoost1().requiredSpecializationInvestment(), new HashSet<>(Set.of(CRIPPLING_SHOT)));
        makeDef(CRIPPLING_SHOT_DAMAGE_BOOST_2, allUpgrades, STALKER, stalkerCosts.cripplingShotDamageBoost2().cost(),
                stalkerCosts.cripplingShotDamageBoost2().requiredSpecializationInvestment(), new HashSet<>(Set.of(CRIPPLING_SHOT_DAMAGE_BOOST_1)));
        makeDef(CRIPPLING_SHOT_DAMAGE_DURATION_1, allUpgrades, STALKER, stalkerCosts.cripplingShotDamageDuration1().cost(),
                stalkerCosts.cripplingShotDamageDuration1().requiredSpecializationInvestment(), new HashSet<>(Set.of(CRIPPLING_SHOT)));
        makeDef(CRIPPLING_SHOT_DAMAGE_DURATION_2, allUpgrades, STALKER, stalkerCosts.cripplingShotDamageDuration2().cost(),
                stalkerCosts.cripplingShotDamageDuration2().requiredSpecializationInvestment(), new HashSet<>(Set.of(CRIPPLING_SHOT_DAMAGE_DURATION_1)));
        makeDef(CRIPPLING_SHOT_WEAKNESS, allUpgrades, STALKER, stalkerCosts.cripplingShotWeakness().cost(),
                stalkerCosts.cripplingShotWeakness().requiredSpecializationInvestment(), new HashSet<>(Set.of(CRIPPLING_SHOT)));
        makeDef(CRIPPLING_SHOT_WEAKNESS_DURATION_1, allUpgrades, STALKER, stalkerCosts.cripplingShotWeaknessDuration1().cost(),
                stalkerCosts.cripplingShotWeaknessDuration1().requiredSpecializationInvestment(), new HashSet<>(Set.of(CRIPPLING_SHOT_WEAKNESS)));
        makeDef(CRIPPLING_SHOT_WEAKNESS_DURATION_2, allUpgrades, STALKER, stalkerCosts.cripplingShotWeaknessDuration2().cost(),
                stalkerCosts.cripplingShotWeaknessDuration2().requiredSpecializationInvestment(), new HashSet<>(Set.of(CRIPPLING_SHOT_WEAKNESS_DURATION_1)));
        makeDef(CRIPPLING_SHOT_WEAKNESS_INTENSITY_1, allUpgrades, STALKER, stalkerCosts.cripplingShotWeaknessIntensity1().cost(),
                stalkerCosts.cripplingShotWeaknessIntensity1().requiredSpecializationInvestment(), new HashSet<>(Set.of(CRIPPLING_SHOT_WEAKNESS)));
        makeDef(CRIPPLING_SHOT_WEAKNESS_INTENSITY_2, allUpgrades, STALKER, stalkerCosts.cripplingShotWeaknessIntensity2().cost(),
                stalkerCosts.cripplingShotWeaknessIntensity2().requiredSpecializationInvestment(), new HashSet<>(Set.of(CRIPPLING_SHOT_WEAKNESS_INTENSITY_1)));
        makeDef(CRIPPLING_SHOT_BLINDNESS, allUpgrades, STALKER, stalkerCosts.cripplingShotBlindness().cost(),
                stalkerCosts.cripplingShotBlindness().requiredSpecializationInvestment(), new HashSet<>(Set.of(CRIPPLING_SHOT)));
        makeDef(CRIPPLING_SHOT_BLINDNESS_DURATION_1, allUpgrades, STALKER, stalkerCosts.cripplingShotBlindnessDuration1().cost(),
                stalkerCosts.cripplingShotBlindnessDuration1().requiredSpecializationInvestment(), new HashSet<>(Set.of(CRIPPLING_SHOT_BLINDNESS)));
        makeDef(CRIPPLING_SHOT_BLINDNESS_DURATION_2, allUpgrades, STALKER, stalkerCosts.cripplingShotBlindnessDuration2().cost(),
                stalkerCosts.cripplingShotBlindnessDuration2().requiredSpecializationInvestment(), new HashSet<>(Set.of(CRIPPLING_SHOT_BLINDNESS_DURATION_1)));
        makeDef(CRIPPLING_SHOT_BLINDNESS_INTENSITY_1, allUpgrades, STALKER, stalkerCosts.cripplingShotBlindnessIntensity1().cost(),
                stalkerCosts.cripplingShotBlindnessIntensity1().requiredSpecializationInvestment(), new HashSet<>(Set.of(CRIPPLING_SHOT_BLINDNESS)));
        makeDef(CRIPPLING_SHOT_BLINDNESS_INTENSITY_2, allUpgrades, STALKER, stalkerCosts.cripplingShotBlindnessIntensity2().cost(),
                stalkerCosts.cripplingShotBlindnessIntensity2().requiredSpecializationInvestment(), new HashSet<>(Set.of(CRIPPLING_SHOT_BLINDNESS_INTENSITY_1)));
        makeDef(TELEPORTING_PROJECTILE, allUpgrades, STALKER, stalkerCosts.teleportingProjectile().cost(),
                stalkerCosts.teleportingProjectile().requiredSpecializationInvestment(), new HashSet<>());
        makeDef(TELEPORTING_PROJECTILE_FASTER_TELEPORT, allUpgrades, STALKER, stalkerCosts.teleportingProjectileFasterTeleport().cost(),
                stalkerCosts.teleportingProjectileFasterTeleport().requiredSpecializationInvestment(), new HashSet<>(Set.of(TELEPORTING_PROJECTILE)));
        makeDef(TELEPORTING_PROJECTILE_SPELL_EFFICIENCY_1, allUpgrades, STALKER, stalkerCosts.teleportingProjectileSpellEfficiency1().cost(),
                stalkerCosts.teleportingProjectileSpellEfficiency1().requiredSpecializationInvestment(), new HashSet<>(Set.of(TELEPORTING_PROJECTILE)));
        makeDef(TELEPORTING_PROJECTILE_SPELL_EFFICIENCY_2, allUpgrades, STALKER, stalkerCosts.teleportingProjectileSpellEfficiency2().cost(),
                stalkerCosts.teleportingProjectileSpellEfficiency2().requiredSpecializationInvestment(), new HashSet<>(Set.of(TELEPORTING_PROJECTILE_SPELL_EFFICIENCY_1)));
        makeDef(TELEPORTING_PROJECTILE_TELEPORT_EFFICIENCY_1, allUpgrades, STALKER, stalkerCosts.teleportingProjectileTeleportEfficiency1().cost(),
                stalkerCosts.teleportingProjectileTeleportEfficiency1().requiredSpecializationInvestment(), new HashSet<>(Set.of(TELEPORTING_PROJECTILE)));
        makeDef(TELEPORTING_PROJECTILE_TELEPORT_EFFICIENCY_2, allUpgrades, STALKER, stalkerCosts.teleportingProjectileTeleportEfficiency2().cost(),
                stalkerCosts.teleportingProjectileTeleportEfficiency2().requiredSpecializationInvestment(), new HashSet<>(Set.of(TELEPORTING_PROJECTILE_TELEPORT_EFFICIENCY_1)));
        makeDef(ARTILLERY_CANNON, allUpgrades, STALKER, stalkerCosts.artilleryCannon().cost(),
                stalkerCosts.artilleryCannon().requiredSpecializationInvestment(), new HashSet<>());
        makeDef(ARTILLERY_CANNON_DAMAGE_1, allUpgrades, STALKER, stalkerCosts.artilleryCannonDamage1().cost(),
                stalkerCosts.artilleryCannonDamage1().requiredSpecializationInvestment(), new HashSet<>(Set.of(ARTILLERY_CANNON)));
        makeDef(ARTILLERY_CANNON_DAMAGE_2, allUpgrades, STALKER, stalkerCosts.artilleryCannonDamage2().cost(),
                stalkerCosts.artilleryCannonDamage2().requiredSpecializationInvestment(), new HashSet<>(Set.of(ARTILLERY_CANNON_DAMAGE_1)));
        makeDef(ARTILLERY_CANNON_RANGE_1, allUpgrades, STALKER, stalkerCosts.artilleryCannonRange1().cost(),
                stalkerCosts.artilleryCannonRange1().requiredSpecializationInvestment(), new HashSet<>(Set.of(ARTILLERY_CANNON)));
        makeDef(ARTILLERY_CANNON_RANGE_2, allUpgrades, STALKER, stalkerCosts.artilleryCannonRange2().cost(),
                stalkerCosts.artilleryCannonRange2().requiredSpecializationInvestment(), new HashSet<>(Set.of(ARTILLERY_CANNON_RANGE_1)));
        makeDef(DIVINATORY_SHOT, allUpgrades, STALKER, stalkerCosts.divinatoryShot().cost(),
                stalkerCosts.divinatoryShot().requiredSpecializationInvestment(), new HashSet<>());
        makeDef(DIVINATORY_SHOT_DURATION_1, allUpgrades, STALKER, stalkerCosts.divinatoryShotDuration1().cost(),
                stalkerCosts.divinatoryShotDuration1().requiredSpecializationInvestment(), new HashSet<>(Set.of(DIVINATORY_SHOT)));
        makeDef(DIVINATORY_SHOT_DURATION_2, allUpgrades, STALKER, stalkerCosts.divinatoryShotDuration2().cost(),
                stalkerCosts.divinatoryShotDuration2().requiredSpecializationInvestment(), new HashSet<>(Set.of(DIVINATORY_SHOT_DURATION_1)));
        makeDef(DIVINATORY_SHOT_RANGE_1, allUpgrades, STALKER, stalkerCosts.divinatoryShotRange1().cost(),
                stalkerCosts.divinatoryShotRange1().requiredSpecializationInvestment(), new HashSet<>(Set.of(DIVINATORY_SHOT)));
        makeDef(DIVINATORY_SHOT_RANGE_2, allUpgrades, STALKER, stalkerCosts.divinatoryShotRange2().cost(),
                stalkerCosts.divinatoryShotRange2().requiredSpecializationInvestment(), new HashSet<>(Set.of(DIVINATORY_SHOT_RANGE_1)));
        makeDef(SHORT_SHOT_DAMAGE_1, allUpgrades, STALKER, stalkerCosts.shortShotDamage1().cost(),
                stalkerCosts.shortShotDamage1().requiredSpecializationInvestment(), new HashSet<>());
        makeDef(SHORT_SHOT_DAMAGE_2, allUpgrades, STALKER, stalkerCosts.shortShotDamage2().cost(),
                stalkerCosts.shortShotDamage2().requiredSpecializationInvestment(), new HashSet<>(Set.of(SHORT_SHOT_DAMAGE_1)));
        makeDef(SHORT_SHOT_DAMAGE_3, allUpgrades, STALKER, stalkerCosts.shortShotDamage3().cost(),
                stalkerCosts.shortShotDamage3().requiredSpecializationInvestment(), new HashSet<>(Set.of(SHORT_SHOT_DAMAGE_2)));
        makeDef(SHORT_SHOT_RANGE_1, allUpgrades, STALKER, stalkerCosts.shortShotRange1().cost(),
                stalkerCosts.shortShotRange1().requiredSpecializationInvestment(), new HashSet<>());
        makeDef(SHORT_SHOT_RANGE_2, allUpgrades, STALKER, stalkerCosts.shortShotRange2().cost(),
                stalkerCosts.shortShotRange2().requiredSpecializationInvestment(), new HashSet<>(Set.of(SHORT_SHOT_RANGE_1)));
        makeDef(SHORT_SHOT_RANGE_3, allUpgrades, STALKER, stalkerCosts.shortShotRange3().cost(),
                stalkerCosts.shortShotRange3().requiredSpecializationInvestment(), new HashSet<>(Set.of(SHORT_SHOT_RANGE_2)));
        makeDef(LONG_SHOT_DAMAGE_1, allUpgrades, STALKER, stalkerCosts.longShotDamage1().cost(),
                stalkerCosts.longShotDamage1().requiredSpecializationInvestment(), new HashSet<>());
        makeDef(LONG_SHOT_DAMAGE_2, allUpgrades, STALKER, stalkerCosts.longShotDamage2().cost(),
                stalkerCosts.longShotDamage2().requiredSpecializationInvestment(), new HashSet<>(Set.of(LONG_SHOT_DAMAGE_1)));
        makeDef(LONG_SHOT_DAMAGE_3, allUpgrades, STALKER, stalkerCosts.longShotDamage3().cost(),
                stalkerCosts.longShotDamage3().requiredSpecializationInvestment(), new HashSet<>(Set.of(LONG_SHOT_DAMAGE_2)));
        makeDef(POWER_SHOT_DAMAGE_1, allUpgrades, STALKER, stalkerCosts.powerShotDamage1().cost(),
                stalkerCosts.powerShotDamage1().requiredSpecializationInvestment(), new HashSet<>());
        makeDef(POWER_SHOT_DAMAGE_2, allUpgrades, STALKER, stalkerCosts.powerShotDamage2().cost(),
                stalkerCosts.powerShotDamage2().requiredSpecializationInvestment(), new HashSet<>(Set.of(POWER_SHOT_DAMAGE_1)));
        makeDef(POWER_SHOT_DAMAGE_3, allUpgrades, STALKER, stalkerCosts.powerShotDamage3().cost(),
                stalkerCosts.powerShotDamage3().requiredSpecializationInvestment(), new HashSet<>(Set.of(POWER_SHOT_DAMAGE_2)));
        makeDef(SNIPERS_EYE_1, allUpgrades, STALKER, stalkerCosts.snipersEye1().cost(),
                stalkerCosts.snipersEye1().requiredSpecializationInvestment(), new HashSet<>());
        makeDef(SNIPERS_EYE_2, allUpgrades, STALKER, stalkerCosts.snipersEye2().cost(),
                stalkerCosts.snipersEye2().requiredSpecializationInvestment(), new HashSet<>(Set.of(SNIPERS_EYE_1)));
        makeDef(SNIPERS_EYE_3, allUpgrades, STALKER, stalkerCosts.snipersEye3().cost(),
                stalkerCosts.snipersEye3().requiredSpecializationInvestment(), new HashSet<>(Set.of(SNIPERS_EYE_2)));
        makeDef(ZOOMED_SCOPE_1, allUpgrades, STALKER, stalkerCosts.zoomedScope1().cost(),
                stalkerCosts.zoomedScope1().requiredSpecializationInvestment(), new HashSet<>());
        makeDef(ZOOMED_SCOPE_2, allUpgrades, STALKER, stalkerCosts.zoomedScope2().cost(),
                stalkerCosts.zoomedScope2().requiredSpecializationInvestment(), new HashSet<>(Set.of(ZOOMED_SCOPE_1)));
        makeDef(ZOOMED_SCOPE_3, allUpgrades, STALKER, stalkerCosts.zoomedScope3().cost(),
                stalkerCosts.zoomedScope3().requiredSpecializationInvestment(), new HashSet<>(Set.of(ZOOMED_SCOPE_2)));
        //mauler upgrades
        makeDef(BLOODDANCE, allUpgrades, MAULER, maulerCosts.blooddance().cost(),
                maulerCosts.blooddance().requiredSpecializationInvestment(), new HashSet<>());
        makeDef(BLOODDANCE_BOOST_1, allUpgrades, MAULER, maulerCosts.blooddanceBoost1().cost(),
                maulerCosts.blooddanceBoost1().requiredSpecializationInvestment(), new HashSet<>(Set.of(BLOODDANCE)));
        makeDef(BLOODDANCE_BOOST_2, allUpgrades, MAULER, maulerCosts.blooddanceBoost2().cost(),
                maulerCosts.blooddanceBoost2().requiredSpecializationInvestment(), new HashSet<>(Set.of(BLOODDANCE_BOOST_1)));
        makeDef(BLOODDANCE_ANTIDECAY_1, allUpgrades, MAULER, maulerCosts.blooddanceAntidecay1().cost(),
                maulerCosts.blooddanceAntidecay1().requiredSpecializationInvestment(), new HashSet<>(Set.of(BLOODDANCE)));
        makeDef(BLOODDANCE_ANTIDECAY_2, allUpgrades, MAULER, maulerCosts.blooddanceAntidecay2().cost(),
                maulerCosts.blooddanceAntidecay2().requiredSpecializationInvestment(), new HashSet<>(Set.of(BLOODDANCE_ANTIDECAY_1)));
        makeDef(SACRIFICIAL_OFFERING, allUpgrades, MAULER, maulerCosts.sacrificialOffering().cost(),
                maulerCosts.sacrificialOffering().requiredSpecializationInvestment(), new HashSet<>());
        makeDef(SACRIFICIAL_OFFERING_KILL_BONUS_1, allUpgrades, MAULER, maulerCosts.sacrificialOfferingKillBonus1().cost(),
                maulerCosts.sacrificialOfferingKillBonus1().requiredSpecializationInvestment(), new HashSet<>(Set.of(SACRIFICIAL_OFFERING)));
        makeDef(SACRIFICIAL_OFFERING_KILL_BONUS_2, allUpgrades, MAULER, maulerCosts.sacrificialOfferingKillBonus2().cost(),
                maulerCosts.sacrificialOfferingKillBonus2().requiredSpecializationInvestment(), new HashSet<>(Set.of(SACRIFICIAL_OFFERING_KILL_BONUS_1)));
        makeDef(SACRIFICIAL_OFFERING_KILL_DELAY_1, allUpgrades, MAULER, maulerCosts.sacrificialOfferingKillDelay1().cost(),
                maulerCosts.sacrificialOfferingKillDelay1().requiredSpecializationInvestment(), new HashSet<>(Set.of(SACRIFICIAL_OFFERING)));
        makeDef(SACRIFICIAL_OFFERING_KILL_DELAY_2, allUpgrades, MAULER, maulerCosts.sacrificialOfferingKillDelay2().cost(),
                maulerCosts.sacrificialOfferingKillDelay2().requiredSpecializationInvestment(), new HashSet<>(Set.of(SACRIFICIAL_OFFERING_KILL_DELAY_1)));
        makeDef(EMPOWERED_STRIKES, allUpgrades, MAULER, maulerCosts.empoweredStrikes().cost(),
                maulerCosts.empoweredStrikes().requiredSpecializationInvestment(), new HashSet<>());
        makeDef(EMPOWERED_STRIKES_POTENCY_1, allUpgrades, MAULER, maulerCosts.empoweredStrikesPotency1().cost(),
                maulerCosts.empoweredStrikesPotency1().requiredSpecializationInvestment(), new HashSet<>(Set.of(EMPOWERED_STRIKES)));
        makeDef(EMPOWERED_STRIKES_POTENCY_2, allUpgrades, MAULER, maulerCosts.empoweredStrikesPotency2().cost(),
                maulerCosts.empoweredStrikesPotency2().requiredSpecializationInvestment(), new HashSet<>(Set.of(EMPOWERED_STRIKES_POTENCY_1)));
        makeDef(BLESSED_PRECISION, allUpgrades, MAULER, maulerCosts.blessedPrecision().cost(),
                maulerCosts.blessedPrecision().requiredSpecializationInvestment(), new HashSet<>());
        makeDef(BLESSED_PRECISION_CRIT_DAMAGE_1, allUpgrades, MAULER, maulerCosts.blessedPrecisionCritDamage1().cost(),
                maulerCosts.blessedPrecisionCritDamage1().requiredSpecializationInvestment(), new HashSet<>(Set.of(BLESSED_PRECISION)));
        makeDef(BLESSED_PRECISION_CRIT_DAMAGE_2, allUpgrades, MAULER, maulerCosts.blessedPrecisionCritDamage2().cost(),
                maulerCosts.blessedPrecisionCritDamage2().requiredSpecializationInvestment(), new HashSet<>(Set.of(BLESSED_PRECISION_CRIT_DAMAGE_1)));
        makeDef(BLESSED_PRECISION_CRIT_DEFENSE_1, allUpgrades, MAULER, maulerCosts.blessedPrecisionCritDefense1().cost(),
                maulerCosts.blessedPrecisionCritDefense1().requiredSpecializationInvestment(), new HashSet<>(Set.of(BLESSED_PRECISION)));
        makeDef(BLESSED_PRECISION_CRIT_DEFENSE_2, allUpgrades, MAULER, maulerCosts.blessedPrecisionCritDefense2().cost(),
                maulerCosts.blessedPrecisionCritDefense2().requiredSpecializationInvestment(), new HashSet<>(Set.of(BLESSED_PRECISION_CRIT_DEFENSE_1)));
        makeDef(BLESSED_PRECISION_CRIT_CHANCE_1, allUpgrades, MAULER, maulerCosts.blessedPrecisionCritChance1().cost(),
                maulerCosts.blessedPrecisionCritChance1().requiredSpecializationInvestment(), new HashSet<>(Set.of(BLESSED_PRECISION)));
        makeDef(BLESSED_PRECISION_CRIT_CHANCE_2, allUpgrades, MAULER, maulerCosts.blessedPrecisionCritChance2().cost(),
                maulerCosts.blessedPrecisionCritChance2().requiredSpecializationInvestment(), new HashSet<>(Set.of(BLESSED_PRECISION_CRIT_CHANCE_1)));
        makeDef(BLESSED_PRECISION_DEFENSE_CHANCE_1, allUpgrades, MAULER, maulerCosts.blessedPrecisionDefenseChance1().cost(),
                maulerCosts.blessedPrecisionDefenseChance1().requiredSpecializationInvestment(), new HashSet<>(Set.of(BLESSED_PRECISION)));
        makeDef(BLESSED_PRECISION_DEFENSE_CHANCE_2, allUpgrades, MAULER, maulerCosts.blessedPrecisionDefenseChance2().cost(),
                maulerCosts.blessedPrecisionDefenseChance2().requiredSpecializationInvestment(), new HashSet<>(Set.of(BLESSED_PRECISION_DEFENSE_CHANCE_1)));
        makeDef(FLURRY_OF_BLOWS, allUpgrades, MAULER, maulerCosts.flurryOfBlows().cost(),
                maulerCosts.flurryOfBlows().requiredSpecializationInvestment(), new HashSet<>());
        makeDef(FLURRY_OF_BLOWS_ATTACKS_1, allUpgrades, MAULER, maulerCosts.flurryOfBlowsAttacks1().cost(),
                maulerCosts.flurryOfBlowsAttacks1().requiredSpecializationInvestment(), new HashSet<>(Set.of(FLURRY_OF_BLOWS)));
        makeDef(FLURRY_OF_BLOWS_ATTACKS_2, allUpgrades, MAULER, maulerCosts.flurryOfBlowsAttacks2().cost(),
                maulerCosts.flurryOfBlowsAttacks2().requiredSpecializationInvestment(), new HashSet<>(Set.of(FLURRY_OF_BLOWS_ATTACKS_1)));
        makeDef(FLURRY_OF_BLOWS_COST_1, allUpgrades, MAULER, maulerCosts.flurryOfBlowsCost1().cost(),
                maulerCosts.flurryOfBlowsCost1().requiredSpecializationInvestment(), new HashSet<>(Set.of(FLURRY_OF_BLOWS)));
        makeDef(FLURRY_OF_BLOWS_COST_2, allUpgrades, MAULER, maulerCosts.flurryOfBlowsCost2().cost(),
                maulerCosts.flurryOfBlowsCost2().requiredSpecializationInvestment(), new HashSet<>(Set.of(FLURRY_OF_BLOWS_COST_1)));
        makeDef(CRIPPLING_BLOW, allUpgrades, MAULER, maulerCosts.cripplingBlow().cost(),
                maulerCosts.cripplingBlow().requiredSpecializationInvestment(), new HashSet<>());
        makeDef(CRIPPLING_BLOW_DURATION_1, allUpgrades, MAULER, maulerCosts.cripplingBlowDuration1().cost(),
                maulerCosts.cripplingBlowDuration1().requiredSpecializationInvestment(), new HashSet<>(Set.of(CRIPPLING_BLOW)));
        makeDef(CRIPPLING_BLOW_DURATION_2, allUpgrades, MAULER, maulerCosts.cripplingBlowDuration2().cost(),
                maulerCosts.cripplingBlowDuration2().requiredSpecializationInvestment(), new HashSet<>(Set.of(CRIPPLING_BLOW_DURATION_1)));
        makeDef(CRIPPLING_BLOW_DAMAGE_1, allUpgrades, MAULER, maulerCosts.cripplingBlowDamage1().cost(),
                maulerCosts.cripplingBlowDamage1().requiredSpecializationInvestment(), new HashSet<>(Set.of(CRIPPLING_BLOW)));
        makeDef(CRIPPLING_BLOW_DAMAGE_2, allUpgrades, MAULER, maulerCosts.cripplingBlowDamage2().cost(),
                maulerCosts.cripplingBlowDamage2().requiredSpecializationInvestment(), new HashSet<>(Set.of(CRIPPLING_BLOW_DAMAGE_1)));
        makeDef(CRIPPLING_BLOW_COST_1, allUpgrades, MAULER, maulerCosts.cripplingBlowCost1().cost(),
                maulerCosts.cripplingBlowCost1().requiredSpecializationInvestment(), new HashSet<>(Set.of(CRIPPLING_BLOW)));
        makeDef(CRIPPLING_BLOW_COST_2, allUpgrades, MAULER, maulerCosts.cripplingBlowCost2().cost(),
                maulerCosts.cripplingBlowCost2().requiredSpecializationInvestment(), new HashSet<>(Set.of(CRIPPLING_BLOW_COST_1)));
        makeDef(VAMPIRIC_BLOW, allUpgrades, MAULER, maulerCosts.vampiricBlow().cost(),
                maulerCosts.vampiricBlow().requiredSpecializationInvestment(), new HashSet<>());
        makeDef(VAMPIRIC_BLOW_DURATION_1, allUpgrades, MAULER, maulerCosts.vampiricBlowDuration1().cost(),
                maulerCosts.vampiricBlowDuration1().requiredSpecializationInvestment(), new HashSet<>(Set.of(VAMPIRIC_BLOW)));
        makeDef(VAMPIRIC_BLOW_DURATION_2, allUpgrades, MAULER, maulerCosts.vampiricBlowDuration2().cost(),
                maulerCosts.vampiricBlowDuration2().requiredSpecializationInvestment(), new HashSet<>(Set.of(VAMPIRIC_BLOW_DURATION_1)));
        makeDef(VAMPIRIC_BLOW_HEALING_1, allUpgrades, MAULER, maulerCosts.vampiricBlowHealing1().cost(),
                maulerCosts.vampiricBlowHealing1().requiredSpecializationInvestment(), new HashSet<>(Set.of(VAMPIRIC_BLOW)));
        makeDef(VAMPIRIC_BLOW_HEALING_2, allUpgrades, MAULER, maulerCosts.vampiricBlowHealing2().cost(),
                maulerCosts.vampiricBlowHealing2().requiredSpecializationInvestment(), new HashSet<>(Set.of(VAMPIRIC_BLOW_HEALING_1)));
        makeDef(VAMPIRIC_BLOW_COST_1, allUpgrades, MAULER, maulerCosts.vampiricBlowCost1().cost(),
                maulerCosts.vampiricBlowCost1().requiredSpecializationInvestment(), new HashSet<>(Set.of(VAMPIRIC_BLOW)));
        makeDef(VAMPIRIC_BLOW_COST_2, allUpgrades, MAULER, maulerCosts.vampiricBlowCost2().cost(),
                maulerCosts.vampiricBlowCost2().requiredSpecializationInvestment(), new HashSet<>(Set.of(VAMPIRIC_BLOW_COST_1)));
        makeDef(CHAINS_OF_KRONOS, allUpgrades, MAULER, maulerCosts.chainsOfKronos().cost(),
                maulerCosts.chainsOfKronos().requiredSpecializationInvestment(), new HashSet<>());
        makeDef(CHAINS_OF_KRONOS_DURATION_1, allUpgrades, MAULER, maulerCosts.chainsOfKronosDuration1().cost(),
                maulerCosts.chainsOfKronosDuration1().requiredSpecializationInvestment(), new HashSet<>(Set.of(CHAINS_OF_KRONOS)));
        makeDef(CHAINS_OF_KRONOS_DURATION_2, allUpgrades, MAULER, maulerCosts.chainsOfKronosDuration2().cost(),
                maulerCosts.chainsOfKronosDuration2().requiredSpecializationInvestment(), new HashSet<>(Set.of(CHAINS_OF_KRONOS_DURATION_1)));
        makeDef(CHAINS_OF_KRONOS_DAMAGE_DEFERRED_1, allUpgrades, MAULER, maulerCosts.chainsOfKronosDamageDeferred1().cost(),
                maulerCosts.chainsOfKronosDamageDeferred1().requiredSpecializationInvestment(), new HashSet<>(Set.of(CHAINS_OF_KRONOS)));
        makeDef(CHAINS_OF_KRONOS_DAMAGE_DEFERRED_2, allUpgrades, MAULER, maulerCosts.chainsOfKronosDamageDeferred2().cost(),
                maulerCosts.chainsOfKronosDamageDeferred2().requiredSpecializationInvestment(), new HashSet<>(Set.of(CHAINS_OF_KRONOS_DAMAGE_DEFERRED_1)));
        makeDef(CHAINS_OF_KRONOS_DAMAGE_NEGATED_1, allUpgrades, MAULER, maulerCosts.chainsOfKronosDamageNegated1().cost(),
                maulerCosts.chainsOfKronosDamageNegated1().requiredSpecializationInvestment(), new HashSet<>(Set.of(CHAINS_OF_KRONOS)));
        makeDef(CHAINS_OF_KRONOS_DAMAGE_NEGATED_2, allUpgrades, MAULER, maulerCosts.chainsOfKronosDamageNegated2().cost(),
                maulerCosts.chainsOfKronosDamageNegated2().requiredSpecializationInvestment(), new HashSet<>(Set.of(CHAINS_OF_KRONOS_DAMAGE_NEGATED_1)));
        makeDef(CHAINS_OF_KRONOS_COST_1, allUpgrades, MAULER, maulerCosts.chainsOfKronosCost1().cost(),
                maulerCosts.chainsOfKronosCost1().requiredSpecializationInvestment(), new HashSet<>(Set.of(CHAINS_OF_KRONOS)));
        makeDef(CHAINS_OF_KRONOS_COST_2, allUpgrades, MAULER, maulerCosts.chainsOfKronosCost2().cost(),
                maulerCosts.chainsOfKronosCost2().requiredSpecializationInvestment(), new HashSet<>(Set.of(CHAINS_OF_KRONOS_COST_1)));
        makeDef(CLOSE_PURSUIT, allUpgrades, MAULER, maulerCosts.closePursuit().cost(),
                maulerCosts.closePursuit().requiredSpecializationInvestment(), new HashSet<>());
        makeDef(CLOSE_PURSUIT_DURATION_1, allUpgrades, MAULER, maulerCosts.closePursuitDuration1().cost(),
                maulerCosts.closePursuitDuration1().requiredSpecializationInvestment(), new HashSet<>(Set.of(CLOSE_PURSUIT)));
        makeDef(CLOSE_PURSUIT_DURATION_2, allUpgrades, MAULER, maulerCosts.closePursuitDuration2().cost(),
                maulerCosts.closePursuitDuration2().requiredSpecializationInvestment(), new HashSet<>(Set.of(CLOSE_PURSUIT_DURATION_1)));
        makeDef(CLOSE_PURSUIT_MOVES_1, allUpgrades, MAULER, maulerCosts.closePursuitMoves1().cost(),
                maulerCosts.closePursuitMoves1().requiredSpecializationInvestment(), new HashSet<>(Set.of(CLOSE_PURSUIT)));
        makeDef(CLOSE_PURSUIT_MOVES_2, allUpgrades, MAULER, maulerCosts.closePursuitMoves2().cost(),
                maulerCosts.closePursuitMoves2().requiredSpecializationInvestment(), new HashSet<>(Set.of(CLOSE_PURSUIT_MOVES_1)));
        makeDef(CLOSE_PURSUIT_COST_1, allUpgrades, MAULER, maulerCosts.closePursuitCost1().cost(),
                maulerCosts.closePursuitCost1().requiredSpecializationInvestment(), new HashSet<>(Set.of(CLOSE_PURSUIT)));
        makeDef(CLOSE_PURSUIT_COST_2, allUpgrades, MAULER, maulerCosts.closePursuitCost2().cost(),
                maulerCosts.closePursuitCost2().requiredSpecializationInvestment(), new HashSet<>(Set.of(CLOSE_PURSUIT_COST_1)));
        makeDef(CONTINUE_THE_CHAIN, allUpgrades, MAULER, maulerCosts.continueTheChain().cost(),
                maulerCosts.continueTheChain().requiredSpecializationInvestment(), new HashSet<>());
        makeDef(CONTINUE_THE_CHAIN_MOVES_1, allUpgrades, MAULER, maulerCosts.continueTheChainMoves1().cost(),
                maulerCosts.continueTheChainMoves1().requiredSpecializationInvestment(), new HashSet<>(Set.of(CONTINUE_THE_CHAIN)));
        makeDef(CONTINUE_THE_CHAIN_MOVES_2, allUpgrades, MAULER, maulerCosts.continueTheChainMoves2().cost(),
                maulerCosts.continueTheChainMoves2().requiredSpecializationInvestment(), new HashSet<>(Set.of(CONTINUE_THE_CHAIN_MOVES_1)));
        makeDef(CONTINUE_THE_CHAIN_COST_1, allUpgrades, MAULER, maulerCosts.continueTheChainCost1().cost(),
                maulerCosts.continueTheChainCost1().requiredSpecializationInvestment(), new HashSet<>(Set.of(CONTINUE_THE_CHAIN)));
        makeDef(CONTINUE_THE_CHAIN_COST_2, allUpgrades, MAULER, maulerCosts.continueTheChainCost2().cost(),
                maulerCosts.continueTheChainCost2().requiredSpecializationInvestment(), new HashSet<>(Set.of(CONTINUE_THE_CHAIN_COST_1)));
        makeDef(PSYCHE_SENSE, allUpgrades, MAULER, maulerCosts.psycheSense().cost(),
                maulerCosts.psycheSense().requiredSpecializationInvestment(), new HashSet<>());
        makeDef(PSYCHE_SENSE_DURATION_1, allUpgrades, MAULER, maulerCosts.psycheSenseDuration1().cost(),
                maulerCosts.psycheSenseDuration1().requiredSpecializationInvestment(), new HashSet<>(Set.of(PSYCHE_SENSE)));
        makeDef(PSYCHE_SENSE_DURATION_2, allUpgrades, MAULER, maulerCosts.psycheSenseDuration2().cost(),
                maulerCosts.psycheSenseDuration2().requiredSpecializationInvestment(), new HashSet<>(Set.of(PSYCHE_SENSE_DURATION_1)));
        makeDef(PSYCHE_SENSE_RANGE_1, allUpgrades, MAULER, maulerCosts.psycheSenseRange1().cost(),
                maulerCosts.psycheSenseRange1().requiredSpecializationInvestment(), new HashSet<>(Set.of(PSYCHE_SENSE)));
        makeDef(PSYCHE_SENSE_RANGE_2, allUpgrades, MAULER, maulerCosts.psycheSenseRange2().cost(),
                maulerCosts.psycheSenseRange2().requiredSpecializationInvestment(), new HashSet<>(Set.of(PSYCHE_SENSE_RANGE_1)));
        makeDef(PSYCHE_SENSE_COST_1, allUpgrades, MAULER, maulerCosts.psycheSenseCost1().cost(),
                maulerCosts.psycheSenseCost1().requiredSpecializationInvestment(), new HashSet<>(Set.of(PSYCHE_SENSE)));
        makeDef(PSYCHE_SENSE_COST_2, allUpgrades, MAULER, maulerCosts.psycheSenseCost2().cost(),
                maulerCosts.psycheSenseCost2().requiredSpecializationInvestment(), new HashSet<>(Set.of(PSYCHE_SENSE_COST_1)));
        makeDef(MELEE_DAMAGE_1, allUpgrades, MAULER, maulerCosts.meleeDamage1().cost(),
                maulerCosts.meleeDamage1().requiredSpecializationInvestment(), new HashSet<>());
        makeDef(MELEE_DAMAGE_2, allUpgrades, MAULER, maulerCosts.meleeDamage2().cost(),
                maulerCosts.meleeDamage2().requiredSpecializationInvestment(), new HashSet<>(Set.of(MELEE_DAMAGE_1)));
        makeDef(MELEE_DAMAGE_3, allUpgrades, MAULER, maulerCosts.meleeDamage3().cost(),
                maulerCosts.meleeDamage3().requiredSpecializationInvestment(), new HashSet<>(Set.of(MELEE_DAMAGE_2)));
        makeDef(CRIT_DAMAGE_1, allUpgrades, MAULER, maulerCosts.critDamage1().cost(),
                maulerCosts.critDamage1().requiredSpecializationInvestment(), new HashSet<>());
        makeDef(CRIT_DAMAGE_2, allUpgrades, MAULER, maulerCosts.critDamage2().cost(),
                maulerCosts.critDamage2().requiredSpecializationInvestment(), new HashSet<>(Set.of(CRIT_DAMAGE_1)));
        makeDef(CRIT_DAMAGE_3, allUpgrades, MAULER, maulerCosts.critDamage3().cost(),
                maulerCosts.critDamage3().requiredSpecializationInvestment(), new HashSet<>(Set.of(CRIT_DAMAGE_2)));
        makeDef(CRIT_DEFENSE_DAMAGE_NEGATION_1, allUpgrades, MAULER, maulerCosts.critDefenseDamageNegation1().cost(),
                maulerCosts.critDefenseDamageNegation1().requiredSpecializationInvestment(), new HashSet<>());
        makeDef(CRIT_DEFENSE_DAMAGE_NEGATION_2, allUpgrades, MAULER, maulerCosts.critDefenseDamageNegation2().cost(),
                maulerCosts.critDefenseDamageNegation2().requiredSpecializationInvestment(), new HashSet<>(Set.of(CRIT_DEFENSE_DAMAGE_NEGATION_1)));
        makeDef(CRIT_DEFENSE_DAMAGE_NEGATION_3, allUpgrades, MAULER, maulerCosts.critDefenseDamageNegation3().cost(),
                maulerCosts.critDefenseDamageNegation3().requiredSpecializationInvestment(), new HashSet<>(Set.of(CRIT_DEFENSE_DAMAGE_NEGATION_2)));
        makeDef(ENDLESS_RESOLVE_1, allUpgrades, MAULER, maulerCosts.endlessResolve1().cost(),
                maulerCosts.endlessResolve1().requiredSpecializationInvestment(), new HashSet<>());
        makeDef(ENDLESS_RESOLVE_2, allUpgrades, MAULER, maulerCosts.endlessResolve2().cost(),
                maulerCosts.endlessResolve2().requiredSpecializationInvestment(), new HashSet<>(Set.of(ENDLESS_RESOLVE_1)));
        makeDef(ENDLESS_RESOLVE_3, allUpgrades, MAULER, maulerCosts.endlessResolve3().cost(),
                maulerCosts.endlessResolve3().requiredSpecializationInvestment(), new HashSet<>(Set.of(ENDLESS_RESOLVE_2)));
        makeDef(EVERFLOWING_STRENGTH_1, allUpgrades, MAULER, maulerCosts.everflowingStrength1().cost(),
                maulerCosts.everflowingStrength1().requiredSpecializationInvestment(), new HashSet<>());
        makeDef(EVERFLOWING_STRENGTH_2, allUpgrades, MAULER, maulerCosts.everflowingStrength2().cost(),
                maulerCosts.everflowingStrength2().requiredSpecializationInvestment(), new HashSet<>(Set.of(EVERFLOWING_STRENGTH_1)));
        makeDef(EVERFLOWING_STRENGTH_3, allUpgrades, MAULER, maulerCosts.everflowingStrength3().cost(),
                maulerCosts.everflowingStrength3().requiredSpecializationInvestment(), new HashSet<>(Set.of(EVERFLOWING_STRENGTH_2)));
        //caster upgrades
        makeDef(CASTERS_MOMENTUM, allUpgrades, CASTER, casterCosts.castersMomentum().cost(),
                casterCosts.castersMomentum().requiredSpecializationInvestment(), new HashSet<>());
        makeDef(QUICK_CASTING, allUpgrades, CASTER, casterCosts.quickCasting().cost(),
                casterCosts.quickCasting().requiredSpecializationInvestment(), new HashSet<>());
        makeDef(QUICK_CASTING_MORE_SPELLS, allUpgrades, CASTER, casterCosts.quickCastingMoreSpells().cost(),
                casterCosts.quickCastingMoreSpells().requiredSpecializationInvestment(), new HashSet<>(Set.of(QUICK_CASTING)));
        makeDef(QUICK_CASTING_SPELL_CHARGE_1, allUpgrades, CASTER, casterCosts.quickCastingSpellCharge1().cost(),
                casterCosts.quickCastingSpellCharge1().requiredSpecializationInvestment(), new HashSet<>(Set.of(QUICK_CASTING)));
        makeDef(QUICK_CASTING_SPELL_CHARGE_2, allUpgrades, CASTER, casterCosts.quickCastingSpellCharge2().cost(),
                casterCosts.quickCastingSpellCharge2().requiredSpecializationInvestment(), new HashSet<>(Set.of(QUICK_CASTING_SPELL_CHARGE_1)));
        makeDef(EXTRACT_MAGIC, allUpgrades, CASTER, casterCosts.extractMagic().cost(),
                casterCosts.extractMagic().requiredSpecializationInvestment(), new HashSet<>());
        makeDef(EXTRACT_MAGIC_CAPACITY_1, allUpgrades, CASTER, casterCosts.extractMagicCapacity1().cost(),
                casterCosts.extractMagicCapacity1().requiredSpecializationInvestment(), new HashSet<>(Set.of(EXTRACT_MAGIC)));
        makeDef(EXTRACT_MAGIC_CAPACITY_2, allUpgrades, CASTER, casterCosts.extractMagicCapacity2().cost(),
                casterCosts.extractMagicCapacity2().requiredSpecializationInvestment(), new HashSet<>(Set.of(EXTRACT_MAGIC_CAPACITY_1)));
        makeDef(EXTRACT_MAGIC_CAPACITY_3, allUpgrades, CASTER, casterCosts.extractMagicCapacity3().cost(),
                casterCosts.extractMagicCapacity3().requiredSpecializationInvestment(), new HashSet<>(Set.of(EXTRACT_MAGIC_CAPACITY_2)));
        makeDef(EXTRACT_MAGIC_TRAP_1, allUpgrades, CASTER, casterCosts.extractMagicTrap1().cost(),
                casterCosts.extractMagicTrap1().requiredSpecializationInvestment(), new HashSet<>(Set.of(EXTRACT_MAGIC)));
        makeDef(EXTRACT_MAGIC_TRAP_POTENCY_1, allUpgrades, CASTER, casterCosts.extractMagicTrapPotency1().cost(),
                casterCosts.extractMagicTrapPotency1().requiredSpecializationInvestment(), new HashSet<>(Set.of(EXTRACT_MAGIC_TRAP_1)));
        makeDef(EXTRACT_MAGIC_TRAP_POTENCY_2, allUpgrades, CASTER, casterCosts.extractMagicTrapPotency2().cost(),
                casterCosts.extractMagicTrapPotency2().requiredSpecializationInvestment(), new HashSet<>(Set.of(EXTRACT_MAGIC_TRAP_POTENCY_1)));
        makeDef(EXTRACT_MAGIC_DISPLACEMENT, allUpgrades, CASTER, casterCosts.extractMagicDisplacement().cost(),
                casterCosts.extractMagicDisplacement().requiredSpecializationInvestment(), new HashSet<>(Set.of(EXTRACT_MAGIC)));
        makeDef(EXTRACT_MAGIC_DISPLACEMENT_POTENCY_1, allUpgrades, CASTER, casterCosts.extractMagicDisplacementPotency1().cost(),
                casterCosts.extractMagicDisplacementPotency1().requiredSpecializationInvestment(), new HashSet<>(Set.of(EXTRACT_MAGIC_DISPLACEMENT)));
        makeDef(EXTRACT_MAGIC_DISPLACEMENT_POTENCY_2, allUpgrades, CASTER, casterCosts.extractMagicDisplacementPotency2().cost(),
                casterCosts.extractMagicDisplacementPotency2().requiredSpecializationInvestment(), new HashSet<>(Set.of(EXTRACT_MAGIC_DISPLACEMENT_POTENCY_1)));
        makeDef(EXTRACT_MAGIC_DAMAGE_CHARGE_1, allUpgrades, CASTER, casterCosts.extractMagicDamageCharge1().cost(),
                casterCosts.extractMagicDamageCharge1().requiredSpecializationInvestment(), new HashSet<>(Set.of(EXTRACT_MAGIC)));
        makeDef(EXTRACT_MAGIC_DAMAGE_CHARGE_2, allUpgrades, CASTER, casterCosts.extractMagicDamageCharge2().cost(),
                casterCosts.extractMagicDamageCharge2().requiredSpecializationInvestment(), new HashSet<>(Set.of(EXTRACT_MAGIC_DAMAGE_CHARGE_1)));
        makeDef(EXTRACT_MAGIC_DAMAGE_CHARGE_3, allUpgrades, CASTER, casterCosts.extractMagicDamageCharge3().cost(),
                casterCosts.extractMagicDamageCharge3().requiredSpecializationInvestment(), new HashSet<>(Set.of(EXTRACT_MAGIC_DAMAGE_CHARGE_2)));
        makeDef(EMPOWERING_FLAMES, allUpgrades, CASTER, casterCosts.empoweringFlames().cost(),
                casterCosts.empoweringFlames().requiredSpecializationInvestment(), new HashSet<>());
        makeDef(EMPOWERING_FLAMES_DAMAGE_1, allUpgrades, CASTER, casterCosts.empoweringFlamesDamage1().cost(),
                casterCosts.empoweringFlamesDamage1().requiredSpecializationInvestment(), new HashSet<>(Set.of(EMPOWERING_FLAMES)));
        makeDef(EMPOWERING_FLAMES_DAMAGE_2, allUpgrades, CASTER, casterCosts.empoweringFlamesDamage2().cost(),
                casterCosts.empoweringFlamesDamage2().requiredSpecializationInvestment(), new HashSet<>(Set.of(EMPOWERING_FLAMES_DAMAGE_1)));
        makeDef(EMPOWERING_FLAMES_RANGE_1, allUpgrades, CASTER, casterCosts.empoweringFlamesRange1().cost(),
                casterCosts.empoweringFlamesRange1().requiredSpecializationInvestment(), new HashSet<>(Set.of(EMPOWERING_FLAMES)));
        makeDef(EMPOWERING_FLAMES_RANGE_2, allUpgrades, CASTER, casterCosts.empoweringFlamesRange2().cost(),
                casterCosts.empoweringFlamesRange2().requiredSpecializationInvestment(), new HashSet<>(Set.of(EMPOWERING_FLAMES_RANGE_1)));
        makeDef(EMPOWERING_FLAMES_DURATION_1, allUpgrades, CASTER, casterCosts.empoweringFlamesDuration1().cost(),
                casterCosts.empoweringFlamesDuration1().requiredSpecializationInvestment(), new HashSet<>(Set.of(EMPOWERING_FLAMES)));
        makeDef(EMPOWERING_FLAMES_DURATION_2, allUpgrades, CASTER, casterCosts.empoweringFlamesDuration2().cost(),
                casterCosts.empoweringFlamesDuration2().requiredSpecializationInvestment(), new HashSet<>(Set.of(EMPOWERING_FLAMES_DURATION_1)));
        makeDef(HEALING_RUNES, allUpgrades, CASTER, casterCosts.healingRunes().cost(),
                casterCosts.healingRunes().requiredSpecializationInvestment(), new HashSet<>());
        makeDef(HEALING_RUNES_REGEN_1, allUpgrades, CASTER, casterCosts.healingRunesRegen1().cost(),
                casterCosts.healingRunesRegen1().requiredSpecializationInvestment(), new HashSet<>(Set.of(HEALING_RUNES)));
        makeDef(HEALING_RUNES_REGEN_2, allUpgrades, CASTER, casterCosts.healingRunesRegen2().cost(),
                casterCosts.healingRunesRegen2().requiredSpecializationInvestment(), new HashSet<>(Set.of(HEALING_RUNES_REGEN_1)));
        makeDef(HEALING_RUNES_RANGE_1, allUpgrades, CASTER, casterCosts.healingRunesRange1().cost(),
                casterCosts.healingRunesRange1().requiredSpecializationInvestment(), new HashSet<>(Set.of(HEALING_RUNES)));
        makeDef(HEALING_RUNES_RANGE_2, allUpgrades, CASTER, casterCosts.healingRunesRange2().cost(),
                casterCosts.healingRunesRange2().requiredSpecializationInvestment(), new HashSet<>(Set.of(HEALING_RUNES_RANGE_1)));
        makeDef(HEALING_RUNES_DURATION_1, allUpgrades, CASTER, casterCosts.healingRunesDuration1().cost(),
                casterCosts.healingRunesDuration1().requiredSpecializationInvestment(), new HashSet<>(Set.of(HEALING_RUNES)));
        makeDef(HEALING_RUNES_DURATION_2, allUpgrades, CASTER, casterCosts.healingRunesDuration2().cost(),
                casterCosts.healingRunesDuration2().requiredSpecializationInvestment(), new HashSet<>(Set.of(HEALING_RUNES_DURATION_1)));
        makeDef(SWIFT_STEP, allUpgrades, CASTER, casterCosts.swiftStep().cost(),
                casterCosts.swiftStep().requiredSpecializationInvestment(), new HashSet<>());
        makeDef(SWIFT_STEP_RANGE_1, allUpgrades, CASTER, casterCosts.swiftStepRange1().cost(),
                casterCosts.swiftStepRange1().requiredSpecializationInvestment(), new HashSet<>(Set.of(SWIFT_STEP)));
        makeDef(SWIFT_STEP_RANGE_2, allUpgrades, CASTER, casterCosts.swiftStepRange2().cost(),
                casterCosts.swiftStepRange2().requiredSpecializationInvestment(), new HashSet<>(Set.of(SWIFT_STEP_RANGE_1)));
        makeDef(SWIFT_STEP_DURATION_1, allUpgrades, CASTER, casterCosts.swiftStepDuration1().cost(),
                casterCosts.swiftStepDuration1().requiredSpecializationInvestment(), new HashSet<>(Set.of(SWIFT_STEP)));
        makeDef(SWIFT_STEP_DURATION_2, allUpgrades, CASTER, casterCosts.swiftStepDuration2().cost(),
                casterCosts.swiftStepDuration2().requiredSpecializationInvestment(), new HashSet<>(Set.of(SWIFT_STEP_DURATION_1)));
        makeDef(RUNE_OF_VULNERABILITY_TRAPS, allUpgrades, CASTER, casterCosts.runeOfVulnerabilityTraps().cost(),
                casterCosts.runeOfVulnerabilityTraps().requiredSpecializationInvestment(), new HashSet<>());
        makeDef(RUNE_OF_VULNERABILITY_TRAPS_POTENCY_1, allUpgrades, CASTER, casterCosts.runeOfVulnerabilityTrapsPotency1().cost(),
                casterCosts.runeOfVulnerabilityTrapsPotency1().requiredSpecializationInvestment(), new HashSet<>(Set.of(RUNE_OF_VULNERABILITY_TRAPS)));
        makeDef(RUNE_OF_VULNERABILITY_TRAPS_POTENCY_2, allUpgrades, CASTER, casterCosts.runeOfVulnerabilityTrapsPotency2().cost(),
                casterCosts.runeOfVulnerabilityTrapsPotency2().requiredSpecializationInvestment(), new HashSet<>(Set.of(RUNE_OF_VULNERABILITY_TRAPS_POTENCY_1)));
        makeDef(RUNE_OF_VULNERABILITY_TRAPS_DURATION_1, allUpgrades, CASTER, casterCosts.runeOfVulnerabilityTrapsDuration1().cost(),
                casterCosts.runeOfVulnerabilityTrapsDuration1().requiredSpecializationInvestment(), new HashSet<>(Set.of(RUNE_OF_VULNERABILITY_TRAPS)));
        makeDef(RUNE_OF_VULNERABILITY_TRAPS_DURATION_2, allUpgrades, CASTER, casterCosts.runeOfVulnerabilityTrapsDuration2().cost(),
                casterCosts.runeOfVulnerabilityTrapsDuration2().requiredSpecializationInvestment(), new HashSet<>(Set.of(RUNE_OF_VULNERABILITY_TRAPS_DURATION_1)));
        makeDef(RUNE_OF_VULNERABILITY_HELLFIRE, allUpgrades, CASTER, casterCosts.runeOfVulnerabilityHellfire().cost(),
                casterCosts.runeOfVulnerabilityHellfire().requiredSpecializationInvestment(), new HashSet<>());
        makeDef(RUNE_OF_VULNERABILITY_HELLFIRE_POTENCY_1, allUpgrades, CASTER, casterCosts.runeOfVulnerabilityHellfirePotency1().cost(),
                casterCosts.runeOfVulnerabilityHellfirePotency1().requiredSpecializationInvestment(), new HashSet<>(Set.of(RUNE_OF_VULNERABILITY_HELLFIRE)));
        makeDef(RUNE_OF_VULNERABILITY_HELLFIRE_POTENCY_2, allUpgrades, CASTER, casterCosts.runeOfVulnerabilityHellfirePotency2().cost(),
                casterCosts.runeOfVulnerabilityHellfirePotency2().requiredSpecializationInvestment(), new HashSet<>(Set.of(RUNE_OF_VULNERABILITY_HELLFIRE_POTENCY_1)));
        makeDef(RUNE_OF_VULNERABILITY_HELLFIRE_DURATION_1, allUpgrades, CASTER, casterCosts.runeOfVulnerabilityHellfireDuration1().cost(),
                casterCosts.runeOfVulnerabilityHellfireDuration1().requiredSpecializationInvestment(), new HashSet<>(Set.of(RUNE_OF_VULNERABILITY_HELLFIRE)));
        makeDef(RUNE_OF_VULNERABILITY_HELLFIRE_DURATION_2, allUpgrades, CASTER, casterCosts.runeOfVulnerabilityHellfireDuration2().cost(),
                casterCosts.runeOfVulnerabilityHellfireDuration2().requiredSpecializationInvestment(), new HashSet<>(Set.of(RUNE_OF_VULNERABILITY_HELLFIRE_DURATION_1)));
        makeDef(RUNE_OF_VULNERABILITY_DISPLACEMENT, allUpgrades, CASTER, casterCosts.runeOfVulnerabilityDisplacement().cost(),
                casterCosts.runeOfVulnerabilityDisplacement().requiredSpecializationInvestment(), new HashSet<>());
        makeDef(RUNE_OF_VULNERABILITY_DISPLACEMENT_POTENCY_1, allUpgrades, CASTER, casterCosts.runeOfVulnerabilityDisplacementPotency1().cost(),
                casterCosts.runeOfVulnerabilityDisplacementPotency1().requiredSpecializationInvestment(), new HashSet<>(Set.of(RUNE_OF_VULNERABILITY_DISPLACEMENT)));
        makeDef(RUNE_OF_VULNERABILITY_DISPLACEMENT_POTENCY_2, allUpgrades, CASTER, casterCosts.runeOfVulnerabilityDisplacementPotency2().cost(),
                casterCosts.runeOfVulnerabilityDisplacementPotency2().requiredSpecializationInvestment(), new HashSet<>(Set.of(RUNE_OF_VULNERABILITY_DISPLACEMENT_POTENCY_1)));
        makeDef(RUNE_OF_VULNERABILITY_DISPLACEMENT_DURATION_1, allUpgrades, CASTER, casterCosts.runeOfVulnerabilityDisplacementDuration1().cost(),
                casterCosts.runeOfVulnerabilityDisplacementDuration1().requiredSpecializationInvestment(), new HashSet<>(Set.of(RUNE_OF_VULNERABILITY_DISPLACEMENT)));
        makeDef(RUNE_OF_VULNERABILITY_DISPLACEMENT_DURATION_2, allUpgrades, CASTER, casterCosts.runeOfVulnerabilityDisplacementDuration2().cost(),
                casterCosts.runeOfVulnerabilityDisplacementDuration2().requiredSpecializationInvestment(), new HashSet<>(Set.of(RUNE_OF_VULNERABILITY_DISPLACEMENT_DURATION_1)));
        makeDef(RUNE_OF_BLINDNESS_TRAPS, allUpgrades, CASTER, casterCosts.runeOfBlindnessTraps().cost(),
                casterCosts.runeOfBlindnessTraps().requiredSpecializationInvestment(), new HashSet<>());
        makeDef(RUNE_OF_BLINDNESS_TRAPS_POTENCY_1, allUpgrades, CASTER, casterCosts.runeOfBlindnessTrapsPotency1().cost(),
                casterCosts.runeOfBlindnessTrapsPotency1().requiredSpecializationInvestment(), new HashSet<>(Set.of(RUNE_OF_BLINDNESS_TRAPS)));
        makeDef(RUNE_OF_BLINDNESS_TRAPS_POTENCY_2, allUpgrades, CASTER, casterCosts.runeOfBlindnessTrapsPotency2().cost(),
                casterCosts.runeOfBlindnessTrapsPotency2().requiredSpecializationInvestment(), new HashSet<>(Set.of(RUNE_OF_BLINDNESS_TRAPS_POTENCY_1)));
        makeDef(RUNE_OF_BLINDNESS_TRAPS_DURATION_1, allUpgrades, CASTER, casterCosts.runeOfBlindnessTrapsDuration1().cost(),
                casterCosts.runeOfBlindnessTrapsDuration1().requiredSpecializationInvestment(), new HashSet<>(Set.of(RUNE_OF_BLINDNESS_TRAPS)));
        makeDef(RUNE_OF_BLINDNESS_TRAPS_DURATION_2, allUpgrades, CASTER, casterCosts.runeOfBlindnessTrapsDuration2().cost(),
                casterCosts.runeOfBlindnessTrapsDuration2().requiredSpecializationInvestment(), new HashSet<>(Set.of(RUNE_OF_BLINDNESS_TRAPS_DURATION_1)));
        makeDef(RUNE_OF_BLINDNESS_HELLFIRE, allUpgrades, CASTER, casterCosts.runeOfBlindnessHellfire().cost(),
                casterCosts.runeOfBlindnessHellfire().requiredSpecializationInvestment(), new HashSet<>());
        makeDef(RUNE_OF_BLINDNESS_HELLFIRE_POTENCY_1, allUpgrades, CASTER, casterCosts.runeOfBlindnessHellfirePotency1().cost(),
                casterCosts.runeOfBlindnessHellfirePotency1().requiredSpecializationInvestment(), new HashSet<>(Set.of(RUNE_OF_BLINDNESS_HELLFIRE)));
        makeDef(RUNE_OF_BLINDNESS_HELLFIRE_POTENCY_2, allUpgrades, CASTER, casterCosts.runeOfBlindnessHellfirePotency2().cost(),
                casterCosts.runeOfBlindnessHellfirePotency2().requiredSpecializationInvestment(), new HashSet<>(Set.of(RUNE_OF_BLINDNESS_HELLFIRE_POTENCY_1)));
        makeDef(RUNE_OF_BLINDNESS_HELLFIRE_DURATION_1, allUpgrades, CASTER, casterCosts.runeOfBlindnessHellfireDuration1().cost(),
                casterCosts.runeOfBlindnessHellfireDuration1().requiredSpecializationInvestment(), new HashSet<>(Set.of(RUNE_OF_BLINDNESS_HELLFIRE)));
        makeDef(RUNE_OF_BLINDNESS_HELLFIRE_DURATION_2, allUpgrades, CASTER, casterCosts.runeOfBlindnessHellfireDuration2().cost(),
                casterCosts.runeOfBlindnessHellfireDuration2().requiredSpecializationInvestment(), new HashSet<>(Set.of(RUNE_OF_BLINDNESS_HELLFIRE_DURATION_1)));
        makeDef(RUNE_OF_BLINDNESS_DISPLACEMENT, allUpgrades, CASTER, casterCosts.runeOfBlindnessDisplacement().cost(),
                casterCosts.runeOfBlindnessDisplacement().requiredSpecializationInvestment(), new HashSet<>());
        makeDef(RUNE_OF_BLINDNESS_DISPLACEMENT_POTENCY_1, allUpgrades, CASTER, casterCosts.runeOfBlindnessDisplacementPotency1().cost(),
                casterCosts.runeOfBlindnessDisplacementPotency1().requiredSpecializationInvestment(), new HashSet<>(Set.of(RUNE_OF_BLINDNESS_DISPLACEMENT)));
        makeDef(RUNE_OF_BLINDNESS_DISPLACEMENT_POTENCY_2, allUpgrades, CASTER, casterCosts.runeOfBlindnessDisplacementPotency2().cost(),
                casterCosts.runeOfBlindnessDisplacementPotency2().requiredSpecializationInvestment(), new HashSet<>(Set.of(RUNE_OF_BLINDNESS_DISPLACEMENT_POTENCY_1)));
        makeDef(RUNE_OF_BLINDNESS_DISPLACEMENT_DURATION_1, allUpgrades, CASTER, casterCosts.runeOfBlindnessDisplacementDuration1().cost(),
                casterCosts.runeOfBlindnessDisplacementDuration1().requiredSpecializationInvestment(), new HashSet<>(Set.of(RUNE_OF_BLINDNESS_DISPLACEMENT)));
        makeDef(RUNE_OF_BLINDNESS_DISPLACEMENT_DURATION_2, allUpgrades, CASTER, casterCosts.runeOfBlindnessDisplacementDuration2().cost(),
                casterCosts.runeOfBlindnessDisplacementDuration2().requiredSpecializationInvestment(), new HashSet<>(Set.of(RUNE_OF_BLINDNESS_DISPLACEMENT_DURATION_1)));
        makeDef(RUNE_OF_WEAKNESS_TRAPS, allUpgrades, CASTER, casterCosts.runeOfWeaknessTraps().cost(),
                casterCosts.runeOfWeaknessTraps().requiredSpecializationInvestment(), new HashSet<>());
        makeDef(RUNE_OF_WEAKNESS_TRAPS_POTENCY_1, allUpgrades, CASTER, casterCosts.runeOfWeaknessTrapsPotency1().cost(),
                casterCosts.runeOfWeaknessTrapsPotency1().requiredSpecializationInvestment(), new HashSet<>(Set.of(RUNE_OF_WEAKNESS_TRAPS)));
        makeDef(RUNE_OF_WEAKNESS_TRAPS_POTENCY_2, allUpgrades, CASTER, casterCosts.runeOfWeaknessTrapsPotency2().cost(),
                casterCosts.runeOfWeaknessTrapsPotency2().requiredSpecializationInvestment(), new HashSet<>(Set.of(RUNE_OF_WEAKNESS_TRAPS_POTENCY_1)));
        makeDef(RUNE_OF_WEAKNESS_TRAPS_DURATION_1, allUpgrades, CASTER, casterCosts.runeOfWeaknessTrapsDuration1().cost(),
                casterCosts.runeOfWeaknessTrapsDuration1().requiredSpecializationInvestment(), new HashSet<>(Set.of(RUNE_OF_WEAKNESS_TRAPS)));
        makeDef(RUNE_OF_WEAKNESS_TRAPS_DURATION_2, allUpgrades, CASTER, casterCosts.runeOfWeaknessTrapsDuration2().cost(),
                casterCosts.runeOfWeaknessTrapsDuration2().requiredSpecializationInvestment(), new HashSet<>(Set.of(RUNE_OF_WEAKNESS_TRAPS_DURATION_1)));
        makeDef(RUNE_OF_WEAKNESS_HELLFIRE, allUpgrades, CASTER, casterCosts.runeOfWeaknessHellfire().cost(),
                casterCosts.runeOfWeaknessHellfire().requiredSpecializationInvestment(), new HashSet<>());
        makeDef(RUNE_OF_WEAKNESS_HELLFIRE_POTENCY_1, allUpgrades, CASTER, casterCosts.runeOfWeaknessHellfirePotency1().cost(),
                casterCosts.runeOfWeaknessHellfirePotency1().requiredSpecializationInvestment(), new HashSet<>(Set.of(RUNE_OF_WEAKNESS_HELLFIRE)));
        makeDef(RUNE_OF_WEAKNESS_HELLFIRE_POTENCY_2, allUpgrades, CASTER, casterCosts.runeOfWeaknessHellfirePotency2().cost(),
                casterCosts.runeOfWeaknessHellfirePotency2().requiredSpecializationInvestment(), new HashSet<>(Set.of(RUNE_OF_WEAKNESS_HELLFIRE_POTENCY_1)));
        makeDef(RUNE_OF_WEAKNESS_HELLFIRE_DURATION_1, allUpgrades, CASTER, casterCosts.runeOfWeaknessHellfireDuration1().cost(),
                casterCosts.runeOfWeaknessHellfireDuration1().requiredSpecializationInvestment(), new HashSet<>(Set.of(RUNE_OF_WEAKNESS_HELLFIRE)));
        makeDef(RUNE_OF_WEAKNESS_HELLFIRE_DURATION_2, allUpgrades, CASTER, casterCosts.runeOfWeaknessHellfireDuration2().cost(),
                casterCosts.runeOfWeaknessHellfireDuration2().requiredSpecializationInvestment(), new HashSet<>(Set.of(RUNE_OF_WEAKNESS_HELLFIRE_DURATION_1)));
        makeDef(RUNE_OF_WEAKNESS_DISPLACEMENT, allUpgrades, CASTER, casterCosts.runeOfWeaknessDisplacement().cost(),
                casterCosts.runeOfWeaknessDisplacement().requiredSpecializationInvestment(), new HashSet<>());
        makeDef(RUNE_OF_WEAKNESS_DISPLACEMENT_POTENCY_1, allUpgrades, CASTER, casterCosts.runeOfWeaknessDisplacementPotency1().cost(),
                casterCosts.runeOfWeaknessDisplacementPotency1().requiredSpecializationInvestment(), new HashSet<>(Set.of(RUNE_OF_WEAKNESS_DISPLACEMENT)));
        makeDef(RUNE_OF_WEAKNESS_DISPLACEMENT_POTENCY_2, allUpgrades, CASTER, casterCosts.runeOfWeaknessDisplacementPotency2().cost(),
                casterCosts.runeOfWeaknessDisplacementPotency2().requiredSpecializationInvestment(), new HashSet<>(Set.of(RUNE_OF_WEAKNESS_DISPLACEMENT_POTENCY_1)));
        makeDef(RUNE_OF_WEAKNESS_DISPLACEMENT_DURATION_1, allUpgrades, CASTER, casterCosts.runeOfWeaknessDisplacementDuration1().cost(),
                casterCosts.runeOfWeaknessDisplacementDuration1().requiredSpecializationInvestment(), new HashSet<>(Set.of(RUNE_OF_WEAKNESS_DISPLACEMENT)));
        makeDef(RUNE_OF_WEAKNESS_DISPLACEMENT_DURATION_2, allUpgrades, CASTER, casterCosts.runeOfWeaknessDisplacementDuration2().cost(),
                casterCosts.runeOfWeaknessDisplacementDuration2().requiredSpecializationInvestment(), new HashSet<>(Set.of(RUNE_OF_WEAKNESS_DISPLACEMENT_DURATION_1)));
        makeDef(DISORIENTING_FLAMES, allUpgrades, CASTER, casterCosts.disorientingFlames().cost(),
                casterCosts.disorientingFlames().requiredSpecializationInvestment(), new HashSet<>());
        makeDef(DISORIENTING_FLAMES_DURATION_1, allUpgrades, CASTER, casterCosts.disorientingFlamesDuration1().cost(),
                casterCosts.disorientingFlamesDuration1().requiredSpecializationInvestment(), new HashSet<>(Set.of(DISORIENTING_FLAMES)));
        makeDef(DISORIENTING_FLAMES_DURATION_2, allUpgrades, CASTER, casterCosts.disorientingFlamesDuration2().cost(),
                casterCosts.disorientingFlamesDuration2().requiredSpecializationInvestment(), new HashSet<>(Set.of(DISORIENTING_FLAMES_DURATION_1)));
        makeDef(DRAINING_CHAINS, allUpgrades, CASTER, casterCosts.drainingChains().cost(),
                casterCosts.drainingChains().requiredSpecializationInvestment(), new HashSet<>());
        makeDef(DRAINING_CHAINS_POTENCY_1, allUpgrades, CASTER, casterCosts.drainingChainsPotency1().cost(),
                casterCosts.drainingChainsPotency1().requiredSpecializationInvestment(), new HashSet<>(Set.of(DRAINING_CHAINS)));
        makeDef(DRAINING_CHAINS_POTENCY_2, allUpgrades, CASTER, casterCosts.drainingChainsPotency2().cost(),
                casterCosts.drainingChainsPotency2().requiredSpecializationInvestment(), new HashSet<>(Set.of(DRAINING_CHAINS_POTENCY_1)));
        makeDef(DRAINING_CHAINS_STEAL_1, allUpgrades, CASTER, casterCosts.drainingChainsSteal1().cost(),
                casterCosts.drainingChainsSteal1().requiredSpecializationInvestment(), new HashSet<>(Set.of(DRAINING_CHAINS)));
        makeDef(DRAINING_CHAINS_STEAL_2, allUpgrades, CASTER, casterCosts.drainingChainsSteal2().cost(),
                casterCosts.drainingChainsSteal2().requiredSpecializationInvestment(), new HashSet<>(Set.of(DRAINING_CHAINS_STEAL_1)));
        makeDef(DISPLACEMENT_DEBT, allUpgrades, CASTER, casterCosts.displacementDebt().cost(),
                casterCosts.displacementDebt().requiredSpecializationInvestment(), new HashSet<>());
        makeDef(DISPLACEMENT_DEBT_PRIMARY_ABILITY, allUpgrades, CASTER, casterCosts.displacementDebtPrimaryAbility().cost(),
                casterCosts.displacementDebtPrimaryAbility().requiredSpecializationInvestment(), new HashSet<>(Set.of(DISPLACEMENT_DEBT)));
        makeDef(DISPLACEMENT_DEBT_DURATION_1, allUpgrades, CASTER, casterCosts.displacementDebtDuration1().cost(),
                casterCosts.displacementDebtDuration1().requiredSpecializationInvestment(), new HashSet<>(Set.of(DISPLACEMENT_DEBT)));
        makeDef(DISPLACEMENT_DEBT_DURATION_2, allUpgrades, CASTER, casterCosts.displacementDebtDuration2().cost(),
                casterCosts.displacementDebtDuration2().requiredSpecializationInvestment(), new HashSet<>(Set.of(DISPLACEMENT_DEBT_DURATION_1)));
        makeDef(LINGERING_FLAMES, allUpgrades, CASTER, casterCosts.lingeringFlames().cost(),
                casterCosts.lingeringFlames().requiredSpecializationInvestment(), new HashSet<>());
        makeDef(LINGERING_FLAMES_POTENCY_1, allUpgrades, CASTER, casterCosts.lingeringFlamesPotency1().cost(),
                casterCosts.lingeringFlamesPotency1().requiredSpecializationInvestment(), new HashSet<>(Set.of(LINGERING_FLAMES)));
        makeDef(LINGERING_FLAMES_POTENCY_2, allUpgrades, CASTER, casterCosts.lingeringFlamesPotency2().cost(),
                casterCosts.lingeringFlamesPotency2().requiredSpecializationInvestment(), new HashSet<>(Set.of(LINGERING_FLAMES_POTENCY_1)));
        makeDef(LINGERING_FLAMES_DURATION_1, allUpgrades, CASTER, casterCosts.lingeringFlamesDuration1().cost(),
                casterCosts.lingeringFlamesDuration1().requiredSpecializationInvestment(), new HashSet<>(Set.of(LINGERING_FLAMES)));
        makeDef(LINGERING_FLAMES_DURATION_2, allUpgrades, CASTER, casterCosts.lingeringFlamesDuration2().cost(),
                casterCosts.lingeringFlamesDuration2().requiredSpecializationInvestment(), new HashSet<>(Set.of(LINGERING_FLAMES_DURATION_1)));
        makeDef(WARP_FRICTION, allUpgrades, CASTER, casterCosts.warpFriction().cost(),
                casterCosts.warpFriction().requiredSpecializationInvestment(), new HashSet<>());
        makeDef(WARP_FRICTION_POTENCY_1, allUpgrades, CASTER, casterCosts.warpFrictionPotency1().cost(),
                casterCosts.warpFrictionPotency1().requiredSpecializationInvestment(), new HashSet<>(Set.of(WARP_FRICTION)));
        makeDef(WARP_FRICTION_POTENCY_2, allUpgrades, CASTER, casterCosts.warpFrictionPotency2().cost(),
                casterCosts.warpFrictionPotency2().requiredSpecializationInvestment(), new HashSet<>(Set.of(WARP_FRICTION_POTENCY_1)));
        makeDef(POISONED_TRAPS, allUpgrades, CASTER, casterCosts.poisonedTraps().cost(),
                casterCosts.poisonedTraps().requiredSpecializationInvestment(), new HashSet<>());
        makeDef(POISONED_TRAPS_POTENCY_1, allUpgrades, CASTER, casterCosts.poisonedTrapsPotency1().cost(),
                casterCosts.poisonedTrapsPotency1().requiredSpecializationInvestment(), new HashSet<>(Set.of(POISONED_TRAPS)));
        makeDef(POISONED_TRAPS_POTENCY_2, allUpgrades, CASTER, casterCosts.poisonedTrapsPotency2().cost(),
                casterCosts.poisonedTrapsPotency2().requiredSpecializationInvestment(), new HashSet<>(Set.of(POISONED_TRAPS_POTENCY_1)));
        makeDef(HELLFIRE_DAMAGE_1, allUpgrades, CASTER, casterCosts.hellfireDamage1().cost(),
                casterCosts.hellfireDamage1().requiredSpecializationInvestment(), new HashSet<>());
        makeDef(HELLFIRE_DAMAGE_2, allUpgrades, CASTER, casterCosts.hellfireDamage2().cost(),
                casterCosts.hellfireDamage2().requiredSpecializationInvestment(), new HashSet<>(Set.of(HELLFIRE_DAMAGE_1)));
        makeDef(HELLFIRE_DAMAGE_3, allUpgrades, CASTER, casterCosts.hellfireDamage3().cost(),
                casterCosts.hellfireDamage3().requiredSpecializationInvestment(), new HashSet<>(Set.of(HELLFIRE_DAMAGE_2)));
        makeDef(HELLFIRE_RANGE_1, allUpgrades, CASTER, casterCosts.hellfireRange1().cost(),
                casterCosts.hellfireRange1().requiredSpecializationInvestment(), new HashSet<>());
        makeDef(HELLFIRE_RANGE_2, allUpgrades, CASTER, casterCosts.hellfireRange2().cost(),
                casterCosts.hellfireRange2().requiredSpecializationInvestment(), new HashSet<>(Set.of(HELLFIRE_RANGE_1)));
        makeDef(HELLFIRE_RANGE_3, allUpgrades, CASTER, casterCosts.hellfireRange3().cost(),
                casterCosts.hellfireRange3().requiredSpecializationInvestment(), new HashSet<>(Set.of(HELLFIRE_RANGE_2)));
        makeDef(HELLFIRE_AOE_1, allUpgrades, CASTER, casterCosts.hellfireAoe1().cost(),
                casterCosts.hellfireAoe1().requiredSpecializationInvestment(), new HashSet<>());
        makeDef(HELLFIRE_AOE_2, allUpgrades, CASTER, casterCosts.hellfireAoe2().cost(),
                casterCosts.hellfireAoe2().requiredSpecializationInvestment(), new HashSet<>(Set.of(HELLFIRE_AOE_1)));
        makeDef(HELLFIRE_AOE_3, allUpgrades, CASTER, casterCosts.hellfireAoe3().cost(),
                casterCosts.hellfireAoe3().requiredSpecializationInvestment(), new HashSet<>(Set.of(HELLFIRE_AOE_2)));
        makeDef(HELLFIRE_DAMAGE_FALLOFF_1, allUpgrades, CASTER, casterCosts.hellfireDamageFalloff1().cost(),
                casterCosts.hellfireDamageFalloff1().requiredSpecializationInvestment(), new HashSet<>());
        makeDef(HELLFIRE_DAMAGE_FALLOFF_2, allUpgrades, CASTER, casterCosts.hellfireDamageFalloff2().cost(),
                casterCosts.hellfireDamageFalloff2().requiredSpecializationInvestment(), new HashSet<>(Set.of(HELLFIRE_DAMAGE_FALLOFF_1)));
        makeDef(HELLFIRE_DAMAGE_FALLOFF_3, allUpgrades, CASTER, casterCosts.hellfireDamageFalloff3().cost(),
                casterCosts.hellfireDamageFalloff3().requiredSpecializationInvestment(), new HashSet<>(Set.of(HELLFIRE_DAMAGE_FALLOFF_2)));
        makeDef(TRAP_COUNT_1, allUpgrades, CASTER, casterCosts.trapCount1().cost(),
                casterCosts.trapCount1().requiredSpecializationInvestment(), new HashSet<>());
        makeDef(TRAP_COUNT_2, allUpgrades, CASTER, casterCosts.trapCount2().cost(),
                casterCosts.trapCount2().requiredSpecializationInvestment(), new HashSet<>(Set.of(TRAP_COUNT_1)));
        makeDef(TRAP_COUNT_3, allUpgrades, CASTER, casterCosts.trapCount3().cost(),
                casterCosts.trapCount3().requiredSpecializationInvestment(), new HashSet<>(Set.of(TRAP_COUNT_2)));
        makeDef(TRAP_IMMOBILIZE_POTENCY_1, allUpgrades, CASTER, casterCosts.trapImmobilizePotency1().cost(),
                casterCosts.trapImmobilizePotency1().requiredSpecializationInvestment(), new HashSet<>());
        makeDef(TRAP_IMMOBILIZE_POTENCY_2, allUpgrades, CASTER, casterCosts.trapImmobilizePotency2().cost(),
                casterCosts.trapImmobilizePotency2().requiredSpecializationInvestment(), new HashSet<>(Set.of(TRAP_IMMOBILIZE_POTENCY_1)));
        makeDef(TRAP_IMMOBILIZE_POTENCY_3, allUpgrades, CASTER, casterCosts.trapImmobilizePotency3().cost(),
                casterCosts.trapImmobilizePotency3().requiredSpecializationInvestment(), new HashSet<>(Set.of(TRAP_IMMOBILIZE_POTENCY_2)));
        makeDef(TRAP_LIFETIME_1, allUpgrades, CASTER, casterCosts.trapLifetime1().cost(),
                casterCosts.trapLifetime1().requiredSpecializationInvestment(), new HashSet<>());
        makeDef(TRAP_LIFETIME_2, allUpgrades, CASTER, casterCosts.trapLifetime2().cost(),
                casterCosts.trapLifetime2().requiredSpecializationInvestment(), new HashSet<>(Set.of(TRAP_LIFETIME_1)));
        makeDef(TRAP_LIFETIME_3, allUpgrades, CASTER, casterCosts.trapLifetime3().cost(),
                casterCosts.trapLifetime3().requiredSpecializationInvestment(), new HashSet<>(Set.of(TRAP_LIFETIME_2)));
        makeDef(TRAP_PLACE_RANGE_1, allUpgrades, CASTER, casterCosts.trapPlaceRange1().cost(),
                casterCosts.trapPlaceRange1().requiredSpecializationInvestment(), new HashSet<>());
        makeDef(TRAP_PLACE_RANGE_2, allUpgrades, CASTER, casterCosts.trapPlaceRange2().cost(),
                casterCosts.trapPlaceRange2().requiredSpecializationInvestment(), new HashSet<>(Set.of(TRAP_PLACE_RANGE_1)));
        makeDef(TRAP_PLACE_RANGE_3, allUpgrades, CASTER, casterCosts.trapPlaceRange3().cost(),
                casterCosts.trapPlaceRange3().requiredSpecializationInvestment(), new HashSet<>(Set.of(TRAP_PLACE_RANGE_2)));
        makeDef(DISPLACEMENT_RANGE_1, allUpgrades, CASTER, casterCosts.displacementRange1().cost(),
                casterCosts.displacementRange1().requiredSpecializationInvestment(), new HashSet<>());
        makeDef(DISPLACEMENT_RANGE_2, allUpgrades, CASTER, casterCosts.displacementRange2().cost(),
                casterCosts.displacementRange2().requiredSpecializationInvestment(), new HashSet<>(Set.of(DISPLACEMENT_RANGE_1)));
        makeDef(DISPLACEMENT_RANGE_3, allUpgrades, CASTER, casterCosts.displacementRange3().cost(),
                casterCosts.displacementRange3().requiredSpecializationInvestment(), new HashSet<>(Set.of(DISPLACEMENT_RANGE_2)));
        makeDef(DISPLACEMENT_MOVE_DIST_1, allUpgrades, CASTER, casterCosts.displacementMoveDist1().cost(),
                casterCosts.displacementMoveDist1().requiredSpecializationInvestment(), new HashSet<>());
        makeDef(DISPLACEMENT_MOVE_DIST_2, allUpgrades, CASTER, casterCosts.displacementMoveDist2().cost(),
                casterCosts.displacementMoveDist2().requiredSpecializationInvestment(), new HashSet<>(Set.of(DISPLACEMENT_MOVE_DIST_1)));
        makeDef(DISPLACEMENT_MOVE_DIST_3, allUpgrades, CASTER, casterCosts.displacementMoveDist3().cost(),
                casterCosts.displacementMoveDist3().requiredSpecializationInvestment(), new HashSet<>(Set.of(DISPLACEMENT_MOVE_DIST_2)));
        makeDef(MAX_SPELL_CHARGES_1, allUpgrades, CASTER, casterCosts.maxSpellCharges1().cost(),
                casterCosts.maxSpellCharges1().requiredSpecializationInvestment(), new HashSet<>());
        makeDef(MAX_SPELL_CHARGES_2, allUpgrades, CASTER, casterCosts.maxSpellCharges2().cost(),
                casterCosts.maxSpellCharges2().requiredSpecializationInvestment(), new HashSet<>(Set.of(MAX_SPELL_CHARGES_1)));
        makeDef(MAX_SPELL_CHARGES_3, allUpgrades, CASTER, casterCosts.maxSpellCharges3().cost(),
                casterCosts.maxSpellCharges3().requiredSpecializationInvestment(), new HashSet<>(Set.of(MAX_SPELL_CHARGES_2)));
        makeDef(TICKS_PER_SPELL_CHARGE_1, allUpgrades, CASTER, casterCosts.ticksPerSpellCharge1().cost(),
                casterCosts.ticksPerSpellCharge1().requiredSpecializationInvestment(), new HashSet<>());
        makeDef(TICKS_PER_SPELL_CHARGE_2, allUpgrades, CASTER, casterCosts.ticksPerSpellCharge2().cost(),
                casterCosts.ticksPerSpellCharge2().requiredSpecializationInvestment(), new HashSet<>(Set.of(TICKS_PER_SPELL_CHARGE_1)));
        makeDef(TICKS_PER_SPELL_CHARGE_3, allUpgrades, CASTER, casterCosts.ticksPerSpellCharge3().cost(),
                casterCosts.ticksPerSpellCharge3().requiredSpecializationInvestment(), new HashSet<>(Set.of(TICKS_PER_SPELL_CHARGE_2)));

        //double check that all upgrade ids have a definition
        if (!allUpgrades.keySet().containsAll(List.of(UpgradeId.values()))) {
            throw new IllegalStateException("Incomplete Upgrade Registry. Registered: " + allUpgrades.size()
                    + ", Total: " + UpgradeId.values().length);
        }

        //build the upgrade state instance
        UpgradeState startingUpgradeState = new UpgradeState(Collections.unmodifiableMap(allUpgrades));
        startingUpgradeState.maulerSpecializationInvestment = 0;
        startingUpgradeState.stalkerSpecializationInvestment = 0;
        startingUpgradeState.casterSpecializationInvestment = 0;

        return new UpgradeUtil(config, startingUpgradeState);
    }

    /**
     * Helper to make an upgrade definition and add it to the map
     */
    private static void makeDef(UpgradeId id, Map<UpgradeId, UpgradeDefinition> upgrades, Specialization specialization,
                                int cost, int requiredInvestment, Set<UpgradeId> preReqs) {
        UpgradeDefinition def = new UpgradeDefinition(id, cost, requiredInvestment, specialization, preReqs);
        upgrades.put(id, def);
    }
}
