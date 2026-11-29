package com.tienda.backendPackage.config;

import com.tienda.backendPackage.model.*;
import com.tienda.backendPackage.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import java.util.List;

@Component
public class DataInitializer implements CommandLineRunner {
    @Autowired private UsuarioRepository usuarioRepo;
    @Autowired private CategoriaRepository categoriaRepo;
    @Autowired private ProductoRepository productoRepo;
    @Autowired private PasswordEncoder encoder;

    @Override
    public void run(String... args) {
        if (usuarioRepo.count() == 0) {
            Usuario admin = new Usuario();
            admin.setRun("11111111-1"); admin.setNombre("Admin"); admin.setApellidos("Sistema");
            admin.setCorreo("admin@duoc.cl"); admin.setPassword(encoder.encode("123456"));
            admin.setRol("ADMIN"); admin.setRegion("Metropolitana"); admin.setComuna("Santiago"); admin.setDireccion("Sede Central");

            Usuario vendedor = new Usuario();
            vendedor.setRun("22222222-2"); vendedor.setNombre("Carlos"); vendedor.setApellidos("Vendedor");
            vendedor.setCorreo("vendedor@duoc.cl"); vendedor.setPassword(encoder.encode("123456"));
            vendedor.setRol("VENDEDOR"); vendedor.setRegion("Metropolitana"); vendedor.setComuna("Santiago"); vendedor.setDireccion("Local 1");

            Usuario cliente = new Usuario();
            cliente.setRun("33333333-3"); cliente.setNombre("Ana"); cliente.setApellidos("Cliente");
            cliente.setCorreo("cliente@duoc.cl"); cliente.setPassword(encoder.encode("123456"));
            cliente.setRol("CLIENTE"); cliente.setRegion("Metropolitana"); cliente.setComuna("Providencia"); cliente.setDireccion("Av. Providencia 100");

            usuarioRepo.saveAll(List.of(admin, vendedor, cliente));
        }

        if (categoriaRepo.count() == 0) {
            Categoria c1 = new Categoria(); c1.setNombre("Frutas Frescas"); c1.setDescripcion("Frutas de estación"); c1.setImagen("/imagenes/Frutas frescas.jpg");
            Categoria c2 = new Categoria(); c2.setNombre("Verduras Orgánicas"); c2.setDescripcion("Verduras libres de pesticidas"); c2.setImagen("/imagenes/Verduras Organicas.jpg");
            Categoria c3 = new Categoria(); c3.setNombre("Productos Orgánicos"); c3.setDescripcion("Granos y miel natural"); c3.setImagen("/imagenes/Productos Organicos.jpg");
            Categoria c4 = new Categoria(); c4.setNombre("Productos Lácteos"); c4.setDescripcion("Lácteos frescos de campo"); c4.setImagen("/imagenes/Productos Lacteos.jpg");
            categoriaRepo.saveAll(List.of(c1, c2, c3, c4));
        }

        if (productoRepo.count() == 0) {
            Producto p1 = new Producto(); p1.setCodigo("FR001"); p1.setNombre("Manzanas Fuji"); p1.setPrecio(1200); p1.setStock(150); p1.setCategoria("Frutas Frescas"); p1.setImagen("/imagenes/Manzanas Fuji.jpg"); p1.setDescripcion("Manzanas Fuji crujientes y dulces."); p1.setOferta(true); p1.setDescuento(10);
            Producto p2 = new Producto(); p2.setCodigo("FR002"); p2.setNombre("Naranjas Valencia"); p2.setPrecio(1000); p2.setStock(200); p2.setCategoria("Frutas Frescas"); p2.setImagen("/imagenes/Naranjas Valencia.jpg"); p2.setDescripcion("Naranjas jugosas ideales para jugo.");
            Producto p3 = new Producto(); p3.setCodigo("FR003"); p3.setNombre("Plátanos Cavendish"); p3.setPrecio(800); p3.setStock(250); p3.setCategoria("Frutas Frescas"); p3.setImagen("/imagenes/Platanos.jpg"); p3.setDescripcion("Plátanos maduros ricos en potasio.");
            Producto p4 = new Producto(); p4.setCodigo("VR001"); p4.setNombre("Zanahorias Orgánicas"); p4.setPrecio(900); p4.setStock(100); p4.setCategoria("Verduras Orgánicas"); p4.setImagen("/imagenes/Zanahoria.jpg"); p4.setDescripcion("Zanahorias cultivadas sin pesticidas.");
            Producto p5 = new Producto(); p5.setCodigo("VR002"); p5.setNombre("Espinacas Frescas"); p5.setPrecio(700); p5.setStock(80); p5.setCategoria("Verduras Orgánicas"); p5.setImagen("/imagenes/Espinacas.jpg"); p5.setDescripcion("Espinacas frescas y nutritivas."); p5.setOferta(true); p5.setDescuento(15);
            Producto p6 = new Producto(); p6.setCodigo("PO001"); p6.setNombre("Miel Orgánica"); p6.setPrecio(5000); p6.setStock(50); p6.setCategoria("Productos Orgánicos"); p6.setImagen("/imagenes/miel.jpg"); p6.setDescripcion("Miel pura de flores silvestres.");
            Producto p7 = new Producto(); p7.setCodigo("PO003"); p7.setNombre("Quinua Orgánica"); p7.setPrecio(3200); p7.setStock(70); p7.setCategoria("Productos Orgánicos"); p7.setImagen("/imagenes/Quinua.jpg"); p7.setDescripcion("Quinua seleccionada de alta calidad.");
            Producto p8 = new Producto(); p8.setCodigo("PL001"); p8.setNombre("Leche Entera"); p8.setPrecio(1100); p8.setStock(120); p8.setCategoria("Productos Lácteos"); p8.setImagen("/imagenes/Leche.jpg"); p8.setDescripcion("Leche fresca entera pasteurizada.");
            productoRepo.saveAll(List.of(p1, p2, p3, p4, p5, p6, p7, p8));
        }
    }
}