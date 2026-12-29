from collections import deque

def rearrange_queue(q):
    first_half = deque()
    second_half = deque()
    for i in range(len(q) // 2):
        first_half.append(q.popleft())
    while q:
        second_half.append(q.popleft())
    while first_half and second_half:
        q.append(first_half.popleft())
        q.append(second_half.popleft())
    while second_half:
        q.append(second_half.popleft())
    return q

q = deque([10, 20, 30, 40, 50, 60])
print("Original Queue:", list(q))
rearrange_queue(q)
print("Final Queue:", list(q))