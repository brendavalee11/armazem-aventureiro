package com.rpg.armazemaventureiro.controller;

import com.rpg.armazemaventureiro.exception.ItemNaoEncontradoException;
import com.rpg.armazemaventureiro.exception.NomeDuplicadoException;
import com.rpg.armazemaventureiro.exception.TipoItemInvalidoException;
import com.rpg.armazemaventureiro.exception.TipoItemNaoEncontradoException;
import com.rpg.armazemaventureiro.model.Item;
import com.rpg.armazemaventureiro.model.TipoItem;
import com.rpg.armazemaventureiro.repository.ItemRepository;
import com.rpg.armazemaventureiro.repository.TipoItemRepository;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/itens")
public class ItemController {

    private final ItemRepository itemRepository;
    private final TipoItemRepository tipoItemRepository;

    public ItemController(ItemRepository itemRepository, TipoItemRepository tipoItemRepository) {
        this.itemRepository = itemRepository;
        this.tipoItemRepository = tipoItemRepository;
    }

    @GetMapping
    public List<Item> listar(@RequestParam(required = false) String nome) {
        if (nome == null || nome.isBlank()) {
            return itemRepository.findAll();
        }
        return itemRepository.findByNomeContainingIgnoreCase(nome.trim());
    }

    @GetMapping("/{id}")
    public Item buscarPorId(@PathVariable Long id) {
        return itemRepository.findById(id).orElseThrow(ItemNaoEncontradoException::new);
    }

    @PostMapping
    public ResponseEntity<Item> criar(@Valid @RequestBody Item item) {
        if (itemRepository.existsByNomeIgnoreCase(item.getNome())) {
            throw new NomeDuplicadoException(item.getNome());
        }
        item.setId(null);
        item.setTipo(resolverTipo(item.getTipo()));
        Item salvo = itemRepository.save(item);
        return ResponseEntity.status(HttpStatus.CREATED).body(salvo);
    }

    @PutMapping("/{id}")
    public Item atualizar(@PathVariable Long id, @Valid @RequestBody Item dados) {
        Item existente = itemRepository.findById(id).orElseThrow(ItemNaoEncontradoException::new);
        if (itemRepository.existsByNomeIgnoreCaseAndIdNot(dados.getNome(), id)) {
            throw new NomeDuplicadoException(dados.getNome());
        }
        existente.setNome(dados.getNome());
        existente.setRaridade(dados.getRaridade());
        existente.setPreco(dados.getPreco());
        existente.setNivelMinimo(dados.getNivelMinimo());
        existente.setTipo(resolverTipo(dados.getTipo()));
        return itemRepository.save(existente);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> remover(@PathVariable Long id) {
        if (!itemRepository.existsById(id)) {
            throw new ItemNaoEncontradoException();
        }
        itemRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }

    private TipoItem resolverTipo(TipoItem tipo) {
        if (tipo.getId() == null) {
            throw new TipoItemInvalidoException();
        }
        return tipoItemRepository.findById(tipo.getId())
                .orElseThrow(() -> new TipoItemNaoEncontradoException(tipo.getId()));
    }
}