package com.iriskopecky.agon.game.logic;

import com.iriskopecky.agon.data.Teras;
import com.iriskopecky.agon.game.Colors;
import com.iriskopecky.agon.game.logic.GameBoard.Position;
import com.iriskopecky.agon.game.runners.RunnerBridge;
import com.iriskopecky.util.*;
import com.iriskopecky.util.Attack.AttackType;
import com.iriskopecky.util.Defense.DefenseType;
import com.iriskopecky.agon.game.logic.BattleReplay.TickChanges.*;

import java.util.*;

import static com.iriskopecky.util.ActionPair.PrimaryAction.*;
import static com.iriskopecky.util.ActionPair.SecondaryAction.*;

public class Battle {

    //main game data
    private final GameConfig config;
    private final GameBoard board;
    private final Random seededRandom;
    private ArrayList<ServerTeras> players;
    private Map<Long, TerasGlobalData> globalData;
    //generator tracking
    private PortentGenerator generator = null;
    private ArrayList<GameBoard.Position> generatorTerritory = null;
    private int ticksTillGeneratorChange;
    private ArrayList<GameBoard.Position> prevGeneratorTerritory = null; //used for rendering reversible changes to generator location
    private boolean generatorChangedThisTick = false; //used for rendering reversible changes to generator location
    private ArrayList<PortentsChangedPosition> portentsChanged; //used for rendering updates to portents on the map.
    //track the remaining changes to the state of the game for ease of rendering
    private ArrayList<GlobalDataChange> teamChanges = null;
    private ArrayList<TerasChange> terasChanges = null;
    private ArrayList<String> killedThisTick = null;
    private ArrayList<BattleReplay.FreshTeras> spawned;
    private ArrayList<MeleeEvent> meleeEvents;
    private ArrayList<ProjectileImpactEvent> projectileImpactEvents;
    private ArrayList<PendingHellfire> hellfireThisTick;
    private ArrayList<DisplacementEvent> displacementEvents;
    //keep track of win conditions
    private ArrayList<Map.Entry<Long, TerasGlobalData>> winningTeams;
    private int tick;
    //keep track of error conditions
    private Error error; //null if no error has been encountered yet
    //keep track of the teras pending mate
    private final ArrayList<MatePair> pairsPendingReproduction;
    //keep track of projectiles pending fall
    private final ArrayList<Projectile> pendingProjectiles;
    private final ArrayList<PendingHellfire> pendingHellfire;
    private final HashMap<Position, Trap> traps;

    /**
     * Initialize the board to be ready for a fight.
     * @param config The game config for this battle.
     */
    public Battle(GameConfig config, ArrayList<RunnerBridge> bridges) {
        //main config
        this.config = config;
        this.board = new GameBoard(config);
        this.seededRandom = new Random(config.gameSeed());
        winningTeams = null;
        tick = 0;

        //handle portents
        portentsChanged = new ArrayList<>();
        spawnPortentGenerator(false);
        distributePortents();
        this.ticksTillGeneratorChange = config.portentGeneratorDuration();

        //handle players
        generateTeras(bridges);
        pairsPendingReproduction = new ArrayList<>();

        //init errorMessage to the no-error state
        error = null;

        //handle combat elems spawned on the board.
        pendingProjectiles = new ArrayList<>();
        pendingHellfire = new ArrayList<>();
        traps = new HashMap<>();
    }

    /**
     * Check if the battle has ended or not.
     * @return True if an end condition has been met, false otherwise.
     */
    public boolean checkEndConditions() {
        ArrayList<Map.Entry<Long, TerasGlobalData>> surviving = new ArrayList<>();
        //get all the teams still alive
        for (Map.Entry<Long, TerasGlobalData> entries : globalData.entrySet()) {
            TerasGlobalData data = entries.getValue();
            //if this team has surviving teras, keep track of them.
            if (data.surviving > 0) {
                surviving.add(entries);
            }
        }

        //if the game is not over yet, we have not reached an end condition.
        if (tick < config.gameMaxDuration() && surviving.size() > 1) {
            return false;
        }

        //at ths point the game is over, figure out who won.

        if (surviving.isEmpty()) return true; //the game is over but there was no winner (draw)
        //if only one team is alive, they win by default
        if (surviving.size() == 1) {
            winningTeams = surviving;
        } else {
            //else, rank by portents collected
            int mostPortents = -1;
            ArrayList<Map.Entry<Long, TerasGlobalData>> winners = new ArrayList<>();
            for (Map.Entry<Long, TerasGlobalData> entry : surviving) {
                //if we have a tie, add them to the list
                if (entry.getValue().portents == mostPortents) {
                    winners.add(entry);
                } else if (entry.getValue().portents > mostPortents) { //else if we have a new winner
                    mostPortents = entry.getValue().portents;
                    winners.clear();
                    winners.add(entry);
                }
            }
            winningTeams = winners;
        }

        return true;
    }

    /**
     * Run one game tick.
     */
    public void tick() {
        //update per-tick replay state
        generatorChangedThisTick = false;
        ticksTillGeneratorChange--;
        teamChanges = new ArrayList<>();
        terasChanges = new ArrayList<>();
        killedThisTick = new ArrayList<>();
        portentsChanged = new ArrayList<>();
        spawned = new ArrayList<>();
        meleeEvents = new ArrayList<>();
        projectileImpactEvents = new ArrayList<>();
        hellfireThisTick = new ArrayList<>();
        displacementEvents = new ArrayList<>();

        //move the generator if necessary
        if (ticksTillGeneratorChange <= 0) {
            spawnPortentGenerator(true);
            ticksTillGeneratorChange = config.portentGeneratorDuration();
        }

        //pass sight info
        generateSightLines();

        //action stage
        ActionWrapper parsedActions = determineActions();

        //ranged attack spawn projectiles
        spawnProjectiles(parsedActions);

        //process all remaining attacks
        handleAttacks(parsedActions);

        //process regens
        processRegens(parsedActions);

        //process resource collection
        processPortentCollection(parsedActions);

        //process scan range boost
        processScanRangeBoost(parsedActions);

        //move stage
        processMoves(parsedActions);

        //reproduction stage
        handlePendingMates();
        offerReproduction();

        //spend resource check stage
        offerUpgradeShopping();

        //tick down duration effects
        tickDownDurations();

        //notify teras of updated state (ie globaldata, portents, etc)
        notifyState();

        //distribute resources onto the map for the next tick
        distributePortents();

        //move to the next tick
        tick++;
    }

    /**
     * Distribute portents onto the game map uniformly and then extra at hotspots.
     */
    private void distributePortents() {
        //spawn portents uniformly across the entire board
        for (int i = 0; i < config.generalPortentsPerTick(); i++) {
            Position pos = board.getRandomPos(seededRandom);
            pos.addPortent();
            //track the addition
            PortentsChangedPosition.updatePortentsChanged(portentsChanged, pos.getPortents() - 1, pos.getPortents(), pos);
        }

        //spawn portents at the generator
        generator.generatePortents(generatorTerritory, config.generatedPortentsPerTick(), seededRandom, portentsChanged);
    }

    /**
     * Generates and distributes sight lines to the terata.
     */
    private void generateSightLines() {
        //for each teras, generate the view and send it
        for (ServerTeras teras : players) {
            teras.scanResults(ViewWrapperUtils.buildScan(teras, board));
        }
    }

