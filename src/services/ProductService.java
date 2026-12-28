package services;

import java.util.List;

public class ProductService {
    // Empates preservam o primeiro registro encontrado.
    public static <T extends Comparable<? super T>> T maxOf(T first, T second) {
        return first.compareTo(second) >= 0 ? first : second;
    }

    public static <T extends Comparable<? super T>> T max(List<T> items) {
        if (items.isEmpty()) throw new IllegalStateException("Lista vazia.");
        T best = items.get(0);
        for (T item : items) best = maxOf(best, item);
        return best;
    }
}
