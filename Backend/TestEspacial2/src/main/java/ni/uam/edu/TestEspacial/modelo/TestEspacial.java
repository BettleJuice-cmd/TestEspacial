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
@Tab(properties = "codigo, nombre, tipoSubtest, tiempoMinutos, activo")
@View(members =
    "DatosTest {" +
        "codigo;" +
        "nombre;" +
        "descripcion;" +
        "tipoSubtest;" +
        "tiempoMinutos;" +
        "activo" +
    "};" +
    "Preguntas {" +
        "preguntas" +
    "}"
)
public class TestEspacial {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Hidden
    private Long id;

    @Required
    @Column(length = 20)
    private String codigo;

    @Required
    @Column(length = 120)
    private String nombre;

    @Stereotype("MEMO")
    @Column(length = 1000)
    private String descripcion;

    @Required
    @Enumerated(EnumType.STRING)
    private TipoSubtest tipoSubtest;

    private Integer tiempoMinutos = 15;

    private Boolean activo = true;

    @OneToMany(mappedBy = "test", cascade = CascadeType.ALL)
    @ListProperties("numero, enunciado, tipoSubtest, activo")
    private Collection<PreguntaEspacial> preguntas;

}
