# Importing deque from collections
from collections import deque

n = 6
l = [10, 20, 30, 40, 50, 60]

# Converting my list into a queue
d = deque(l)

# Creating an empty queue for the first half
fq = deque()

# Moving the first n//2 elements from d to fq
for i in range(0, n // 2):
    fq.append(d.popleft())

# Now fq has the first half and d has the second half
res = []

# Adding one element from each queue alternatively
while fq:
    res.append(fq.popleft())  # First half element
    res.append(d.popleft())   # Second half element

# Printing the final result
print(res)

# It gives Output : [10, 40, 20, 50, 30, 60]