    /**
     * Determine a list of actions to be performed.
     */
    private ActionWrapper determineActions() {
        //lists to collect the requested actions and necessary data to execute them
        ArrayList<Pair<ServerTeras, ActionPair>> validatedResult = new ArrayList<>();
        ArrayList<Pair<ServerTeras, ActionPair>> meleeActionPairs = new ArrayList<>();
        ArrayList<ServerTeras> terasPendingResourceCollection = new ArrayList<>();
        ArrayList<ServerTeras> terasPendingMove = new ArrayList<>();
        ArrayList<ServerTeras> terasPendingRegen = new ArrayList<>();
        ArrayList<ServerTeras> terasPendingScanRangeBoost = new ArrayList<>();
        ArrayList<ServerTeras> terasPendingRangedAttack = new ArrayList<>();
        ArrayList<ServerTeras> terasPendingMagicAttack = new ArrayList<>();

        //for every teras, ask what action they wish to perform and store it for execution
        for (ServerTeras teras : players) {
            ActionPair requestedActions = teras.decideActions();
            //if the requested actions are valid, store it
            if (ViewWrapperUtils.validateActionPair(requestedActions, teras, board)) {
                validatedResult.add(new Pair<>(teras, requestedActions));
                //extract the three possible actions chosen
                ActionPair.PrimaryAction primary = requestedActions.primary();
                ActionPair.SecondaryAction secondary = requestedActions.secondary();
                ActionPair.SecondaryAction primarySubstitute = requestedActions.primarySubstitute();
                //mark melee actions for handling
                if (primary == MELEE_ATTACK) {
                    meleeActionPairs.add(new Pair<>(teras, requestedActions));
                }
                //mark ranged actions for handling
                if (primary == RANGED_ATTACK) {
                    terasPendingRangedAttack.add(teras);
                }
                //mark spells for handling
                if (primary == SPELL_ATTACK) {
                    terasPendingMagicAttack.add(teras);
                }
                //mark resource collection for handling
                if (primary == GATHER_PORTENT) {
                    terasPendingResourceCollection.add(teras);
                }
                //mark move for handling, account for double-actions
                if (secondary == MOVE) {
                    terasPendingMove.add(teras);
                }
                if (primary == REPLACE_WITH_SECONDARY && primarySubstitute == MOVE) {
                    terasPendingMove.add(teras);
                }
                //mark regen for handling, account for double-actions
                if (secondary == REGEN) {
                    terasPendingRegen.add(teras);
                }
                if (primary == REPLACE_WITH_SECONDARY && primarySubstitute == REGEN) {
                    terasPendingRegen.add(teras);
                }
                //mark scan range boost for handling, account for double-actions
                if (secondary == EXPAND_SCAN_RANGE) {
                    terasPendingScanRangeBoost.add(teras);
                }
                if (primary == REPLACE_WITH_SECONDARY && primarySubstitute == EXPAND_SCAN_RANGE) {
                    terasPendingScanRangeBoost.add(teras);
                }
            }
        }

        //build the wrapper and return
        return new ActionWrapper(validatedResult, meleeActionPairs, terasPendingResourceCollection, terasPendingMove,
                terasPendingRegen, terasPendingScanRangeBoost, terasPendingRangedAttack, terasPendingMagicAttack);
    }

    /**
     * Process all teras seeking to regenerate this turn.
     * @param wrapper The wrapper for all actions to be completed this tick.
     */
    private void processRegens(ActionWrapper wrapper) {
        //for every teras pending regen
        for (ServerTeras teras : wrapper.terasPendingRegen()) {
            //get health before the regen for change tracking
            int prevHealth = teras.getCurrentHealth();
            //perform the regeneration
            teras.processRegen();
            //get the result for change tracking
            int afterHealth = teras.getCurrentHealth();
            //store the change if any regeneration happened
            if (prevHealth != afterHealth) {
                TerasChange.updateTerasChange(terasChanges, teras.getX(), teras.getY(), teras.getX(), teras.getY(),
                        prevHealth, afterHealth, teras.isVisualRangeBoosted(), teras.isVisualRangeBoosted(),
                        teras.getSpentOnUpgrades(), teras.getSpentOnUpgrades(), teras.getUUID());
            }
        }
    }

    /**
     * Process all teras farming portents this tick.
     * @param wrapper The wrapper for all actions to be completed this tick.
     */
    private void processPortentCollection(ActionWrapper wrapper) {
        //for each teras spending its turn to farm portents
        for (ServerTeras teras : wrapper.terasPendingResourceCollection()) {
            Position position = board.getGamePos(teras.getX(), teras.getY());
            //if there is a portent to farm
            if (position.getPortents() > 0) {
                //grab the value before the change for tracking
                int posBefore = position.getPortents();
                //execute the change
                for (int i = 0; i < config.maxPortentsGatheredPerTick(); i++) {
                    position.removePortent();
                }
                //store the result
                PortentsChangedPosition.updatePortentsChanged(portentsChanged, posBefore, position.getPortents(), position);
                //update teamwide portent counts
                int added = posBefore - position.getPortents();
                int before = globalData.get(teras.getTemplateId()).portents;
                globalData.get(teras.getTemplateId()).portents += added;
                int alive = globalData.get(teras.getTemplateId()).surviving;
                GlobalDataChange.updateGlobalChange(teamChanges, before, before + added, alive, alive, teras.getTemplateId());
            }
        }
    }

    /**
     * Process teras who decided to boost their scan range
     * @param wrapper The wrapper for all actions to be completed this tick.
     */
    private void processScanRangeBoost(ActionWrapper wrapper) {
        //for each teras spending its turn to boost scan range
        for (ServerTeras teras : wrapper.terasPendingScanRangeBoost()) {
            boolean prevState = teras.isVisualRangeBoosted();
            teras.boostScanRange();
            TerasChange.updateTerasChange(terasChanges, teras.getX(), teras.getY(), teras.getX(), teras.getY(),
                    teras.getCurrentHealth(), teras.getCurrentHealth(), prevState, teras.isVisualRangeBoosted(),
                    teras.getSpentOnUpgrades(), teras.getSpentOnUpgrades(), teras.getUUID());
        }
    }

