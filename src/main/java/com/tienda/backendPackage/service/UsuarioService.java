package com.tienda.backendPackage.service;

import com.tienda.backendPackage.model.Usuario;
import com.tienda.backendPackage.repository.UsuarioRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Optional;

@Service
public class UsuarioService {
    @Autowired private UsuarioRepository repo;
    @Autowired private PasswordEncoder encoder;

    public List<Usuario> listar() { return repo.findAll(); }

    public Usuario crear(Usuario u) {
        u.setPassword(encoder.encode(u.getPassword()));
        return repo.save(u);
    }

    public Optional<Usuario> actualizar(Long id, Usuario u) {
        return repo.findById(id).map(existente -> {
            existente.setRun(u.getRun());
            existente.setNombre(u.getNombre());
            existente.setApellidos(u.getApellidos());
            existente.setCorreo(u.getCorreo());
            existente.setRol(u.getRol());
            existente.setRegion(u.getRegion());
            existente.setComuna(u.getComuna());
            existente.setDireccion(u.getDireccion());
            if (u.getPassword() != null && !u.getPassword().isBlank()) {
                existente.setPassword(encoder.encode(u.getPassword()));
            }
            return repo.save(existente);
        });
    }

    public boolean eliminar(Long id) {
        if (!repo.existsById(id)) return false;
        repo.deleteById(id);
        return true;
    }
}