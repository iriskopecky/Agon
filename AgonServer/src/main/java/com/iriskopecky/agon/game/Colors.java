package com.iriskopecky.agon.game;

import java.util.Random;

public enum Colors {

    BLUE("#0000DD"),
    RED("#DD0000"),
    GREEN("#00DD00"),
    YELLOW("#DD00DD"),
    PURPLE("#DD00DD"),
    ORANGE("#DD7700"),
    WHITE("#DDDDDD"),
    DARKGREY("#222222");


    private final String hex;
    Colors(String hex) {
        this.hex = hex;
    }

    public String getHex() {
        return hex;
    }

    public static String getRandom(Random random) {
        return String.format("#%06X", random.nextInt(0x1000000));
    }
}
