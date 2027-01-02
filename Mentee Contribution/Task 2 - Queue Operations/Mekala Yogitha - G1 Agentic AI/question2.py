    #Python solution for LeetCode 2073 – Time Needed to Buy Tickets,

    from typing import List

    class Solution:
        def timeRequiredToBuy(self, tickets: List[int], k: int) -> int:
            time = 0

            for i in range(len(tickets)):
                if i <= k:
                    time += min(tickets[i], tickets[k])
                else:
                    time += min(tickets[i], tickets[k] - 1)

            return time


    tickets = [2, 3, 2]
    k = 2

    obj = Solution()
    print("Time needed:", obj.timeRequiredToBuy(tickets, k))
