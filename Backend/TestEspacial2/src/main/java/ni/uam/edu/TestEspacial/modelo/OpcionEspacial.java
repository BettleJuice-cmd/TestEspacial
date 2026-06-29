package ni.uam.edu.TestEspacial.modelo;

import lombok.Getter;
import lombok.Setter;
import ni.uam.edu.TestEspacial.enums.LetraOpcion;
import org.openxava.annotations.*;

import javax.persistence.*;

@Entity
@Getter
@Setter
@Tab(properties = "letra, rutaImagen, correcta")
@View(members =
    "pregunta;" +
    "letra;" +
    "rutaImagen;" +
    "correcta"
)
public class OpcionEspacial {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Hidden
    private Long id;

    @ManyToOne(optional = false)
    @Required
    private PreguntaEspacial pregunta;

    @Required
    @Enumerated(EnumType.STRING)
    private LetraOpcion letra;

    /**
     * Ruta de la imagen que representa esta opción de respuesta.
     * El evaluado debe identificar cuál opción coincide con la figura base.
     */
    @Column(length = 300)
    private String rutaImagen;

    /**
     * Indica si esta opción es la respuesta correcta.
     */
    private Boolean correcta = false;

}
