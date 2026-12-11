package com.iriskopecky.agon.game.logic;

import com.iriskopecky.agon.data.Teras;
import com.iriskopecky.agon.game.runners.RunnerBridge;
import com.iriskopecky.util.*;
import com.iriskopecky.util.UpgradeState.UpgradeId;
import tools.jackson.core.type.TypeReference;
import tools.jackson.databind.json.JsonMapper;

import java.util.UUID;

/**
 * This class represents the server view (method of truth) of every PlayerTeras.
 */
public class ServerTeras {

    //store higher-level info for the teras
    private final RunnerBridge bridge;
    private final String uuid;
    private final JsonMapper mapper;
    private final long templateId;
    private final Battle battle;
    private final Teras teras;
    private final GameConfig config;

    // store game data
    private final int defaultMaxHealth;
    private int currentHealth;
    private Coord pos;
    //view dist
    private int currentViewDist;
    private final int baseViewDist;
    private int boostedViewDistDuration;
    //health
    private final int baseRegen;
    private int defaultRegen;
    //melee logic
    private final int baseMeleeRange;
    private int currentMeleeRange;
    private final int baseMeleeDamage;
    private int currentMeleeDamage;
    //ranged attack logic
    private int defaultShortRangeAttackDistance;
    private int defaultShortRangeDamage;
    private int defaultMediumRangeDamage;
    private int defaultPowerShotDamage;
    //spell attack logic
    private int defaultMaxSpellCharges;
    private int defaultTicksPerSpellCharge;
    private int ticksTillNextSpellCharge;
    private int defaultHellfireDamage;
    private int defaultHellfireRadius;
    private int defaultHellfireDamageFalloff;
    private int defaultHellfireRange;
    private int defaultTrapLifetime;
    private int defaultTrapImmobilizeTime;
    private int defaultTrapSpawnCount;
    private int defaultTrapPlaceRange;
    private int defaultDisplacementRange;
    private int defaultDisplacementMoveDist;
    private int maxImmobilizedTimer;
    private int defaultImmobilizedImmunity;
    private int immobilizedTimer;
    private int immobilizedImmunityTimer;
    private int currentSpellCharges;
    //reproduction
    private final int maxReproduceRecoveryTime;
    private int currentRecoveryTimer;
    //upgrades
    private int spentOnUpgrades;
    private UpgradeState upgradeState;

    public ServerTeras(GameConfig config, Teras templateTeras, Coord startingPos, RunnerBridge bridge, Battle battle) {
        //handle messaging the runner
        this.bridge = bridge;
        this.uuid = UUID.randomUUID().toString();
        this.mapper = JsonMapper.builder().build();
        this.battle = battle; //keep track of the battle instance for error reporting
        this.config = config;
        bridge.sendMessage(new Message(uuid, Message.Command.MAKE, null), battle);

        //prep defaults
        this.defaultMaxHealth = config.startingHealth();
        this.currentHealth = defaultMaxHealth;
        this.pos = startingPos;
        this.baseViewDist = config.defaultViewDist();
        this.currentViewDist = baseViewDist;
        this.baseMeleeRange = config.defaultMeleeRange();
        this.currentMeleeRange = baseMeleeRange;
        this.baseRegen = config.baseRegen();
        this.defaultRegen = baseRegen;
        this.templateId = templateTeras.getId();
        this.baseMeleeDamage = config.baseMeleeDamage();
        this.currentMeleeDamage = baseMeleeDamage;
        this.maxReproduceRecoveryTime = config.reproductionRecoveryTime();
        this.teras = templateTeras;
        this.spentOnUpgrades = 0;
        this.defaultShortRangeAttackDistance = config.shortRangedAttackRange();
        this.defaultShortRangeDamage = config.shortRangedAttackDefaultDamage();
        this.defaultMediumRangeDamage = config.mediumRangedAttackDefaultDamage();
        this.defaultPowerShotDamage = config.powerShotAttackDefaultDamage();
        this.defaultHellfireDamage = config.hellfireDefaultDamage();
        this.defaultHellfireRadius = config.hellfireDefaultRadius();
        this.defaultHellfireDamageFalloff = config.hellfireDefaultDamageFalloff();
        this.defaultHellfireRange = config.hellfireRange();
        this.defaultTrapLifetime = config.trapDefaultLifetime();
        this.defaultTrapImmobilizeTime = config.trapDefaultImmobilizeTime();
        this.defaultTrapSpawnCount = config.trapDefaultCount();
        this.defaultTrapPlaceRange = config.trapDefaultPlaceRange();
        this.defaultDisplacementRange = config.displacementDefaultRange();
        this.defaultDisplacementMoveDist = config.displacementDefaultMoveDist();
        this.maxImmobilizedTimer = 0;
        this.immobilizedTimer = 0;
        this.immobilizedImmunityTimer = 0;
        this.currentSpellCharges = 0;
        this.defaultImmobilizedImmunity = config.immobilizeImmunityTime();
        this.defaultMaxSpellCharges = config.startingMaxSpellCharges();
        this.defaultTicksPerSpellCharge = config.startingTicksPerSpellCharge();
        this.upgradeState = config.upgradeUtilities().startingUpgradeState().clone();
    }

