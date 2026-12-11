package com.iriskopecky.agon.game.logic;

import com.iriskopecky.util.UpgradeState;

public record UpgradeUtil(
        UpgradeConfig config
) {


    public int getImmobilizationResistance(UpgradeState state) {
        return 0;
    }

}
