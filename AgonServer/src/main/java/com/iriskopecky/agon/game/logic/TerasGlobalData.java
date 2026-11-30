package com.iriskopecky.agon.game.logic;

public class TerasGlobalData {

    public int portents;
    public String imageUrl;
    public String color;

    public TerasGlobalData(int startingPortents, String imageUrl, String color) {
        portents = startingPortents;
        this.imageUrl = imageUrl;
        this.color = color;
    }
}
