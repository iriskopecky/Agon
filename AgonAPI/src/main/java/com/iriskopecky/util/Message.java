package com.iriskopecky.util;

public record Message(
        String target,
        Command command,
        Object data
) {

    public enum Command {
        MAKE,
        INIT,
        SCAN,
        DECIDE_ACTIONS,
        DECIDE_ATTACK_TARGET,
        MELEE_ATTACK,
        RANGED_ATTACK,
        DEFEND,
        FIGHT_RESULT,
        ARROW_RESULT,
        MAGIC_ATTACK,
        SPEND_RESOURCES,
        SHOULD_MATE,
        MOVE,
        TICK_END_STATE,
        CHOOSE_LABEL
    }
}