    /**
     * Process melee attacks.
     * @param wrapper The wrapper for all actions to be completed this tick.
     * @return A list of teras marked for death.
     */
    private MeleeAttackReturn processMeleeAttacks(ActionWrapper wrapper) {
        //prepare to keep track of the teras that will die.
        // Use a set so we don't have weird cases where a teras is dealt a blow after already being dead.
        Set<ServerTeras> markedForDeath = new HashSet<>();
        //keep track of the results of the fights for processing
        ArrayList<PendingFightResult> pendingFightResults = new ArrayList<>();

        //for every attack to handle
        for (Pair<ServerTeras, ActionPair> attackPair : wrapper.meleeActionPairs()) {
            //get the teras involved
            ServerTeras attacker = attackPair.first();
            ActionPair actionInfo = attackPair.second();
            //get the teras's target
            Pair<Integer, Integer> requestedTarget = attacker.decideMeleeTarget();
            //skip them if they gave bad input
            if (requestedTarget == null || requestedTarget.first() == null || requestedTarget.second() == null) {
                continue;
            }
            Position attackPos = board.getGamePos(requestedTarget.first(), requestedTarget.second());
            int dist = attackPos.getComponentDistance(board.getGamePos(attacker.getX(), attacker.getY()), board.getWidth(), board.getHeight());
            //ensure the attacker did not miss
            if (!attackPos.isPositionOccupied() || dist > attacker.getCurrentMeleeRange()) {
                continue; //attack missed lol embarrassing they haven't even moved yet, skip it.
            }
            ServerTeras defender = attackPos.getOccupant();
            //handle the crit mechanic
            boolean critHit = false;
            boolean critDefense = false;
            int attackChoice = -1;
            int defenseChoice = -1;
            //crit hit against reproducing defenders
            if (defender.isReproducing()) {
                critHit = true;
            } else {
                //get the attack and defense options chosen by either side
                Attack attackWrapper = attacker.attack(ViewWrapperUtils.genTerasView(defender));
                Defense defenseWrapper = defender.defend(ViewWrapperUtils.genTerasView(attacker));
                AttackType attack = attackWrapper == null ? null : attackWrapper.attack();
                DefenseType defense = defenseWrapper == null ? null : defenseWrapper.defense();
                if (attack == null && defense == null) {
                    continue;
                }
                if (attack != null) {
                    attackChoice = attack.ordinal();
                }
                if (defense != null) {
                    defenseChoice = defense.ordinal();
                }
                //decide if anybody got a critical defense or a critical hit
                if (attack == null || (attack == AttackType.PIERCE && defense == DefenseType.DEFLECT
                        || attack == AttackType.SLASH && defense == DefenseType.SHIELD
                        || attack == AttackType.BLUDGEON && defense == DefenseType.DODGE)) {
                    critDefense = true;
                }
                if (defense == null || (attack == AttackType.BLUDGEON && defense == DefenseType.SHIELD
                        || attack == AttackType.SLASH && defense == DefenseType.DEFLECT
                        || attack == AttackType.PIERCE && defense == DefenseType.DODGE)) {
                    critHit = true;
                }
            }
            //calculate the damage to deal
            int baseDamage = attacker.getCurrentMeleeDamage();
            if (critHit) {
                baseDamage = Math.round(baseDamage * config.attackCritMult());
            }
            if (critDefense) {
                baseDamage = Math.round(baseDamage * config.defenseCritMult());
            }
            //apply the damage, keeping track of the change for rendering
            int prevHealth = defender.getCurrentHealth();
            boolean killed = defender.applyDamage(baseDamage);
            int postHealth = defender.getCurrentHealth();
            //handle deaths
            if (killed) {
                markedForDeath.add(defender);
            } else { //note down the damage dealt
                TerasChange.updateTerasChange(terasChanges, defender.getX(), defender.getY(),
                        defender.getX(), defender.getY(),
                        prevHealth, postHealth, defender.isVisualRangeBoosted(), defender.isVisualRangeBoosted(),
                        defender.getSpentOnUpgrades(), defender.getSpentOnUpgrades(), defender.getUUID());
            }

            //notify participants of the result.
            FightResult attackerResult = new FightResult(critHit, critDefense, killed, false, baseDamage);
            FightResult defenderResult = new FightResult(critHit, critDefense, killed, true, baseDamage);
            pendingFightResults.add(new PendingFightResult(attacker, attackerResult));
            pendingFightResults.add(new PendingFightResult(defender, defenderResult));

            //build the melee event for rendering
            MeleeEvent event = new MeleeEvent(attacker.getX(), attacker.getY(), attackChoice, defender.getX(),
                    defender.getY(), defenseChoice, defender.getTemplateId(), attacker.getTemplateId(), critDefense, critHit);
            meleeEvents.add(event);
        }

        return new MeleeAttackReturn(markedForDeath, pendingFightResults);
    }

    /**
     * Spawn all projectiles  for teras who chose to fire this tick.
     */
    private void spawnProjectiles(ActionWrapper wrapper) {
        //for each teras wanting to make a ranged attack
        for (ServerTeras terasPendingRangedAttack : wrapper.terasPendingRangedAttack) {
            RangedAttack attack = terasPendingRangedAttack.makeRangedAttack();
            if (attack == null || attack.type() == null) continue; //if communication failed don't run the attack.
            int targetX = attack.x();
            int targetY = attack.y();
            Position target = board.getGamePos(targetX, targetY);
            //if the attack is a short range attack
            if (attack.type() == RangedAttack.RangedAttackType.CLOSE_RANGE) {
                //validate attack is within range
                Position terasPos = board.getGamePos(terasPendingRangedAttack.getX(), terasPendingRangedAttack.getY());
                int distance = terasPos.getComponentDistance(target, board.getWidth(), board.getHeight());
                if (distance > terasPendingRangedAttack.getCurrentShortRangeAttackDistance()) {
                    continue; //out of range, don't do the attack
                }
                //spawn the projectile
                pendingProjectiles.add(new Projectile(target, config.shortRangedAttackArrivalTime(),
                        terasPendingRangedAttack.getCurrentShortRangeDamage(), terasPendingRangedAttack, attack.type(), board));
            //else if attack is standard attack
            } else if (attack.type() == RangedAttack.RangedAttackType.FULL_RANGE) {
                pendingProjectiles.add(new Projectile(target, config.mediumRangedAttackArrivalTime(),
                        terasPendingRangedAttack.getCurrentMediumRangeDamage(), terasPendingRangedAttack, attack.type(), board));
            //else if the attack is the good ol power shot
            } else if (attack.type() == RangedAttack.RangedAttackType.POWER_SHOT) {
                pendingProjectiles.add(new Projectile(target, config.powerShotAttackArrivalTime(),
                        terasPendingRangedAttack.getCurrentPowerShotDamage(), terasPendingRangedAttack, attack.type(), board));
            }
        }
    }

    /**
     * Handle all projectiles currently pending arrival.
     */
    private void handlePendingProjectiles(Set<ServerTeras> alreadyKilled, Set<ServerTeras> immune) {
        Set<Projectile> markedForDeletion = new HashSet<>();

        //for every projectile that needs handling
        for (Projectile projectile : pendingProjectiles) {
            //if the projectile has landed
            if (projectile.ticks <= 0) {
                markedForDeletion.add(projectile);
                ServerTeras hit = projectile.pos.getOccupant();
                boolean didHit = false;
                //if we hit something
                if (hit != null && !immune.contains(hit)) {
                    didHit = true;
                    int prevHealth = hit.getCurrentHealth();
                    boolean killed = hit.applyDamage(projectile.damage);
                    if (killed) {
                        alreadyKilled.add(hit);
                    } else { //note down the damage dealt
                        TerasChange.updateTerasChange(terasChanges, hit.getX(), hit.getY(), hit.getX(), hit.getY(),
                                prevHealth, hit.getCurrentHealth(), hit.isVisualRangeBoosted(), hit.isVisualRangeBoosted(),
                                hit.getSpentOnUpgrades(), hit.getSpentOnUpgrades(), hit.getUUID());
                    }
                }
                //notify the teras of the hit or lack thereof if they're bad at aiming
                ProjectileResult result = new ProjectileResult(projectile.pos.getX(), projectile.pos.getY(), didHit);
                projectile.owner.projectileResult(result);
                //make the renderer view of the projectile impact
                projectileImpactEvents.add(new ProjectileImpactEvent(projectile.pos.getX(), projectile.pos.getY(), projectile.type, projectile.owner.getUUID()));
            } else { //let the projectile fall for a while longer.
                projectile.ticks--;
            }
        }
        pendingProjectiles.removeAll(markedForDeletion);
    }

