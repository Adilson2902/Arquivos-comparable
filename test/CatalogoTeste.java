import program.Main;
import services.ProductService;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Arrays;
import static java.nio.charset.StandardCharsets.UTF_8;

public class CatalogoTeste {
    public static void main(String[] args) throws Exception {
        Path file = Files.createTempFile("catalogo", ".txt");
        try {
            Files.write(file, "\uFEFFCafé,10.5\n\nItem,10.50\n".getBytes(UTF_8));
            assert Main.mostExpensive(file).toString().equals("Café,10.50");
            Files.write(file, "A,-0.0\nB,0.0".getBytes(UTF_8));
            assert Main.mostExpensive(file).toString().equals("A,0.00");
            for (String value : Arrays.asList("NaN", "Infinity", "-1", "", "1,2")) {
                Files.write(file, ("A,5\nB," + value).getBytes(UTF_8));
                try {
                    Main.mostExpensive(file);
                    throw new AssertionError("Produto inválido");
                } catch (IllegalArgumentException e) { assert e.getMessage().contains("linha 2"); }
            }
            assert ProductService.max(Arrays.asList(7,8,4)) == 8;
        } finally {
            Files.deleteIfExists(file);
        }
    }
}
