package com.rpg.armazemaventureiro.exception;

public class TipoItemInvalidoException extends RuntimeException {
    public TipoItemInvalidoException() {
        super("Nilo precisa do número do tipo da mercadoria. Informe o tipo assim: \"tipo\": {\"id\": 1}.");
    }
}