    /**
     * Handle spells that will be cast this tick.
     * @param wrapper The actions this tick.
     * @param alreadyDead The set of teras already dead.
     */
    private Set<ServerTeras> handleSpells(ActionWrapper wrapper, Set<ServerTeras> alreadyDead) {
        //handle already-pending hellfire
        Set<PendingHellfire> toRemove = new HashSet<>();
        for (PendingHellfire pending : pendingHellfire) {
            pending.ticks--;
            //if the hellfire is spawning this tick.
            if (pending.ticks <= 0) {
                toRemove.add(pending);
                hellfireThisTick.add(pending);
                //get those hit
                Set<ServerTeras> hit = new HashSet<>();
                pending.impactedPositions.forEach((pos) -> {
                    if (pos.isPositionOccupied()) {
                        hit.add(pos.getOccupant());
                    }
                });
                //apply damage
                hit.forEach((teras) -> {
                    int distance = pending.pos.getComponentDistance(board.getGamePos(teras.getX(), teras.getY()),
                            board.getWidth(), board.getHeight());
                    int damage = Math.max(pending.damage - pending.damageFalloff * distance, 0);
                    int prevHealth = teras.getCurrentHealth();
                    boolean killed = teras.applyDamage(damage);
                    if (killed) {
                        alreadyDead.add(teras);
                    } else { //note down the damage dealt
                        TerasChange.updateTerasChange(terasChanges, teras.getX(), teras.getY(), teras.getX(), teras.getY(),
                                prevHealth, teras.getCurrentHealth(), teras.isVisualRangeBoosted(), teras.isVisualRangeBoosted(),
                                teras.getSpentOnUpgrades(), teras.getSpentOnUpgrades(), teras.getUUID());
                    }
                });
            }
        }
        pendingHellfire.removeAll(toRemove);

        //handle pending traps
        Set<Position> trapsToRemove = new HashSet<>();
        for (Map.Entry<Position, Trap> trapEntry : traps.entrySet()) {
            //check if we need to remove the trap
            if (trapEntry.getValue().remainingLifetime <= 0) {
                trapsToRemove.add(trapEntry.getKey());
            } else {
                trapEntry.getValue().remainingLifetime--;
            }
        }
        trapsToRemove.forEach((traps::remove));

        Set<ServerTeras> displaced = new HashSet<>();
        //ensure order is randomized, important for displacement.
        Collections.shuffle(wrapper.terasPendingMagicAttack, seededRandom);
        //handle spell choices this tick
        for (ServerTeras teras : wrapper.terasPendingMagicAttack) {
            //skip teras with no spell charges remaining
            if (teras.getCurrentSpellCharges() == 0) continue;

            MagicAttack choice = teras.magicAttack();
            //ensure at least one choice has been made
            if (choice == null || (choice.displacement() == null && choice.hellfire() == null && choice.traps() == null)) {
                continue;
            }

            //handle hellfire spawning
            if (choice.hellfire() != null) {
                int x = choice.hellfire().x();
                int y = choice.hellfire().y();
                Position pos = board.getGamePos(x, y);
                int dist = pos.getComponentDistance(board.getGamePos(teras.getX(), teras.getY()), board.getWidth(), board.getHeight());
                //if not in range, don't allow the hellfire
                if (teras.getCurrentHellfireRange() < dist) {
                    continue;
                }
                int damage = teras.getCurrentHellfireDamage();
                int damageFalloff = teras.getCurrentHellfireDamageFalloff();
                int radius = teras.getCurrentHellfireRadius();
                PendingHellfire hellfire = new PendingHellfire(pos, radius,
                        config.hellfireArrivalTime(), damage, damageFalloff, teras, board);
                pendingHellfire.add(hellfire);
                teras.spendSpellCharge();
                continue;
            }

            //handle traps spawning
            if (choice.traps() != null) {
                if (choice.traps().coords() == null) continue;
                //for each coord
                int spawned = 0;
                for (Pair<Integer, Integer> xyCoord : choice.traps().coords()) {
                    if (xyCoord == null || xyCoord.first() == null || xyCoord.second() == null) continue;

                    //if the teras has spawned all of its traps
                    if (spawned >= teras.getCurrentTrapSpawnCount()) {
                        break;
                    }
                    int x = xyCoord.first();
                    int y = xyCoord.second();
                    Position pos = board.getGamePos(x, y);
                    int dist = pos.getComponentDistance(board.getGamePos(teras.getX(), teras.getY()), board.getWidth(), board.getHeight());
                    //if you can't place a trap there, don't place it but let the user spawn an extra in recompense
                    if (traps.containsKey(pos) || pos.isPositionOccupied() || dist > teras.getCurrentTrapPlaceRange()) {
                        continue;
                    }
                    //place the trap
                    Trap trap = new Trap(pos, teras.getCurrentTrapImmobilizeTime(), teras.getCurrentTrapLifetime(), teras);
                    traps.put(pos, trap);
                    spawned++;
                }

                if (spawned > 0) {
                    teras.spendSpellCharge();
                }

                continue;
            }

            // handle displacement
            Position from = board.getGamePos(choice.displacement().fromX(), choice.displacement().fromY());
            Position to = board.getGamePos(choice.displacement().toX(), choice.displacement().toY());
            //if this is a miss, skip
            if (!from.isPositionOccupied()) {
                continue;
            }
            //if to is not somewhere we can put a teras, skip
            if (to.isPositionOccupied()) {
                continue;
            }
            //ensure to is within range of from
            int moveDist = from.getComponentDistance(to, board.getWidth(), board.getHeight());
            if (moveDist > teras.getCurrentDisplacementMoveDist()) {
                continue;
            }

            //ensure from is within range of the caster
            int range = board.getGamePos(teras.getX(), teras.getY()).getComponentDistance(from, board.getWidth(), board.getHeight());
            if (range > teras.getCurrentDisplacementRange()) {
                continue;
            }

            //ensure the caster is not targeting themselves while immobilized
            if (from.getOccupant().getUUID().equals(teras.getUUID()) && teras.isImmobilized()) {
                continue;
            }

            //at this point we can make the displacement
            ServerTeras toMove = from.getOccupant();
            from.removeOccupyingTeras(toMove);
            to.addOccupyingTeras(toMove);
            toMove.setPos(to.getCoords());
            handleTrapTrigger(toMove, true);
            displaced.add(toMove);
            TerasChange.updateTerasChange(terasChanges, from.getX(), from.getY(),
                    to.getX(), to.getY(),
                    toMove.getCurrentHealth(), toMove.getCurrentHealth(), toMove.isVisualRangeBoosted(),
                    toMove.isVisualRangeBoosted(), toMove.getSpentOnUpgrades(), toMove.getSpentOnUpgrades(), toMove.getUUID());
            teras.spendSpellCharge();
            displacementEvents.add(new DisplacementEvent(teras.getX(), teras.getY(), from.getX(), from.getY(), to.getX(), to.getY(), teras.getTemplateId()));
        }

        return displaced;
    }

    /**
     * Helper to trigger any traps that the teras might have stepped on when it moved to its current position.
     * @param moved The teras that moved.
     */
    private void handleTrapTrigger(ServerTeras moved, boolean displaced) {
        Position pos = board.getGamePos(moved.getX(), moved.getY());
        if (traps.containsKey(pos)) {
            Trap trap = traps.get(pos);
            int immobilizeTime = trap.immobilizeTime - moved.getCurrentTrapImmobilizeResistance();
            if (immobilizeTime > 0 && !moved.isImmuneToImmobilization()) {
                //if we stepped into the trap (without displacement), we have already moved and need to block movement for an extra tick
                immobilizeTime = displaced ? immobilizeTime : immobilizeTime + 1;
                moved.setImmobilized(immobilizeTime);
            }
            traps.remove(pos);
        }
    }

