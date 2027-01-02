
tickets = [2, 1, 2]
k = 2

time = 0

for i in range(len(tickets)):
    if i <= k:
        time += min(tickets[i], tickets[k])
    else:
        time += min(tickets[i], tickets[k] - 1)

print("Total time:", time, "seconds")
