package com.tienda.backendPackage.service;

import com.tienda.backendPackage.dto.*;
import com.tienda.backendPackage.model.Usuario;
import com.tienda.backendPackage.repository.UsuarioRepository;
import com.tienda.backendPackage.security.JwtUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import java.util.Optional;

@Service
public class AuthService {
    @Autowired private UsuarioRepository usuarioRepo;
    @Autowired private PasswordEncoder encoder;
    @Autowired private JwtUtils jwtUtils;

    public Optional<AuthResponse> login(LoginRequest req) {
        return usuarioRepo.findByCorreo(req.getCorreo())
                .filter(u -> encoder.matches(req.getPassword(), u.getPassword()))
                .map(u -> new AuthResponse(jwtUtils.generarToken(u.getCorreo(), u.getRol()), u));
    }

    public Usuario registrar(Usuario usuario) {
        if (usuarioRepo.findByCorreo(usuario.getCorreo()).isPresent()) {
            throw new IllegalArgumentException("El correo ya está registrado");
        }
        usuario.setPassword(encoder.encode(usuario.getPassword()));
        if (usuario.getRol() == null || usuario.getRol().isBlank()) {
            usuario.setRol("CLIENTE");
        }
        return usuarioRepo.save(usuario);
    }
}