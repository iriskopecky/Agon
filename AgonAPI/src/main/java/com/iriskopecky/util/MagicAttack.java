package com.iriskopecky.util;

import java.util.ArrayList;

public record MagicAttack(
        HellfireAttack hellfire,
        TrapAttack traps,
        DisplaceAttack displacement
) {
    public record HellfireAttack(
            int x,
            int y
    ) {}
    public record TrapAttack(
            ArrayList<Pair<Integer, Integer>> coords //first should be x, second should be y
    ) {}
    public record DisplaceAttack(
            //the coordinates of the tile of the teras you wish to displace
            int fromX,
            int fromY,
            //the coordinates you want to move the teras to (if it exists)
            int toX,
            int toY
    ) {}
}
