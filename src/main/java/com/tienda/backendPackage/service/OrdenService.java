package com.tienda.backendPackage.service;

import com.tienda.backendPackage.model.*;
import com.tienda.backendPackage.repository.*;
import jakarta.transaction.Transactional;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Optional;

@Service
public class OrdenService {
    @Autowired private OrdenRepository ordenRepo;
    @Autowired private ProductoRepository productoRepo;

    public List<Orden> listar() { return ordenRepo.findAll(); }

    public Optional<Orden> obtenerPorId(Long id) { return ordenRepo.findById(id); }

    @Transactional
    public Orden crearOrden(Orden orden) {
        for (DetalleOrden item : orden.getItems()) {
            Producto prod = productoRepo.findById(item.getProductoId())
                    .orElseThrow(() -> new IllegalArgumentException("Producto no encontrado: " + item.getProductoId()));
            if (prod.getStock() < item.getCantidad()) {
                throw new IllegalArgumentException("Stock insuficiente para: " + prod.getNombre());
            }
            prod.setStock(prod.getStock() - item.getCantidad());
            productoRepo.save(prod);
            item.setOrden(orden);
        }
        return ordenRepo.save(orden);
    }
}