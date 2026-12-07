package com.iriskopecky.util;

public record RangedAttack(
        RangedAttackType type,
        int x,
        int y
) {
    public enum RangedAttackType {
        CLOSE_RANGE,
        FULL_RANGE,
        POWER_SHOT
    }
}