    /**
     * Process all moves queued.
     * @param wrapper The action wrapper for this tick.
     */
    private void processMoves(ActionWrapper wrapper) {
        //ensure move orders are random so that collision wins are random
        Collections.shuffle(wrapper.terasPendingMove(), seededRandom);

        //for each teras to move, process it
        for (ServerTeras teras : wrapper.terasPendingMove()) {
            //if the teras is immobilized, skip it.
            if (teras.isImmobilized()) {
                continue;
            }

            Move move = teras.move();

            //if the user gave an invalid move, skip their turn
            if (move == null || move.moveDirection() == null) {
                continue;
            }

            //get the move positions
            Position oldPos = board.getGamePos(teras.getX(), teras.getY());
            Position newPos = oldPos.offset(move.moveDirection(), 1, board);

            //if the user has tried to move into an occupied space, disallow it.
            if (newPos.isPositionOccupied()) {
                continue;
            }

            //move the teras.
            oldPos.removeOccupyingTeras(teras);
            newPos.addOccupyingTeras(teras);
            teras.setPos(newPos.getCoords());
            handleTrapTrigger(teras, false);

            //note down the pos change
            TerasChange.updateTerasChange(terasChanges, oldPos.getX(), oldPos.getY(),
                    newPos.getX(), newPos.getY(), teras.getCurrentHealth(), teras.getCurrentHealth(),
                    teras.isVisualRangeBoosted(), teras.isVisualRangeBoosted(), teras.getSpentOnUpgrades(),
                    teras.getSpentOnUpgrades(), teras.getUUID());
        }
    }

    /**
     * Find all teras that can reproduce, offer them the chance, and then handle it.
     */
    private void offerReproduction() {
        ArrayList<ServerTeras> toProcess = new ArrayList<>(players);

        while (!toProcess.isEmpty()) {
            ServerTeras current = toProcess.getLast();
            if (current.isReproducing()) {
                toProcess.removeLast();
                continue;
            }

            ArrayList<ServerTeras> neighbors = neighbors(current);

            //filter for viable matches.
            List<ServerTeras> compatible = neighbors.stream()
                    .filter((potential) -> !potential.isReproducing() && potential.getTemplateId() == current.getTemplateId())
                    .toList();
            //if there are no viable matches, this teras doesn't get the choice to mate.
            if (compatible.isEmpty()) {
                toProcess.removeLast();
                continue;
            }

            int portents = globalData.get(current.getTemplateId()).portents;

            //for every possible option, see if they can mate and allow them to do so if desired.
            for (ServerTeras mateOption : compatible) {
                boolean currentChoice = current.shouldMate(ViewWrapperUtils.genTerasView(mateOption), new PortentState(portents));
                boolean optionChoice = mateOption.shouldMate(ViewWrapperUtils.genTerasView(current), new PortentState(portents));
                //if they should mate
                if (currentChoice && optionChoice) {
                    current.setReproducing();
                    mateOption.setReproducing();
                    MatePair pair = new MatePair(current, mateOption);
                    pairsPendingReproduction.add(pair);
                    toProcess.remove(mateOption);
                    break;
                }
            }

            //remove this teras (and if it is in a mating pair, we removed the other already) from consideration.
            toProcess.remove(current);
        }
    }

    /**
     * Get all teras within one tile of this one.
     * @param teras The teras to search around.
     * @return A list of neighbors
     */
    private ArrayList<ServerTeras> neighbors(ServerTeras teras) {
        ArrayList<ServerTeras> neighbors = new ArrayList<>();
        Position terasPos = board.getGamePos(teras.getX(), teras.getY());

        //for each adjacent tile, get any teras within
        for (Move.Direction dir : Move.Direction.values()) {
            Position adjacent = terasPos.offset(dir, 1, board);
            if (adjacent.isPositionOccupied()) {
                neighbors.addAll(adjacent.getOccupyingTeras());
            }
        }

        return neighbors;
    }

    private void handlePendingMates() {
        ArrayList<MatePair> toRemove = new ArrayList<>();
        //for each mating pair, check if they're done
        for (MatePair pair : pairsPendingReproduction) {
            ServerTeras first = pair.first;
            ServerTeras second = pair.second;
            boolean atLeastOneDone = !first.isReproducing() && !second.isReproducing();
            //if at least one is done, remove the mating pair and spawn a new one.
            if (atLeastOneDone) {
                toRemove.add(pair);
                Position spawnPos;
                //find a position to spawn the new teras nearby
                Position pos1 = findCloseEmptyPosition(board.getGamePos(first.getX(), first.getY()));
                if (pos1 == null) { //the first one had nothing adjacent
                    Position pos2 = findCloseEmptyPosition(board.getGamePos(second.getX(), second.getY()));
                    if (pos2 == null) { //the second had nothing adjacent: can't spawn it.
                        continue;
                    } else {
                        spawnPos = pos2;
                    }
                } else {
                    spawnPos = pos1;
                }
                //spawn a new ServerTeras
                ServerTeras offspring = new ServerTeras(config, first.getTeras(), spawnPos.getCoords(), first.getBridge(), this);
                spawnPos.addOccupyingTeras(offspring);
                players.add(offspring);
                //inform it of its initial state intel
                offspring.initialize(new InitialState(config.startingHealth(), config.baseMeleeDamage(),
                        config.defaultMeleeRange(), config.shortRangedAttackDefaultDamage(),
                        config.shortRangedAttackRange(), config.shortRangedAttackArrivalTime(),
                        config.mediumRangedAttackDefaultDamage(), config.mediumRangedAttackArrivalTime(),
                        config.powerShotAttackDefaultDamage(), config.powerShotAttackArrivalTime(),
                        config.startingSpellCharges(), config.startingMaxSpellCharges(), config.startingTicksPerSpellCharge(),
                        config.hellfireDefaultDamage(), config.hellfireDefaultRadius(), config.hellfireDefaultDamageFalloff(),
                        config.hellfireRange(),
                        config.trapDefaultLifetime(), config.trapDefaultImmobilizeTime(), 0,
                        config.trapDefaultCount(), config.trapDefaultPlaceRange(), config.displacementDefaultRange(),
                        config.displacementDefaultMoveDist(), config.defaultViewDist(), config.startingPortents(),
                        config.width(), config.height(), config.competitors().size() - 1,
                        config.baseRegen(), config.attackCritMult(), config.defenseCritMult(),
                        offspring.getX(), offspring.getY(), seededRandom, offspring.getUpgradeState()));
                spawned.add(new BattleReplay.FreshTeras(offspring.getTemplateId(), offspring.getMaxHealth(), offspring.getCurrentHealth(),
                        spawnPos.getX(), spawnPos.getY(), offspring.getUUID(), true, 0, offspring.isVisualRangeBoosted()));
                TerasGlobalData data = globalData.get(offspring.getTemplateId());
                GlobalDataChange.updateGlobalChange(teamChanges, data.portents, data.portents, data.surviving,
                        ++data.surviving, offspring.getTemplateId());
            }
        }
        //remove all pairs that finished their mating process
        pairsPendingReproduction.removeAll(toRemove);
    }

    /**
     * Find a nearby empty position
     * @param start The position to start from.
     * @return A position that is empty or null if none exist.
     */
    private Position findCloseEmptyPosition(Position start) {
        for (Move.Direction dir : Move.Direction.values()) {
            Position test = start.offset(dir, 1, board);
            if (!test.isPositionOccupied()) {
                return test;
            }
        }

        return null;
    }

