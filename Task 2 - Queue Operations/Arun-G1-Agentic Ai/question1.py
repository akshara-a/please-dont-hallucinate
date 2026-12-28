from queue import Queue

def interleave_queue(q):
    n = q.qsize()
    temp = []

    for i in range(n // 2):
        temp.append(q.get())

    for i in range(n // 2):
        q.put(temp[i])
        q.put(q.get())

    return q

q = Queue()

for x in [10, 20, 30, 40, 50, 60]:
    q.put(x)

q = interleave_queue(q)

while not q.empty():
    print(q.get(), end=" ")