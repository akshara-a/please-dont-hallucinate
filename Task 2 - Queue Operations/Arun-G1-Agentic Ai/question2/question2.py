class Solution(object):
    def timeRequiredToBuy(self, tickets, target_index):
        total_time = 0
        target_tickets = tickets[target_index]

        for person_index in range(len(tickets)):
            if person_index <= target_index:
                total_time += min(tickets[person_index], target_tickets)
            else:
                total_time += min(tickets[person_index], target_tickets - 1)

        return total_time


tickets = [2, 1, 2]
target_index = 2

solution = Solution()
print(solution.timeRequiredToBuy(tickets, target_index))