    /**
     * Handle all attacks that will happen this tick.
     */
    private void handleAttacks(ActionWrapper parsedActions) {
        //handle melee attacks
        MeleeAttackReturn result = processMeleeAttacks(parsedActions);
        // notify teras of the results
        result.results.forEach((pending) -> {
            pending.teras.fightResult(pending.result);
        });

        //handle spells
        Set<ServerTeras> killed = result.killed;
        Set<ServerTeras> immuneToProjectilesDueToDisplacement = handleSpells(parsedActions, killed);

        //handle ranged projectiles falling
        handlePendingProjectiles(result.killed, immuneToProjectilesDueToDisplacement);

        //clear the killed
        players.removeAll(killed);
        parsedActions.terasPendingMove().removeAll(killed);
        parsedActions.terasPendingResourceCollection().removeAll(killed);
        parsedActions.terasPendingRegen().removeAll(killed);
        parsedActions.terasPendingScanRangeBoost().removeAll(killed);
        pairsPendingReproduction.removeIf((pair) -> pair.first.isDead() || pair.second.isDead());
        killed.forEach((dead) -> {
            board.getGamePos(dead.getX(), dead.getY()).removeOccupyingTeras(dead);
            killedThisTick.add(dead.getUUID());

            //tally the death in the scoreboard
            TerasGlobalData data = globalData.get(dead.getTemplateId());
            int prevAlive = data.surviving;
            data.surviving = Math.max(data.surviving - 1, 0);
            GlobalDataChange.updateGlobalChange(teamChanges, data.portents, data.portents, prevAlive, data.surviving, dead.getTemplateId());
        });
    }

    /**
     * Offer teras the chance to buy upgrades on this tick.
     */
    private void offerUpgradeShopping() {
        //for each teras, offer the chance to buy some upgrades.
        for (ServerTeras teras : players) {
            UpgradeState upgradeState = teras.getUpgradeState();
            TerasGlobalData teamData = globalData.get(teras.getTemplateId());
            PortentState currentPortentState = new PortentState(teamData.portents);
            Purchase purchase = teras.spendResources(upgradeState, currentPortentState);
            if (purchase == null || purchase.upgrade() == null) {
                continue;
            }
            //execute the purchase
            UpgradeUtil.tryApplyPurchase(purchase.upgrade(), teras, teamData, teamChanges);
        }
    }

    /**
     * Ensure all duration-based effects are decreased appropriately
     */
    private void tickDownDurations() {
        for (ServerTeras teras : players) {
            boolean prevState = teras.isVisualRangeBoosted();
            teras.tickDownViewDist();
            teras.tickDownImmobilized();
            teras.tickDownReproduction();
            teras.tickSpellCharges();
            boolean afterState = teras.isVisualRangeBoosted();
            //update the state (if this tick down ended the visual boost.
            if (prevState != afterState) {
                TerasChange.updateTerasChange(terasChanges, teras.getX(), teras.getY(),
                        teras.getX(), teras.getY(), teras.getCurrentHealth(), teras.getCurrentHealth(),
                        prevState, afterState, teras.getSpentOnUpgrades(),
                        teras.getSpentOnUpgrades(), teras.getUUID());
            }
        }
    }

    /**
     * Notify all terata of their state at the end of this tick.
     */
    private void notifyState() {
        for (ServerTeras teras : players) {
            //package all the state we inform teras of
            int portents = globalData.get(teras.getTemplateId()).portents;
            int health = teras.getCurrentHealth();
            int maxHealth = teras.getMaxHealth();
            int viewDist = teras.getCurrentViewDist();
            int meleeDamage = teras.getCurrentMeleeDamage();
            int shortRange = teras.getCurrentShortRangeAttackDistance();
            int shortRangeDamage = teras.getCurrentShortRangeDamage();
            int longRangeDamage = teras.getCurrentMediumRangeDamage();
            int powerShotDamage = teras.getCurrentPowerShotDamage();
            int spellCharges = teras.getCurrentSpellCharges();
            int maxSpellCharges = teras.getCurrentMaxSpellCharges();
            int spellChargesPerTick = teras.getCurrentTicksPerSpellCharge();
            int ticksTillSpellCharge = teras.getTicksTillSpellCharge();
            int hellfireDamage = teras.getCurrentHellfireDamage();
            int hellfireRadius = teras.getCurrentHellfireRadius();
            int hellfireFalloff = teras.getCurrentHellfireDamageFalloff();
            int hellfireRange = teras.getCurrentHellfireRange();
            int trapLifetime = teras.getCurrentTrapLifetime();
            int trapImmobilizeTime = teras.getCurrentTrapImmobilizeTime(); //note that this is before the trapped teras applies their own trap resistance.
            int trapImmobilizeResistance = teras.getCurrentTrapImmobilizeResistance();
            int trapSpawnCount = teras.getCurrentTrapSpawnCount();
            int trapPlaceRange = teras.getCurrentTrapPlaceRange();
            int displacementRange = teras.getCurrentDisplacementRange();
            int displacementMoveDist = teras.getCurrentDisplacementMoveDist();
            int meleeRange = teras.getCurrentMeleeRange();
            int regenAmount = teras.getCurrentRegen();
            TickEndState state = new TickEndState(portents, health, maxHealth, viewDist, meleeDamage, meleeRange,
                    shortRange, shortRangeDamage, longRangeDamage, powerShotDamage, spellCharges, ticksTillSpellCharge,
                    spellChargesPerTick, maxSpellCharges, hellfireDamage, hellfireRadius, hellfireFalloff, hellfireRange,
                    trapLifetime, trapImmobilizeTime, trapImmobilizeResistance, trapSpawnCount, trapPlaceRange,
                    displacementRange, displacementMoveDist,  regenAmount, teras.getX(), teras.getY(), teras.getUpgradeState());
            //send the package to the teras
            teras.tickEndState(state);
        }
    }

    /**
     * Generate teras on the game board
     */
    private void generateTeras(ArrayList<RunnerBridge> bridges) {
        players = new ArrayList<>();
        //prep storage of per-team global data
        globalData = new HashMap<>();
        //for every teras type, generate serverTeras
        for (int terasIndex = 0; terasIndex < config.competitors().size(); terasIndex++) {
            //get the template and the associated data.
            // Competitors, competitorCount, and runnerBridge should be index-parallel
            Teras templateTeras = config.competitors().get(terasIndex);
            int numToGenerate = config.competitorCount().get(terasIndex);
            RunnerBridge bridge = bridges.get(terasIndex);
            //generate every teras instance
            for (int i = 0; i < numToGenerate; i++) {
                //find somewhere to put it
                Position pos = board.findRandomUnoccupiedPos(seededRandom);
                //if the board is big enough to fit the teras
                if (pos != null) {
                    //create the teras
                    ServerTeras teras = new ServerTeras(config, templateTeras, pos.getCoords(), bridge, this);
                    players.add(teras);
                    pos.addOccupyingTeras(teras);
                    //inform it of its initial state intel
                    teras.initialize(new InitialState(config.startingHealth(), config.baseMeleeDamage(),
                            config.defaultMeleeRange(), config.shortRangedAttackDefaultDamage(),
                            config.shortRangedAttackRange(), config.shortRangedAttackArrivalTime(),
                            config.mediumRangedAttackDefaultDamage(), config.mediumRangedAttackArrivalTime(),
                            config.powerShotAttackDefaultDamage(), config.powerShotAttackArrivalTime(),
                            config.startingSpellCharges(), config.startingMaxSpellCharges(), config.startingTicksPerSpellCharge(),
                            config.hellfireDefaultDamage(), config.hellfireDefaultRadius(), config.hellfireDefaultDamageFalloff(),
                            config.hellfireRange(), config.trapDefaultLifetime(), config.trapDefaultImmobilizeTime(), 0,
                            config.trapDefaultCount(), config.trapDefaultPlaceRange(), config.displacementDefaultRange(),
                            config.displacementDefaultMoveDist(), config.defaultViewDist(), config.startingPortents(),
                            config.width(), config.height(), config.competitors().size() - 1,
                            config.baseRegen(), config.attackCritMult(), config.defenseCritMult(),
                            teras.getX(), teras.getY(), seededRandom, teras.getUpgradeState()));
                } else {
                    //TODO error handling
                }
            }
            //generate global data for this team
            //generate a color either in order of the predefined colors or random if we ran out.
            String color;
            if (terasIndex > Colors.values().length - 1) {
                color = Colors.getRandom(seededRandom);
            } else {
                color = Colors.values()[terasIndex].getHex();
            }
            globalData.put(templateTeras.getId(), new TerasGlobalData(config.startingPortents(), templateTeras.getIconUrl(), color, numToGenerate, templateTeras.getName()));
        }
    }

