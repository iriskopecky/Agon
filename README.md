# To Do List
* Finish the game system
  * End condition/winners (entire enemy team killed, most portents collected at the end of the game otherwise)
  * Better selection of team colors (Go through a predefined list of colors, and when that runs out, go random)
  * Refactor runnerUUID to be a general uuid for that teras instance (light work)
  * Better implementation of user-defined team (read: per-teras if they're fancy) identifier (separate from uuid)
  * Reproduction
  * Additional action options
  * Resource spending/upgrades
* Finish the game renderer
  * Tune colors
  * Start rendering health
  * Attack indicator
  * Upgrade indicator
  * Sight boost indicator
    * We can handle upgrade and sight boost indicators if we have some kind of fading in and out overlay of color
      * Think the mc enchanting glint, but the color of the glint indicates a status and if you have multiple you kind of go between the two.
      * This requires rendering the same frame repeatedly and animating between for the current tick, which we wanted to do anyway
        * Frame interpolation
  * Teras selector (view detailed info on the teras, ie the team, its health, and stats like kills or portents collected individually) - this can go under the game canvas itself, selected when you click on a teras
  * Game state display (scoreboard basically) - this can go under the game canvas itself
  * Mouse pan and zoom
  * Full screen the game canvas toggle
  * A loading indicator while the battle takes place.
* Campaign
  * Design the campaign interface/pages.
  * Build the teras that will feature in the campaign
* Leaderboard
  * Decide on what leaderboard categories we will have.
  * Decide on what the leaderboard config will be (this will be the default config sitewide, so update that)
  * Design the public leaderboard page.
  * Design the backend leaderboard system
    * Match scheduler
    * Ranking system - look into the ways other things like games do this.
* The AFK game dashboard
  * Summarize the results of the ranked matches that a user's teras were involved in while they were away.
  * Assess how else we could turn this into a game not unlike those games where you set up the thing, leave, and then come back to see you earned stuff or made progress while you were away. IE some kind of level system or smth integrated with the leaderboards, probably with achievements but also name customization (ie unlock cosmetics for your name when it appears everywhere sitewide).
* Tournament
  * Implement a single and double-bracket tournament interface (basically a more focused version of the battle starter we already have)
  * Assess what differences we could make to the existing interface to make the tournament experience better
* Achievements
  * Create a set of icons that can be unlocked
  * Decide on what achievements unlock what icons and implement those trackers
  * Implement a way for a user to see the icons they have already unlocked, what they need to do to unlock the remaining
  * Implement a way for a user to choose the icon for their teras.
* Documentation
  * Document the game system in a clear and readable format so that users can easily onboard and start building things.
  * Focus on what users need to know to make a good teras, describing the battle system in particular.
* Assess some things:
  * Do we want to let users replay a battle that was won? Like should we store the battlereplay? Or do we rely on them just remembering the config they chose and running the battle again with the same seed?
  * Can we or should we implement multithreading for running battles? Is this already handled by Spring Boot somehow?
  * Go through all the other TODOs and all the code to find oversights or things we skipped, for example rich error handling.
* Batten down the hatches
  * Secure the battle system and prepare for deployment.
* Write an actual readme and move this file to a todo file.