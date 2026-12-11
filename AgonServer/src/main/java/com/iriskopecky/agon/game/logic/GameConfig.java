package com.iriskopecky.agon.game.logic;

import com.iriskopecky.agon.data.Teras;
import com.iriskopecky.util.UpgradeState;

import java.util.List;

public record GameConfig(

        int width,
        int height,
        List<Teras> competitors, //must be index-paired with competitorCount
        List<Integer> competitorCount, //must be index-paired with competitors
        int startingHealth,
        long gameSeed,
        int portentGeneratorRadius,
        int portentGeneratorDuration,
        int generalPortentsPerTick,
        int generatedPortentsPerTick,
        int defaultViewDist,
        int defaultMeleeRange,
        int expandedSightRangeTicks,
        int expandedSightRangeBoost,
        int baseRegen,
        int baseMeleeDamage,
        float attackCritMult,
        float defenseCritMult,
        int startingPortents,
        int gameMaxDuration,
        int portentsToReproduce,
        int reproductionRecoveryTime,
        int shortRangedAttackRange,
        int shortRangedAttackDefaultDamage,
        int shortRangedAttackArrivalTime,
        int mediumRangedAttackDefaultDamage,
        int mediumRangedAttackArrivalTime,
        int powerShotAttackDefaultDamage,
        int powerShotAttackArrivalTime,
        int maxPortentsGatheredPerTick,
        int hellfireArrivalTime,
        int hellfireDefaultDamage,
        int hellfireDefaultRadius,
        int hellfireDefaultDamageFalloff,
        int hellfireRange,
        int trapDefaultCount,
        int trapDefaultImmobilizeTime,
        int trapDefaultLifetime,
        int trapDefaultPlaceRange,
        int displacementDefaultRange,
        int displacementDefaultMoveDist,
        int immobilizeImmunityTime,
        int startingMaxSpellCharges,
        int startingSpellCharges,
        int startingTicksPerSpellCharge,
        UpgradeState initialUpgradeState,
        UpgradeConfig upgradeConfig
) {}
