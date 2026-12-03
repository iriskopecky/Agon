package com.iriskopecky.agon.game.logic;

public class TerasGlobalData {

    public int portents;
    public String imageUrl;
    public String color;
    public int surviving;
    public String teamName;

    public TerasGlobalData(int startingPortents, String imageUrl, String color, int alive, String teamName) {
        portents = startingPortents;
        this.imageUrl = imageUrl;
        this.color = color;
        this.surviving = alive;
        this.teamName = teamName;
    }
}
