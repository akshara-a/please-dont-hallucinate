
from collections import deque

q = deque([10, 20, 30, 40, 50, 60])

n = len(q)
half = n // 2

first = []

for i in range(half):
    first.append(q.popleft())

for i in range(half):
    q.append(first[i])
    q.append(q.popleft())

print("Original Queue: [10, 20, 30, 40, 50, 60]")
print("Output:", list(q))
