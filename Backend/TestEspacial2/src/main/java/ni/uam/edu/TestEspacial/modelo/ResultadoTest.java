package ni.uam.edu.TestEspacial.modelo;

import lombok.Getter;
import lombok.Setter;
import org.openxava.annotations.*;

import javax.persistence.*;

@Entity
@Getter
@Setter
@Tab(properties = "aplicacion.id, aciertos, errores, omitidas, puntajeDirecto")
@View(members =
    "Resultado {" +
        "aplicacion;" +
        "aciertos;" +
        "errores;" +
        "omitidas;" +
        "puntajeDirecto" +
    "}"
)
public class ResultadoTest {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Hidden
    private Long id;

    @OneToOne(optional = false)
    @Required
    private AplicacionTest aplicacion;

    private Integer aciertos = 0;

    private Integer errores = 0;

    private Integer omitidas = 0;

    private Integer puntajeDirecto = 0;

}
