package com.tienda.backendPackage.config;

import com.tienda.backendPackage.model.Usuario;
import com.tienda.backendPackage.repository.UsuarioRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class DataInitializer implements CommandLineRunner {

    @Autowired
    private UsuarioRepository usuarioRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) throws Exception {
        String correoAdmin = "admin@huertohogar.cl";

        Usuario admin = usuarioRepository.findByCorreo(correoAdmin).orElse(new Usuario());
        admin.setNombre("Administrador");
        admin.setApellidos("HuertoHogar");
        admin.setCorreo(correoAdmin);
        admin.setPassword(passwordEncoder.encode("admin123"));
        admin.setRol("ADMIN");
        admin.setRegion("Región Metropolitana de Santiago");
        admin.setComuna("Santiago");
        admin.setDireccion("Casa Matriz HuertoHogar");
        usuarioRepository.save(admin);
    }
}