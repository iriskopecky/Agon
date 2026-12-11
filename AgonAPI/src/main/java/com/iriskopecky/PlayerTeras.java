package com.iriskopecky;

import com.iriskopecky.util.*;

/**
 * This class represents the contract of methods that all terata must implement,
 * the means by which the server communicates to the teras.
 */
public abstract class PlayerTeras {

    /**
     * Called on this teras once when created, providing information about this teras' starting state.
     * @param initialState The record containing all starting state information that will be provided.
     */
    public abstract void initialize(InitialState initialState);

    /**
     * Called at the beginning of every game tick, providing this teras with a view of its surroundings.
     * @param scan The view of this teras's surroundings.
     */
    public abstract void scanResults(Scan scan);

    /**
     * Called when the server is asking for what this teras' actions will be on this tick.
     * @return The pair of actions this teras would like to take this tick.
     */
    public abstract ActionPair decideActions();

    /**
     * Called when this teras is attacking another, meant to give this teras the chance to select its attack type,
     * used for crit-hit and crit-defense checks.
     * @param defender A limited view of the teras defending against this teras's attack.
     * @return What attack you want to perform.
     */
    public abstract Attack meleeAttack(TerasView defender);

    /**
     * Called when this teras is defending against an attack, meant to give this teras the chance to
     * select its defense type, used for crit-hit and crit-defense checks.
     * @param attacker A limited view of the attacking teras
     * @return What defense you wish to perform.
     */
    public abstract Defense meleeDefense(TerasView attacker);

    /**
     * Called after a fight between this teras and another, providing information on the result of that fight.
     * There is no guarantee that this will be called only once on a tick.
     * @param result The result of the fight.
     */
    public abstract void meleeFightResult(FightResult result);

    /**
     * Gives this teras the chance to choose its ranged attack if it chose to fire this tick.
     * Note that close range attacks have limited range: positions beyond that range will not fire the attack.
     * @return The position this teras wishes to attack, as well as the type of attack.
     */
    public abstract RangedAttack makeRangedAttack();

    /**
     * Called after a projectile hits its target, notifying this teras of the result.
     * @param result Whether the arrow hit a teras or not as well as where the projectile landed.
     */
    public abstract void rangedAttackResult(ProjectileResult result);

    /**
     * Gives this teras the chance to choose its magic attack this tick.
     * @return The attack information pertaining to what this teras wishes to do.
     * The attacks this teras is not doing should be null.
     */
    public abstract MagicAttack makeMagicAttack();

    /**
     * Gives this teras the chance to spend its portents on upgrades for itself.
     * @param upgradeState The state of upgrades this teras currently has.
     * @param portentState The state of portents shared by all terata owned here.
     * @return The purchase you wish to make.
     */
    public abstract Purchase spendResources(UpgradeState upgradeState, PortentState portentState);

    /**
     * Whether this teras intends to mate on this tick or not.
     * @param ally The ally this teras could choose to mate with.
     * @param portentState The available portents.
     * @return True if this teras wishes to mate, or false otherwise.
     */
    public abstract boolean shouldMate(TerasView ally, PortentState portentState);

    /**
     * Called if this teras chose to move as a secondary action, used to request what move the teras wishes to make.
     * Note that if you attempt to move into a square already occupied, the move will fail.
     * Note also that if two teras attempt to move into the same square, who moves into it and who stays stationary is random.
     * @return The move to make.
     */
    public abstract Move move();

    /**
     * Called at the end of a tick to provide an updated view of the state associated with this teras.
     * @param state The state for this teras.
     */
    public abstract void tickEndState(TickEndState state);

    /**
     * Called whenever a scan view is created that includes this teras, gives the teras the opportunity to pick an identifier to return.
     * @return A char representing this teras' identifier.
     */
    public abstract String getTerasIdentifier();
}
