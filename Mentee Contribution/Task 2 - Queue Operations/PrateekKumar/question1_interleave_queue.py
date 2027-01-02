
from collections import deque

def interleave_queue(queue):
    n = len(queue)

    if n % 2 != 0:
        raise ValueError("Queue must have an even number of elements")

    first_half = deque()

    # Store the first half
    for _ in range(n // 2):
        first_half.append(queue.popleft())

    # Interleave both halves
    while first_half:
        queue.append(first_half.popleft())
        queue.append(queue.popleft())

    return queue


# Test
q = deque([10, 20, 30, 40, 50, 60])

result = interleave_queue(q)
print(list(result))
