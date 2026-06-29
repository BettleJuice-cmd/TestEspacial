package ni.uam.edu.TestEspacial.modelo;

import lombok.Getter;
import lombok.Setter;
import org.openxava.annotations.*;

import javax.persistence.*;

@Entity
@Getter
@Setter
@Tab(properties = "aplicacion, pregunta.numero, opcionSeleccionada.letra, correcta")
@View(members =
    "aplicacion;" +
    "pregunta;" +
    "opcionSeleccionada;" +
    "correcta"
)
public class RespuestaEspacial {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Hidden
    private Long id;

    @ManyToOne(optional = false)
    @Required
    private AplicacionTest aplicacion;

    @ManyToOne(optional = false)
    @Required
    private PreguntaEspacial pregunta;

    @ManyToOne
    private OpcionEspacial opcionSeleccionada;

    /**
     * Se calcula al momento de corregir la aplicación:
     * true si opcionSeleccionada.correcta == true.
     */
    private Boolean correcta = false;

}
