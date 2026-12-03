package com.rpg.armazemaventureiro.exception;

public class TipoItemDuplicadoException extends RuntimeException {
    public TipoItemDuplicadoException(String nome) {
        super("Esse tipo já está registrado no livro de Nilo: '" + nome + "'. Cada tipo precisa de um nome exclusivo!");
    }
}