    /**
     * Inform the player teras of the initial game state.
     */
    public void initialize(InitialState initialState) {
        bridge.sendMessage(new Message(uuid, Message.Command.INIT, initialState), battle);
    }

    /**
     * Inform the player teras of the game scan for this tick.
     */
    public void scanResults(Scan scan) {
        bridge.sendMessage(new Message(uuid, Message.Command.SCAN, scan), battle);
    }

    /**
     * Ask the player teras for their action choices this tick.
     */
    public ActionPair decideActions() {
        Response response = bridge.sendMessage(new Message(uuid, Message.Command.DECIDE_ACTIONS, null), battle);
        if (response == null || response.response() != Response.ResponseType.ACTION_DECISION) return null;
        return mapper.convertValue(response.data(), ActionPair.class);
    }

    /**
     * Ask the player teras for their action choices this tick.
     */
    public Pair<Integer, Integer> decideMeleeTarget() {
        Response response = bridge.sendMessage(new Message(uuid, Message.Command.DECIDE_ATTACK_TARGET, null), battle);
        if (response == null || response.response() != Response.ResponseType.MELEE_ATTACK_POS) return null;
        return mapper.convertValue(response.data(), new TypeReference<Pair<Integer, Integer>>() {});
    }

    /**
     * Ask the player teras for their attack choice.
     */
    public Attack attack(TerasView defender) {
        Response response = bridge.sendMessage(new Message(uuid, Message.Command.MELEE_ATTACK, defender), battle);
        if (response == null || response.response() != Response.ResponseType.MELEE_ATTACK) return null;
        return mapper.convertValue(response.data(), Attack.class);
    }

    /**
     * Ask the player teras for their defense choice.
     */
    public Defense defend(TerasView attacker) {
        Response response = bridge.sendMessage(new Message(uuid, Message.Command.DEFEND, attacker), battle);
        if (response == null || response.response() != Response.ResponseType.DEFENSE) return null;
        return mapper.convertValue(response.data(), Defense.class);
    }

    /**
     * Ask the player teras for their attack choice.
     */
    public RangedAttack makeRangedAttack() {
        Response response = bridge.sendMessage(new Message(uuid, Message.Command.RANGED_ATTACK, null), battle);
        if (response == null || response.response() != Response.ResponseType.RANGED_ATTACK) return null;
        return mapper.convertValue(response.data(), RangedAttack.class);
    }

    /**
     * Inform the player teras of the result of a fight
     */
    public void fightResult(FightResult result) {
        bridge.sendMessage(new Message(uuid, Message.Command.FIGHT_RESULT, result), battle);
    }

    /**
     * Inform the player teras of the result of a fight
     */
    public void projectileResult(ProjectileResult result) {
        bridge.sendMessage(new Message(uuid, Message.Command.ARROW_RESULT, result), battle);
    }

