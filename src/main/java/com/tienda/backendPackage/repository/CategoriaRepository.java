package com.tienda.backendPackage.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.tienda.backendPackage.model.Categoria;

public interface CategoriaRepository extends JpaRepository<Categoria, Long> {
}