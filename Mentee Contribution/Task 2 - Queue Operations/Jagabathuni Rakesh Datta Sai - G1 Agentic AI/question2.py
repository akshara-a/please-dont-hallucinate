from collections import deque

tickets = [2, 1, 2]
k = 2

# Store indices (0, 1, 2) in the queue so we can track who is who
q = deque(range(len(tickets)))
time = 0

while q:
    # Front person buys 1 ticket (takes 1 second)
    person = q.popleft()
    tickets[person] -= 1
    time += 1

    # Check if our target person k just finished buying all their tickets
    if person == k and tickets[person] == 0:
        print(time)
        # Add `break` here if you want to stop as soon as person k is done

    # If they still need more tickets, send them to the back of the line
    if tickets[person] > 0:
        q.append(person)

# Total time for everyone in the queue to finish (if not broken out early)
print(time)
# It prints 5 as output.