    /**
     * Ask the player teras for their attack choice.
     */
    public MagicAttack magicAttack() {
        Response response = bridge.sendMessage(new Message(uuid, Message.Command.MAGIC_ATTACK, null), battle);
        if (response == null || response.response() != Response.ResponseType.MAGIC_ATTACK) return null;
        return mapper.convertValue(response.data(), MagicAttack.class);
    }

    /**
     * Ask the player teras for their upgrade spends
     */
    public Purchase spendResources(UpgradeState upgradeState, PortentState portentState) {
        Response response = bridge.sendMessage(new Message(uuid, Message.Command.SPEND_RESOURCES, new Pair<>(upgradeState, portentState)), battle);
        if (response == null || response.response() != Response.ResponseType.PURCHASE) return null;
        return mapper.convertValue(response.data(), Purchase.class);
    }

    /**
     * Ask the player teras if they would like to mate this tick
     */
    public boolean shouldMate(TerasView ally, PortentState portentState) {
        Response response = bridge.sendMessage(new Message(uuid, Message.Command.SHOULD_MATE, new Pair<>(ally, portentState)), battle);
        if (response == null || response.response() != Response.ResponseType.WANTS_TO_MATE) return false;
        return mapper.convertValue(response.data(), Boolean.class);
    }

    /**
     * Ask the player teras for their move choice.
     */
    public Move move() {
        Response response = bridge.sendMessage(new Message(uuid, Message.Command.MOVE, null), battle);
        if (response == null || response.response() != Response.ResponseType.MOVE) return null;
        return mapper.convertValue(response.data(), Move.class);
    }

    /**
     * Inform the player teras of the end state of the tick.
     */
    public void tickEndState(TickEndState state) {
        bridge.sendMessage(new Message(uuid, Message.Command.TICK_END_STATE, state), battle);
    }

    /**
     * Ask the teras to choose a label.
     */
    public String getChosenLabel() {
        Response response = bridge.sendMessage(new Message(uuid, Message.Command.CHOOSE_LABEL, null), battle);
        if (response == null || response.response() != Response.ResponseType.LABEL) return "The label of shame";
        return mapper.convertValue(response.data(), String.class);
    }

    /**
     * Process health regen this tick
     */
    public void processRegen() {
        int prevHealth = currentHealth;
        currentHealth = Math.min(currentHealth + getCurrentRegen(), getMaxHealth());
    }

    /**
     * Boost this teras's scan range for a bit.
     */
    public void boostScanRange() {
        boostedViewDistDuration += config.expandedSightRangeTicks();
    }

    /**
     * Applies damage to this teras
     * @param damage The damage to apply
     * @return True if the teras has died as a result. False, otherwise
     */
    public boolean applyDamage(int damage) {
        int prevHealth = currentHealth;
        currentHealth -= damage;

        return currentHealth <= 0;
    }

    /**
     * Returns whether this teras is dead.
     */
    public boolean isDead() {
        return currentHealth <= 0;
    }

    /**
     * Progress view boost decay
     */
    public void tickDownViewDist() {
        if (boostedViewDistDuration > 0) {
            boostedViewDistDuration--;
        }
    }

    /**
     * Detect if this teras is immobilized
     */
    public boolean isImmobilized() {
        return immobilizedTimer > 0;
    }

    /**
     * Immobilize this teras for immobilizedTime ticks.
     */
    public void setImmobilized(int immobilizedTime) {
        //if not already immobilized, allow it.
        if (!isImmobilized()) {
            this.maxImmobilizedTimer = immobilizedTime;
            this.immobilizedTimer = maxImmobilizedTimer;
        } else {
            this.immobilizedTimer = Math.max(immobilizedTimer, immobilizedTime);
            this.maxImmobilizedTimer = Math.max(maxImmobilizedTimer, immobilizedTime);
        }
    }

    /**
     * Tick down the immobilized timer.
     */
    public void tickDownImmobilized() {
        int priorImmobilizedTimer = immobilizedTimer;
        immobilizedTimer = Math.max(0, immobilizedTimer - 1);
        immobilizedImmunityTimer = Math.max(0, immobilizedImmunityTimer - 1);
        if (immobilizedTimer == 0 && priorImmobilizedTimer != immobilizedTimer) {
            immobilizedImmunityTimer = defaultImmobilizedImmunity;
        }
    }

