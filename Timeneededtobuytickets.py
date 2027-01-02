class Solution:
    def timeRequiredToBuy(initial, tickets, k):
        time = 0
        target = tickets[k]

        for i in range(len(tickets)):
            if i <= k:
                time = time + min(tickets[i], target)
            else:
                time = time + min(tickets[i], target - 1)

        return time