    /**
     * Spawns a new resource generator, clearing the old one.
     * @param random Whether to randomly pick a new location or to use the center of the game board.
     */
    private void spawnPortentGenerator(boolean random) {
        //resolve the spawn location
        int x;
        int y;
        if (random) { //pick somewhere random to put the generator
            x = seededRandom.nextInt(config.width());
            y = seededRandom.nextInt(config.height());
        } else { //spawn it in the middle of the board at the beginning of every match.
            x = config.width() / 2;
            y = config.height() / 2;
        }

        //keep track of the old positions for generator update rendering and reversal
        if (generator != null) {
            prevGeneratorTerritory = new ArrayList<>(generatorTerritory);
            generatorChangedThisTick = true;
        }

        //get root location
        Position rootPos = board.getGamePos(x, y);

        //build generator
        generator = new PortentGenerator(rootPos, config);
        generatorTerritory = generator.resolveGeneratorTerritory(board);
    }

    /**
     * Build the user-view of the initial state of the board for replay.
     */
    public BattleReplay.InitialState buildInitialState() {
        //get portents at the position.
        ArrayList<BattleReplay.InitialState.InitialPortents> initialPortents = new ArrayList<>();
        for (PortentsChangedPosition change : portentsChanged) {
            initialPortents.add(new BattleReplay.InitialState.InitialPortents(change.pos.getX(),
                    change.pos.getY(), change.after));
        }

        //get initial terata
        ArrayList<BattleReplay.FreshTeras> freshTeras = new ArrayList<>();
        for (ServerTeras teras : players) {
            //TODO note that using template id as the team id locks us in to no battles between the same Teras.
            // We need to enforce that restriction in the interface
            freshTeras.add(new BattleReplay.FreshTeras(teras.getTemplateId(), teras.getMaxHealth(), teras.getCurrentHealth(),
                    teras.getX(), teras.getPos().getY(), teras.getUUID(), true, teras.getSpentOnUpgrades(), teras.isVisualRangeBoosted()));
        }

        //get generators
        ArrayList<BattleReplay.GeneratorTile> initialGenerators = new ArrayList<>();
        for (Position pos : generatorTerritory) {
            initialGenerators.add(new BattleReplay.GeneratorTile(pos.getX(), pos.getY()));
        }

        return new BattleReplay.InitialState(initialPortents, freshTeras, initialGenerators);
    }

    /**
     * Build the changes between this tick and last.
     */
    public BattleReplay.TickChanges buildTickUpdates() {
        //get changes in portents
        ArrayList<BattleReplay.TickChanges.PortentChange> portentChanges = new ArrayList<>();
        for (PortentsChangedPosition pos : portentsChanged) {
            portentChanges.add(new BattleReplay.TickChanges.PortentChange(pos.before, pos.after, pos.pos.getX(), pos.pos.getY()));
        }

        //get generator change
        ArrayList<BattleReplay.GeneratorTile> oldTiles = null;
        ArrayList<BattleReplay.GeneratorTile> newTiles = null;
        if (generatorChangedThisTick) {
            oldTiles = new ArrayList<>();
            newTiles = new ArrayList<>();
            for (Position pos : prevGeneratorTerritory) {
                oldTiles.add(new BattleReplay.GeneratorTile(pos.getX(), pos.getY()));
            }
            for (Position pos : generatorTerritory) {
                newTiles.add(new BattleReplay.GeneratorTile(pos.getX(), pos.getY()));
            }
        }

        //get global data change
        ArrayList<BattleReplay.TickChanges.TeamChange> updatedTeams = new ArrayList<>();
        for (GlobalDataChange change : teamChanges) {
            updatedTeams.add(new BattleReplay.TickChanges.TeamChange(change.prevPortents, change.afterPortents, change.prevAlive, change.afterAlive, change.id));
        }

        //get teras changes
        ArrayList<BattleReplay.TickChanges.TerasChange> terataChanged = new ArrayList<>();
        for (TerasChange change : terasChanges) {
            terataChanged.add(new BattleReplay.TickChanges.TerasChange(change.uuid, change.afterX, change.afterY, change.prevX, change.prevY, change.prevHealth, change.afterHealth, change.prevViewBoost, change.afterViewBoost, change.prevUpgradeSpending, change.afterUpgradeSpending));
        }

        //get pending projectiles
        ArrayList<PendingProjectileView> pendingProjectileViews = new ArrayList<>();
        for (Projectile projectile : pendingProjectiles) {
            pendingProjectileViews.add(new PendingProjectileView(projectile.owner.getTemplateId(), projectile.pos.getX(), projectile.pos.getY(),
                    projectile.startingPos.getX(), projectile.startingPos.getY(), projectile.startingTicks, projectile.ticks, projectile.type));
        }

        //get hellfire
        ArrayList<PendingHellfireTile> hellfire = new ArrayList<>();
        for (PendingHellfire pending : pendingHellfire) {
            for (Position pos : pending.impactedPositions) {
                hellfire.add(new PendingHellfireTile(pos.getX(), pos.getY(), pending.ticks, pending.startingTicks));
            }
        }
        for (PendingHellfire pending : hellfireThisTick) {
            for (Position pos : pending.impactedPositions) {
                hellfire.add(new PendingHellfireTile(pos.getX(), pos.getY(), pending.ticks, pending.startingTicks));
            }
        }

        //get traps
        ArrayList<TrapView> trapViews = new ArrayList<>();
        for (Map.Entry<Position, Trap> trap : traps.entrySet()) {
            trapViews.add(new TrapView(trap.getKey().getX(), trap.getKey().getY(), trap.getValue().remainingLifetime,
                    trap.getValue().startingLifetime, trap.getValue().owner.getTemplateId()));
        }

        //construct the tick change.
        return new BattleReplay.TickChanges(portentChanges, generatorChangedThisTick, newTiles, oldTiles, updatedTeams,
                terataChanged, killedThisTick, spawned, meleeEvents, pendingProjectileViews, projectileImpactEvents,
                hellfire, trapViews, displacementEvents);
    }

    /**
     * Build a view of the initial teams.
     */
    public Map<Long, BattleReplay.TerataTeam> buildInitialTeams() {
        HashMap<Long, BattleReplay.TerataTeam> output = new HashMap<>();
        //for every team, store a view of them.
        for (Map.Entry<Long, TerasGlobalData> data : globalData.entrySet()) {
            BattleReplay.TerataTeam team = new BattleReplay.TerataTeam(data.getValue().portents,
                    data.getValue().imageUrl, data.getValue().color, data.getValue().teamName, data.getValue().surviving);
            output.put(data.getKey(), team);
        }
        return output;
    }