    /**
     * Returns whether this teras is immune to immobilization
     */
    public boolean isImmuneToImmobilization() {
        return immobilizedImmunityTimer != 0;
    }

    /**
     * Tick progression toward the next spell charge.
     */
    public void tickSpellCharges() {
        if (getCurrentSpellCharges() != getCurrentMaxSpellCharges()) {
            ticksTillNextSpellCharge--;
            if (ticksTillNextSpellCharge <= 0) {
                ticksTillNextSpellCharge = getCurrentTicksPerSpellCharge();
                currentSpellCharges = currentSpellCharges + 1;
            }
        }
    }

    public void spendSpellCharge() {
        currentSpellCharges = Math.max(currentSpellCharges - 1, 0);
    }

    /**
     * Helper to get the x position of this teras.
     */
    public int getX() {
        return this.getPos().getX();
    }

    /**
     * Helper to get the y position of this teras.
     */
    public int getY() {
        return this.getPos().getY();
    }

    /**
     * Returns whether this teras is currently reproducing
     */
    public boolean isReproducing() {
        return currentRecoveryTimer != 0;
    }

    /**
     * Mark this teras as reproducing.
     */
    public void setReproducing() {
        currentRecoveryTimer = maxReproduceRecoveryTime;
    }

    /**
     * Reduce the reproducing timer on this teras.
     */
    public void tickDownReproduction() {
        currentRecoveryTimer = Math.max(0, currentRecoveryTimer - 1);
    }

    /**
     * Add to the amount this teras has spent on itself.
     */
    public void spendOnUpgrade(int spend) {
        this.spentOnUpgrades += spend;
    }

    /**
     * Get the amount this teras has spent on upgrades for itself.
     */
    public int getSpentOnUpgrades() {
        return spentOnUpgrades;
    }

    public boolean isVisualRangeBoosted() {
        return boostedViewDistDuration != 0;
    }

    public boolean has(UpgradeState.UpgradeId id) {
        return upgradeState.isUnlocked(id);
    }



    private UpgradeConfig upgradeConfig() {
        return config.upgradeUtilities().config();
    }

    public Coord getPos() {
        return pos;
    }

    public void setPos(Coord pos) {
        this.pos = pos;
    }

    public int getCurrentHealth() {
        return currentHealth;
    }

    public void setCurrentHealth(int currentHealth) {
        this.currentHealth = currentHealth;
    }

    /**
     * Calculate view dist with respect to upgrades.
     */
    public int getCurrentViewDist() {
        int viewDist = baseViewDist;

        //minor view dist boost
        if (has(UpgradeId.MINOR_VIEW_EXPANSION_3)) {
            viewDist += upgradeConfig().general().minorViewExpansion3ViewRadiusBonus();
        } else if (has(UpgradeId.MINOR_VIEW_EXPANSION_2)) {
            viewDist += upgradeConfig().general().minorViewExpansion2ViewRadiusBonus();
        } else if (has(UpgradeId.MINOR_VIEW_EXPANSION_1)) {
            viewDist += upgradeConfig().general().minorViewExpansion1ViewRadiusBonus();
        }

        //stalker view boost
        if (has(UpgradeId.SNIPERS_EYE_3)) {
            viewDist += upgradeConfig().stalker().snipersEye3PassiveViewBonus();
        } else if (has(UpgradeId.SNIPERS_EYE_2)) {
            viewDist += upgradeConfig().stalker().snipersEye2PassiveViewBonus();
        } else if (has(UpgradeId.SNIPERS_EYE_1)) {
            viewDist += upgradeConfig().stalker().snipersEye1PassiveViewBonus();
        }

        //boosted view
        if (isVisualRangeBoosted()) {
            int viewBoost = config.expandedSightRangeBoost();

            //boosted view minor boost
            if (has(UpgradeId.MINOR_VIEW_ENHANCED_BOOST_3)) {
                viewBoost += upgradeConfig().general().minorViewEnhancedBoost3BoostedViewRadiusBonus();
            } else if (has(UpgradeId.MINOR_VIEW_ENHANCED_BOOST_2)) {
                viewBoost += upgradeConfig().general().minorViewEnhancedBoost2BoostedViewRadiusBonus();
            } else if (has(UpgradeId.MINOR_VIEW_ENHANCED_BOOST_1)) {
                viewBoost += upgradeConfig().general().minorViewEnhancedBoost1BoostedViewRadiusBonus();
            }

            //boosted view stalker
            if (has(UpgradeId.ZOOMED_SCOPE_3)) {
                viewBoost += upgradeConfig().stalker().zoomedScope3BoostViewBonus();
            } else if (has(UpgradeId.ZOOMED_SCOPE_2)) {
                viewBoost += upgradeConfig().stalker().zoomedScope2BoostViewBonus();
            } else if (has(UpgradeId.ZOOMED_SCOPE_1)) {
                viewBoost += upgradeConfig().stalker().zoomedScope1BoostViewBonus();
            }

            viewDist += viewBoost;
        }

        return viewDist;
    }

