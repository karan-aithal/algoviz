// expect: sieve
// allow: 
#include <bits/stdc++.h>
using namespace std;










void Eratosthenes(int n)
{   
    
    
    

    vector<int> prime(n, 1); 

    for (int i = 0; i < n; i++)
    {
        prime[i] = 1; 
    }

    for (int i = 2; i < n; i++)
    {
        if (prime[i] == 1)
        {
            for (int j = i * 2; j < n; j = j + i) 
            {
                
                prime[j] = 0; 
            }
        }
    }

    
    
    
    
    
    

    for (int i = 2; i < n; i++)
    {
        cout << prime[i];
    }
}

int main() {
  Eratosthenes(20);
}
