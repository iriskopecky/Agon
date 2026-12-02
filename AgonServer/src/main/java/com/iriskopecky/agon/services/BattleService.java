package com.iriskopecky.agon.services;

import com.iriskopecky.agon.data.Teras;
import com.iriskopecky.agon.game.logic.Battle;
import com.iriskopecky.agon.game.logic.BattleReplay;
import com.iriskopecky.agon.game.logic.GameConfig;
import com.iriskopecky.agon.game.runners.RunnerBridge;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

@Service
public class BattleService {

    public static final int MAX_TICKS = 1000;
    private final HashMap<String, BattleMeta> battleMemory = new HashMap<>();


    /**
     * Get ready to start a battle
     * @param config The configuration for the battle to run.
     * @return A uuid to be used for referencing this battle.
     */
    public String prepBattle(GameConfig config) {
        String uuid = UUID.randomUUID().toString();
        battleMemory.put(uuid, new BattleMeta(config, null, null, null));
        return uuid;
    }

    /**
     * Runs a battle.
     * @param id The id of the battle to run.
     */
    public void runBattle(String id) {
        BattleMeta metaOld = battleMemory.get(id);
        //if this battle has already been run, do nothing
        if (metaOld.replay != null) return;

        //prep the runner bridges
        ArrayList<RunnerBridge> bridges = new ArrayList<>();
        for (Teras teras : metaOld.config.competitors()) {
            RunnerBridge bridge = new RunnerBridge(teras);
            bridges.add(bridge);
            if (!bridge.start()) {
                bridges.forEach(RunnerBridge::stop);
                return;
            }

        }

        //start the battle
        Battle battle = new Battle(metaOld.config, bridges);
        BattleReplay.InitialState initial = battle.buildInitialState();
        ArrayList<BattleReplay.TickChanges> tickChanges = new ArrayList<>();
        Map<Long, BattleReplay.TerataTeam> teams = battle.buildInitialTeams();

        int tick;
        for (tick = 0; tick < MAX_TICKS; tick++) {
            battle.tick();
            tickChanges.add(battle.buildTickUpdates());
            if (battle.checkEndConditions()) {
                break;
            }
        }

        //save the result
        BattleReplay replay = new BattleReplay(initial, tickChanges, teams, tick, metaOld.config.width(), metaOld.config.height());
        BattleMeta meta = new BattleMeta(metaOld.config, battle, bridges, replay);
        battleMemory.put(id, meta);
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
     * Clear all information associated with the battle and close all open JVM instances.
     * @param id The battle to end
     */
    public void endBattle(String id) {
        if (battleExists(id)) {
            BattleMeta meta = battleMemory.get(id);
            meta.bridges.forEach(RunnerBridge::stop);
            battleMemory.remove(id);
        }
    }

    public boolean battleExists(String id) {
        return battleMemory.containsKey(id);
    }

    public record BattleMeta(
            GameConfig config,
            Battle battle,
            ArrayList<RunnerBridge> bridges,
            BattleReplay replay
    ) { }
}
