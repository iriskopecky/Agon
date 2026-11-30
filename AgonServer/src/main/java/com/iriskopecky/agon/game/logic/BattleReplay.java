package com.iriskopecky.agon.game.logic;

import java.util.ArrayList;
import java.util.Map;

public record BattleReplay(
    InitialState initial,
    ArrayList<TickChanges> changes,
    Map<Long, TerataTeam> teams,
    int numTicks,
    int boardWidth,
    int boardHeight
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
    public record TickChanges() {}

    public record TerataTeam(
            int portents,
            String imageUrl,
            String teamColor
    ) { }
    public record FreshTeras(
            long teamId,
            int health,
            int x,
            int y
    ) {}
    public record GeneratorTile(
            int x,
            int y
    ) {}
}
