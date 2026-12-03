package com.rpg.armazemaventureiro.controller;

import com.rpg.armazemaventureiro.exception.TipoItemDuplicadoException;
import com.rpg.armazemaventureiro.exception.TipoItemNaoEncontradoException;
import com.rpg.armazemaventureiro.model.TipoItem;
import com.rpg.armazemaventureiro.repository.TipoItemRepository;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/tipos")
public class TipoItemController {

    private final TipoItemRepository tipoItemRepository;

    public TipoItemController(TipoItemRepository tipoItemRepository) {
        this.tipoItemRepository = tipoItemRepository;
    }

    @GetMapping
    public List<TipoItem> listar() {
        return tipoItemRepository.findAll();
    }

    @GetMapping("/{id}")
    public TipoItem buscarPorId(@PathVariable Long id) {
        return tipoItemRepository.findById(id).orElseThrow(() -> new TipoItemNaoEncontradoException(id));
    }

    @PostMapping
    public ResponseEntity<TipoItem> criar(@Valid @RequestBody TipoItem tipo) {
        if (tipoItemRepository.existsByNomeIgnoreCase(tipo.getNome())) {
            throw new TipoItemDuplicadoException(tipo.getNome());
        }
        tipo.setId(null);
        TipoItem salvo = tipoItemRepository.save(tipo);
        return ResponseEntity.status(HttpStatus.CREATED).body(salvo);
    }
}