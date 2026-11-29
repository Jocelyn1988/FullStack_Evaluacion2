package com.tienda.backendPackage.model;

import jakarta.persistence.*;
import lombok.Data;

@Entity
@Table(name = "usuarios")
@Data
public class Usuario {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String run;
    private String nombre;
    private String apellidos;

    @Column(unique = true, nullable = false)
    private String correo;

    @Column(nullable = false)
    private String password;

    // Valores: "ADMIN", "VENDEDOR", "CLIENTE"
    @Column(nullable = false)
    private String rol;

    private String region;
    private String comuna;
    private String direccion;
}