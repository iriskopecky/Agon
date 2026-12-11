package com.iriskopecky.agon.controllers.app;

import com.iriskopecky.agon.data.Account;
import com.iriskopecky.agon.data.AccountRepository;
import com.iriskopecky.agon.data.Teras;
import com.iriskopecky.agon.data.TerasRepository;
import com.iriskopecky.agon.game.logic.GameConfig;
import com.iriskopecky.agon.game.logic.UpgradeUtil;
import com.iriskopecky.agon.services.BattleService;
import com.iriskopecky.agon.services.TerataService;
import com.iriskopecky.agon.game.logic.UpgradeConfig;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.ResponseBody;
import org.springframework.web.server.ResponseStatusException;

import java.security.Principal;
import java.util.*;

@Controller
public class StartBattleController {

    private final TerasRepository terasRepository;
    private final TerataService terataService;
    private AccountRepository accountRepository;
    private BattleService battleService;
    public StartBattleController(AccountRepository accountRepository, TerasRepository terasRepository, TerataService terataService, BattleService battleService) {
        this.accountRepository = accountRepository;
        this.terasRepository = terasRepository;
        this.terataService = terataService;
        this.battleService = battleService;
    }

    @GetMapping("/startbattle")
    public String startBattle(Model model, Principal user) {
        //pass currentpage for nav highlighting
        model.addAttribute("currentpage", "startbattle");

        //get the user and add their info
        Account account = accountRepository.findAccountByUsername(user.getName())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.FORBIDDEN, "Account not available."));
        model.addAttribute("username", account.getUsername());

        //get the list of teras who might participate
        Set<Teras> usableTeras = new HashSet<>();
        usableTeras.addAll(terasRepository.findAllByPublicFacing(true));
        usableTeras.addAll(account.getTerata());
        model.addAttribute("terata", usableTeras);

        return "startbattle";
    }

    @PostMapping("/startbattle")
    @ResponseBody
    public Map<String, String> tryLaunchBattle(Principal user, @Valid @RequestBody BattleLaunchRequest requestBody) {
        //ensure the user is authenticated
        Account account = accountRepository.findAccountByUsername(user.getName())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.FORBIDDEN, "Account not available."));

        //build the teras containers
        ArrayList<Teras> terata = new ArrayList<>();
        ArrayList<Integer> terataCount = new ArrayList<>();
        for (TerasPair pair : requestBody.terata) {
            Optional<Teras> teras = terasRepository.findById(pair.id);
            if (teras.isEmpty()) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "requested competitor " + pair.id + " does not exist.");
            }
            terata.add(teras.get());
            terataCount.add(pair.count);
        }

        //build the GameConfig
        UpgradeUtil util = UpgradeUtil.generateUpgradeInfo(requestBody.upgradeCosts, requestBody.upgradeConfig);
        GameConfig config = new GameConfig(requestBody.width, requestBody.height, terata, terataCount,
                requestBody.health, requestBody.seed, requestBody.generatorRadius, requestBody.generatorLifetime,
                requestBody.globalPortentsPerTick, requestBody.generatorPortentsPerTick, requestBody.viewDist,
                requestBody.meleeRange, requestBody.viewBoostDuration, requestBody.viewBoostValue, requestBody.regen,
                requestBody.meleeDamage, requestBody.attackCrit, requestBody.defenseCrit, requestBody.startingPortents,
                requestBody.gameMaxTicks, requestBody.portentsToReproduce, requestBody.reproductionRecoveryTime,
                requestBody.shortRangedAttackRange, requestBody.shortRangedAttackDefaultDamage, requestBody.shortRangedAttackArrivalTime,
                requestBody.mediumRangedAttackDefaultDamage, requestBody.mediumRangedAttackArrivalTime,
                requestBody.powerShotAttackDefaultDamage, requestBody.powerShotAttackArrivalTime, requestBody.maxPortentsGatheredPerTick,
                requestBody.hellfireArrivalTime, requestBody.hellfireDefaultDamage, requestBody.hellfireDefaultRadius,
                requestBody.hellfireDefaultDamageFalloff, requestBody.hellfireRange, requestBody.trapDefaultCount, requestBody.trapDefaultImmobilizeTime,
                requestBody.trapDefaultLifetime, requestBody.trapDefaultPlaceRange, requestBody.displacementDefaultRange,
                requestBody.displacementDefaultMoveDist, requestBody.immobilizeImmunityTime,
                requestBody.startingMaxSpellCharges, requestBody.startingSpellCharges, requestBody.startingTicksPerSpellCharge,
                util);

        //start the battle.
        String battleId = battleService.prepBattle(config);

        //tell the client to redirect
        HashMap<String, String> output = new HashMap<>();
        output.put("redirect", "/battle/" + battleId);
        return output;
    }

    public record BattleLaunchRequest(
        List<TerasPair> terata,
        int width,
        int height,
        long seed,
        float attackCrit,
        float defenseCrit,
        int regen,
        int meleeDamage,
        int meleeRange,
        int health,
        int viewDist,
        int viewBoostDuration,
        int viewBoostValue,
        int startingPortents,
        int globalPortentsPerTick,
        int generatorPortentsPerTick,
        int generatorRadius,
        int generatorLifetime,
        int gameMaxTicks,
        int portentsToReproduce,
        int reproductionRecoveryTime,
        int shortRangedAttackRange,
        int shortRangedAttackArrivalTime,
        int shortRangedAttackDefaultDamage,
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
        BattleLaunchUpgradeCosts upgradeCosts,
        UpgradeConfig upgradeConfig
    ) {
        public record BattleLaunchUpgradeCosts(
                GeneralCosts general,
                StalkerCosts stalker,
                MaulerCosts mauler,
                CasterCosts caster
        ) {
            public record UpgradePricing(int cost, int requiredSpecializationInvestment) {
            }

            public record GeneralCosts(
                    UpgradePricing immobilizationResistance1,
                    UpgradePricing immobilizationResistance2,
                    UpgradePricing immobilizationResistance3,
                    UpgradePricing minorHealthBoost1,
                    UpgradePricing minorHealthBoost2,
                    UpgradePricing minorHealthBoost3,
                    UpgradePricing minorViewExpansion1,
                    UpgradePricing minorViewExpansion2,
                    UpgradePricing minorViewExpansion3,
                    UpgradePricing minorViewEnhancedBoost1,
                    UpgradePricing minorViewEnhancedBoost2,
                    UpgradePricing minorViewEnhancedBoost3,
                    UpgradePricing minorRegenSpeed1,
                    UpgradePricing minorRegenSpeed2,
                    UpgradePricing minorRegenSpeed3
            ) {
            }

            public record StalkerCosts(
                    UpgradePricing feignDeath,
                    UpgradePricing feignDeathDuration1,
                    UpgradePricing feignDeathDuration2,
                    UpgradePricing feignDeathMove1,
                    UpgradePricing feignDeathMove2,
                    UpgradePricing cloakedInShadow,
                    UpgradePricing cloakedInShadowFaster1,
                    UpgradePricing cloakedInShadowFaster2,
                    UpgradePricing scryingEye,
                    UpgradePricing scryingEyeRadius1,
                    UpgradePricing scryingEyeRadius2,
                    UpgradePricing scryingEyeSelections1,
                    UpgradePricing scryingEyeSelections2,
                    UpgradePricing burstFire,
                    UpgradePricing burstFireExtraShots1,
                    UpgradePricing burstFireExtraShots2,
                    UpgradePricing cripplingShot,
                    UpgradePricing cripplingShotDamageBoost1,
                    UpgradePricing cripplingShotDamageBoost2,
                    UpgradePricing cripplingShotDamageDuration1,
                    UpgradePricing cripplingShotDamageDuration2,
                    UpgradePricing cripplingShotWeakness,
                    UpgradePricing cripplingShotWeaknessDuration1,
                    UpgradePricing cripplingShotWeaknessDuration2,
                    UpgradePricing cripplingShotWeaknessIntensity1,
                    UpgradePricing cripplingShotWeaknessIntensity2,
                    UpgradePricing cripplingShotBlindness,
                    UpgradePricing cripplingShotBlindnessDuration1,
                    UpgradePricing cripplingShotBlindnessDuration2,
                    UpgradePricing cripplingShotBlindnessIntensity1,
                    UpgradePricing cripplingShotBlindnessIntensity2,
                    UpgradePricing teleportingProjectile,
                    UpgradePricing teleportingProjectileFasterTeleport,
                    UpgradePricing teleportingProjectileSpellEfficiency1,
                    UpgradePricing teleportingProjectileSpellEfficiency2,
                    UpgradePricing teleportingProjectileTeleportEfficiency1,
                    UpgradePricing teleportingProjectileTeleportEfficiency2,
                    UpgradePricing artilleryCannon,
                    UpgradePricing artilleryCannonDamage1,
                    UpgradePricing artilleryCannonDamage2,
                    UpgradePricing artilleryCannonRange1,
                    UpgradePricing artilleryCannonRange2,
                    UpgradePricing divinatoryShot,
                    UpgradePricing divinatoryShotDuration1,
                    UpgradePricing divinatoryShotDuration2,
                    UpgradePricing divinatoryShotRange1,
                    UpgradePricing divinatoryShotRange2,
                    UpgradePricing shortShotDamage1,
                    UpgradePricing shortShotDamage2,
                    UpgradePricing shortShotDamage3,
                    UpgradePricing shortShotRange1,
                    UpgradePricing shortShotRange2,
                    UpgradePricing shortShotRange3,
                    UpgradePricing longShotDamage1,
                    UpgradePricing longShotDamage2,
                    UpgradePricing longShotDamage3,
                    UpgradePricing powerShotDamage1,
                    UpgradePricing powerShotDamage2,
                    UpgradePricing powerShotDamage3,
                    UpgradePricing snipersEye1,
                    UpgradePricing snipersEye2,
                    UpgradePricing snipersEye3,
                    UpgradePricing zoomedScope1,
                    UpgradePricing zoomedScope2,
                    UpgradePricing zoomedScope3
            ) {
            }

            public record MaulerCosts(
                    UpgradePricing blooddance,
                    UpgradePricing blooddanceBoost1,
                    UpgradePricing blooddanceBoost2,
                    UpgradePricing blooddanceAntidecay1,
                    UpgradePricing blooddanceAntidecay2,
                    UpgradePricing sacrificialOffering,
                    UpgradePricing sacrificialOfferingKillBonus1,
                    UpgradePricing sacrificialOfferingKillBonus2,
                    UpgradePricing sacrificialOfferingKillDelay1,
                    UpgradePricing sacrificialOfferingKillDelay2,
                    UpgradePricing empoweredStrikes,
                    UpgradePricing empoweredStrikesPotency1,
                    UpgradePricing empoweredStrikesPotency2,
                    UpgradePricing blessedPrecision,
                    UpgradePricing blessedPrecisionCritDamage1,
                    UpgradePricing blessedPrecisionCritDamage2,
                    UpgradePricing blessedPrecisionCritDefense1,
                    UpgradePricing blessedPrecisionCritDefense2,
                    UpgradePricing blessedPrecisionCritChance1,
                    UpgradePricing blessedPrecisionCritChance2,
                    UpgradePricing blessedPrecisionDefenseChance1,
                    UpgradePricing blessedPrecisionDefenseChance2,
                    UpgradePricing flurryOfBlows,
                    UpgradePricing flurryOfBlowsAttacks1,
                    UpgradePricing flurryOfBlowsAttacks2,
                    UpgradePricing flurryOfBlowsCost1,
                    UpgradePricing flurryOfBlowsCost2,
                    UpgradePricing cripplingBlow,
                    UpgradePricing cripplingBlowDuration1,
                    UpgradePricing cripplingBlowDuration2,
                    UpgradePricing cripplingBlowDamage1,
                    UpgradePricing cripplingBlowDamage2,
                    UpgradePricing cripplingBlowCost1,
                    UpgradePricing cripplingBlowCost2,
                    UpgradePricing vampiricBlow,
                    UpgradePricing vampiricBlowDuration1,
                    UpgradePricing vampiricBlowDuration2,
                    UpgradePricing vampiricBlowHealing1,
                    UpgradePricing vampiricBlowHealing2,
                    UpgradePricing vampiricBlowCost1,
                    UpgradePricing vampiricBlowCost2,
                    UpgradePricing chainsOfKronos,
                    UpgradePricing chainsOfKronosDuration1,
                    UpgradePricing chainsOfKronosDuration2,
                    UpgradePricing chainsOfKronosDamageDeferred1,
                    UpgradePricing chainsOfKronosDamageDeferred2,
                    UpgradePricing chainsOfKronosDamageNegated1,
                    UpgradePricing chainsOfKronosDamageNegated2,
                    UpgradePricing chainsOfKronosCost1,
                    UpgradePricing chainsOfKronosCost2,
                    UpgradePricing closePursuit,
                    UpgradePricing closePursuitDuration1,
                    UpgradePricing closePursuitDuration2,
                    UpgradePricing closePursuitMoves1,
                    UpgradePricing closePursuitMoves2,
                    UpgradePricing closePursuitCost1,
                    UpgradePricing closePursuitCost2,
                    UpgradePricing continueTheChain,
                    UpgradePricing continueTheChainMoves1,
                    UpgradePricing continueTheChainMoves2,
                    UpgradePricing continueTheChainCost1,
                    UpgradePricing continueTheChainCost2,
                    UpgradePricing psycheSense,
                    UpgradePricing psycheSenseDuration1,
                    UpgradePricing psycheSenseDuration2,
                    UpgradePricing psycheSenseRange1,
                    UpgradePricing psycheSenseRange2,
                    UpgradePricing psycheSenseCost1,
                    UpgradePricing psycheSenseCost2,
                    UpgradePricing meleeDamage1,
                    UpgradePricing meleeDamage2,
                    UpgradePricing meleeDamage3,
                    UpgradePricing critDamage1,
                    UpgradePricing critDamage2,
                    UpgradePricing critDamage3,
                    UpgradePricing critDefenseDamageNegation1,
                    UpgradePricing critDefenseDamageNegation2,
                    UpgradePricing critDefenseDamageNegation3,
                    UpgradePricing endlessResolve1,
                    UpgradePricing endlessResolve2,
                    UpgradePricing endlessResolve3,
                    UpgradePricing everflowingStrength1,
                    UpgradePricing everflowingStrength2,
                    UpgradePricing everflowingStrength3
            ) {
            }

            public record CasterCosts(
                    UpgradePricing castersMomentum,
                    UpgradePricing quickCasting,
                    UpgradePricing quickCastingMoreSpells,
                    UpgradePricing quickCastingSpellCharge1,
                    UpgradePricing quickCastingSpellCharge2,
                    UpgradePricing extractMagic,
                    UpgradePricing extractMagicCapacity1,
                    UpgradePricing extractMagicCapacity2,
                    UpgradePricing extractMagicCapacity3,
                    UpgradePricing extractMagicTrap1,
                    UpgradePricing extractMagicTrapPotency1,
                    UpgradePricing extractMagicTrapPotency2,
                    UpgradePricing extractMagicDisplacement,
                    UpgradePricing extractMagicDisplacementPotency1,
                    UpgradePricing extractMagicDisplacementPotency2,
                    UpgradePricing extractMagicDamageCharge1,
                    UpgradePricing extractMagicDamageCharge2,
                    UpgradePricing extractMagicDamageCharge3,
                    UpgradePricing empoweringFlames,
                    UpgradePricing empoweringFlamesDamage1,
                    UpgradePricing empoweringFlamesDamage2,
                    UpgradePricing empoweringFlamesRange1,
                    UpgradePricing empoweringFlamesRange2,
                    UpgradePricing empoweringFlamesDuration1,
                    UpgradePricing empoweringFlamesDuration2,
                    UpgradePricing healingRunes,
                    UpgradePricing healingRunesRegen1,
                    UpgradePricing healingRunesRegen2,
                    UpgradePricing healingRunesRange1,
                    UpgradePricing healingRunesRange2,
                    UpgradePricing healingRunesDuration1,
                    UpgradePricing healingRunesDuration2,
                    UpgradePricing swiftStep,
                    UpgradePricing swiftStepRange1,
                    UpgradePricing swiftStepRange2,
                    UpgradePricing swiftStepDuration1,
                    UpgradePricing swiftStepDuration2,
                    UpgradePricing runeOfVulnerabilityTraps,
                    UpgradePricing runeOfVulnerabilityTrapsPotency1,
                    UpgradePricing runeOfVulnerabilityTrapsPotency2,
                    UpgradePricing runeOfVulnerabilityTrapsDuration1,
                    UpgradePricing runeOfVulnerabilityTrapsDuration2,
                    UpgradePricing runeOfVulnerabilityHellfire,
                    UpgradePricing runeOfVulnerabilityHellfirePotency1,
                    UpgradePricing runeOfVulnerabilityHellfirePotency2,
                    UpgradePricing runeOfVulnerabilityHellfireDuration1,
                    UpgradePricing runeOfVulnerabilityHellfireDuration2,
                    UpgradePricing runeOfVulnerabilityDisplacement,
                    UpgradePricing runeOfVulnerabilityDisplacementPotency1,
                    UpgradePricing runeOfVulnerabilityDisplacementPotency2,
                    UpgradePricing runeOfVulnerabilityDisplacementDuration1,
                    UpgradePricing runeOfVulnerabilityDisplacementDuration2,
                    UpgradePricing runeOfBlindnessTraps,
                    UpgradePricing runeOfBlindnessTrapsPotency1,
                    UpgradePricing runeOfBlindnessTrapsPotency2,
                    UpgradePricing runeOfBlindnessTrapsDuration1,
                    UpgradePricing runeOfBlindnessTrapsDuration2,
                    UpgradePricing runeOfBlindnessHellfire,
                    UpgradePricing runeOfBlindnessHellfirePotency1,
                    UpgradePricing runeOfBlindnessHellfirePotency2,
                    UpgradePricing runeOfBlindnessHellfireDuration1,
                    UpgradePricing runeOfBlindnessHellfireDuration2,
                    UpgradePricing runeOfBlindnessDisplacement,
                    UpgradePricing runeOfBlindnessDisplacementPotency1,
                    UpgradePricing runeOfBlindnessDisplacementPotency2,
                    UpgradePricing runeOfBlindnessDisplacementDuration1,
                    UpgradePricing runeOfBlindnessDisplacementDuration2,
                    UpgradePricing runeOfWeaknessTraps,
                    UpgradePricing runeOfWeaknessTrapsPotency1,
                    UpgradePricing runeOfWeaknessTrapsPotency2,
                    UpgradePricing runeOfWeaknessTrapsDuration1,
                    UpgradePricing runeOfWeaknessTrapsDuration2,
                    UpgradePricing runeOfWeaknessHellfire,
                    UpgradePricing runeOfWeaknessHellfirePotency1,
                    UpgradePricing runeOfWeaknessHellfirePotency2,
                    UpgradePricing runeOfWeaknessHellfireDuration1,
                    UpgradePricing runeOfWeaknessHellfireDuration2,
                    UpgradePricing runeOfWeaknessDisplacement,
                    UpgradePricing runeOfWeaknessDisplacementPotency1,
                    UpgradePricing runeOfWeaknessDisplacementPotency2,
                    UpgradePricing runeOfWeaknessDisplacementDuration1,
                    UpgradePricing runeOfWeaknessDisplacementDuration2,
                    UpgradePricing disorientingFlames,
                    UpgradePricing disorientingFlamesDuration1,
                    UpgradePricing disorientingFlamesDuration2,
                    UpgradePricing drainingChains,
                    UpgradePricing drainingChainsPotency1,
                    UpgradePricing drainingChainsPotency2,
                    UpgradePricing drainingChainsSteal1,
                    UpgradePricing drainingChainsSteal2,
                    UpgradePricing displacementDebt,
                    UpgradePricing displacementDebtPrimaryAbility,
                    UpgradePricing displacementDebtDuration1,
                    UpgradePricing displacementDebtDuration2,
                    UpgradePricing lingeringFlames,
                    UpgradePricing lingeringFlamesPotency1,
                    UpgradePricing lingeringFlamesPotency2,
                    UpgradePricing lingeringFlamesDuration1,
                    UpgradePricing lingeringFlamesDuration2,
                    UpgradePricing warpFriction,
                    UpgradePricing warpFrictionPotency1,
                    UpgradePricing warpFrictionPotency2,
                    UpgradePricing poisonedTraps,
                    UpgradePricing poisonedTrapsPotency1,
                    UpgradePricing poisonedTrapsPotency2,
                    UpgradePricing hellfireDamage1,
                    UpgradePricing hellfireDamage2,
                    UpgradePricing hellfireDamage3,
                    UpgradePricing hellfireRange1,
                    UpgradePricing hellfireRange2,
                    UpgradePricing hellfireRange3,
                    UpgradePricing hellfireAoe1,
                    UpgradePricing hellfireAoe2,
                    UpgradePricing hellfireAoe3,
                    UpgradePricing hellfireDamageFalloff1,
                    UpgradePricing hellfireDamageFalloff2,
                    UpgradePricing hellfireDamageFalloff3,
                    UpgradePricing trapCount1,
                    UpgradePricing trapCount2,
                    UpgradePricing trapCount3,
                    UpgradePricing trapImmobilizePotency1,
                    UpgradePricing trapImmobilizePotency2,
                    UpgradePricing trapImmobilizePotency3,
                    UpgradePricing trapLifetime1,
                    UpgradePricing trapLifetime2,
                    UpgradePricing trapLifetime3,
                    UpgradePricing trapPlaceRange1,
                    UpgradePricing trapPlaceRange2,
                    UpgradePricing trapPlaceRange3,
                    UpgradePricing displacementRange1,
                    UpgradePricing displacementRange2,
                    UpgradePricing displacementRange3,
                    UpgradePricing displacementMoveDist1,
                    UpgradePricing displacementMoveDist2,
                    UpgradePricing displacementMoveDist3,
                    UpgradePricing maxSpellCharges1,
                    UpgradePricing maxSpellCharges2,
                    UpgradePricing maxSpellCharges3,
                    UpgradePricing ticksPerSpellCharge1,
                    UpgradePricing ticksPerSpellCharge2,
                    UpgradePricing ticksPerSpellCharge3
            ) { }
        }
    }

    public record TerasPair(
            long id,
            int count
    ) {}
}
