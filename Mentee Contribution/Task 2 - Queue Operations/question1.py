#Original Queue: [10, 20, 30, 40, 50, 60]
#Interleaved Queue: [10, 40, 20, 50, 30, 60]
queue = [10, 20, 30, 40, 50, 60]

mid = len(queue) // 2

first = queue[:mid]
second = queue[mid:]

result = []

for i in range(mid):
    result.append(first[i])
    result.append(second[i])

print("Original Queue:", queue)
print("Interleaved Queue:", result)