package ni.uam.edu.TestEspacial.run;

import org.openxava.util.AppServer;

/**
 * Punto de entrada de la aplicacion TestEspacial con OpenXava.
 *
 * Ejecuta esta clase desde IntelliJ para iniciar el servidor
 * Tomcat embebido con la interfaz administrativa de OpenXava.
 *
 * Una vez iniciado, abre en el navegador:
 *   http://localhost:8080/TestEspacial
 *
 * Usuario por defecto: admin
 * Contraseña por defecto: admin (configurable en naviox-users.properties)
 */
public class TestEspacial {

    public static void main(String[] args) throws Exception {
        AppServer.run("TestEspacial");
    }

}