    public int getCurrentMeleeRange() {
        return baseMeleeRange;
    }

    public long getTemplateId() {return templateId;}

    public int getCurrentMeleeDamage() {
        int damage = baseMeleeDamage;

        if (has(UpgradeId.MELEE_DAMAGE_3)) {
            damage += upgradeConfig().mauler().meleeDamage3DamageBonus();
        } else if (has(UpgradeId.MELEE_DAMAGE_2)) {
            damage += upgradeConfig().mauler().meleeDamage2DamageBonus();
        } else if (has(UpgradeId.MELEE_DAMAGE_1)) {
            damage += upgradeConfig().mauler().meleeDamage1DamageBonus();
        }

        return damage;
    }

    /**
     * Calculate max health with respect to upgrades.
     */
    public int getMaxHealth() {
        int maxHealth = defaultMaxHealth;

        //handle minor health boost
        if (has(UpgradeId.MINOR_HEALTH_BOOST_3)) {
            maxHealth += upgradeConfig().general().minorHealthBoost3BonusHealth();
        } else if (has(UpgradeId.MINOR_HEALTH_BOOST_2)) {
            maxHealth += upgradeConfig().general().minorHealthBoost2BonusHealth();
        } else if (has(UpgradeId.MINOR_HEALTH_BOOST_1)) {
            maxHealth += upgradeConfig().general().minorHealthBoost1BonusHealth();
        }

        //handle mauler health boost
        if (has(UpgradeId.ENDLESS_RESOLVE_3)) {
            maxHealth += upgradeConfig().mauler().endlessResolve3BonusHealth();
        } else if (has(UpgradeId.ENDLESS_RESOLVE_2)) {
            maxHealth += upgradeConfig().mauler().endlessResolve2BonusHealth();
        } else if (has(UpgradeId.ENDLESS_RESOLVE_1)) {
            maxHealth += upgradeConfig().mauler().endlessResolve1BonusHealth();
        }

        return maxHealth;
    }

    /**
     * Calculate health regen with respect to upgrades.
     */
    public int getCurrentRegen() {
        int regen = defaultRegen;

        //handle minor regen
        if (has(UpgradeId.MINOR_REGEN_SPEED_3)) {
            regen += upgradeConfig().general().minorRegenSpeed3BonusRegen();
        } else if (has(UpgradeId.MINOR_REGEN_SPEED_2)) {
            regen += upgradeConfig().general().minorRegenSpeed2BonusRegen();
        } else if (has(UpgradeId.MINOR_REGEN_SPEED_1)) {
            regen += upgradeConfig().general().minorRegenSpeed1BonusRegen();
        }

        //handle mauler regen
        if (has(UpgradeId.EVERFLOWING_STRENGTH_3)) {
            regen += upgradeConfig().mauler().everflowingStrength3BonusRegen();
        } else if (has(UpgradeId.EVERFLOWING_STRENGTH_2)) {
            regen += upgradeConfig().mauler().everflowingStrength2BonusRegen();
        } else if (has(UpgradeId.EVERFLOWING_STRENGTH_1)) {
            regen += upgradeConfig().mauler().everflowingStrength1BonusRegen();
        }

        return regen;
    }

