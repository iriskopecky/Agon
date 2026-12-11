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
        int spellCharges,
        int currentMaxSpellCharges,
        int currentTicksPerSpellCharge,
        int hellfireDamage,
        int hellfireRadius,
        int hellfireFalloff,
        int hellfireRange,
        int trapLifetime,
        int trapImmobilizeTime, //note that this is before the trapped teras applies their own trap resistance.
        int trapImmobilizeResistance,
        int trapSpawnCount,
        int trapPlaceRange,
        int displacementRange,
        int displacementMoveDist,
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
        Random random,
        UpgradeState initialUpgradeState
) {
}
