package com.iriskopecky.agon.controllers.app;

import com.iriskopecky.agon.data.Account;
import com.iriskopecky.agon.data.AccountRepository;
import com.iriskopecky.agon.data.Teras;
import com.iriskopecky.agon.data.TerasRepository;
import com.iriskopecky.agon.game.logic.GameConfig;
import com.iriskopecky.agon.game.logic.UpgradeConfig;
import com.iriskopecky.agon.services.BattleService;
import com.iriskopecky.agon.services.TerataService;
import com.iriskopecky.util.UpgradeState;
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
        UpgradeConfig upgradeConfig = null; //TODO implement
        UpgradeState initialUpgradeState = null; //TODO implement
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
                initialUpgradeState, upgradeConfig);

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
        int startingTicksPerSpellCharge
    ) {}

    public record TerasPair(
            long id,
            int count
    ) {}
}
