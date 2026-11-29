package com.tienda.backendPackage.service;

import com.tienda.backendPackage.model.Producto;
import com.tienda.backendPackage.repository.ProductoRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Optional;

@Service
public class ProductoService {
    @Autowired private ProductoRepository repo;

    public List<Producto> listar() { return repo.findAll(); }

    public Optional<Producto> obtenerPorId(Long id) { return repo.findById(id); }

    public Producto guardar(Producto p) {
        if (p.getPrecio() != null && p.getPrecio() < 0) throw new IllegalArgumentException("El precio no puede ser negativo");
        if (p.getStock() != null && p.getStock() < 0) throw new IllegalArgumentException("El stock no puede ser negativo");
        return repo.save(p);
    }

    public Optional<Producto> actualizar(Long id, Producto p) {
        if (!repo.existsById(id)) return Optional.empty();
        p.setId(id);
        return Optional.of(guardar(p));
    }

    public boolean eliminar(Long id) {
        if (!repo.existsById(id)) return false;
        repo.deleteById(id);
        return true;
    }
}