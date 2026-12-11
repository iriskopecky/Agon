package com.iriskopecky.util;

import com.fasterxml.jackson.annotation.JsonCreator;
import com.fasterxml.jackson.annotation.JsonProperty;

import java.util.Collections;
import java.util.EnumSet;
import java.util.Map;
import java.util.Set;

/**
 * The current state of upgrades that this teras has.
 * To any conniving players, take heed: the version of this provided to you is functionally read-only:
 *  the game cares not for your writes, but only what you return in PlayerTeras:spendResources
 *  I mean feel free to try, more power to you... it just won't work.
 */
public class UpgradeState implements Cloneable {

    public EnumSet<UpgradeId> purchased; //advised that players treat as read-only
    public final Map<UpgradeId, UpgradeDefinition> allUpgrades; //advised that players treat as read-only
    public int stalkerSpecializationInvestment; //advised that players treat as read-only
    public int maulerSpecializationInvestment; //advised that players treat as read-only
    public int casterSpecializationInvestment; //advised that players treat as read-only

    @JsonCreator
    public UpgradeState(@JsonProperty("allUpgrades") Map<UpgradeId, UpgradeDefinition> allUpgrades) {
        this.allUpgrades = allUpgrades;
        this.purchased = EnumSet.noneOf(UpgradeId.class);
    }

    /**
     * Get whether the provided id is unlocked for this teras.
     * @param id The id of the upgrade being checked.
     * @return True if the upgrade is unlocked. False otherwise.
     */
    public boolean isUnlocked(UpgradeId id) {
        return purchased.contains(id);
    }

    /**
     * Get the cost of an upgrade.
     * @param id The upgrade being checked.
     * @return The cost of the upgrade.
     */
    public int getCost(UpgradeId id) {
        return allUpgrades.get(id).cost;
    }

    /**
     * Check your investment in a given specialization
     * @param specialization The specialization to check.
     * @return Your specialization (in portents) into an area.
     */
    public int getInvestmentInSpecialization(Specialization specialization) {
        if (specialization == Specialization.CASTER) {
            return casterSpecializationInvestment;
        }
        if (specialization == Specialization.MAULER) {
            return maulerSpecializationInvestment;
        }
        if (specialization == Specialization.STALKER) {
            return stalkerSpecializationInvestment;
        }

        return -1;
    }

    /**
     * Helper method to check if you can purchase the upgrade.
     * @param id The upgrade being checked.
     * @param state The portent state of the team
     * @return Whether you can purchase the upgrade or not.
     */
    public boolean canPurchase(UpgradeId id, PortentState state) {
        //you cannot purchase something you already own
        if (purchased.contains(id)) {
            return false;
        }

        //if you don't have the portents, you cannot purchase
        if (getCost(id) > state.portents()) {
            return false;
        }

        //if you don't have the prereqs, you cannot purchase.
        // Note that this does not account for any purchases you might choose to make this tick.
        UpgradeDefinition def = allUpgrades.get(id);
        if (!purchased.containsAll(def.prereqs)) {
            return false;
        }

        //if you have enough investment in the specialization, you cannot purchase
        if (def.requiredSpecializationInvestment > getInvestmentInSpecialization(def.specialization)) {
            return false;
        }

        //otherwise, you should be able to purchase
        return true;
    }

    @Override
    public UpgradeState clone() {
        try {
            UpgradeState clone = (UpgradeState) super.clone();
            clone.purchased = purchased.clone();
            return clone;
        } catch (CloneNotSupportedException e) {
            return null;
        }
    }

    /**
     * Helper record to represent the information surrounding any upgrade.
     */
    public record UpgradeDefinition(
            UpgradeId id,
            int cost,
            int requiredSpecializationInvestment,
            Specialization specialization,
            Set<UpgradeId> prereqs
    ) {
        public UpgradeDefinition {
            prereqs = Collections.unmodifiableSet(prereqs); //make it clear that prereqs is immutable at battle starting time.
        }
    }

