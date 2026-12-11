package com.iriskopecky.util;

public record TickEndState(
        int globalPortents,
        int health,
        int maxHealth,
        int viewDist,
        int meleeDamage,
        int meleeRange,
        int shortRangedAttackRange,
        int shortRangedAttackDamage,
        int longRangedAttackDamage,
        int powerShotAttackDamage,
        int spellCharges,
        int ticksTillNextSpellCharge,
        int ticksPerSpellCharge,
        int maxSpellCharges,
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
        int regenAmount,
        int posX,
        int posY,
        UpgradeState upgradeState
) {
}
