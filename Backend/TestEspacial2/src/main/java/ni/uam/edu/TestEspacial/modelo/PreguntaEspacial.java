package ni.uam.edu.TestEspacial.modelo;

import lombok.Getter;
import lombok.Setter;
import ni.uam.edu.TestEspacial.enums.TipoSubtest;
import org.openxava.annotations.*;

import javax.persistence.*;
import java.util.Collection;

@Entity
@Getter
@Setter
@Tab(properties = "numero, enunciado, tipoSubtest, activo")
@View(members =
    "DatosPregunta {" +
        "test;" +
        "numero;" +
        "enunciado;" +
        "tipoSubtest;" +
        "rutaImagenBase;" +
        "activo" +
    "};" +
    "Opciones {" +
        "opciones" +
    "}"
)
public class PreguntaEspacial {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Hidden
    private Long id;

    @ManyToOne(optional = false)
    @Required
    private TestEspacial test;

    @Required
    private Integer numero;

    @Stereotype("MEMO")
    @Column(length = 1500)
    private String enunciado;

    /**
     * Tipo de subtest al que pertenece esta pregunta.
     * FIGURAS_IDENTICAS o DESPLAZAMIENTO.
     */
    @Required
    @Enumerated(EnumType.STRING)
    private TipoSubtest tipoSubtest;

    /**
     * Ruta de la imagen de la figura base / modelo que se muestra al evaluado.
     * Ejemplo: "imagenes/fig_001.png"
     */
    @Column(length = 300)
    private String rutaImagenBase;

    private Boolean activo = true;

    @OneToMany(mappedBy = "pregunta", cascade = CascadeType.ALL)
    @ListProperties("letra, rutaImagen, correcta")
    private Collection<OpcionEspacial> opciones;

}
