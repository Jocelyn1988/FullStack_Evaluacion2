package com.tienda.backendPackage.service;

import com.tienda.backendPackage.model.Categoria;
import com.tienda.backendPackage.repository.CategoriaRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Optional;

@Service
public class CategoriaService {
    @Autowired private CategoriaRepository repo;

    public List<Categoria> listar() { return repo.findAll(); }

    public Categoria guardar(Categoria c) { return repo.save(c); }

    public Optional<Categoria> actualizar(Long id, Categoria c) {
        if (!repo.existsById(id)) return Optional.empty();
        c.setId(id);
        return Optional.of(repo.save(c));
    }

    public boolean eliminar(Long id) {
        if (!repo.existsById(id)) return false;
        repo.deleteById(id);
        return true;
    }
}