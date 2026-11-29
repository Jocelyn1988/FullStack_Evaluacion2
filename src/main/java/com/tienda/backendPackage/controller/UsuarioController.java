package com.tienda.backendPackage.controller;

import com.tienda.backendPackage.model.Usuario;
import com.tienda.backendPackage.service.UsuarioService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/v1/usuarios")
public class UsuarioController {
    @Autowired private UsuarioService service;

    @GetMapping
    public List<Usuario> listar() { return service.listar(); }

    @PostMapping
    public Usuario crear(@RequestBody Usuario u) { return service.crear(u); }

    @PutMapping("/{id}")
    public ResponseEntity<Usuario> actualizar(@PathVariable Long id, @RequestBody Usuario u) {
        return service.actualizar(id, u).map(ResponseEntity::ok).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminar(@PathVariable Long id) {
        return service.eliminar(id) ? ResponseEntity.noContent().build() : ResponseEntity.notFound().build();
    }
}