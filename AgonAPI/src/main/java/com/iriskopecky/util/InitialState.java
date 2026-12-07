package com.iriskopecky.util;

import java.util.Random;

public record InitialState(
        int maxHealth,
        int meleeDamage,
        int meleeRange,
        int shortRangeDamage,
        int shortRangedAttackRange,
        int shortRangedAttackArrivalTime,
        int fullRangedAttackDamage,
        int fullRangedAttackArrivalTime,
        int powerShotAttackDamage,
        int powerShotArrivalTime,
        int viewDist,
        int portents,
        int boardWidth,
        int boardHeight,
        int enemyTeams,
        int healthRegenOnRequest,
        float attackCritMult,
        float defenseCritMult,
        int posX,
        int posY,
        Random random
) {
}
