// expect: bfs
// allow: 
#include <bits/stdc++.h>
using namespace std;

int main() {
    // Small hard-coded grid: 1s are land, 0s are water
    int map[5][5] = {
        {1, 1, 0, 1, 1},
        {1, 0, 1, 0, 1},
        {0, 1, 0, 1, 1},
        {1, 1, 0, 0, 0},
        {0, 1, 1, 1, 0}
    };

    int rows = 5;
    int cols = 5;
    int islandCount = 0;

    // Helper variable to track visited cells manually to avoid extra array if needed, 
    // but for clarity we use a simple visited check by marking land as visited immediately.
    
    // Loop through every cell in the grid
    for (int r = 0; r < rows; r++) {
        for (int c = 0; c < cols; c++) {
            // If we found a new piece of land and haven't visited it yet
            if (map[r][c] == 1) {
                islandCount++;
                
                // Start counting the size of this island using a queue
                int head = 0; 
                int tail = 0;

                // Queue will store coordinates as two ints combined or separate vars
                // We use an array to simulate the queue structure manually for "beginner" style
                int qRow[20];
                int qCol[20];

                qRow[tail] = r;
                qCol[tail] = c;
                tail++;

                // While the queue has items, process them
                while (head < tail) {
                    head++;

                    // Get current cell from front of queue
                    int currR = qRow[head - 1];
                    int currC = qCol[head - 1];

                    // Check all 4 directions: up, down, left, right
                    int dirs[4][2] = {{-1,0}, {1,0}, {0,-1}, {0,1}};

                    for (int k = 0; k < 4; k++) {
                        int nextR = currR + dirs[k][0];
                        int nextC = currC + dirs[k][1];

                        // Check boundaries
                        if (nextR >= 0 && nextR < rows && nextC >= 0 && nextC < cols) {
                            // If it is land and not visited yet
                            if (map[nextR][nextC] == 1) {
                                map[nextR][nextC] = 0; // Mark as visited immediately
                                qRow[tail] = nextR;
                                qCol[tail] = nextC;
                                tail++;
                            }
                        }
                    }
                }
            }
        }
    }

    // Print the result
    cout << islandCount << endl;

    return 0;
}