    public String getUUID() {
        return uuid;
    }

    public RunnerBridge getBridge() {
        return bridge;
    }

    public Teras getTeras() {
        return teras;
    }

    /**
     * Calculate short range damage with respect to upgrades.
     */
    public int getCurrentShortRangeDamage() {
        int damage = defaultShortRangeDamage;

        if (has(UpgradeId.SHORT_SHOT_DAMAGE_3)) {
            damage += upgradeConfig().stalker().shortShotDamage3DamageBonus();
        } else if (has(UpgradeId.SHORT_SHOT_DAMAGE_2)) {
            damage += upgradeConfig().stalker().shortShotDamage2DamageBonus();
        } else if (has(UpgradeId.SHORT_SHOT_DAMAGE_1)) {
            damage += upgradeConfig().stalker().shortShotDamage1DamageBonus();
        }

        return damage;
    }

    /**
     * Calculate short range attack range with respect to upgrades.
     */
    public int getCurrentShortRangeAttackDistance() {
        int range = defaultShortRangeAttackDistance;

        if (has(UpgradeId.SHORT_SHOT_RANGE_3)) {
            range += upgradeConfig().stalker().shortShotRange3RangeBonus();
        } else if (has(UpgradeId.SHORT_SHOT_RANGE_2)) {
            range += upgradeConfig().stalker().shortShotRange2RangeBonus();
        } else if (has(UpgradeId.SHORT_SHOT_RANGE_1)) {
            range += upgradeConfig().stalker().shortShotRange1RangeBonus();
        }

        return range;
    }

    /**
     * Calculate long range damage with respect to upgrades.
     */
    public int getCurrentMediumRangeDamage() {
        int damage = defaultMediumRangeDamage;

        if (has(UpgradeId.LONG_SHOT_DAMAGE_3)) {
            damage += upgradeConfig().stalker().longShotDamage3DamageBonus();
        } else if (has(UpgradeId.LONG_SHOT_DAMAGE_2)) {
            damage += upgradeConfig().stalker().longShotDamage2DamageBonus();
        } else if (has(UpgradeId.LONG_SHOT_DAMAGE_1)) {
            damage += upgradeConfig().stalker().longShotDamage1DamageBonus();
        }

        return damage;
    }

    /**
     * Calculate power shot damage with respect to upgrades.
     */
    public int getCurrentPowerShotDamage() {
        int damage = defaultPowerShotDamage;

        if (has(UpgradeId.POWER_SHOT_DAMAGE_3)) {
            damage += upgradeConfig().stalker().powerShotDamage3DamageBonus();
        } else if (has(UpgradeId.POWER_SHOT_DAMAGE_2)) {
            damage += upgradeConfig().stalker().powerShotDamage2DamageBonus();
        } else if (has(UpgradeId.POWER_SHOT_DAMAGE_1)) {
            damage += upgradeConfig().stalker().powerShotDamage1DamageBonus();
        }

        return damage;
    }

    /**
     * Calculate hellfire damage with respect to upgrades.
     */
    public int getCurrentHellfireDamage() {
        int damage = defaultHellfireDamage;

        if (has(UpgradeId.HELLFIRE_DAMAGE_3)) {
            damage += upgradeConfig().caster().hellfireDamage3DamageBonus();
        } else if (has(UpgradeId.HELLFIRE_DAMAGE_2)) {
            damage += upgradeConfig().caster().hellfireDamage2DamageBonus();
        } else if (has(UpgradeId.HELLFIRE_DAMAGE_1)) {
            damage += upgradeConfig().caster().hellfireDamage1DamageBonus();
        }

        return damage;
    }

    /**
     * Calculate hellfire aoe with respect to upgrades.
     */
    public int getCurrentHellfireRadius() {
        int radius = defaultHellfireRadius;

        if (has(UpgradeId.HELLFIRE_AOE_3)) {
            radius += upgradeConfig().caster().hellfireAoe3RadiusBonus();
        } else if (has(UpgradeId.HELLFIRE_AOE_2)) {
            radius += upgradeConfig().caster().hellfireAoe2RadiusBonus();
        } else if (has(UpgradeId.HELLFIRE_AOE_1)) {
            radius += upgradeConfig().caster().hellfireAoe1RadiusBonus();
        }

        return radius;
    }

