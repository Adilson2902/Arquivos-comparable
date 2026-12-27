package program;

import entities.Product;
import services.ProductService;

import java.io.BufferedReader;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

public class Main {
    public static Product mostExpensive(Path file) throws IOException {
        List<Product> products = new ArrayList<>();
        try (BufferedReader reader = Files.newBufferedReader(file, StandardCharsets.UTF_8)) {
            int number = 0;
            String line;
            while ((line = reader.readLine()) != null) {
                number++;
                if (line.trim().isEmpty()) continue;
                String[] parts = line.split(",", -1);
                if (parts.length != 2 || parts[0].trim().isEmpty()) {
                    throw new IllegalArgumentException("Esperado nome,preço na linha " + number);
                }
                double price;
                try {
                    price = Double.parseDouble(parts[1].trim());
                } catch (NumberFormatException e) {
                    throw new IllegalArgumentException("Preço inválido na linha " + number);
                }
                if (!Double.isFinite(price) || price < 0) {
                    throw new IllegalArgumentException("Preço inválido na linha " + number);
                }
                products.add(new Product(parts[0].trim(), price));
            }
        }
        if (products.isEmpty()) throw new IllegalArgumentException("Arquivo sem produtos.");
        return ProductService.max(products);
    }

    public static void main(String[] args) {
        Locale.setDefault(Locale.US);
        try {
            Path input = Paths.get(args.length == 0 ? "teste.txt" : args[0]);
            System.out.println("MAX:");
            System.out.println(mostExpensive(input));
        } catch (IOException | IllegalArgumentException e) {
            System.err.println("Erro de leitura: " + e.getMessage());
            System.exit(1);
        }
    }
}
