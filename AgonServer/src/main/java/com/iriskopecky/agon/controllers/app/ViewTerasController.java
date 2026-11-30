package com.iriskopecky.agon.controllers.app;

import com.iriskopecky.agon.data.Account;
import com.iriskopecky.agon.data.AccountRepository;
import com.iriskopecky.agon.data.Teras;
import com.iriskopecky.agon.data.TerasRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.server.ResponseStatusException;

import java.security.Principal;
import java.util.Optional;

@Controller
public class ViewTerasController {

    private AccountRepository accountRepository;
    private TerasRepository terasRepository;
    public ViewTerasController(AccountRepository accountRepository, TerasRepository terasRepository) {
        this.accountRepository = accountRepository;
        this.terasRepository = terasRepository;
    }

    @GetMapping("/teras/{id}")
    public String viewTeras(@PathVariable long id, Model model, Principal user) {
        //pass currentpage for nav highlighting
        model.addAttribute("currentpage", "browse");

        //get the user and add their info
        Account account = accountRepository.findAccountByUsername(user.getName())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.FORBIDDEN, "Account not available."));
        model.addAttribute("username", account.getUsername());

        Optional<Teras> terasOpt = terasRepository.findById(id);
        if (terasOpt.isEmpty()) {
            return "redirect:/browse";
        }
        Teras teras = terasOpt.get();
        model.addAttribute("teras", teras);

        return "viewteras";
    }
}
