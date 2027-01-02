from typing import List


class Solution:
    def timeRequiredToBuy(self, tickets: List[int], k: int) -> int:
        target_tickets = tickets[k]
        total_time = 0

        for i, count in enumerate(tickets):
            if i <= k:
                total_time += min(count, target_tickets)
            else:
                total_time += min(count, target_tickets - 1)

        return total_time