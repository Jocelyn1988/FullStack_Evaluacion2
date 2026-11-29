package com.tienda.backendPackage.model;

import jakarta.persistence.*;
import lombok.Data;

@Entity
@Table(name = "productos")
@Data
public class Producto {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true)
    private String codigo;

    @Column(nullable = false)
    private String nombre;

    private Integer precio;
    private Integer stock;
    private String categoria; // Nombre de categoría compatible con tu productos.js

    @Column(length = 1000)
    private String descripcion;

    private String imagen;
    private Boolean oferta = false;
    private Integer descuento = 0;
}