    public ArrayList<Long> getWinningTeams() {
        if (winningTeams == null) return null;

        ArrayList<Long> toReturn = new ArrayList<>();
        for (Map.Entry<Long, TerasGlobalData> team : winningTeams) {
            toReturn.add(team.getKey());
        }
        return toReturn;
    }

    /**
     * Helper to facilitate passing of errors to the battle from the runnerBridge.
     */
    public void reportError(String error, Teras teras, Message message) {
        this.error = new Error(teras, error, message);
    }

    public boolean hasErrored() {
        return this.error != null;
    }

    public Error getError() {
        return this.error;
    }

    /**
     * Convenience for passing all of this data through as the return of one method.
     */
    record ActionWrapper(
            ArrayList<Pair<ServerTeras, ActionPair>> allValidatedActionPairs,
            ArrayList<Pair<ServerTeras, ActionPair>> meleeActionPairs,
            ArrayList<ServerTeras> terasPendingResourceCollection,
            ArrayList<ServerTeras> terasPendingMove,
            ArrayList<ServerTeras> terasPendingRegen,
            ArrayList<ServerTeras> terasPendingScanRangeBoost,
            ArrayList<ServerTeras> terasPendingRangedAttack,
            ArrayList<ServerTeras> terasPendingMagicAttack
    ) {}

    record PendingFightResult(
            ServerTeras teras,
            FightResult result
    ) {}

    record MeleeAttackReturn(
            Set<ServerTeras> killed,
            List<PendingFightResult> results
    ) {}

    public record Error(
            Teras responsible,
            String error,
            Message responsibleMessage
    ) {}

    public record MatePair(
            ServerTeras first,
            ServerTeras second
    ) {}

    public static class DamageEvent {
        public ServerTeras teras;
        public int healthBefore;
        public int healthAfter;

        public DamageEvent(ServerTeras teras, int healthBefore, int healthAfter) {
            this.teras = teras;
            this.healthBefore = healthBefore;
            this.healthAfter = healthAfter;
        }

        public int getDamage() {
            return healthAfter - healthBefore;
        }
    }

    static class Projectile {
        public Position pos;
        public Position startingPos;
        public int startingTicks;
        public int ticks;
        public int damage;
        public ServerTeras owner;
        public RangedAttack.RangedAttackType type;

        public Projectile(Position pos, int timeToArrive, int damage, ServerTeras owner, RangedAttack.RangedAttackType type, GameBoard board) {
            this.pos = pos;
            this.startingPos = board.getGamePos(owner.getX(), owner.getY());
            this.startingTicks = timeToArrive;
            this.ticks = startingTicks;
            this.damage = damage;
            this.owner = owner;
            this.type = type;
        }
    }

    static class PendingHellfire {
        public Position pos;
        public int radius;
        public Set<Position> impactedPositions;
        public int startingTicks;
        public int ticks;
        public int damage;
        public int damageFalloff;
        public ServerTeras owner;

        public PendingHellfire(Position pos, int radius, int timeToArrive, int damage, int damageFalloff, ServerTeras owner, GameBoard board) {
            this.pos = pos;
            this.radius = radius;
            this.startingTicks = timeToArrive;
            this.ticks = startingTicks;
            this.damage = damage;
            this.damageFalloff = damageFalloff;
            this.owner = owner;
            this.impactedPositions = new HashSet<>();
            //get all positions
            for (int x = -radius; x <= radius; x++) {
                int xCoord = x + pos.getX();
                for (int y = -radius; y <= radius; y++) {
                    int yCoord = y + pos.getY();
                    Position resolved = board.getGamePos(xCoord, yCoord);
                    impactedPositions.add(resolved);
                }
            }
        }
    }

    static class Trap {
        public Position pos;
        public int immobilizeTime;
        public int startingLifetime;
        public int remainingLifetime;
        public ServerTeras owner;

        public Trap(Position pos, int immobilizeTime, int lifetime, ServerTeras owner) {
            this.pos = pos;
            this.immobilizeTime = immobilizeTime;
            this.startingLifetime = lifetime;
            this.remainingLifetime = startingLifetime;
            this.owner = owner;
        }
    }

    static class PortentsChangedPosition {
        public Position pos;
        public int before;
        public int after;

        public PortentsChangedPosition(Position pos, int before, int after) {
            this.pos = pos;
            this.before = before;
            this.after = after;
        }

        public static void updatePortentsChanged(ArrayList<PortentsChangedPosition> list, int before, int after, Position pos) {
            //check if this position has been visited before
            boolean found = false;
            for (PortentsChangedPosition change : list) {
                if (change.pos.equals(pos)) {
                    change.after = after;
                    found = true;
                }
            }
            if (!found) {
                list.add(new PortentsChangedPosition(pos, before, after));
            }
        }
    }

    static class GlobalDataChange {
        public long id;
        public int prevPortents;
        public int afterPortents;
        public int prevAlive;
        public int afterAlive;
        public GlobalDataChange(long id, int prevPortents, int afterPortents, int prevAlive, int afterAlive) {
            this.id = id;
            this.prevPortents = prevPortents;
            this.afterPortents = afterPortents;
            this.prevAlive = prevAlive;
            this.afterAlive = afterAlive;
        }

        public static void updateGlobalChange(ArrayList<GlobalDataChange> list, int beforePortents, int afterPortents, int beforeAlive, int afterAlive, long id) {
            //check if this position has been visited before
            boolean found = false;
            for (GlobalDataChange change : list) {
                if (change.id == id) {
                    change.afterPortents = afterPortents;
                    change.afterAlive = afterAlive;
                    found = true;
                }
            }
            if (!found) {
                list.add(new GlobalDataChange(id, beforePortents, afterPortents, beforeAlive, afterAlive));
            }
        }
    }

    static class TerasChange {
        public String uuid;
        public int prevHealth;
        public int afterHealth;
        public int prevX;
        public int afterX;
        public int prevY;
        public int afterY;
        public boolean prevViewBoost;
        public boolean afterViewBoost;
        public int prevUpgradeSpending;
        public int afterUpgradeSpending;
        public TerasChange(String uuid, int prevHealth, int afterHealth, int prevX, int afterX, int prevY, int afterY, boolean prevViewBoost, boolean afterViewBoost, int prevUpgradeSpending, int afterUpgradeSpending) {
            this.uuid = uuid;
            this.prevHealth = prevHealth;
            this.afterHealth = afterHealth;
            this.prevX = prevX;
            this.afterX = afterX;
            this.prevY = prevY;
            this.afterY = afterY;
            this.prevViewBoost = prevViewBoost;
            this.afterViewBoost = afterViewBoost;
            this.prevUpgradeSpending = prevUpgradeSpending;
            this.afterUpgradeSpending = afterUpgradeSpending;
        }

        public static void updateTerasChange(ArrayList<TerasChange> list, int beforeX, int beforeY, int afterX, int afterY, int beforeHealth, int afterHealth, boolean prevViewBoost, boolean afterViewBoost, int prevUpgradeSpending, int afterUpgradeSpending, String uuid) {
            //check if this position has been visited before
            boolean found = false;
            for (TerasChange change : list) {
                if (change.uuid.equals(uuid)) {
                    change.afterX = afterX;
                    change.afterY = afterY;
                    change.afterHealth = afterHealth;
                    change.afterViewBoost = afterViewBoost;
                    change.afterUpgradeSpending = afterUpgradeSpending;
                    found = true;
                }
            }
            if (!found) {
                list.add(new TerasChange(uuid, beforeHealth, afterHealth, beforeX, afterX, beforeY, afterY, prevViewBoost, afterViewBoost, prevUpgradeSpending, afterUpgradeSpending));
            }
        }
    }

}