    /**
     * An enum of all existing upgrade IDs --- you are guaranteed a definition in allUpgrades for each.
     */
    public enum UpgradeId {
        //unspecialized upgrades
        IMMOBILIZATION_RESISTANCE_1,
        IMMOBILIZATION_RESISTANCE_2,
        IMMOBILIZATION_RESISTANCE_3,
        MINOR_HEALTH_BOOST_1,
        MINOR_HEALTH_BOOST_2,
        MINOR_HEALTH_BOOST_3,
        MINOR_VIEW_EXPANSION_1,
        MINOR_VIEW_EXPANSION_2,
        MINOR_VIEW_EXPANSION_3,
        MINOR_VIEW_ENHANCED_BOOST_1,
        MINOR_VIEW_ENHANCED_BOOST_2,
        MINOR_VIEW_ENHANCED_BOOST_3,
        MINOR_REGEN_SPEED_1,
        MINOR_REGEN_SPEED_2,
        MINOR_REGEN_SPEED_3,
        //stalker upgrades
        FEIGN_DEATH,
        FEIGN_DEATH_DURATION_1,
        FEIGN_DEATH_DURATION_2,
        FEIGN_DEATH_MOVE_1,
        FEIGN_DEATH_MOVE_2,
        CLOAKED_IN_SHADOW,
        CLOAKED_IN_SHADOW_FASTER_1,
        CLOAKED_IN_SHADOW_FASTER_2,
        SCRYING_EYE,
        SCRYING_EYE_RADIUS_1,
        SCRYING_EYE_RADIUS_2,
        SCRYING_EYE_SELECTIONS_1,
        SCRYING_EYE_SELECTIONS_2,
        BURST_FIRE,
        BURST_FIRE_EXTRA_SHOTS_1,
        BURST_FIRE_EXTRA_SHOTS_2,
        CRIPPLING_SHOT,
        CRIPPLING_SHOT_DAMAGE_BOOST_1,
        CRIPPLING_SHOT_DAMAGE_BOOST_2,
        CRIPPLING_SHOT_DAMAGE_DURATION_1,
        CRIPPLING_SHOT_DAMAGE_DURATION_2,
        CRIPPLING_SHOT_WEAKNESS,
        CRIPPLING_SHOT_WEAKNESS_DURATION_1,
        CRIPPLING_SHOT_WEAKNESS_DURATION_2,
        CRIPPLING_SHOT_WEAKNESS_INTENSITY_1,
        CRIPPLING_SHOT_WEAKNESS_INTENSITY_2,
        CRIPPLING_SHOT_BLINDNESS,
        CRIPPLING_SHOT_BLINDNESS_DURATION_1,
        CRIPPLING_SHOT_BLINDNESS_DURATION_2,
        CRIPPLING_SHOT_BLINDNESS_INTENSITY_1,
        CRIPPLING_SHOT_BLINDNESS_INTENSITY_2,
        TELEPORTING_PROJECTILE,
        TELEPORTING_PROJECTILE_FASTER_TELEPORT,
        TELEPORTING_PROJECTILE_SPELL_EFFICIENCY_1,
        TELEPORTING_PROJECTILE_SPELL_EFFICIENCY_2,
        TELEPORTING_PROJECTILE_TELEPORT_EFFICIENCY_1,
        TELEPORTING_PROJECTILE_TELEPORT_EFFICIENCY_2,
        ARTILLERY_CANNON,
        ARTILLERY_CANNON_DAMAGE_1,
        ARTILLERY_CANNON_DAMAGE_2,
        ARTILLERY_CANNON_RANGE_1,
        ARTILLERY_CANNON_RANGE_2,
        DIVINATORY_SHOT,
        DIVINATORY_SHOT_DURATION_1,
        DIVINATORY_SHOT_DURATION_2,
        DIVINATORY_SHOT_RANGE_1,
        DIVINATORY_SHOT_RANGE_2,
        SHORT_SHOT_DAMAGE_1,
        SHORT_SHOT_DAMAGE_2,
        SHORT_SHOT_DAMAGE_3,
        SHORT_SHOT_RANGE_1,
        SHORT_SHOT_RANGE_2,
        SHORT_SHOT_RANGE_3,
        LONG_SHOT_DAMAGE_1,
        LONG_SHOT_DAMAGE_2,
        LONG_SHOT_DAMAGE_3,
        POWER_SHOT_DAMAGE_1,
        POWER_SHOT_DAMAGE_2,
        POWER_SHOT_DAMAGE_3,
        SNIPERS_EYE_1,
        SNIPERS_EYE_2,
        SNIPERS_EYE_3,
        ZOOMED_SCOPE_1,
        ZOOMED_SCOPE_2,
        ZOOMED_SCOPE_3,
        //mauler upgrades
        BLOODDANCE,
        BLOODDANCE_BOOST_1,
        BLOODDANCE_BOOST_2,
        BLOODDANCE_ANTIDECAY_1,
        BLOODDANCE_ANTIDECAY_2,
        SACRIFICIAL_OFFERING,
        SACRIFICIAL_OFFERING_KILL_BONUS_1,
        SACRIFICIAL_OFFERING_KILL_BONUS_2,
        SACRIFICIAL_OFFERING_KILL_DELAY_1,
        SACRIFICIAL_OFFERING_KILL_DELAY_2,
        EMPOWERED_STRIKES,
        EMPOWERED_STRIKES_POTENCY_1,
        EMPOWERED_STRIKES_POTENCY_2,
        BLESSED_PRECISION,
        BLESSED_PRECISION_CRIT_DAMAGE_1,
        BLESSED_PRECISION_CRIT_DAMAGE_2,
        BLESSED_PRECISION_CRIT_DEFENSE_1,
        BLESSED_PRECISION_CRIT_DEFENSE_2,
        BLESSED_PRECISION_CRIT_CHANCE_1,
        BLESSED_PRECISION_CRIT_CHANCE_2,
        BLESSED_PRECISION_DEFENSE_CHANCE_1,
        BLESSED_PRECISION_DEFENSE_CHANCE_2,
        FLURRY_OF_BLOWS,
        FLURRY_OF_BLOWS_ATTACKS_1,
        FLURRY_OF_BLOWS_ATTACKS_2,
        FLURRY_OF_BLOWS_COST_1,
        FLURRY_OF_BLOWS_COST_2,
        CRIPPLING_BLOW,
        CRIPPLING_BLOW_DURATION_1,
        CRIPPLING_BLOW_DURATION_2,
        CRIPPLING_BLOW_DAMAGE_1,
        CRIPPLING_BLOW_DAMAGE_2,
        CRIPPLING_BLOW_COST_1,
        CRIPPLING_BLOW_COST_2,
        VAMPIRIC_BLOW,
        VAMPIRIC_BLOW_DURATION_1,
        VAMPIRIC_BLOW_DURATION_2,
        VAMPIRIC_BLOW_HEALING_1,
        VAMPIRIC_BLOW_HEALING_2,
        VAMPIRIC_BLOW_COST_1,
        VAMPIRIC_BLOW_COST_2,
        CHAINS_OF_KRONOS,
        CHAINS_OF_KRONOS_DURATION_1,
        CHAINS_OF_KRONOS_DURATION_2,
        CHAINS_OF_KRONOS_DAMAGE_DEFERRED_1,
        CHAINS_OF_KRONOS_DAMAGE_DEFERRED_2,
        CHAINS_OF_KRONOS_DAMAGE_NEGATED_1,
        CHAINS_OF_KRONOS_DAMAGE_NEGATED_2,
        CHAINS_OF_KRONOS_COST_1,
        CHAINS_OF_KRONOS_COST_2,
        CLOSE_PURSUIT,
        CLOSE_PURSUIT_DURATION_1,
        CLOSE_PURSUIT_DURATION_2,
        CLOSE_PURSUIT_MOVES_1,
        CLOSE_PURSUIT_MOVES_2,
        CLOSE_PURSUIT_COST_1,
        CLOSE_PURSUIT_COST_2,
        CONTINUE_THE_CHAIN,
        CONTINUE_THE_CHAIN_MOVES_1,
        CONTINUE_THE_CHAIN_MOVES_2,
        CONTINUE_THE_CHAIN_COST_1,
        CONTINUE_THE_CHAIN_COST_2,
        PSYCHE_SENSE,
        PSYCHE_SENSE_DURATION_1,
        PSYCHE_SENSE_DURATION_2,
        PSYCHE_SENSE_RANGE_1,
        PSYCHE_SENSE_RANGE_2,
        PSYCHE_SENSE_COST_1,
        PSYCHE_SENSE_COST_2,
        MELEE_DAMAGE_1,
        MELEE_DAMAGE_2,
        MELEE_DAMAGE_3,
        CRIT_DAMAGE_1,
        CRIT_DAMAGE_2,
        CRIT_DAMAGE_3,
        CRIT_DEFENSE_DAMAGE_NEGATION_1,
        CRIT_DEFENSE_DAMAGE_NEGATION_2,
        CRIT_DEFENSE_DAMAGE_NEGATION_3,
        ENDLESS_RESOLVE_1,
        ENDLESS_RESOLVE_2,
        ENDLESS_RESOLVE_3,
        EVERFLOWING_STRENGTH_1,
        EVERFLOWING_STRENGTH_2,
        EVERFLOWING_STRENGTH_3,
        //caster upgrades
        CASTERS_MOMENTUM,
        QUICK_CASTING,
        QUICK_CASTING_MORE_SPELLS,
        QUICK_CASTING_SPELL_CHARGE_1,
        QUICK_CASTING_SPELL_CHARGE_2,
        EXTRACT_MAGIC,
        EXTRACT_MAGIC_CAPACITY_1,
        EXTRACT_MAGIC_CAPACITY_2,
        EXTRACT_MAGIC_CAPACITY_3,
        EXTRACT_MAGIC_TRAP_1,
        EXTRACT_MAGIC_TRAP_POTENCY_1,
        EXTRACT_MAGIC_TRAP_POTENCY_2,
        EXTRACT_MAGIC_DISPLACEMENT,
        EXTRACT_MAGIC_DISPLACEMENT_POTENCY_1,
        EXTRACT_MAGIC_DISPLACEMENT_POTENCY_2,
        EXTRACT_MAGIC_DAMAGE_CHARGE_1,
        EXTRACT_MAGIC_DAMAGE_CHARGE_2,
        EXTRACT_MAGIC_DAMAGE_CHARGE_3,
        EMPOWERING_FLAMES,
        EMPOWERING_FLAMES_DAMAGE_1,
        EMPOWERING_FLAMES_DAMAGE_2,
        EMPOWERING_FLAMES_RANGE_1,
        EMPOWERING_FLAMES_RANGE_2,
        EMPOWERING_FLAMES_DURATION_1,
        EMPOWERING_FLAMES_DURATION_2,
        HEALING_RUNES,
        HEALING_RUNES_REGEN_1,
        HEALING_RUNES_REGEN_2,
        HEALING_RUNES_RANGE_1,
        HEALING_RUNES_RANGE_2,
        HEALING_RUNES_DURATION_1,
        HEALING_RUNES_DURATION_2,
        SWIFT_STEP,
        SWIFT_STEP_RANGE_1,
        SWIFT_STEP_RANGE_2,
        SWIFT_STEP_DURATION_1,
        SWIFT_STEP_DURATION_2,
        RUNE_OF_VULNERABILITY_TRAPS,
        RUNE_OF_VULNERABILITY_TRAPS_POTENCY_1,
        RUNE_OF_VULNERABILITY_TRAPS_POTENCY_2,
        RUNE_OF_VULNERABILITY_TRAPS_DURATION_1,
        RUNE_OF_VULNERABILITY_TRAPS_DURATION_2,
        RUNE_OF_VULNERABILITY_HELLFIRE,
        RUNE_OF_VULNERABILITY_HELLFIRE_POTENCY_1,
        RUNE_OF_VULNERABILITY_HELLFIRE_POTENCY_2,
        RUNE_OF_VULNERABILITY_HELLFIRE_DURATION_1,
        RUNE_OF_VULNERABILITY_HELLFIRE_DURATION_2,
        RUNE_OF_VULNERABILITY_DISPLACEMENT,
        RUNE_OF_VULNERABILITY_DISPLACEMENT_POTENCY_1,
        RUNE_OF_VULNERABILITY_DISPLACEMENT_POTENCY_2,
        RUNE_OF_VULNERABILITY_DISPLACEMENT_DURATION_1,
        RUNE_OF_VULNERABILITY_DISPLACEMENT_DURATION_2,
        RUNE_OF_BLINDNESS_TRAPS,
        RUNE_OF_BLINDNESS_TRAPS_POTENCY_1,
        RUNE_OF_BLINDNESS_TRAPS_POTENCY_2,
        RUNE_OF_BLINDNESS_TRAPS_DURATION_1,
        RUNE_OF_BLINDNESS_TRAPS_DURATION_2,
        RUNE_OF_BLINDNESS_HELLFIRE,
        RUNE_OF_BLINDNESS_HELLFIRE_POTENCY_1,
        RUNE_OF_BLINDNESS_HELLFIRE_POTENCY_2,
        RUNE_OF_BLINDNESS_HELLFIRE_DURATION_1,
        RUNE_OF_BLINDNESS_HELLFIRE_DURATION_2,
        RUNE_OF_BLINDNESS_DISPLACEMENT,
        RUNE_OF_BLINDNESS_DISPLACEMENT_POTENCY_1,
        RUNE_OF_BLINDNESS_DISPLACEMENT_POTENCY_2,
        RUNE_OF_BLINDNESS_DISPLACEMENT_DURATION_1,
        RUNE_OF_BLINDNESS_DISPLACEMENT_DURATION_2,
        RUNE_OF_WEAKNESS_TRAPS,
        RUNE_OF_WEAKNESS_TRAPS_POTENCY_1,
        RUNE_OF_WEAKNESS_TRAPS_POTENCY_2,
        RUNE_OF_WEAKNESS_TRAPS_DURATION_1,
        RUNE_OF_WEAKNESS_TRAPS_DURATION_2,
        RUNE_OF_WEAKNESS_HELLFIRE,
        RUNE_OF_WEAKNESS_HELLFIRE_POTENCY_1,
        RUNE_OF_WEAKNESS_HELLFIRE_POTENCY_2,
        RUNE_OF_WEAKNESS_HELLFIRE_DURATION_1,
        RUNE_OF_WEAKNESS_HELLFIRE_DURATION_2,
        RUNE_OF_WEAKNESS_DISPLACEMENT,
        RUNE_OF_WEAKNESS_DISPLACEMENT_POTENCY_1,
        RUNE_OF_WEAKNESS_DISPLACEMENT_POTENCY_2,
        RUNE_OF_WEAKNESS_DISPLACEMENT_DURATION_1,
        RUNE_OF_WEAKNESS_DISPLACEMENT_DURATION_2,
        DISORIENTING_FLAMES,
        DISORIENTING_FLAMES_DURATION_1,
        DISORIENTING_FLAMES_DURATION_2,
        DRAINING_CHAINS,
        DRAINING_CHAINS_POTENCY_1,
        DRAINING_CHAINS_POTENCY_2,
        DRAINING_CHAINS_STEAL_1,
        DRAINING_CHAINS_STEAL_2,
        DISPLACEMENT_DEBT,
        DISPLACEMENT_DEBT_PRIMARY_ABILITY,
        DISPLACEMENT_DEBT_DURATION_1,
        DISPLACEMENT_DEBT_DURATION_2,
        LINGERING_FLAMES,
        LINGERING_FLAMES_POTENCY_1,
        LINGERING_FLAMES_POTENCY_2,
        LINGERING_FLAMES_DURATION_1,
        LINGERING_FLAMES_DURATION_2,
        WARP_FRICTION,
        WARP_FRICTION_POTENCY_1,
        WARP_FRICTION_POTENCY_2,
        POISONED_TRAPS,
        POISONED_TRAPS_POTENCY_1,
        POISONED_TRAPS_POTENCY_2,
        HELLFIRE_DAMAGE_1,
        HELLFIRE_DAMAGE_2,
        HELLFIRE_DAMAGE_3,
        HELLFIRE_RANGE_1,
        HELLFIRE_RANGE_2,
        HELLFIRE_RANGE_3,
        HELLFIRE_AOE_1,
        HELLFIRE_AOE_2,
        HELLFIRE_AOE_3,
        HELLFIRE_DAMAGE_FALLOFF_1,
        HELLFIRE_DAMAGE_FALLOFF_2,
        HELLFIRE_DAMAGE_FALLOFF_3,
        TRAP_COUNT_1,
        TRAP_COUNT_2,
        TRAP_COUNT_3,
        TRAP_IMMOBILIZE_POTENCY_1,
        TRAP_IMMOBILIZE_POTENCY_2,
        TRAP_IMMOBILIZE_POTENCY_3,
        TRAP_LIFETIME_1,
        TRAP_LIFETIME_2,
        TRAP_LIFETIME_3,
        TRAP_PLACE_RANGE_1,
        TRAP_PLACE_RANGE_2,
        TRAP_PLACE_RANGE_3,
        DISPLACEMENT_RANGE_1,
        DISPLACEMENT_RANGE_2,
        DISPLACEMENT_RANGE_3,
        DISPLACEMENT_MOVE_DIST_1,
        DISPLACEMENT_MOVE_DIST_2,
        DISPLACEMENT_MOVE_DIST_3,
        MAX_SPELL_CHARGES_1,
        MAX_SPELL_CHARGES_2,
        MAX_SPELL_CHARGES_3,
        TICKS_PER_SPELL_CHARGE_1,
        TICKS_PER_SPELL_CHARGE_2,
        TICKS_PER_SPELL_CHARGE_3,
    }

    public enum Specialization {
        STALKER,
        MAULER,
        CASTER,
        NO_SPECIALIZATION
    }
}
