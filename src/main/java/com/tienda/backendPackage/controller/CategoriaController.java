package com.tienda.backendPackage.controller;

import com.tienda.backendPackage.model.Categoria;
import com.tienda.backendPackage.service.CategoriaService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/v1/categorias")
public class CategoriaController {
    @Autowired private CategoriaService service;

    @GetMapping
    public List<Categoria> listar() { return service.listar(); }

    @PostMapping
    public Categoria crear(@RequestBody Categoria c) { return service.guardar(c); }

    @PutMapping("/{id}")
    public ResponseEntity<Categoria> actualizar(@PathVariable Long id, @RequestBody Categoria c) {
        return service.actualizar(id, c).map(ResponseEntity::ok).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminar(@PathVariable Long id) {
        return service.eliminar(id) ? ResponseEntity.noContent().build() : ResponseEntity.notFound().build();
    }
}