package com.iriskopecky.agon.controllers.app;

import com.iriskopecky.agon.data.Account;
import com.iriskopecky.agon.data.AccountRepository;
import com.iriskopecky.agon.game.logic.BattleReplay;
import com.iriskopecky.agon.services.BattleService;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.ResponseBody;
import org.springframework.web.server.ResponseStatusException;

import java.security.Principal;
import java.util.concurrent.ExecutionException;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Future;

@Controller
public class BattleController {

    private AccountRepository accountRepository;
    private BattleService battleService;
    private ExecutorService executor;
    public BattleController(AccountRepository accountRepository, BattleService battleService, ExecutorService battleExecutor) {
        this.accountRepository = accountRepository;
        this.battleService = battleService;
        this.executor = battleExecutor;
    }

    @GetMapping("battle/{id}")
    public String battle(Model model, Principal user, @PathVariable String id) {
        //pass currentpage for nav highlighting
        model.addAttribute("currentpage", "battle");

        //get the user and add their info
        Account account = accountRepository.findAccountByUsername(user.getName())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.FORBIDDEN, "Account not available."));
        model.addAttribute("username", account.getUsername());

        //verify the battle exists
        if (!battleService.battleExists(id)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Battle does not exist.");
        }

        return "battle";
    }

    @PostMapping("battle/{id}/run")
    @ResponseBody
    public BattleReplay runBattle(Principal user, @PathVariable String id) {
        //get the user and add their info
        Account account = accountRepository.findAccountByUsername(user.getName())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.FORBIDDEN, "Account not available."));

        //verify the battle exists
        if (!battleService.battleExists(id)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Battle does not exist.");
        }

        //todo consider if we want a verification step such that only the account who started the battle can run it.

        //run battle
        Future<?> future = executor.submit(() -> {
                battleService.runBattle(id);
        });

        //wait on it to finish executing
        try {
            future.get();
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "Battle interrupted", e);
        } catch (ExecutionException e) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Battle execution failed", e);
        }

        //get the replay
        BattleReplay replay = battleService.getReplay(id);
        if (replay == null) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Battle did not generate a replay");
        }
        return replay;
    }
}
