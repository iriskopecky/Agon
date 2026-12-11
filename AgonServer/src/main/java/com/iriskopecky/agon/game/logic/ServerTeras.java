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
    private final int maxHealth;
    private int currentHealth;
    private Coord pos;
    //view dist
    private int currentViewDist;
    private final int baseViewDist;
    private int boostedViewDistDuration;
    //health
    private final int baseRegen;
    private int currentRegen;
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
        this.maxHealth = config.startingHealth();
        this.currentHealth = maxHealth;
        this.pos = startingPos;
        this.baseViewDist = config.defaultViewDist();
        this.currentViewDist = baseViewDist;
        this.baseMeleeRange = config.defaultMeleeRange();
        this.currentMeleeRange = baseMeleeRange;
        this.baseRegen = config.baseRegen();
        this.currentRegen = baseRegen;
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
        currentHealth = Math.min(currentHealth + currentRegen, maxHealth);
    }

    /**
     * Boost this teras's scan range for a bit.
     */
    public void boostScanRange() {
        boostedViewDistDuration += config.expandedSightRangeTicks();
        //repeated boosts only extend duration, not dist even further.
        currentViewDist = baseViewDist + config.expandedSightRangeBoost();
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

        if (boostedViewDistDuration == 0) {
            currentViewDist = baseViewDist;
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

    public int getCurrentViewDist() {
        return currentViewDist;
    }

    public void setCurrentViewDist(int currentViewDist) {
        this.currentViewDist = currentViewDist;
    }

    public int getCurrentMeleeRange() {
        return currentMeleeRange;
    }

    public void setCurrentMeleeRange(int currentMeleeRange) {
        this.currentMeleeRange = currentMeleeRange;
    }

    public long getTemplateId() {return templateId;}

    public int getCurrentMeleeDamage() {
        return currentMeleeDamage;
    }

    public int getMaxHealth() {return maxHealth;}

    public int getCurrentRegen() {return currentRegen;}

    public String getUUID() {
        return uuid;
    }

    public RunnerBridge getBridge() {
        return bridge;
    }

    public Teras getTeras() {
        return teras;
    }

    public int getCurrentShortRangeDamage() {
        return defaultShortRangeDamage;
    }

    public int getCurrentShortRangeAttackDistance() {
        return defaultShortRangeAttackDistance;
    }

    public int getCurrentMediumRangeDamage() {
        return defaultMediumRangeDamage;
    }

    public int getCurrentPowerShotDamage() {
        return defaultPowerShotDamage;
    }

    public int getCurrentHellfireDamage() {
        return defaultHellfireDamage;
    }
    public int getCurrentHellfireRadius() {
        return defaultHellfireRadius;
    }

    public int getCurrentTrapLifetime() {
        return defaultTrapLifetime;
    }

    public int getCurrentTrapImmobilizeTime() {
        return defaultTrapImmobilizeTime;
    }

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
        return defaultTrapSpawnCount;
    }

    public int getCurrentHellfireDamageFalloff() {
        return defaultHellfireDamageFalloff;
    }

    public int getCurrentDisplacementRange() {
        return defaultDisplacementRange;
    }

    public int getCurrentDisplacementMoveDist() {
        return defaultDisplacementMoveDist;
    }

    public int getCurrentTrapPlaceRange() {
        return defaultTrapPlaceRange;
    }

    public int getCurrentSpellCharges() {
        return currentSpellCharges;
    }

    public int getTicksTillSpellCharge() {
        return ticksTillNextSpellCharge;
    }

    public int getCurrentMaxSpellCharges() {
        return defaultMaxSpellCharges;
    }

    public int getCurrentTicksPerSpellCharge() {
        return defaultTicksPerSpellCharge;
    }

    public int getCurrentHellfireRange() {
        return defaultHellfireRange;
    }

    public UpgradeState getUpgradeState() {return upgradeState;}
}
