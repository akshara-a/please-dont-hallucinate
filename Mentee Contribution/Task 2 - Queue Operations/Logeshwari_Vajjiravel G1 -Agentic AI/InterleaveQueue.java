
import java.util.*;

public class InterleaveQueue {
    public static void main(String[] args) {

        Queue<Integer> queue = new LinkedList<>();

        int[] arr = {10, 20, 30, 40, 50, 60};

        for (int num : arr) {
            queue.add(num);
        }

        Queue<Integer> firstHalf = new LinkedList<>();

        int half = queue.size() / 2;
        for (int i = 0; i < half; i++) {
            firstHalf.add(queue.remove());
        }

        while (!firstHalf.isEmpty()) {
            queue.add(firstHalf.remove());
            queue.add(queue.remove());
        }

        System.out.println(queue);
    }
}