    /**
     * Calculate trap lifetime with respect to upgrades.
     */
    public int getCurrentTrapLifetime() {
        int life = defaultTrapLifetime;

        if (has(UpgradeId.TRAP_LIFETIME_3)) {
            life += upgradeConfig().caster().trapLifetime3ExtraLifetimeTicks();
        } else if (has(UpgradeId.TRAP_LIFETIME_2)) {
            life += upgradeConfig().caster().trapLifetime2ExtraLifetimeTicks();
        } else if (has(UpgradeId.TRAP_LIFETIME_1)) {
            life += upgradeConfig().caster().trapLifetime1ExtraLifetimeTicks();
        }

        return life;
    }

    /**
     * Calculate trap immobilize potency with respect to upgrades.
     */
    public int getCurrentTrapImmobilizeTime() {
        int trapTime = defaultTrapImmobilizeTime;

        if (has(UpgradeId.TRAP_IMMOBILIZE_POTENCY_3)) {
            trapTime += upgradeConfig().caster().trapImmobilizePotency3ExtraImmobilizeTicks();
        } else if (has(UpgradeId.TRAP_IMMOBILIZE_POTENCY_2)) {
            trapTime += upgradeConfig().caster().trapImmobilizePotency2ExtraImmobilizeTicks();
        } else if (has(UpgradeId.TRAP_IMMOBILIZE_POTENCY_1)) {
            trapTime += upgradeConfig().caster().trapImmobilizePotency1ExtraImmobilizeTicks();
        }

        return trapTime;
    }

    /**
     * Calculate trap immobilize resistance with respect to upgrades.
     */
    public int getCurrentTrapImmobilizeResistance() {
        if (has(UpgradeId.IMMOBILIZATION_RESISTANCE_3)) {
            return upgradeConfig().general().immobilizationResistance3TicksReduced();
        } else if (has(UpgradeId.IMMOBILIZATION_RESISTANCE_2)) {
            return upgradeConfig().general().immobilizationResistance2TicksReduced();
        } else if (has(UpgradeId.IMMOBILIZATION_RESISTANCE_1)) {
            return upgradeConfig().general().immobilizationResistance1TicksReduced();
        }

        return 0;
    }

    public int getCurrentTrapSpawnCount() {
        int trapSpawnCount = defaultTrapSpawnCount;

        if (has(UpgradeId.TRAP_COUNT_3)) {
            trapSpawnCount += upgradeConfig().caster().trapCount3ExtraTraps();
        } else if (has(UpgradeId.TRAP_COUNT_2)) {
            trapSpawnCount += upgradeConfig().caster().trapCount2ExtraTraps();
        } else if (has(UpgradeId.TRAP_COUNT_1)) {
            trapSpawnCount += upgradeConfig().caster().trapCount1ExtraTraps();
        }

        return trapSpawnCount;
    }

    public int getCurrentHellfireDamageFalloff() {
        int damageFalloff = defaultHellfireDamageFalloff;

        if (has(UpgradeId.HELLFIRE_DAMAGE_FALLOFF_3)) {
            damageFalloff -= upgradeConfig().caster().hellfireDamageFalloff3DamageBonus();
        } else if (has(UpgradeId.HELLFIRE_DAMAGE_FALLOFF_2)) {
            damageFalloff -= upgradeConfig().caster().hellfireDamageFalloff2DamageBonus();
        } else if (has(UpgradeId.HELLFIRE_DAMAGE_FALLOFF_1)) {
            damageFalloff -= upgradeConfig().caster().hellfireDamageFalloff1DamageBonus();
        }

        return Math.max(damageFalloff, 0);
    }

