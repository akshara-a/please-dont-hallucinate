
#include <iostream>
#include <queue>
using namespace std;

int main() {
    queue<int> q;

    int arr[] = {10, 20, 30, 40, 50, 60};

    for (int x : arr) {
        q.push(x);
    }

    queue<int> first, second;
    int n = q.size();

    for (int i = 0; i < n / 2; i++) {
        first.push(q.front());
        q.pop();
    }

    while (!q.empty()) {
        second.push(q.front());
        q.pop();
    }

    while (!first.empty() && !second.empty()) {
        q.push(first.front());
        first.pop();

        q.push(second.front());
        second.pop();
    }

    cout << "Interleaved Queue: ";

    while (!q.empty()) {
        cout << q.front() << " ";
        q.pop();
    }

    return 0;
}


OUTPUT:
Original Queue: [10, 20, 30, 40, 50, 60]
Interleaved Queue: [10, 40, 20, 50, 30, 60]
