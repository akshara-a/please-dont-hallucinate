from collections import deque

def time_required_to_buy(tickets, k):
    # Create a queue to store person index and remaining tickets
    queue = deque()

    for index, ticket_count in enumerate(tickets):
        queue.append([index, ticket_count])

    total_time = 0

    # Simulate the ticket buying process
    while queue:
        person = queue.popleft()

        # Buy one ticket
        person[1] -= 1
        total_time += 1

        # Check if the target person has finished buying tickets
        if person[0] == k and person[1] == 0:
            return total_time

        # Add the person back if tickets are remaining
        if person[1] > 0:
            queue.append(person)

    return total_time


# Test the given example
tickets = [2, 1, 2]
k = 2

result = time_required_to_buy(tickets, k)
print("Total Time:", result, "seconds")