    public int getCurrentDisplacementRange() {
        int displacementRange = defaultDisplacementRange;

        if (has(UpgradeId.DISPLACEMENT_RANGE_3)) {
            displacementRange += upgradeConfig().caster().displacementRange3RangeBonus();
        } else if (has(UpgradeId.DISPLACEMENT_RANGE_2)) {
            displacementRange += upgradeConfig().caster().displacementRange2RangeBonus();
        } else if (has(UpgradeId.DISPLACEMENT_RANGE_1)) {
            displacementRange += upgradeConfig().caster().displacementRange1RangeBonus();
        }

        return displacementRange;
    }

    public int getCurrentDisplacementMoveDist() {
        int displacementMoveDist = defaultDisplacementMoveDist;

        if (has(UpgradeId.DISPLACEMENT_MOVE_DIST_3)) {
            displacementMoveDist += upgradeConfig().caster().displacementMoveDist3MoveDistanceBonus();
        } else if (has(UpgradeId.DISPLACEMENT_MOVE_DIST_2)) {
            displacementMoveDist += upgradeConfig().caster().displacementMoveDist2MoveDistanceBonus();
        } else if (has(UpgradeId.DISPLACEMENT_MOVE_DIST_1)) {
            displacementMoveDist += upgradeConfig().caster().displacementMoveDist1MoveDistanceBonus();
        }

        return displacementMoveDist;
    }

    public int getCurrentTrapPlaceRange() {
        int trapRange = defaultTrapPlaceRange;

        if (has(UpgradeId.TRAP_PLACE_RANGE_3)) {
            trapRange += upgradeConfig().caster().trapPlaceRange3RangeBonus();
        } else if (has(UpgradeId.TRAP_PLACE_RANGE_2)) {
            trapRange += upgradeConfig().caster().trapPlaceRange2RangeBonus();
        } else if (has(UpgradeId.TRAP_PLACE_RANGE_1)) {
            trapRange += upgradeConfig().caster().trapPlaceRange1RangeBonus();
        }

        return trapRange;
    }

    public int getTicksTillSpellCharge() {
        return ticksTillNextSpellCharge;
    }

    public int getCurrentMaxSpellCharges() {
        int maxCharges = defaultMaxSpellCharges;

        if (has(UpgradeId.MAX_SPELL_CHARGES_3)) {
            maxCharges += upgradeConfig().caster().maxSpellCharges3MaxChargesBonus();
        } else if (has(UpgradeId.MAX_SPELL_CHARGES_2)) {
            maxCharges += upgradeConfig().caster().maxSpellCharges2MaxChargesBonus();
        } else if (has(UpgradeId.MAX_SPELL_CHARGES_1)) {
            maxCharges += upgradeConfig().caster().maxSpellCharges1MaxChargesBonus();
        }

        return maxCharges;
    }

    public int getCurrentTicksPerSpellCharge() {
        int ticksTillSpellCharge = defaultTicksPerSpellCharge;

        if (has(UpgradeId.TICKS_PER_SPELL_CHARGE_3)) {
            ticksTillSpellCharge -= upgradeConfig().caster().ticksPerSpellCharge3RechargeTicksReduced();
        } else if (has(UpgradeId.TICKS_PER_SPELL_CHARGE_2)) {
            ticksTillSpellCharge -= upgradeConfig().caster().ticksPerSpellCharge2RechargeTicksReduced();
        } else if (has(UpgradeId.TICKS_PER_SPELL_CHARGE_1)) {
            ticksTillSpellCharge -= upgradeConfig().caster().ticksPerSpellCharge1RechargeTicksReduced();
        }

        return ticksTillSpellCharge;
    }

    public int getCurrentHellfireRange() {
        int range = defaultHellfireRange;

        if (has(UpgradeId.HELLFIRE_RANGE_3)) {
            range += upgradeConfig().caster().hellfireRange3RangeBonus();
        } else if (has(UpgradeId.HELLFIRE_RANGE_2)) {
            range += upgradeConfig().caster().hellfireRange2RangeBonus();
        } else if (has(UpgradeId.HELLFIRE_RANGE_1)) {
            range += upgradeConfig().caster().hellfireRange1RangeBonus();
        }

        return range;
    }

    public int getCurrentSpellCharges() {
        return currentSpellCharges;
    }

    public UpgradeState getUpgradeState() {return upgradeState;}
}
