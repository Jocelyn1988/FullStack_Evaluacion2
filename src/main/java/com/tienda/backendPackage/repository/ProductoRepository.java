package com.tienda.backendPackage.repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import com.tienda.backendPackage.model.Producto;

public interface ProductoRepository extends JpaRepository<Producto, Long> {
    List<Producto> findByCategoria(String categoria);
}