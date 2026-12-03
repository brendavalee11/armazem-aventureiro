package com.rpg.armazemaventureiro.exception;

public class TipoItemNaoEncontradoException extends RuntimeException {
    public TipoItemNaoEncontradoException(Long id) {
        super("Nilo procurou nas prateleiras, mas não existe nenhum tipo de mercadoria com o número " + id + ".");
    }
}