def mix(numbers):
    half = len(numbers) // 2
    result = []

    for place in range(half):
        result.append(numbers[place])
        result.append(numbers[place + half])

    return result


numbers = [10, 20, 30, 40, 50, 60]
print(mix(numbers))