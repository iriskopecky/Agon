# To Do List
* Finish the game system
  * Magic Attacks
    * Already implemented server-side (minus spell charge economy, post-immobilization immunity, user magic info), pending client side rendering.
    * Three attack options: 
      * Displacement: move a target to a position near them. 
        * Instant arrival, 1-2 tile range, move a teras some upgradable number of tiles (if that spot has no other teras).
        * Use this to do whatever you want but suggestion: trap synergy go brr. 
        * Oh, and you can cast it on yourself or your teammates to move them even if they're otherwise immobilized.
      * Trap: spawn some number of traps on tiles that will deny any teras that steps on them the right to move for some ticks.
        * After a teras has been immobilized, give them immobilization immunity for some number of ticks
        * immobilized duration increased by attacker upgrades and decreased by defender upgrades.
        * Spawn n traps in maybe starting at 3 tile range from the teras.
      * Hellfire: mark a spot. at the end of the next tick, that spot and all spots in a radius are consumed by hellfire.
        * More damage the closer to the center a teras is. 
    * Sounds OP? I thought of that. Every spell costs a spell charge.
      * Each teras starts with one. Every 5 ticks (upgradable) they get another. They can hold 3 (upgradeable) at a time.
      * So you wanna do a trap-displacement-fireball combo and get your archer buddy to power shot them as well? Gonna cost you 15 ticks worth of no spells.
  * Resource spending/upgrades
  * Refactor meleeattack to be decided in its own method (ie target pos, allows a way to spend mauler resources) rather than in decide actions
* Finish the game renderer
  * Teras selector (view detailed info on the teras, ie the team, its health, and stats like kills or portents collected individually) - this can go under the game canvas itself, selected when you click on a teras
  * A loading indicator while the battle takes place.
  * Oh now you have to implement ranged and magic attack rendering girl, have fun with that.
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