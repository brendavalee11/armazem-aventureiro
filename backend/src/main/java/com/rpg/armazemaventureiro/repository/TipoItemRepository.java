package com.rpg.armazemaventureiro.repository;

import com.rpg.armazemaventureiro.model.TipoItem;
import org.springframework.data.jpa.repository.JpaRepository;

public interface TipoItemRepository extends JpaRepository<TipoItem, Long> {
    boolean existsByNomeIgnoreCase(String nome);
}