package com.iriskopecky.agon.game.logic;

import com.iriskopecky.util.RangedAttack;

import java.util.ArrayList;
import java.util.Map;

public record BattleReplay(
    InitialState initial,
    ArrayList<TickChanges> changes,
    Map<Long, TerataTeam> teams,
    int numTicks,
    int boardWidth,
    int boardHeight,
    ErrorView error,
    ArrayList<Long> winnerIds
) {
    public record InitialState(
            ArrayList<InitialPortents> initialPortents,
            ArrayList<FreshTeras> initialTerata,
            ArrayList<GeneratorTile> generators
    ) {
        public record InitialPortents(
                int x,
                int y,
                int portents
        ) {}
    }
    public record TickChanges(
            ArrayList<PortentChange> portentChanges,
            boolean generatorsMoved,
            ArrayList<GeneratorTile> generators,
            ArrayList<GeneratorTile> prevGenerators,
            ArrayList<TeamChange> teamChanges,
            ArrayList<TerasChange> terasChanges,
            ArrayList<String> killed,
            ArrayList<FreshTeras> spawned,
            ArrayList<MeleeEvent> meleeEvents,
            ArrayList<PendingProjectileView> pendingProjectiles,
            ArrayList<ProjectileImpactEvent> projectileImpactEvent,
            ArrayList<PendingHellfireTile> pendingHellfireTiles,
            ArrayList<TrapView> traps,
            ArrayList<DisplacementEvent> displacements
    ) {
        public record PortentChange(int before, int after, int x, int y) {};
        public record TeamChange(int prevPortents, int afterPortents, int prevAlive, int afterAlive, long teamId) {};
        public record TerasChange(
                String uuid,
                int newX,
                int newY,
                int oldX,
                int oldY,
                int oldHealth,
                int newHealth,
                boolean newViewBoost,
                boolean oldViewBoost,
                int oldUpgradeSpending,
                int newUpgradeSpending
        ) {};
        public record MeleeEvent(
                int attackerPosX,
                int attackerPosY,
                int attackerChoice,
                int defenderPosX,
                int defenderPosY,
                int defenderChoice,
                long defenderId,
                long attackerId,
                boolean criticalDefense,
                boolean criticalHit
        ) {};
        public record PendingProjectileView(
                long ownerId,
                int x,
                int y,
                int originX,
                int originY,
                int maxTicks,
                int ticks,
                RangedAttack.RangedAttackType type
        ) {}
        public record ProjectileImpactEvent(
                int x,
                int y,
                RangedAttack.RangedAttackType type,
                String ownerId
        ) {}
        public record PendingHellfireTile(
                int x,
                int y,
                int ticks,
                int maxTicks
        ) {}
        public record TrapView(
                int x,
                int y,
                int ticks,
                int maxTicks,
                long ownerId
        ) {}
        public record DisplacementEvent(
                int casterX,
                int casterY,
                int targetX,
                int targetY,
                int movedX,
                int movedY,
                long casterId
        ) {}
    }

    public record TerataTeam(
            int portents,
            String imageUrl,
            String teamColor,
            String terasName,
            int alive
    ) { }
    public record FreshTeras(
            long teamId,
            int maxHealth,
            int health,
            int x,
            int y,
            String uuid,
            boolean alive,
            int upgradeSpend,
            boolean viewBoosted
    ) {}
    public record GeneratorTile(
            int x,
            int y
    ) {}
    public record ErrorView(
            String causingTerasName,
            String errorInfo,
            String causingMessage
    ) {}
}
