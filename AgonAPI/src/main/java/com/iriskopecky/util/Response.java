package com.iriskopecky.util;

public record Response(String target, ResponseType response, Object data) {

    public enum ResponseType {
        OK,
        ERROR,
        ACTION_DECISION,
        MELEE_ATTACK_POS,
        MELEE_ATTACK,
        RANGED_ATTACK,
        MAGIC_ATTACK,
        DEFENSE,
        PURCHASE,
        WANTS_TO_MATE,
        MOVE,
        LABEL
    }
}
