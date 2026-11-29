package com.tienda.backendPackage.repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import com.tienda.backendPackage.model.Orden;

public interface OrdenRepository extends JpaRepository<Orden, Long> {
    List<Orden> findByClienteCorreo(String clienteCorreo);
}