package com.iriskopecky.agon.services;

import com.iriskopecky.agon.data.Teras;
import com.iriskopecky.agon.game.logic.Battle;
import com.iriskopecky.agon.game.logic.BattleReplay;
import com.iriskopecky.agon.game.logic.GameConfig;
import com.iriskopecky.agon.game.runners.RunnerBridge;
import org.springframework.stereotype.Service;
import static com.iriskopecky.agon.services.BattleService.BattleJob.BattleStatus.*;

import java.util.ArrayList;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicReference;

@Service
public class BattleService {

    public static final int MAX_TICKS = 1000;
    private final Map<String, BattleJob> battleMemory = new ConcurrentHashMap<>();


    /**
     * Get ready to start a battle
     * @param config The configuration for the battle to run.
     * @return A uuid to be used for referencing this battle.
     */
    public String prepBattle(GameConfig config) {
        String uuid = UUID.randomUUID().toString();
        battleMemory.put(uuid, new BattleJob(config, null, null));
        return uuid;
    }

    /**
     * Runs a battle.
     * @param id The id of the battle to run.
     */
    public void runBattle(String id) {
        BattleJob job = battleMemory.get(id);

        //if this battle does not exist, do nothing
        if (job == null) {
            return;
        }

        //if this job cannot be started, do nothing
        if (!job.tryStart()) {
            return;
        }

        BattleJob.BattleStatus outcome = FAILED;
        try {
            //prep the runner bridges
            ArrayList<RunnerBridge> bridges = new ArrayList<>();
            for (Teras teras : job.config.competitors()) {
                RunnerBridge bridge = new RunnerBridge(teras);
                bridges.add(bridge);
                if (!bridge.start()) {
                    bridges.forEach(RunnerBridge::stop);
                    job.tryMarkFailed();
                    return;
                }
            }

            //start the battle
            Battle.Error encounteredError = null;
            Battle battle = new Battle(job.config, bridges);
            //get initial state about the battle
            BattleReplay.InitialState initial = battle.buildInitialState();
            ArrayList<BattleReplay.TickChanges> tickChanges = new ArrayList<>();
            Map<Long, BattleReplay.TerataTeam> teams = battle.buildInitialTeams();
            ArrayList<Long> winners = null;
            //check for errors in battle init
            if (battle.hasErrored()) {
                encounteredError = battle.getError();
            }

            //run the battle ticks
            int tick = 0;
            for (; tick < MAX_TICKS && !battle.hasErrored(); tick++) {
                battle.tick();
                tickChanges.add(battle.buildTickUpdates());
                //check for errors
                if (battle.hasErrored()) {
                    encounteredError = battle.getError();
                    break;
                }
                //check for end conditions
                if (battle.checkEndConditions()) {
                    winners = battle.getWinningTeams();
                    break;
                }
            }

            //save the result
            job.bridges = bridges;
            if (encounteredError == null) {
                job.replay = new BattleReplay(initial, tickChanges, teams, tick, job.config.width(), job.config.height(), null, winners);
                job.tryFinish();
            } else {
                job.replay = new BattleReplay(initial, tickChanges, teams, tick, job.config.width(), job.config.height(),
                        new BattleReplay.ErrorView(encounteredError.responsible().getName(), encounteredError.error(), encounteredError.responsibleMessage().toString()), winners);
                job.tryMarkFailed();
            }

            outcome = encounteredError == null ? COMPLETED : FAILED;
        } finally {
            stopBattleRunners(id);
            job.status.compareAndSet(RUNNING, outcome);
        }
    }

    /**
     * Grabs the replay of the battle for playback.
     * @param id The id of the battle.
     * @return The battle replay, or null if it does not exist.
     */
    public BattleReplay getReplay(String id) {
        if (!battleExists(id)) {
            return null;
        }

        return battleMemory.get(id).replay;
    }

    /**
     * Stop all the battle runners associated with this id.
     * @param id The id of the battle.
     */
    public void stopBattleRunners(String id) {
        BattleJob job = battleMemory.get(id);
        if (job != null) {
            boolean failedToStopAll = false;
            for (RunnerBridge bridge : job.bridges) {
                try {
                    bridge.stop();
                } catch (RuntimeException e) {
                    System.out.println("Failed to stop runner bridge.");
                    System.out.println(e.getMessage());
                    e.printStackTrace();
                    failedToStopAll = true;
                }
            }

            if (!failedToStopAll) {
                job.bridges = null; //free those bridges from memory if the runners have been successfully stopped.
            }
        }
    }

    public boolean battleExists(String id) {
        return battleMemory.containsKey(id);
    }

    public static class BattleJob {
        public final GameConfig config;
        public ArrayList<RunnerBridge> bridges;
        public volatile BattleReplay replay;
        public AtomicReference<BattleStatus> status = new AtomicReference<>(PREPARED);

        public BattleJob(GameConfig config, ArrayList<RunnerBridge> bridges, BattleReplay replay) {
            this.config = config;
            this.bridges = bridges;
            this.replay = replay;
        }

        public boolean tryStart() {
            return status.compareAndSet(PREPARED, RUNNING);
        }

        public boolean tryFinish() {
            return status.compareAndSet(RUNNING, COMPLETED);
        }

        public boolean tryMarkFailed() {
            return status.compareAndSet(RUNNING, FAILED);
        }

        public enum BattleStatus {
            PREPARED,
            RUNNING,
            COMPLETED,
            FAILED
        }
    }
}
