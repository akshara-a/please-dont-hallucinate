from collections import deque
q = deque([10, 20, 30, 40, 50, 60])
print("Original Queue:", list(q))
n = len(q) // 2
q1 = deque()
q2 = deque()
for i in range(n):
    q1.append(q.popleft())
for i in range(n):
    q2.append(q.popleft())
while q1 and q2:
    q.append(q1.popleft())
    q.append(q2.popleft())
print("Interleaved Queue:", list(q))